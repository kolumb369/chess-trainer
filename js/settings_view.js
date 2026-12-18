function renderSettingsCard(card) {
  card.innerHTML = `<h2 class="menu-title">Налаштування</h2>`;
  const lbl = document.createElement("label");
  lbl.className = "menu-label";
  lbl.textContent = "Нікнейм";
  const inp = document.createElement("input");
  inp.className = "menu-input";
  inp.maxLength = 20;
  inp.value = state.cfg.nickname;
  inp.oninput = () => {
    state.cfg.nickname = inp.value.trim() || "Гравець";
    saveCfg(state.cfg);
  };
  lbl.appendChild(inp);
  card.appendChild(lbl);

  const addOpt = (txt, act, fn) => {
    const b = mkBtn(txt, act, fn);
    b.className = "mateus-item" + (act ? " active" : "");
    card.appendChild(b);
  };
  addOpt("Звук: " + (state.cfg.sound ? "Увімкнено" : "Вимкнено"), state.cfg.sound, () => {
    state.cfg.sound = !state.cfg.sound;
    saveCfg(state.cfg);
    render();
  });
  addOpt("Графіка: " + (state.cfg.graphics === "high" ? "Висока (3D + анімації)" : "Економна"), state.cfg.graphics === "high", () => {
    state.cfg.graphics = state.cfg.graphics === "high" ? "low" : "high";
    saveCfg(state.cfg);
    render();
  });
  addOpt("Координати a–h / 1–8: " + (state.cfg.coords ? "Так" : "Ні"), state.cfg.coords, () => {
    state.cfg.coords = !state.cfg.coords;
    saveCfg(state.cfg);
    render();
  });
  addOpt("Автопідказки в тренажері: " + (state.cfg.autoHint ? "Так" : "Ні"), state.cfg.autoHint, () => {
    state.cfg.autoHint = !state.cfg.autoHint;
    saveCfg(state.cfg);
    render();
  });
  const backLbl = state.prevScreen === "game" ? "Назад до партії" : "Назад у меню";
  addOpt(backLbl, true, () => {
    state.screen = state.prevScreen || "menu";
    render();
  });
}
