const I18N_MAP_EN = {
  "Головна": "Home",
  "Грати": "Play",
  "Тренування": "Trainer",
  "Сам із собою": "Pass & Play",
  "Онлайн пошук": "Online Match",
  "Дебюти": "Openings",
  "Рейтинг": "Rating",
  "Налаштування": "Settings",
  "Назад у меню": "Back to Menu",
  "Назад до партії": "Back to Game",
  "Здатися": "Resign",
  "Нічия": "Draw",
  "Повернути": "Undo",
  "Підказка": "Hint",
  "Аналіз": "Analysis",
  "Аналіз партії": "Game Analysis",
  "Реванш": "Rematch",
  "Нова гра": "New Game",
  "Меню": "Menu",
  "Заново": "Restart",
  "Закрити меню ✕": "Close Menu ✕",
  "Створити кімнату (білі)": "Create Room (White)",
  "Приєднатися за кодом (чорні)": "Join by Code (Black)",
  "До рейтингу": "To Rating",
  "‹ Назад": "‹ Prev",
  "Вперед ›": "Next ›"
};

function getAppLang() {
  return (typeof state !== "undefined" && state.cfg && state.cfg.lang === "en") ? "en" : "uk";
}

function setAppLang(lang) {
  if (typeof state === "undefined" || !state.cfg) return;
  state.cfg.lang = lang === "en" ? "en" : "uk";
  if (typeof saveCfg === "function") saveCfg(state.cfg);
  if (typeof render === "function") render();
}

function translateUiText(txt) {
  if (!txt || getAppLang() !== "en") return txt;
  const trimmed = String(txt).trim();
  if (I18N_MAP_EN[trimmed]) return I18N_MAP_EN[trimmed];
  return String(txt)
    .replace(/^Звук: Увімкнено$/, "Sound: On")
    .replace(/^Звук: Вимкнено$/, "Sound: Off")
    .replace(/^Координати a–h \/ 1–8: Так$/, "Coordinates a–h / 1–8: Yes")
    .replace(/^Координати a–h \/ 1–8: Ні$/, "Coordinates a–h / 1–8: No")
    .replace(/^Автопідказки в тренажері: Так$/, "Auto-hints in Trainer: Yes")
    .replace(/^Автопідказки в тренажері: Ні$/, "Auto-hints in Trainer: No")
    .replace(/^Графіка: Висока \(3D \+ анімації\)$/, "Graphics: High")
    .replace(/^Графіка: Економна$/, "Graphics: Low");
}

function applyDomTranslations() {
  if (typeof document === "undefined") return;
  document.documentElement.lang = getAppLang();
  if (getAppLang() !== "en") return;
  document.querySelectorAll("button, .menu-title, .mateus-item span").forEach((el) => {
    if (el.children.length === 0 && el.textContent) {
      const next = translateUiText(el.textContent);
      if (next !== el.textContent) el.textContent = next;
    }
  });
}

function mountMenuLangSwitch() {
  document.querySelectorAll(".menu-lang-bar").forEach((el) => el.remove());
  if (typeof state === "undefined" || state.screen !== "menu") return;
  const host = document.querySelector(".menu-card.menu-bg .mateus-list") || document.querySelector(".menu-card.menu-bg");
  if (!host) return;
  const cur = getAppLang();
  const bar = document.createElement("div");
  bar.className = "menu-lang-bar";
  bar.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%;margin-top:4px;";
  [["uk", "Українська"], ["en", "English"]].forEach(([code, label]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "mateus-item" + (cur === code ? " active" : "");
    b.style.cssText = "height:34px;font-size:13px;padding:0 10px;justify-content:center;";
    b.textContent = label;
    b.onclick = () => setAppLang(code);
    bar.appendChild(b);
  });
  host.appendChild(bar);
}

if (typeof render === "function" && typeof _origRenderI18n !== "function") {
  var _origRenderI18n = render;
  render = function () {
    const out = _origRenderI18n.apply(this, arguments);
    mountMenuLangSwitch();
    applyDomTranslations();
    return out;
  };
}
