const KEY = "ielts-para-progress-v2";
const THEME_KEY = "ielts-para-theme";
const PAGE = 24;
const player = new Audio();
let chains = [];
let progress = loadProgress();
let view = "all";
let tier = "all";
let relation = "all";
let filter = "all";
let query = "";
let shown = PAGE;
let panelOpen = false;
let playingButton = null;

const REL = { syn: "同義", near: "近義", trap: "易混淆" };
const TIER_CLASS = { 必背: "must", 常見: "common", 進階: "adv" };
const STATE_NAME = { new: "未學", learned: "已會", review: "再看", both: "聽讀皆有", real: "有劍橋原文" };

/* ---------- theme: system → light → dark → system ---------- */
const THEME_NEXT = { system: "light", light: "dark", dark: "system" };
const THEME_NAME = { system: "跟隨系統", light: "淺色", dark: "深色" };
const THEME_ICON = {
  system: '<path fill="none" stroke="currentColor" stroke-width="1.6" d="M12 3a9 9 0 100 18 9 9 0 000-18z"/><path fill="currentColor" d="M12 3a9 9 0 010 18z"/>',
  light: '<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><path stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5"/>',
  dark: '<path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
};
const darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

function themePref() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return "system";
  }
}

function applyTheme(pref) {
  const mode = pref === "system" ? (darkQuery && darkQuery.matches ? "dark" : "light") : pref;
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.style.colorScheme = mode;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = mode === "dark" ? "#161310" : "#F3EEE4";
  const button = document.getElementById("theme-toggle");
  if (button) {
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${THEME_ICON[pref]}</svg>`;
    button.setAttribute("aria-label", `外觀：${THEME_NAME[pref]}，點擊切換為${THEME_NAME[THEME_NEXT[pref]]}`);
    button.title = `外觀：${THEME_NAME[pref]}`;
  }
}

function setupTheme() {
  applyTheme(themePref());
  document.getElementById("theme-toggle").addEventListener("click", () => {
    const next = THEME_NEXT[themePref()];
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
    applyTheme(next);
  });
  if (darkQuery) {
    const follow = () => {
      if (themePref() === "system") applyTheme("system");
    };
    if (darkQuery.addEventListener) darkQuery.addEventListener("change", follow);
    else if (darkQuery.addListener) darkQuery.addListener(follow);
  }
}

/* ---------- header: collapsible, scroll margin follows its height ---------- */
function setupHeader() {
  const top = document.getElementById("top");
  const toggle = document.getElementById("overall-toggle");
  const detail = document.getElementById("top-detail");
  const sync = () => document.documentElement.style.setProperty("--header-h", top.offsetHeight + "px");
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    detail.hidden = !open;
    sync();
  });
  if (window.ResizeObserver) new ResizeObserver(sync).observe(top);
  window.addEventListener("resize", sync);
  sync();
}

/* ---------- progress ---------- */
function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

function saveProgress() {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {}
}

/* ---------- audio ---------- */
player.preload = "none";
player.addEventListener("ended", clearPlaying);
player.addEventListener("pause", () => {
  if (player.ended || player.currentTime === 0) clearPlaying();
});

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

/* ---------- progress bars ---------- */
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
    const stat = countsFor(chains.filter((chain) => chain.tier === name));
    const box = el("div");
    const label = el("div", "bar-label");
    label.append(el("span", "", name), el("span", "", `${stat.learned}/${stat.total}`));
    const track = el("div", "track slim " + TIER_CLASS[name]);
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", name + "已會");
    const fill = el("span");
    track.append(fill);
    setBar(fill, track, stat.learned, stat.total);
    box.append(label, track);
    host.append(box);
  }
}

/* ---------- evidence trust ---------- */
// verified pairs were checked sentence by sentence against the book; the rest are 疑似.
function trusted(chain) {
  return (chain.evidence || []).filter((pair) => pair.verified !== false);
}
function suspected(chain) {
  return (chain.evidence || []).filter((pair) => pair.verified === false);
}

/* ---------- filtering ---------- */
function matches(chain) {
  if (view !== "all" && chain.section !== view) return false;
  if (tier !== "all" && chain.tier !== tier) return false;
  if (relation !== "all" && chain.relation !== relation) return false;
  const state = progress[chain.id] || "new";
  if (filter === "new" && state !== "new") return false;
  if (filter === "learned" && state !== "learned") return false;
  if (filter === "review" && state !== "review") return false;
  if (filter === "both" && !chain.both) return false;
  if (filter === "real" && !trusted(chain).length) return false;
  if (!query) return true;
  const blob = [
    chain.zh,
    chain.swap,
    chain.tier,
    REL[chain.relation] || "",
    ...chain.members.map((member) => member.text),
    ...chain.examples.map((example) => example.text),
    ...(chain.evidence || []).flatMap((pair) => [pair.q.text, pair.o.text, pair.src]),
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

/* ---------- card ---------- */
function highlighted(clip, cls) {
  const p = el("p", "excerpt");
  const [start, end] = clip.hl || [0, 0];
  if (end > start) {
    p.append(clip.text.slice(0, start), el("mark", cls, clip.text.slice(start, end)), clip.text.slice(end));
  } else {
    p.textContent = clip.text;
  }
  // Long excerpts start clamped to 3 lines; settleClamps() measures and un-clamps any that would hide the mark.
  if (clip.text.length > 110) {
    p.classList.add("clamp");
    p.dataset.clamp = "1";
  }
  return p;
}

function settleClamps(root) {
  root.querySelectorAll(".excerpt.clamp").forEach((p) => {
    if (!p.offsetParent) return; // hidden for now; settled when revealed
    const m = p.querySelector("mark");
    const box = p.getBoundingClientRect();
    const cut = p.scrollHeight <= p.clientHeight + 1 || (m && m.getBoundingClientRect().bottom > box.bottom + 1);
    if (cut) {
      p.classList.remove("clamp");
      const btn = p.parentElement.querySelector(".more");
      if (btn) btn.remove();
    }
  });
}

function pairRow(kind, label, clip) {
  const row = el("div", "pair-row " + kind);
  const body = el("div");
  body.append(el("span", "row-label", label));
  const text = highlighted(clip, kind === "q" ? "hl-q" : "hl-p");
  body.append(text);
  if (text.dataset.clamp) {
    const more = el("button", "more", "展開");
    more.type = "button";
    more.addEventListener("click", () => {
      const open = text.classList.toggle("clamp");
      more.textContent = open ? "展開" : "收合";
    });
    body.append(more);
  }
  row.append(body, playButton(clip.audio, clip.text));
  return row;
}

function evidenceBlock(chain, pair) {
  const frag = document.createDocumentFragment();
  const sure = pair.verified !== false;
  const source = el("p", "source" + (sure ? "" : " is-suspected"));
  source.title = "出處：" + pair.src;
  source.setAttribute("aria-label", (sure ? "劍橋原文" : "疑似配對，未逐句核對") + "，出處 " + pair.src);
  // Short on screen so the question number never hides behind the ellipsis; full citation in title.
  const short = pair.src.replace("Cambridge ", "劍").replace(" · Reading ", " · ").replace(" · Listening ", " · ");
  if (sure) source.append(el("b", "", "劍橋原文"), short);
  else source.append(el("span", "tag-suspected", "疑似"), short);
  const box = el("div", "pair" + (sure ? "" : " is-suspected"));
  const listening = chain.section === "listening";
  box.append(pairRow("q", listening ? "卷面" : "題目", pair.q));
  box.append(pairRow("p", listening ? "錄音" : "文章", pair.o));
  frag.append(source, box);
  return frag;
}

function madeBlock(chain) {
  const box = el("div", "made");
  if (!chain.examples.length) return box;
  box.append(el("p", "made-label", "示範句"));
  box.append(el("p", "made-hint", "練習用，看這組詞在題目和文章裡可以怎麼換。"));
  for (const example of chain.examples) {
    const row = el("div", "made-row");
    const text = el("p");
    const [start, end] = example.hl || [0, 0];
    if (end > start) text.append(example.text.slice(0, start), el("mark", "hl-made", example.text.slice(start, end)), example.text.slice(end));
    else text.textContent = example.text;
    const body = el("div");
    body.append(el("span", "row-label", example.label), text);
    row.append(body, playButton(example.audio, example.text));
    box.append(row);
  }
  return box;
}

function renderCard(chain) {
  const state = progress[chain.id] || "";
  const card = el("article", "card" + (state === "learned" ? " is-learned" : "") + (state === "review" ? " is-review" : ""));
  card.id = chain.id;
  const badges = el("div", "badges");
  badges.append(el("span", "badge t-" + chain.tier, chain.tier));
  badges.append(el("span", "badge " + chain.relation, REL[chain.relation] || chain.relation));
  if (chain.both) badges.append(el("span", "badge both", "聽讀皆有"));
  badges.append(el("span", "badge pos", chain.pos));
  card.append(badges);

  // The chain is typography: tap a word to hear it.
  const chainLine = el("p", "chain");
  chain.members.forEach((member, index) => {
    if (index) chainLine.append(el("span", "eq", "="));
    const word = el("button", "member", member.text);
    word.type = "button";
    word.setAttribute("aria-label", "播放 " + member.text);
    word.addEventListener("click", () => playClip(member.audio, word));
    chainLine.append(word);
  });
  card.append(chainLine);
  const occur = trusted(chain).length;
  if (chain.zh || occur) {
    const zh = el("p", "zh", chain.zh || "");
    if (occur) zh.append(el("span", "occur", `劍橋 ${occur} 處`));
    card.append(zh);
  }

  const sure = trusted(chain).sort((a, b) => (b.conf || 0) - (a.conf || 0));
  const maybe = suspected(chain).sort((a, b) => (b.conf || 0) - (a.conf || 0));
  const rest = sure.length ? [...sure.slice(1), ...maybe] : maybe;
  if (sure.length) card.append(evidenceBlock(chain, sure[0]));
  else if (chain.examples.length) card.append(madeBlock(chain));
  if (rest.length) {
    const label = sure.length
      ? [sure.length > 1 ? `另 ${sure.length - 1} 處原文` : "", maybe.length ? `${maybe.length} 則疑似` : ""].filter(Boolean).join(" · ")
      : `有 ${maybe.length} 則自動配對，把握較低`;
    const others = el("div", "others");
    const button = el("button", "", label);
    button.type = "button";
    button.setAttribute("aria-expanded", "false");
    const hidden = el("div");
    hidden.hidden = true;
    for (const pair of rest) hidden.append(evidenceBlock(chain, pair));
    button.addEventListener("click", () => {
      hidden.hidden = !hidden.hidden;
      button.setAttribute("aria-expanded", String(!hidden.hidden));
      button.textContent = hidden.hidden ? label : "收起";
      if (!hidden.hidden) settleClamps(hidden);
    });
    others.append(button);
    card.append(others, hidden);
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

/* ---------- tools ---------- */
function activeFilters() {
  const list = [];
  if (tier !== "all") list.push(["tier", tier]);
  if (relation !== "all") list.push(["rel", REL[relation]]);
  if (filter !== "all") list.push(["st", STATE_NAME[filter]]);
  return list;
}

function resetGroup(group) {
  if (group === "tier") tier = "all";
  if (group === "rel") relation = "all";
  if (group === "st") filter = "all";
}

function chipGroup(name, group, options, current) {
  const wrap = el("div");
  wrap.append(el("p", "group-name", name));
  const row = el("div", "chips");
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", name);
  for (const [value, label] of options) {
    const button = el("button", "chip", label);
    button.type = "button";
    button.setAttribute("aria-pressed", String(current === value));
    button.addEventListener("click", () => {
      const next = current === value && value !== "all" ? "all" : value;
      if (group === "tier") tier = next;
      else if (group === "rel") relation = next;
      else filter = next;
      shown = PAGE;
      panelOpen = false; // choosing closes the panel; the pills below remember it
      renderCards();
    });
    row.append(button);
  }
  wrap.append(row);
  return wrap;
}

function renderCards() {
  const main = document.getElementById("app");
  main.replaceChildren();
  main.append(el("p", "lede", "同義才能換，近義要看詞性，易混淆是看起來像一對、其實不能換。點英文單字可聽發音。"));
  const tools = el("div", "tools");

  const seg = el("div", "segmented");
  seg.setAttribute("role", "group");
  seg.setAttribute("aria-label", "閱讀或聽力");
  for (const [value, label] of [["all", "全部"], ["reading", "閱讀"], ["listening", "聽力"]]) {
    const button = el("button", "", label);
    button.type = "button";
    button.setAttribute("aria-pressed", String(view === value));
    button.addEventListener("click", () => {
      view = value;
      shown = PAGE;
      renderCards();
    });
    seg.append(button);
  }

  const searchRow = el("div", "search-row");
  const search = document.createElement("input");
  search.id = "search";
  search.className = "search";
  search.type = "search";
  search.placeholder = "搜尋英文或中文";
  search.setAttribute("aria-label", "搜尋英文或中文");
  search.value = query;
  search.addEventListener("input", () => {
    query = search.value.trim().toLowerCase();
    shown = PAGE;
    renderList();
  });
  const active = activeFilters();
  const filterBtn = el("button", "filter-btn", active.length ? `篩選 · ${active.length}` : "篩選");
  filterBtn.type = "button";
  filterBtn.setAttribute("aria-expanded", String(panelOpen));
  filterBtn.setAttribute("aria-controls", "filter-panel");
  filterBtn.addEventListener("click", () => {
    panelOpen = !panelOpen;
    renderCards();
  });
  searchRow.append(search, filterBtn);
  tools.append(seg, searchRow);

  if (panelOpen) {
    const panel = el("div", "panel");
    panel.id = "filter-panel";
    panel.append(
      chipGroup("程度", "tier", [["all", "全部"], ["必背", "必背"], ["常見", "常見"], ["進階", "進階"]], tier),
      chipGroup("關係", "rel", [["all", "全部"], ["syn", "同義"], ["near", "近義"], ["trap", "易混淆"]], relation),
      chipGroup("狀態", "st", [["all", "全部"], ["new", "未學"], ["learned", "已會"], ["review", "再看"]], filter),
      chipGroup("範圍", "st", [["both", "聽讀皆有"], ["real", `有劍橋原文 ${chains.filter((c) => trusted(c).length).length}`]], filter),
    );
    tools.append(panel);
  }

  if (active.length) {
    const pills = el("div", "pills");
    for (const [group, label] of active) {
      const pill = el("button", "pill", `${label} ×`);
      pill.type = "button";
      pill.setAttribute("aria-label", `移除篩選：${label}`);
      pill.addEventListener("click", () => {
        resetGroup(group);
        shown = PAGE;
        renderCards();
      });
      pills.append(pill);
    }
    if (active.length > 1) {
      const clear = el("button", "pill clear", "全部清除");
      clear.type = "button";
      clear.addEventListener("click", () => {
        tier = "all";
        relation = "all";
        filter = "all";
        shown = PAGE;
        renderCards();
      });
      pills.append(clear);
    }
    tools.append(pills);
  }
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
    list.append(el("p", "count-note", `顯示 ${slice.length} / ${matched.length} 組`));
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
  settleClamps(list);
}

function footer() {
  const foot = el("footer", "foot");
  const withReal = chains.filter((chain) => trusted(chain).length).length;
  foot.append(el("p", "", `劍橋原文皆已逐句核對。其餘卡片附示範句。「劍橋原文」摘自《劍橋雅思》1–21 的題目與文章／錄音稿，每邊只取含關鍵詞的一句，並註明書號、Test、篇章與題號；版權屬 Cambridge University Press & Assessment，僅供學習參考。${withReal} 組有原文；把握較低的配對標「疑似」，只用底線標示。「示範句」是本站為練習而寫的句子，不是劍橋原文。`));
  foot.append(el("p", "", "易混淆的中文標註常常是錯的，以卡片上的說明為準。進度只存在這台瀏覽器。"));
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

/* the 篩選 panel closes itself once it has scrolled out of view, so it never pushes the list down again */
function setupPanelScroll() {
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (!panelOpen || ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const panel = document.getElementById("filter-panel");
      if (!panel) return;
      const headerH = document.getElementById("top").offsetHeight;
      if (panel.getBoundingClientRect().bottom < headerH) {
        const gap = panel.offsetHeight + 10;
        panelOpen = false;
        panel.remove();
        const btn = document.querySelector(".filter-btn");
        if (btn) {
          btn.setAttribute("aria-expanded", "false");
        }
        window.scrollBy(0, -gap);
      }
    });
  }, { passive: true });
}

function showError(message) {
  document.getElementById("app").replaceChildren(el("p", "error-box", message));
}

async function init() {
  setupTheme();
  setupHeader();
  setupPanelScroll();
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
