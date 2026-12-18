const TIME_CATEGORIES = [
  {
    key: "bullet",
    title: "Пуля (Bullet)",
    presets: [
      { key: "1+0", label: "1+0 (1 хв)", sec: 60, inc: 0 },
      { key: "1+1", label: "1+1", sec: 60, inc: 1 },
      { key: "2+0", label: "2+0 (2 хв)", sec: 120, inc: 0 }
    ]
  },
  {
    key: "blitz",
    title: "Бліц (Blitz)",
    presets: [
      { key: "3+0", label: "3+0 (3 хв)", sec: 180, inc: 0 },
      { key: "3+2", label: "3+2", sec: 180, inc: 2 },
      { key: "5+0", label: "5+0 (5 хв)", sec: 300, inc: 0 }
    ]
  },
  {
    key: "rapid",
    title: "Рапід (Rapid)",
    presets: [
      { key: "10+0", label: "10+0 (10 хв)", sec: 600, inc: 0 },
      { key: "10+5", label: "10+5", sec: 600, inc: 5 },
      { key: "20+0", label: "20+0 (20 хв)", sec: 1200, inc: 0 }
    ]
  },
  {
    key: "classical",
    title: "Класика (Classical)",
    presets: [
      { key: "60+0", label: "1 год (60+0)", sec: 3600, inc: 0 },
      { key: "120+0", label: "2 год (120+0)", sec: 7200, inc: 0 },
      { key: "off", label: "Без часу", sec: 0, inc: 0 }
    ]
  }
];
const TIME_MODES = TIME_CATEGORIES.flatMap((c) => c.presets);
const PROMO_LIST = [
  ["q", "Ферзь"],
  ["r", "Тура"],
  ["b", "Слон"],
  ["n", "Кінь"]
];
function getTimePreset(key) {
  const legacy = { "3m": "3+0", "5m": "5+0", "10m": "10+0" };
  const norm = legacy[key] || key || "10+0";
  for (const cat of TIME_CATEGORIES) {
    const hit = cat.presets.find((p) => p.key === norm);
    if (hit) return { ...hit, catKey: cat.key, catTitle: cat.title };
  }
  return { key: "10+0", label: "10+0 (10 хв)", sec: 600, inc: 0, catKey: "rapid", catTitle: "Рапід (Rapid)" };
}
function getTimeSec(key) {
  return getTimePreset(key).sec;
}
function getTimeInc(key) {
  return getTimePreset(key).inc;
}
function applySelectedTimeControl() {
  const preset = getTimePreset(state.cfg && state.cfg.timeMode);
  state.cfg.timeMode = preset.key;
  state.clockW = preset.sec;
  state.clockB = preset.sec;
  state.clockStarted = false;
  state.lastTickMs = Date.now();
  return preset;
}
function addIncrementForSide(side) {
  const inc = getTimeInc(state.cfg && state.cfg.timeMode);
  if (!inc || (state.cfg && state.cfg.timeMode === "off")) return;
  if (side === "w") state.clockW = (state.clockW || 0) + inc;
  else state.clockB = (state.clockB || 0) + inc;
}
function hasMatingMaterial(grid, side) {
  const isW = side === "w";
  let minors = 0;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const ch = grid[r][c];
    if (!ch || white(ch) !== isW) continue;
    const k = ch.toLowerCase();
    if (k === "p" || k === "q" || k === "r") return true;
    if (k === "n" || k === "b") minors += 1;
  }
  return minors >= 2;
}
function buildTimePickerWidget(onSelect) {
  const wrap = document.createElement("div");
  wrap.className = "tc-picker";
  const cur = getTimePreset(state.cfg && state.cfg.timeMode);
  const badge = document.createElement("div");
  badge.className = "tc-current";
  badge.textContent = `Контроль: ${cur.catTitle} — ${cur.label}`;
  wrap.appendChild(badge);
  TIME_CATEGORIES.forEach((cat) => {
    const sec = document.createElement("div");
    sec.className = "tc-cat";
    const hd = document.createElement("div");
    hd.className = "tc-cat-title";
    hd.textContent = cat.title;
    sec.appendChild(hd);
    const row = document.createElement("div");
    row.className = "tc-row";
    cat.presets.forEach((pr) => {
      const b = mkBtn(pr.label, cur.key === pr.key, () => {
        state.cfg.timeMode = pr.key;
        applySelectedTimeControl();
        saveCfg(state.cfg);
        onSelect();
      });
      b.className = "tc-btn" + (cur.key === pr.key ? " active" : "");
      row.appendChild(b);
    });
    sec.appendChild(row);
    wrap.appendChild(sec);
  });
  return wrap;
}
function formatMoveList(moves) {
  return (moves || []).map((m) => sqName(m[0], m[1]) + sqName(m[2], m[3]));
}
function encodeFriendCard(cfg) {
  const st = cfg.stats || { wins: 0, draws: 0, losses: 0 };
  const payload = {
    name: cfg.nickname || "Гравець",
    pts: cfg.points || 0,
    w: st.wins || 0,
    d: st.draws || 0,
    l: st.losses || 0
  };
  return btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
}
function decodeFriendCard(code) {
  try {
    const obj = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
    if (!obj || typeof obj.name !== "string") return null;
    return { name: obj.name.slice(0, 20), pts: Number(obj.pts) || 0 };
  } catch (_) {
    return null;
  }
}
/* Mateus Chess v114 — сумісний getTimeSec + приховування дубля контролю часу в налаштуваннях */
if (typeof getTimeSec !== "function") {
  function getTimeSec() {
    var st = (typeof window !== "undefined" && window.state) ? window.state : {};
    if (typeof st.timeSec === "number") return st.timeSec;
    if (st.timeControl && typeof st.timeControl.minutes === "number") {
      return Math.max(0, Math.round(st.timeControl.minutes * 60));
    }
    return 120;
  }
}
if (typeof window !== "undefined" && typeof window.getTimeSec !== "function") {
  window.getTimeSec = getTimeSec;
}
if (typeof getTimeInc !== "function") {
  function getTimeInc() {
    var st = (typeof window !== "undefined" && window.state) ? window.state : {};
    if (typeof st.timeInc === "number") return st.timeInc;
    if (st.timeControl && typeof st.timeControl.increment === "number") {
      return Math.max(0, Math.round(st.timeControl.increment));
    }
    return 0;
  }
}
if (typeof window !== "undefined" && typeof window.getTimeInc !== "function") {
  window.getTimeInc = getTimeInc;
}

(function (global) {
  "use strict";

  function isSettingsScreen(el) {
    if (!el || !el.textContent) return false;
    var t = el.textContent;
    return (
      t.indexOf("ВИБІР ДОШКИ") !== -1 &&
      t.indexOf("ВИБІР ФІГУР") !== -1 &&
      t.indexOf("Назад у меню") !== -1
    );
  }

  function isTimePicker(el) {
    if (!el || !el.textContent || isSettingsScreen(el)) return false;
    var t = el.textContent;
    return (
      t.indexOf("Контроль:") !== -1 &&
      t.indexOf("Пуля (Bullet)") !== -1 &&
      t.indexOf("Бліц (Blitz)") !== -1 &&
      t.indexOf("Рапід (Rapid)") !== -1 &&
      t.indexOf("Класика (Classical)") !== -1
    );
  }

  function hideSettingsTimePicker() {
    var doc = global.document;
    if (!doc || !doc.querySelectorAll) return;
    var els = doc.querySelectorAll("div, section, fieldset, article");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!isTimePicker(el)) continue;
      var p = el.parentElement;
      while (p) {
        if (isSettingsScreen(p)) {
          el.style.display = "none";
          break;
        }
        p = p.parentElement;
      }
    }
  }

  if (global.document && typeof global.MutationObserver === "function" && global.document.documentElement) {
    new global.MutationObserver(hideSettingsTimePicker).observe(global.document.documentElement, {
      childList: true,
      subtree: true
    });
  }
  hideSettingsTimePicker();
})(window);
