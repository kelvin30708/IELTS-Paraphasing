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
function matches(chain, ignoreQuery = false) {
  if (view !== "all" && chain.section !== view) return false;
  if (tier !== "all" && chain.tier !== tier) return false;
  if (relation !== "all" && chain.relation !== relation) return false;
  const state = progress[chain.id] || "new";
  if (filter === "new" && state !== "new") return false;
  if (filter === "learned" && state !== "learned") return false;
  if (filter === "review" && state !== "review") return false;
  if (filter === "both" && !chain.both) return false;
  if (filter === "real" && !trusted(chain).length) return false;
  if (ignoreQuery || !query) return true;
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
  const note = noteBlock(chain);
  if (note) card.append(note);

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

/* Round 4: three boilerplate swap notes say nothing the 同義／近義 badge doesn't. Keep them in the data, stop rendering them.
   Card-specific notes (同一詞族, 易混淆, 英式拼法) stay, as a quiet aside. */
const GENERIC_SWAP = new Set([
  "這組多半能換。若鏈上夾了詞性不對的形式，那個詞不要跟著換。後面接名詞還是子句，要自己看。",
  "在這個意思上可以換。時態、單複數和後面的介系詞仍要自己調。",
  "意思靠近，但不保證能原位互換。先對詞性、搭配，和表上的中文是否真的對得上。",
]);

function specificNote(chain) {
  const text = (chain.swap || "").trim();
  return text && !GENERIC_SWAP.has(text) ? text : "";
}

function noteBlock(chain) {
  const text = specificNote(chain);
  if (!text) return null;
  return el("p", "note" + (chain.relation === "trap" ? " is-trap" : ""), text);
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
  if (mode === "list") main.append(el("p", "lede", "同義才能換，近義要看詞性，易混淆是看起來像一對、其實不能換。點英文單字可聽發音。"));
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
  if (mode === "list") tools.append(seg, searchRow);
  else {
    const row = el("div", "seg-filter");
    row.append(seg, filterBtn);
    tools.append(row);
  }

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
  if (mode === "list") renderList();
  else if (mode === "match") renderGame();
  else renderCardsDeck();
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
  renderModes();
  setupKeys();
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


/* ==================== Round 4: modes (清單 / 配對 / 單字卡) ==================== */
const STORE = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v == null ? fallback : v;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  },
};

let mode = ["list", "match", "cards"].includes(STORE.get("ielts-para-mode", "list")) ? STORE.get("ielts-para-mode", "list") : "list";
const MODES = [["list", "清單"], ["match", "配對"], ["cards", "單字卡"]];

function renderModes() {
  const nav = document.getElementById("modes");
  nav.hidden = false;
  nav.replaceChildren();
  MODES.forEach(([value, label], index) => {
    const button = el("button", "", label);
    button.type = "button";
    button.id = "mode-" + value;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", String(mode === value));
    button.tabIndex = mode === value ? 0 : -1;
    button.addEventListener("click", () => setMode(value));
    button.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const next = MODES[(index + (event.key === "ArrowRight" ? 1 : MODES.length - 1)) % MODES.length][0];
      setMode(next);
      document.getElementById("mode-" + next).focus();
    });
    nav.append(button);
  });
}

let audioUnlocked = false;
// iOS/Safari only allow audio started inside a user gesture; prime the shared player on the tab tap.
function unlockAudio() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  try {
    player.muted = true;
    const attempt = player.play();
    if (attempt) attempt.then(() => { player.pause(); player.muted = false; }).catch(() => { player.muted = false; });
    else player.muted = false;
  } catch {
    player.muted = false;
  }
}

function setMode(next) {
  unlockAudio();
  if (mode === next) return;
  mode = next;
  STORE.set("ielts-para-mode", mode);
  game = null; // a fresh game each time the tab is opened
  renderModes();
  renderCards();
  window.scrollTo(0, 0);
}

function shuffle(list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const textKey = (text) => text.trim().toLowerCase();

function announce(message) {
  const live = document.getElementById("live");
  if (live) live.textContent = message;
}

function playSrc(src, errorTarget) {
  clearPlaying();
  player.src = src;
  const attempt = player.play();
  if (attempt && errorTarget) {
    errorTarget.classList.remove("is-error");
    attempt.catch(() => errorTarget.classList.add("is-error"));
  } else if (attempt) {
    attempt.catch(() => {});
  }
}

/* ==================== Round 4: 單字卡 (one face per member, then an end face) ==================== */
let deck = null; // { ids, index, face, sig, focus }
let deckFocus = null; // chain ids handed over from the 配對 end screen

const reducedMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const cardAudioOn = () => STORE.get("ielts-para-card-audio", "on") !== "off";
const cardOrder = () => (STORE.get("ielts-para-card-order", "shuffle") === "original" ? "original" : "shuffle");
const cardRecallOn = () => STORE.get("ielts-para-card-recall", "off") === "on";

function poolSig() {
  return [view, tier, relation, filter].join("|");
}

function deckPool() {
  if (deckFocus) {
    const set = new Set(deckFocus);
    return chains.filter((c) => set.has(c.id) && c.members.length >= 2);
  }
  return chains.filter((c) => c.members.length >= 2 && matches(c, true));
}

function buildDeck(keepId) {
  const pool = deckPool();
  let ids;
  if (cardOrder() === "original" || deckFocus) ids = pool.map((c) => c.id);
  else ids = shuffle(pool.map((c) => c.id));
  let index = 0;
  let face = 0;
  if (keepId) {
    const at = ids.indexOf(keepId);
    if (at >= 0) {
      index = at;
      face = deck ? deck.face : 0;
    }
  } else if (!deckFocus) {
    try {
      const saved = JSON.parse(STORE.get("ielts-para-card-pos", "null"));
      if (saved && saved.sig === poolSig() && saved.order === cardOrder()) {
        const at = saved.ids ? saved.ids.indexOf(saved.id) : -1;
        if (at >= 0 && saved.ids.length === ids.length) {
          ids = saved.ids;
          index = at;
          face = saved.face || 0;
        }
      }
    } catch {}
  }
  deck = { ids, index, face, sig: poolSig() };
  saveDeckPos();
}

function saveDeckPos() {
  if (!deck || deckFocus) return;
  STORE.set("ielts-para-card-pos", JSON.stringify({ sig: deck.sig, order: cardOrder(), ids: deck.ids, id: deck.ids[deck.index], face: deck.face }));
}

function deckChain() {
  return deck && deck.ids.length ? chains.find((c) => c.id === deck.ids[deck.index]) : null;
}

function sizeClass(text) {
  const n = text.length;
  return n <= 10 ? "len-s" : n <= 16 ? "len-m" : "len-l";
}

function miniToggle(label, pressed, onClick, cls) {
  const button = el("button", "mini-toggle" + (cls ? " " + cls : ""), label);
  button.type = "button";
  button.setAttribute("aria-pressed", String(pressed));
  button.addEventListener("click", onClick);
  return button;
}

let revealed = new Set(); // recall: faces revealed in the current chain, key `${id}:${face}`
let faceAnim = null; // "next" | "back" | null

function renderCardsDeck() {
  const main = document.getElementById("app");
  if (!deck || deck.sig !== poolSig()) buildDeck();
  const host = el("div", "deck");
  host.id = "deck";
  main.append(host);
  drawDeck();
}

function deckLabel() {
  const parts = [];
  if (deckFocus) parts.push("配對這幾組");
  else {
    if (tier !== "all") parts.push(tier);
    if (view !== "all") parts.push(view === "reading" ? "閱讀" : "聽力");
    if (relation !== "all") parts.push(REL[relation]);
    if (filter !== "all") parts.push(STATE_NAME[filter]);
    if (!parts.length) parts.push("全部");
  }
  return parts.join(" · ");
}

function drawDeck(autoplay = true) {
  const host = document.getElementById("deck");
  if (!host) return;
  host.replaceChildren();
  const chain = deckChain();
  if (!chain) {
    host.append(el("p", "empty", "這個篩選下面沒有單字卡。換一個看看。"));
    return;
  }
  const n = chain.members.length;
  if (deck.face > n) deck.face = n;
  const isEnd = deck.face === n;

  // deck line: 必背 · 閱讀 · 第 3 組 / 48 · 隨機
  const line = el("div", "deck-line");
  line.append(el("span", "deck-pos", `${deckLabel()} · 第 ${deck.index + 1} 組 / ${deck.ids.length}`));
  if (!deckFocus) {
    const order = miniToggle(cardOrder() === "shuffle" ? "隨機" : "原順序", cardOrder() === "shuffle", () => {
      const current = deckChain();
      STORE.set("ielts-para-card-order", cardOrder() === "shuffle" ? "original" : "shuffle");
      buildDeck(current ? current.id : null);
      deck.face = 0;
      drawDeck();
    });
    order.setAttribute("aria-label", "單字卡順序：" + (cardOrder() === "shuffle" ? "隨機" : "原順序"));
    line.append(order);
  } else {
    const back = el("button", "mini-toggle", "回到全部");
    back.type = "button";
    back.addEventListener("click", () => {
      deckFocus = null;
      buildDeck();
      drawDeck();
    });
    line.append(back);
  }
  host.append(line);

  const stage = el("section", "stage" + (isEnd ? " is-end" : ""));
  stage.setAttribute("role", "group");
  stage.setAttribute("aria-label", isEnd ? "單字卡 結束" : `單字卡 第 ${deck.face + 1} / ${n} 面`);

  const stageTop = el("div", "stage-top");
  const toggles = el("div", "stage-toggles");
  const audioBtn = miniToggle("", cardAudioOn(), () => {
    STORE.set("ielts-para-card-audio", cardAudioOn() ? "off" : "on");
    drawDeck(cardAudioOn());
  }, "audio-toggle");
  audioBtn.append(speakerIcon(), el("span", "", "自動播放"));
  audioBtn.setAttribute("aria-label", "自動播放發音");
  const recallBtn = miniToggle("回想", cardRecallOn(), () => {
    STORE.set("ielts-para-card-recall", cardRecallOn() ? "off" : "on");
    drawDeck(false);
  });
  toggles.append(audioBtn, recallBtn);
  stageTop.append(toggles);
  stage.append(stageTop);

  const counter = el("p", "face-count", isEnd ? "結束" : `第 ${deck.face + 1} / ${n} 面`);
  stage.append(counter);
  const dots = el("div", "dots");
  dots.setAttribute("aria-hidden", "true");
  for (let i = 0; i <= n; i += 1) {
    const dot = el("span", "dot" + (i === n ? " end" : "") + (i < deck.face ? " is-done" : "") + (i === deck.face ? " is-now" : ""));
    dots.append(dot);
  }
  stage.append(dots);

  const body = el("div", "face" + (faceAnim ? (faceAnim === "next" ? " face-enter-next" : " face-enter-back") : ""));
  faceAnim = null;
  if (!isEnd) {
    const member = chain.members[deck.face];
    const hidden = cardRecallOn() && deck.face > 0 && !revealed.has(`${chain.id}:${deck.face}`);
    if (hidden) {
      const box = el("button", "recall-box", "想一想下一個同義詞");
      box.type = "button";
      box.setAttribute("aria-label", "想一想下一個同義詞，點一下顯示");
      box.addEventListener("click", () => {
        revealed.add(`${chain.id}:${deck.face}`);
        drawDeck(true);
      });
      body.append(box);
    } else {
      const word = el("button", "face-word " + sizeClass(member.text), member.text);
      word.type = "button";
      word.setAttribute("aria-label", "播放 " + member.text);
      word.addEventListener("click", (event) => {
        event.stopPropagation();
        playClip(member.audio, word);
      });
      body.append(word);
      if (autoplay && cardAudioOn()) playSrc(member.audio, audioBtn);
    }
    announce(hidden ? "想一想下一個同義詞" : member.text);
  } else {
    body.append(endFace(chain));
    announce("結束");
    if (autoplay && cardAudioOn()) {
      const sure = trusted(chain);
      const clip = sure.length ? sure[0].q : chain.examples[0];
      if (clip) playSrc(clip.audio, audioBtn);
    }
  }
  stage.append(body);

  // invisible tap zones: left 25% back, right 35% next (middle = word)
  const left = el("button", "tap-zone left");
  left.type = "button";
  left.tabIndex = -1;
  left.setAttribute("aria-hidden", "true");
  left.addEventListener("click", () => stepFace(-1));
  const right = el("button", "tap-zone right");
  right.type = "button";
  right.tabIndex = -1;
  right.setAttribute("aria-hidden", "true");
  right.addEventListener("click", () => stepFace(1));
  stage.append(left, right);
  setupSwipe(stage);
  host.append(stage);

  const nav = el("div", "face-nav");
  const prev = el("button", "text-btn", "‹ 上一面");
  prev.type = "button";
  prev.disabled = deck.index === 0 && deck.face === 0;
  prev.addEventListener("click", () => stepFace(-1));
  const hint = el("span", "face-hint", isEnd ? "" : "點單字重播 · 左右滑動翻面");
  const next = el("button", "text-btn", isEnd ? "下一組 ›" : "下一面 ›");
  next.type = "button";
  next.addEventListener("click", () => stepFace(1));
  nav.append(prev, hint, next);
  if (!isEnd) host.append(nav); // the end face has its own 下一組 / 回到清單
  settleClamps(host);
}

function endFace(chain) {
  const box = el("div", "end-face");
  const occur = trusted(chain).length;
  const zh = el("p", "end-zh");
  zh.append(el("span", "", chain.zh || ""));
  if (occur) zh.append(el("span", "occur", `劍橋 ${occur} 處`));
  box.append(zh);
  const chainLine = el("p", "chain end-chain");
  chain.members.forEach((member, index) => {
    if (index) chainLine.append(el("span", "eq", "="));
    const word = el("button", "member", member.text);
    word.type = "button";
    word.setAttribute("aria-label", "播放 " + member.text);
    word.addEventListener("click", () => playClip(member.audio, word));
    chainLine.append(word);
  });
  box.append(chainLine);

  const sure = trusted(chain).sort((a, b) => (b.conf || 0) - (a.conf || 0));
  const maybe = suspected(chain).sort((a, b) => (b.conf || 0) - (a.conf || 0));
  const rest = sure.length ? [...sure.slice(1), ...maybe] : maybe;
  if (sure.length) box.append(evidenceBlock(chain, sure[0]));
  else if (chain.examples.length) box.append(madeBlock(chain));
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
    box.append(others, hidden);
  }
  const note = noteBlock(chain);
  if (note) box.append(note);

  const actions = el("div", "actions end-actions");
  const state = progress[chain.id];
  const got = el("button", "got", "已會");
  got.type = "button";
  got.setAttribute("aria-pressed", String(state === "learned"));
  got.addEventListener("click", () => {
    mark(chain.id, "learned");
    drawDeck(false);
  });
  const rev = el("button", "rev", "再看");
  rev.type = "button";
  rev.setAttribute("aria-pressed", String(state === "review"));
  rev.addEventListener("click", () => {
    mark(chain.id, "review");
    drawDeck(false);
  });
  const nextChain = el("button", "next-chain", "下一組");
  nextChain.type = "button";
  nextChain.addEventListener("click", () => nextDeckChain());
  const toList = el("button", "text-btn to-list", "回到清單");
  toList.type = "button";
  toList.addEventListener("click", () => setMode("list"));
  actions.append(got, rev, nextChain, toList);
  box.append(actions);
  return box;
}

function stepFace(dir) {
  const chain = deckChain();
  if (!chain) return;
  const n = chain.members.length;
  let face = deck.face + dir;
  if (face > n) {
    nextDeckChain();
    return;
  }
  if (face < 0) {
    if (deck.index === 0) return;
    deck.index -= 1;
    face = deckChain().members.length; // end face of previous chain
  }
  deck.face = face;
  faceAnim = dir > 0 ? "next" : "back";
  saveDeckPos();
  drawDeck();
}

function nextDeckChain() {
  if (!deck || !deck.ids.length) return;
  const chain = deckChain();
  if (chain) for (const key of [...revealed]) if (key.startsWith(chain.id + ":")) revealed.delete(key);
  deck.index = (deck.index + 1) % deck.ids.length;
  deck.face = 0;
  faceAnim = "next";
  saveDeckPos();
  drawDeck();
}

function setupSwipe(stage) {
  let x0 = 0;
  let y0 = 0;
  let tracking = false;
  let moved = false;
  stage.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    x0 = event.clientX;
    y0 = event.clientY;
    tracking = true;
    moved = false;
  });
  stage.addEventListener("pointermove", (event) => {
    if (!tracking || reducedMotion()) return;
    const dx = event.clientX - x0;
    const dy = event.clientY - y0;
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      moved = true;
      stage.style.transform = `translateX(${dx * 0.35}px)`;
    }
  });
  const finish = (event) => {
    if (!tracking) return;
    tracking = false;
    stage.style.transform = "";
    const dx = event.clientX - x0;
    const dy = event.clientY - y0;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      stage.dataset.swiped = "1";
      setTimeout(() => delete stage.dataset.swiped, 50);
      stepFace(dx < 0 ? 1 : -1);
    }
  };
  stage.addEventListener("pointerup", finish);
  stage.addEventListener("pointercancel", () => {
    tracking = false;
    stage.style.transform = "";
  });
  stage.addEventListener("click", (event) => {
    if (stage.dataset.swiped) {
      event.stopPropagation();
      event.preventDefault();
    }
  }, true);
}

/* keyboard: 單字卡 → / Space next, ← back, R replay; 配對 arrows move in the grid */
function setupKeys() {
  document.addEventListener("keydown", (event) => {
    const target = event.target;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
    if (mode === "cards" && deck) {
      if (event.key === "ArrowRight" || (event.key === " " && !(target && target.tagName === "BUTTON"))) {
        event.preventDefault();
        stepFace(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepFace(-1);
      } else if (event.key === "r" || event.key === "R") {
        const box = document.querySelector(".recall-box");
        if (box) box.click();
        else replayFace();
      }
    } else if (mode === "match" && game && !game.done) {
      gameKey(event);
    }
  });
}

function replayFace() {
  const chain = deckChain();
  if (!chain) return;
  if (deck.face < chain.members.length) {
    const word = document.querySelector(".face-word");
    playSrc(chain.members[deck.face].audio, word);
  } else {
    const sure = trusted(chain);
    const clip = sure.length ? sure[0].q : chain.examples[0];
    if (clip) playSrc(clip.audio, document.querySelector(".audio-toggle"));
  }
}

/* ==================== Round 4: 配對遊戲 ==================== */
let game = null;
/* game = { level, pairs:[{chain, a:{text,audio}, b:{text,audio}}], tiles:[...], distractors:[...],
            selected: index|null, wrong:Set(tileIdx), misses, firstTry, done, short, trapNote } */
const gameLevel = () => (STORE.get("ielts-para-game-level", "normal") === "adv" ? "adv" : "normal");
const seenPairs = {}; // chainId -> Set("i-j") of member-index pairs already used this session

function combinations(n) {
  const out = [];
  for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) out.push([i, j]);
  return out;
}

function pickMembers(chain) {
  const combos = combinations(chain.members.length);
  const seen = seenPairs[chain.id] || new Set();
  let fresh = combos.filter(([i, j]) => !seen.has(i + "-" + j));
  if (!fresh.length) {
    seen.clear();
    fresh = combos;
  }
  const [i, j] = fresh[Math.floor(Math.random() * fresh.length)];
  seen.add(i + "-" + j);
  seenPairs[chain.id] = seen;
  const pair = shuffle([chain.members[i], chain.members[j]]);
  return [pair[0], pair[1]];
}

function buildRound() {
  const level = gameLevel();
  const pool = shuffle(chains.filter((c) => c.relation !== "trap" && c.members.length >= 2 && matches(c, true)));
  const used = new Set();
  const pairs = [];
  for (const chain of pool) {
    if (pairs.length === 5) break;
    const texts = chain.members.map((m) => textKey(m.text));
    if (new Set(texts).size < 2) continue;
    // choose two members whose texts are distinct and not already on the board
    const combos = shuffle(combinations(chain.members.length)).filter(([i, j]) => {
      const a = textKey(chain.members[i].text);
      const b = textKey(chain.members[j].text);
      return a !== b && !used.has(a) && !used.has(b);
    });
    if (!combos.length) continue;
    const seen = seenPairs[chain.id] || new Set();
    const fresh = combos.filter(([i, j]) => !seen.has(i + "-" + j));
    const [i, j] = (fresh.length ? fresh : combos)[0];
    seen.add(i + "-" + j);
    seenPairs[chain.id] = seen;
    const a = chain.members[i];
    const b = chain.members[j];
    used.add(textKey(a.text));
    used.add(textKey(b.text));
    pairs.push({ chain, a, b, misses: 0 });
  }
  const tiles = [];
  pairs.forEach((pair, index) => {
    tiles.push({ text: pair.a.text, audio: pair.a.audio, pair: index });
    tiles.push({ text: pair.b.text, audio: pair.b.audio, pair: index });
  });
  const distractors = [];
  if (level === "adv" && pairs.length) {
    const roundChains = pairs.map((p) => p.chain);
    const roundTexts = new Set(roundChains.flatMap((c) => c.members.map((m) => textKey(m.text))));
    const candidates = [];
    for (const trap of chains.filter((c) => c.relation === "trap")) {
      // never a trap whose members are genuine synonyms elsewhere of a tile in play
      const trapTexts = trap.members.map((m) => textKey(m.text));
      const linked = chains.some((c) => c.relation !== "trap" && roundChains.includes(c)
        && c.members.some((m) => trapTexts.includes(textKey(m.text))));
      if (linked) continue;
      for (const m of trap.members) {
        const key = textKey(m.text);
        if (roundTexts.has(key) || used.has(key)) continue;
        let score = 0;
        for (const t of tiles) {
          const u = textKey(t.text);
          let p = 0;
          while (p < u.length && p < key.length && u[p] === key[p]) p += 1;
          score = Math.max(score, p);
        }
        candidates.push({ text: m.text, audio: m.audio, trap, score, key });
      }
    }
    // prefer lookalikes (shared first letters), with some randomness among the top
    candidates.sort((x, y) => y.score - x.score);
    const top = shuffle(candidates.slice(0, 12)).sort((x, y) => y.score - x.score);
    for (const cand of top) {
      if (distractors.length === 2) break;
      if (used.has(cand.key)) continue;
      used.add(cand.key);
      distractors.push(cand);
      tiles.push({ text: cand.text, audio: cand.audio, pair: -1, trap: cand.trap });
    }
  }
  game = {
    level,
    pairs,
    tiles: shuffle(tiles),
    distractors,
    selected: null,
    matched: 0,
    misses: 0,
    done: false,
    locked: false,
    trapNote: "",
    suggest: {},
    saved: false,
    sig: poolSig(),
  };
}

function renderGame() {
  const main = document.getElementById("app");
  if (!game || game.sig !== poolSig()) buildRound();
  const host = el("div", "game");
  host.id = "game";
  main.append(host);
  drawGame();
}

function drawGame() {
  const host = document.getElementById("game");
  if (!host) return;
  host.replaceChildren();
  const bar = el("div", "game-bar");
  const levels = el("div", "levels");
  levels.setAttribute("role", "group");
  levels.setAttribute("aria-label", "難度");
  for (const [value, label] of [["normal", "一般"], ["adv", "進階"]]) {
    const button = el("button", "", label);
    button.type = "button";
    button.setAttribute("aria-pressed", String(game.level === value));
    button.addEventListener("click", () => {
      if (game.level === value) return;
      STORE.set("ielts-para-game-level", value);
      buildRound();
      drawGame();
    });
    levels.append(button);
  }
  bar.append(levels);
  if (game.pairs.length) {
    bar.append(el("span", "game-status", `配對 ${game.matched}/${game.pairs.length} · 錯誤 ${game.misses}`));
  }
  host.append(bar);

  if (relation === "trap") {
    const empty = el("div", "empty-box");
    empty.append(el("p", "", "易混淆不能拿來配對。換一個關係試試。"));
    const clear = el("button", "ghost-btn", "清除關係篩選");
    clear.type = "button";
    clear.addEventListener("click", () => {
      relation = "all";
      renderCards();
    });
    empty.append(clear);
    host.append(empty);
    return;
  }
  if (!game.pairs.length) {
    host.append(el("p", "empty", "這個篩選下面沒有可以配對的詞組。換一個看看。"));
    return;
  }
  if (game.done) {
    host.append(endScreen());
    return;
  }
  if (game.pairs.length < 5) host.append(el("p", "short-note", `這一組只有 ${game.pairs.length} 對`));

  const board = el("div", "board");
  board.setAttribute("role", "group");
  board.setAttribute("aria-label", "配對遊戲");
  game.tiles.forEach((tile, index) => {
    const button = el("button", "tile" + (tile.text.length > 14 ? " long" : ""));
    button.type = "button";
    button.append(el("span", "tile-text", tile.text));
    button.dataset.index = String(index);
    button.dataset.pair = String(tile.pair);
    if (tile.state === "matched") {
      button.classList.add(tile.colour === "q" ? "is-match-q" : "is-match-p");
      button.disabled = true;
      button.setAttribute("aria-disabled", "true");
      if (tile.locked) button.classList.add("is-locked");
    }
    if (game.selected === index) button.classList.add("is-selected");
    button.setAttribute("aria-pressed", String(game.selected === index));
    button.tabIndex = index === (game.focus ?? 0) ? 0 : -1;
    button.addEventListener("click", () => tapTile(index));
    button.addEventListener("focus", () => {
      game.focus = index;
    });
    board.append(button);
  });
  host.append(board);
  const note = el("p", "note is-trap game-note", game.trapNote || "");
  note.id = "game-note";
  if (!game.trapNote) note.hidden = true;
  host.append(note);
}

function tileEl(index) {
  return document.querySelector(`.tile[data-index="${index}"]`);
}

function tapTile(index) {
  if (!game || game.done || game.locked) return;
  const tile = game.tiles[index];
  if (tile.state === "matched") return;
  playSrc(tile.audio);
  if (game.selected === null) {
    game.selected = index;
    drawGame();
    tileEl(index).focus({ preventScroll: true });
    return;
  }
  if (game.selected === index) {
    game.selected = null;
    drawGame();
    return;
  }
  const first = game.selected;
  const a = game.tiles[first];
  const b = tile;
  if (a.pair >= 0 && a.pair === b.pair) {
    // correct: first-tapped takes 青, second takes 金
    a.state = "matched";
    a.colour = "q";
    b.state = "matched";
    b.colour = "p";
    game.selected = null;
    game.matched += 1;
    announce(`配對成功：${a.text} 和 ${b.text}`);
    game.locked = true;
    drawGame();
    setTimeout(() => {
      a.locked = true;
      b.locked = true;
      game.locked = false;
      if (game.matched === game.pairs.length) finishRound();
      else drawGame();
    }, 900);
    return;
  }
  // miss
  game.misses += 1;
  if (a.pair >= 0) game.pairs[a.pair].misses += 1;
  if (b.pair >= 0) game.pairs[b.pair].misses += 1;
  const trap = a.trap || b.trap;
  game.trapNote = trap && specificNote(trap) ? specificNote(trap) : "";
  game.selected = null;
    announce(trap ? `不是同一組，再試試。${(a.trap ? a : b).text} 不在 ${(a.trap ? b : a).text} 那條鏈。` : "不是同一組，再試試");
  drawGame();
  const ea = tileEl(first);
  const eb = tileEl(index);
  [ea, eb].forEach((node) => node && node.classList.add("is-miss"));
  setTimeout(() => {
    [ea, eb].forEach((node) => node && node.classList.remove("is-miss"));
  }, reducedMotion() ? 600 : 320);
  if (game.trapNote) {
    const token = (game.noteToken = (game.noteToken || 0) + 1);
    setTimeout(() => {
      if (game && game.noteToken === token) {
        game.trapNote = "";
        const note = document.getElementById("game-note");
        if (note) note.hidden = true;
      }
    }, 3000);
  }
}

function finishRound() {
  game.done = true;
  for (const pair of game.pairs) {
    const current = progress[pair.chain.id];
    if (pair.misses === 0) game.suggest[pair.chain.id] = "learned";
    else game.suggest[pair.chain.id] = current === "learned" ? "learned" : "review";
  }
  drawGame();
}

function endScreen() {
  const box = el("div", "game-end");
  const firstTry = game.pairs.filter((p) => p.misses === 0).length;
  box.append(el("h2", "end-title", "配對完成"));
  box.append(el("p", "end-sub", `一次配對成功 ${firstTry} / ${game.pairs.length} · 錯誤 ${game.misses}`));
  const list = el("ul", "end-list");
  for (const pair of game.pairs) {
    const row = el("li", "end-row");
    const words = el("span", "end-words");
    words.append(el("span", "q-ink", pair.a.text), el("span", "eq", "="), el("span", "p-ink", pair.b.text));
    row.append(words);
    row.append(el("span", "end-result", pair.misses === 0 ? "一次成功" : `錯 ${pair.misses} 次`));
    const toggles = el("div", "end-toggles");
    for (const [value, label, cls] of [["learned", "已會", "got"], ["review", "再看", "rev"]]) {
      const button = el("button", cls, label);
      button.type = "button";
      button.setAttribute("aria-pressed", String(game.suggest[pair.chain.id] === value));
      button.addEventListener("click", () => {
        if (game.suggest[pair.chain.id] === value) delete game.suggest[pair.chain.id];
        else game.suggest[pair.chain.id] = value;
        game.saved = false;
        drawGame();
      });
      toggles.append(button);
    }
    row.append(toggles);
    list.append(row);
  }
  box.append(list);
  if (game.distractors.length) {
    const traps = el("div", "end-traps");
    traps.append(el("p", "end-traps-label", "易混淆（沒有配對）"));
    const row = el("div", "trap-tiles");
    for (const d of game.distractors) {
      const tile = el("span", "tile is-distractor");
      tile.append(el("span", "tile-text", d.text), el("span", "trap-tag", "易混淆"));
      row.append(tile);
    }
    traps.append(row);
    box.append(traps);
  }
  const save = el("button", "save-btn", game.saved ? "已儲存進度" : "儲存進度");
  save.type = "button";
  save.disabled = game.saved;
  save.addEventListener("click", () => {
    for (const [id, value] of Object.entries(game.suggest)) progress[id] = value;
    saveProgress();
    renderProgress();
    game.saved = true;
    drawGame();
    announce("進度已儲存");
  });
  box.append(el("p", "save-hint", "上面是建議：一次成功建議「已會」，錯過的建議「再看」。按「儲存進度」才會寫入；已會的組不會被降級。"));
  const buttons = el("div", "end-buttons");
  const again = el("button", "ghost-btn", "再來一局");
  again.type = "button";
  again.addEventListener("click", () => {
    buildRound();
    drawGame();
  });
  const toCards = el("button", "ghost-btn", "單字卡看這幾組");
  toCards.type = "button";
  toCards.addEventListener("click", () => {
    deckFocus = game.pairs.map((p) => p.chain.id);
    deck = null;
    buildDeck();
    deck.face = 0;
    setMode("cards");
  });
  const toList = el("button", "ghost-btn", "回到清單");
  toList.type = "button";
  toList.addEventListener("click", () => setMode("list"));
  buttons.append(save, again, toCards, toList);
  box.append(buttons);
  return box;
}

function gameKey(event) {
  const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
  if (!keys.includes(event.key)) return;
  const tiles = [...document.querySelectorAll(".tile[data-index]")];
  if (!tiles.length) return;
  event.preventDefault();
  let index = tiles.indexOf(document.activeElement);
  if (index < 0) index = game.focus ?? 0;
  else {
    if (event.key === "ArrowLeft") index -= 1;
    if (event.key === "ArrowRight") index += 1;
    if (event.key === "ArrowUp") index -= 2;
    if (event.key === "ArrowDown") index += 2;
    index = Math.max(0, Math.min(tiles.length - 1, index));
  }
  game.focus = index;
  tiles.forEach((t, i) => {
    t.tabIndex = i === index ? 0 : -1;
  });
  tiles[index].focus({ preventScroll: true });
}
init();
