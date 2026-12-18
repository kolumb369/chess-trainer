function fmtClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`
    : `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function syncClockDom() {
  if (typeof state === "undefined" || typeof getTimeSec !== "function") return;
  const modeKey = (state.cfg && state.cfg.timeMode) || "10+0";
  const isOff = modeKey === "off";
  if (!state.clockStarted) {
    const presetSec = getTimeSec(modeKey);
    if (state.clockW !== presetSec || state.clockB !== presetSec) {
      state.clockW = presetSec;
      state.clockB = presetSec;
    }
    state.lastTickMs = Date.now();
  } else if (state.screen === "game" && !state.gameOver && !isOff) {
    const now = Date.now();
    if (state.lastTickMs) {
      const dt = (now - state.lastTickMs) / 1000;
      if (dt > 0 && dt < 5) {
        if (state.turn === "w") state.clockW = Math.max(0, state.clockW - dt);
        else state.clockB = Math.max(0, state.clockB - dt);
        if (state.clockW <= 0 || state.clockB <= 0) {
          const lostSide = state.clockW <= 0 ? "w" : "b";
          const winSide = lostSide === "w" ? "b" : "w";
          if (!hasMatingMaterial(state.grid, winSide)) {
            finishMatchWithReason(0.5, "Недостатньо матеріалу для мату");
          } else {
            const won = winSide === state.playerSide;
            finishMatchWithReason(state.mode === "solo" ? 0.5 : (won ? 1 : 0), "Закінчився час");
          }
          render();
          return;
        }
      }
    }
    state.lastTickMs = now;
  } else {
    state.lastTickMs = Date.now();
  }
  const oppSide = state.playerSide === "w" ? "b" : "w";
  const oppEl = document.getElementById("clock-opp");
  const meEl = document.getElementById("clock-me");
  if (oppEl) {
    oppEl.style.display = isOff ? "none" : "";
    if (!isOff) oppEl.textContent = "⏱ " + fmtClock(oppSide === "w" ? state.clockW : state.clockB);
  }
  if (meEl) {
    meEl.style.display = isOff ? "none" : "";
    if (!isOff) meEl.textContent = "⏱ " + fmtClock(state.playerSide === "w" ? state.clockW : state.clockB);
  }
}

if (!window.__mateusClock) {
  window.__mateusClock = setInterval(syncClockDom, 500);
}
