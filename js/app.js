const KEY = "ielts-para-progress-v2";
const PAGE = 24;
const player = new Audio();
let chains = [];
let progress = loadProgress();
let filter = "all";
let view = "all";
let tier = "all";
let relation = "all";
let query = "";
let shown = PAGE;
let playingButton = null;

const REL = { syn: "同義", near: "近義", trap: "易混淆" };

player.preload = "none";
player.addEventListener("ended", clearPlaying);
player.addEventListener("pause", () => {
  if (player.ended || player.currentTime === 0) clearPlaying();
});

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

function saveProgress() {
  localStorage.setItem(KEY, JSON.stringify(progress));
}

function clearPlaying() {
  if (playingButton) playingButton.classList.remove("is-playing");
  playingButton = null;
}

function playClip(src, button) {
  if (playingButton === button && !player.paused) {
    player.pause();
    clearPlaying();
    return;
  }
  clearPlaying();
  button.classList.remove("is-error");
  playingButton = button;
  button.classList.add("is-playing");
  player.src = src;
  const attempt = player.play();
  if (attempt) {
    attempt.catch(() => {
      button.classList.remove("is-playing");
      button.classList.add("is-error");
      playingButton = null;
    });
  }
}

function speakerIcon() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = '<path fill="currentColor" d="M4 9.5v5h3.4L12 18.2V5.8L7.4 9.5H4z"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M15.2 9.2a3.6 3.6 0 010 5.6"/>';
  return svg;
}

function playButton(src, label) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "play";
  button.setAttribute("aria-label", "播放 " + label);
  button.append(speakerIcon());
  button.addEventListener("click", () => playClip(src, button));
  return button;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function countsFor(list) {
  let learned = 0;
  let review = 0;
  for (const chain of list) {
    if (progress[chain.id] === "learned") learned += 1;
    else if (progress[chain.id] === "review") review += 1;
  }
  return { learned, review, total: list.length, fresh: list.length - learned - review };
}

function setBar(fill, bar, learned, total) {
  const pct = total ? (learned / total) * 100 : 0;
  fill.style.width = (learned > 0 ? Math.max(pct, 1.5) : 0) + "%";
  bar.setAttribute("aria-valuenow", String(learned));
  bar.setAttribute("aria-valuemax", String(total));
}

function renderProgress() {
  const reading = chains.filter((chain) => chain.section === "reading");
  const listening = chains.filter((chain) => chain.section === "listening");
  const all = countsFor(chains);
  const read = countsFor(reading);
  const hear = countsFor(listening);
  document.getElementById("overall-count").textContent = `已會 ${all.learned}/${all.total}`;
  document.getElementById("overall-meta").textContent = `再看 ${all.review} · 未學 ${all.fresh}`;
  document.getElementById("reading-count").textContent = `${read.learned}/${read.total}`;
  document.getElementById("listening-count").textContent = `${hear.learned}/${hear.total}`;
  setBar(document.getElementById("overall-fill"), document.getElementById("overall-bar"), all.learned, all.total);
  setBar(document.getElementById("reading-fill"), document.getElementById("reading-bar"), read.learned, read.total);
  setBar(document.getElementById("listening-fill"), document.getElementById("listening-bar"), hear.learned, hear.total);

  const host = document.getElementById("tier-bars");
  host.replaceChildren();
  for (const name of ["必背", "常見", "進階"]) {
    const bucket = chains.filter((chain) => chain.tier === name);
    const stat = countsFor(bucket);
    const box = el("div");
    const label = el("div", "bar-label");
    label.append(el("span", "", name), el("span", "", `${stat.learned}/${stat.total}`));
    const track = el("div", "track slim");
    track.id = `tier-${name}`;
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", name + "已會");
    const fill = el("span");
    track.append(fill);
    setBar(fill, track, stat.learned, stat.total);
    box.append(label, track);
    host.append(box);
  }
}

function matches(chain) {
  if (view !== "all" && chain.section !== view) return false;
  if (tier !== "all" && chain.tier !== tier) return false;
  if (relation !== "all" && chain.relation !== relation) return false;
  const state = progress[chain.id] || "new";
  if (filter === "new" && state !== "new") return false;
  if (filter === "learned" && state !== "learned") return false;
  if (filter === "review" && state !== "review") return false;
  if (filter === "both" && !chain.both) return false;
  if (!query) return true;
  const blob = [
    chain.zh,
    chain.swap,
    chain.tier,
    REL[chain.relation] || "",
    ...chain.members.map((member) => member.text),
    ...chain.examples.map((example) => example.text),
  ].join(" ").toLowerCase();
  return blob.includes(query);
}

function mark(id, next) {
  if (progress[id] === next) delete progress[id];
  else progress[id] = next;
  saveProgress();
  renderProgress();
  const chain = chains.find((item) => item.id === id);
  if (chain && !matches(chain)) renderList();
  else {
    const card = document.getElementById(id);
    if (card) {
      card.classList.toggle("is-learned", progress[id] === "learned");
      card.classList.toggle("is-review", progress[id] === "review");
      card.querySelector(".got").setAttribute("aria-pressed", String(progress[id] === "learned"));
      card.querySelector(".rev").setAttribute("aria-pressed", String(progress[id] === "review"));
    }
  }
}

function renderCard(chain) {
  const state = progress[chain.id] || "";
  const card = el("article", "card" + (state === "learned" ? " is-learned" : "") + (state === "review" ? " is-review" : ""));
  card.id = chain.id;
  const badges = el("div", "badges");
  badges.append(el("span", "badge tier", chain.tier));
  badges.append(el("span", "badge " + chain.relation, REL[chain.relation] || chain.relation));
  if (chain.both) badges.append(el("span", "badge both", "聽讀皆有"));
  badges.append(el("span", "badge pos", chain.pos));
  card.append(badges);

  const chainLine = el("p", "chain");
  chain.members.forEach((member, index) => {
    const wrap = el("span", "member");
    if (index) wrap.append(el("span", "eq", "="));
    wrap.append(member.text);
    wrap.append(playButton(member.audio, member.text));
    chainLine.append(wrap);
  });
  card.append(chainLine);
  if (chain.zh) card.append(el("p", "zh", chain.zh));
  for (const example of chain.examples) {
    const row = el("div", "example");
    row.append(el("span", "tag", example.label));
    row.append(el("p", "", example.text));
    row.append(playButton(example.audio, example.text));
    card.append(row);
  }
  card.append(el("p", "swap", chain.swap));

  const actions = el("div", "actions");
  const got = el("button", "got", "已會");
  got.type = "button";
  got.setAttribute("aria-pressed", String(state === "learned"));
  got.addEventListener("click", () => mark(chain.id, "learned"));
  const rev = el("button", "rev", "再看");
  rev.type = "button";
  rev.setAttribute("aria-pressed", String(state === "review"));
  rev.addEventListener("click", () => mark(chain.id, "review"));
  actions.append(got, rev);
  card.append(actions);
  return card;
}

function chipRow(hostClass, options, current, onPick) {
  const row = el("div", hostClass);
  for (const [id, label] of options) {
    const button = el("button", hostClass === "views" ? "view" : "chip", label);
    button.type = "button";
    button.setAttribute("aria-pressed", String(current === id));
    button.addEventListener("click", () => onPick(id));
    row.append(button);
  }
  return row;
}

function renderCards() {
  const main = document.getElementById("app");
  const keepQuery = query;
  main.replaceChildren();
  main.append(el("p", "lede", "同義才能換。近義要看詞性。易混淆是看起來像一對、其實不能換。"));
  const tools = el("div", "tools");
  const topFilters = el("div", "filters");
  const spec = [
    ["sec", "all", "全部", view],
    ["sec", "reading", "閱讀", view],
    ["sec", "listening", "聽力", view],
    ["tier", "all", "全部程度", tier],
    ["tier", "必背", "必背", tier],
    ["tier", "常見", "常見", tier],
    ["tier", "進階", "進階", tier],
  ];
  for (const [group, value, label, current] of spec) {
    const button = el("button", "chip", label);
    button.type = "button";
    button.setAttribute("aria-pressed", String(current === value));
    button.addEventListener("click", () => {
      if (group === "sec") view = value;
      else tier = value;
      shown = PAGE;
      renderCards();
    });
    topFilters.append(button);
  }
  const lower = el("div", "filters");
  const spec2 = [
    ["rel", "all", "全部關係", relation],
    ["rel", "syn", "同義", relation],
    ["rel", "near", "近義", relation],
    ["rel", "trap", "易混淆", relation],
    ["st", "all", "全部狀態", filter],
    ["st", "new", "未學", filter],
    ["st", "learned", "已會", filter],
    ["st", "review", "再看", filter],
    ["st", "both", "聽讀皆有", filter],
  ];
  for (const [group, value, label, current] of spec2) {
    const button = el("button", "chip", label);
    button.type = "button";
    button.setAttribute("aria-pressed", String(current === value));
    button.addEventListener("click", () => {
      if (group === "rel") relation = value;
      else filter = value;
      shown = PAGE;
      renderCards();
    });
    lower.append(button);
  }
  tools.append(topFilters, lower);
  const search = document.createElement("input");
  search.id = "search";
  search.className = "search";
  search.type = "search";
  search.placeholder = "搜尋英文或中文";
  search.value = keepQuery;
  search.addEventListener("input", () => {
    query = search.value.trim().toLowerCase();
    shown = PAGE;
    renderList();
  });
  tools.append(search);
  main.append(tools);
  renderList();
  main.append(footer());
}

function renderList() {
  const main = document.getElementById("app");
  const existing = document.getElementById("list");
  if (existing) existing.remove();
  const list = el("div");
  list.id = "list";
  const matched = chains.filter(matches);
  const slice = matched.slice(0, shown);
  if (!slice.length) {
    list.append(el("p", "empty", "這個篩選下面沒有卡片。換一個看看。"));
  } else {
    let last = "";
    slice.forEach((chain) => {
      const head = chain.section === "reading" ? "閱讀" : "聽力";
      if (view === "all" && head !== last) {
        const bar = el("div", "section-head");
        bar.append(el("h2", "", head));
        bar.append(el("span", "", `${matched.filter((item) => (item.section === "reading" ? "閱讀" : "聽力") === head).length} 組符合`));
        list.append(bar);
        last = head;
      }
      list.append(renderCard(chain));
    });
    const note = el("p", "zh", `顯示 ${slice.length} / ${matched.length} 組`);
    list.append(note);
    if (slice.length < matched.length) {
      const more = el("button", "pager", `再顯示 ${Math.min(PAGE, matched.length - slice.length)} 組`);
      more.type = "button";
      more.addEventListener("click", () => {
        shown += PAGE;
        renderList();
      });
      list.append(more);
    }
  }
  const foot = main.querySelector(".foot");
  if (foot) main.insertBefore(list, foot);
  else main.append(list);
}

function footer() {
  const foot = el("footer", "foot");
  foot.append(el("p", "", "例句皆為自寫，不是劍橋原文。易混淆的中文標註常常是錯的，以卡片上的說明為準。進度只存在這台瀏覽器。"));
  const reset = el("button", "", "清除本機進度");
  reset.type = "button";
  reset.addEventListener("click", () => {
    if (!confirm("要清除這台裝置上的已會與再看嗎？")) return;
    progress = {};
    saveProgress();
    renderProgress();
    renderCards();
  });
  foot.append(reset);
  return foot;
}

function showError(message) {
  document.getElementById("app").replaceChildren(el("p", "error-box", message));
}

async function init() {
  try {
    const response = await fetch("./data/chains.json");
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    chains = data.chains;
    renderProgress();
    renderCards();
  } catch {
    showError("手冊載入失敗。請重新整理；若是從檔案總管直接打開，請改用本機伺服器或 GitHub Pages。");
  }
}

init();
