const KEY = "ielts-para-progress-v1";
const player = new Audio();
let chains = [];
let progress = loadProgress();
let filter = "all";
let view = "all";
let query = "";
let playingButton = null;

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

function setBar(fillId, barId, learned, total) {
  const pct = total ? (learned / total) * 100 : 0;
  document.getElementById(fillId).style.width = pct + "%";
  const bar = document.getElementById(barId);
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
  setBar("overall-fill", "overall-bar", all.learned, all.total);
  setBar("reading-fill", "reading-bar", read.learned, read.total);
  setBar("listening-fill", "listening-bar", hear.learned, hear.total);
}

function matches(chain) {
  if (view !== "all" && chain.section !== view) return false;
  const state = progress[chain.id] || "new";
  if (filter === "new" && state !== "new") return false;
  if (filter === "learned" && state !== "learned") return false;
  if (filter === "review" && state !== "review") return false;
  if (filter === "both" && !chain.both) return false;
  if (!query) return true;
  const blob = [
    chain.zh,
    chain.swap,
    chain.cheer,
    ...chain.members.map((member) => member.text),
    ...chain.examples.map((example) => example.text),
  ].join(" ").toLowerCase();
  return blob.includes(query);
}

function mark(id, next) {
  if (progress[id] === next) delete progress[id];
  else progress[id] = next;
  saveProgress();
  const chain = chains.find((item) => item.id === id);
  const card = document.getElementById(id);
  const stillVisible = chain && matches(chain);
  if (card && stillVisible) {
    card.classList.toggle("is-learned", progress[id] === "learned");
    card.classList.toggle("is-review", progress[id] === "review");
    card.querySelector(".got").setAttribute("aria-pressed", String(progress[id] === "learned"));
    card.querySelector(".rev").setAttribute("aria-pressed", String(progress[id] === "review"));
  } else if (card) {
    const section = card.parentElement;
    card.remove();
    for (const head of section.querySelectorAll(".section-head")) {
      const next = head.nextElementSibling;
      if (!next || next.classList.contains("section-head")) head.remove();
    }
    if (!section.querySelector(".card")) {
      section.append(el("p", "empty", "這個篩選下面沒有卡片。換一個看看。"));
    } else {
      for (const head of section.querySelectorAll(".section-head")) {
        let count = 0;
        let node = head.nextElementSibling;
        while (node && !node.classList.contains("section-head")) {
          if (node.classList.contains("card")) count += 1;
          node = node.nextElementSibling;
        }
        const label = head.querySelector("span");
        if (label) label.textContent = `${count} 組`;
      }
    }
  }
  renderProgress();
}

function renderCard(chain) {
  const state = progress[chain.id] || "";
  const card = el("article", "card" + (state === "learned" ? " is-learned" : "") + (state === "review" ? " is-review" : ""));
  card.id = chain.id;

  const badges = el("div", "badges");
  badges.append(el("span", "badge", "必背"));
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
  card.append(el("p", "zh", chain.zh));

  for (const example of chain.examples) {
    const row = el("div", "example");
    row.append(el("span", "tag", example.label));
    row.append(el("p", "", example.text));
    row.append(playButton(example.audio, example.text));
    card.append(row);
  }

  card.append(el("p", "swap", chain.swap));
  if (chain.cheer) card.append(el("p", "cheer", chain.cheer));

  if (chain.twin) {
    const twin = chains.find((item) => item.id === chain.twin);
    const button = el("button", "twin", twin && twin.section === "listening" ? "聽力裡的這組" : "閱讀裡的這組");
    button.type = "button";
    button.addEventListener("click", () => {
      view = twin.section;
      filter = "all";
      query = "";
      const input = document.getElementById("search");
      if (input) input.value = "";
      renderCards();
      const target = document.getElementById(chain.twin);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    card.append(button);
  }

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

function renderCards() {
  const main = document.getElementById("app");
  main.replaceChildren();

  const lede = el("p", "lede", "必背，加上聽力和閱讀都會換的說法。例句是自寫的英式英語。點喇叭聽，點已會或再看，進度留在這台裝置。");
  main.append(lede);

  const tools = el("div", "tools");
  const views = el("div", "views");
  for (const [id, label] of [["all", "全部"], ["reading", "閱讀"], ["listening", "聽力"]]) {
    const button = el("button", "view", label);
    button.type = "button";
    button.setAttribute("aria-pressed", String(view === id));
    button.addEventListener("click", () => {
      view = id;
      renderCards();
    });
    views.append(button);
  }
  const filters = el("div", "filters");
  for (const [id, label] of [["all", "全部狀態"], ["new", "未學"], ["learned", "已會"], ["review", "再看"], ["both", "聽讀皆有"]]) {
    const button = el("button", "chip", label);
    button.type = "button";
    button.setAttribute("aria-pressed", String(filter === id));
    button.addEventListener("click", () => {
      filter = id;
      renderCards();
    });
    filters.append(button);
  }
  const search = document.createElement("input");
  search.id = "search";
  search.className = "search";
  search.type = "search";
  search.placeholder = "搜尋英文或中文";
  search.value = query;
  search.addEventListener("input", () => {
    query = search.value.trim().toLowerCase();
    renderList(main);
  });
  tools.append(views, filters, search);
  main.append(tools);
  renderList(main);
  main.append(footer());
}

function renderList(main) {
  const existing = document.getElementById("list");
  if (existing) existing.remove();
  const list = el("div", "");
  list.id = "list";
  const shown = chains.filter(matches);
  if (!shown.length) {
    list.append(el("p", "empty", "這個篩選下面沒有卡片。換一個看看。"));
  } else {
    for (const section of ["reading", "listening"]) {
      const group = shown.filter((chain) => chain.section === section);
      if (!group.length) continue;
      const head = el("div", "section-head");
      head.append(el("h2", "", section === "reading" ? "閱讀" : "聽力"));
      head.append(el("span", "", `${group.length} 組`));
      list.append(head);
      group.forEach((chain) => list.append(renderCard(chain)));
    }
  }
  const foot = document.querySelector(".foot");
  if (foot) main.insertBefore(list, foot);
  else main.append(list);
}

function footer() {
  const foot = el("footer", "foot");
  foot.append(el("p", "", "例句皆為自寫，不是劍橋原文。進度只存在這台瀏覽器，換手機或清除資料就會歸零。"));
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
  const main = document.getElementById("app");
  main.replaceChildren(el("p", "error-box", message));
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
