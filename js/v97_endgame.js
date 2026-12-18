function fmtDurationSec(totalSec) {
  const s = Math.max(0, Math.round(totalSec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function getMatchDurationSec() {
  const modeKey = (state.cfg && state.cfg.timeMode) || "10+0";
  if (modeKey !== "off" && typeof getTimeSec === "function") {
    const startSec = getTimeSec(modeKey);
    const inc = typeof getTimeInc === "function" ? getTimeInc(modeKey) : 0;
    const plies = (state.matchMoves || []).length;
    const spent = (startSec * 2 + plies * inc) - ((state.clockW || 0) + (state.clockB || 0));
    if (spent > 0) return spent;
  }
  return state.matchStartMs ? (Date.now() - state.matchStartMs) / 1000 : 0;
}
function closeEndPopupOnly() {
  document.querySelectorAll(".pgm-backdrop").forEach((el) => el.remove());
}
function mountEndPopupDirect() {
  if (!state.endSummary || state.endPopupShown) return;
  state.endPopupShown = true;
  closeEndPopupOnly();
  const pop = buildEndPopupEl();
  if (pop) document.body.appendChild(pop);
}
function finishMatchWithReason(score, reasonText) {
  if (state.gameOver && state.endSummary) {
    mountEndPopupDirect();
    return state.endSummary;
  }
  state.gameOver = true;
  state.busy = false;
  state.selected = null;
  state.mistakeChoice = null;
  state.pendingPromo = null;
  const isOnline = Boolean(state.online && state.online.active);
  const isTrainer = state.mode === "trainer" && !isOnline;
  const isRated = isOnline || (state.mode !== "solo" && state.mode !== "trainer");
  const outcome = score === 1 ? "ПЕРЕМОГА" : score === 0 ? "ПОРАЗКА" : "НІЧИЯ";
  const variant = score === 1 ? "victory" : score === 0 ? "defeat" : "draw";
  const oldElo = 500 + (state.cfg.points || 0);
  const oppElo = isOnline ? 500 : (typeof currentOppElo === "function" ? currentOppElo() : 600);
  const myName = state.cfg.nickname || "Ви";
  const oppName = isOnline ? (state.online.oppName || "Онлайн суперник") : (state.mode === "solo" ? "Другий гравець" : `${MODE_UA[state.mode]}: ${LEVEL_UA[state.level]}`);
  const movesCopy = (state.matchMoves || []).slice();
  const fullMoves = Math.ceil(movesCopy.length / 2);
  const durationStr = fmtDurationSec(getMatchDurationSec());
  let delta = 0;
  let newElo = oldElo;
  if (isTrainer && !state.ratedDone) {
    state.ratedDone = true;
    const games = Array.isArray(state.cfg.games) ? state.cfg.games : [];
    games.unshift({ res: outcome, reason: reasonText, opp: "Тренажер (" + LEVEL_UA[state.level] + ")", oppElo, delta: "0", eloAfter: oldElo, duration: durationStr, side: state.playerSide, moves: movesCopy });
    state.cfg.games = games.slice(0, 12);
    saveCfg(state.cfg);
  } else if (isRated && !state.ratedDone) {
    state.ratedDone = true;
    delta = calcEloDelta(oldElo, oppElo, score, 32);
    const nextPts = Math.max(-400, (state.cfg.points || 0) + delta);
    state.cfg.points = nextPts;
    newElo = 500 + nextPts;
    const st = state.cfg.stats || { wins: 0, draws: 0, losses: 0 };
    if (score === 1) st.wins += 1;
    else if (score === 0.5) st.draws += 1;
    else st.losses += 1;
    state.cfg.stats = st;
    const sign = delta >= 0 ? "+" + delta : String(delta);
    const games = Array.isArray(state.cfg.games) ? state.cfg.games : [];
    games.unshift({ res: outcome, reason: reasonText, opp: oppName, oppElo, delta: sign, eloAfter: newElo, duration: durationStr, side: state.playerSide, moves: movesCopy });
    state.cfg.games = games.slice(0, 12);
    saveCfg(state.cfg);
  }
  const sign = delta >= 0 ? "+" + delta : String(delta);
  state.endPopupShown = false;
  state.endSummary = {
    outcome, variant, reason: reasonText, isTrainer,
    myName, oppName, myAvatar: "assets/avatar-main.png", oppAvatar: "assets/pieces/bQ.png",
    oldElo, newElo, oppElo,
    deltaStr: isTrainer ? "Тренувальна партія — рейтинг не змінюється" : (!isRated ? "0 Elo" : `${sign} Elo`),
    durationStr, fullMoves, plies: movesCopy.length, side: state.playerSide, moves: movesCopy
  };
  state.status = `${outcome}: ${reasonText}`;
  state.coachText = isTrainer ? `${outcome}. Причина: ${reasonText}. Тренувальна партія — рейтинг не змінюється.` : `${outcome}. Причина: ${reasonText}. Рейтинг: ${oldElo} → ${newElo} (${state.endSummary.deltaStr}).`;
  mountEndPopupDirect();
  return state.endSummary;
}
function checkAutoDrawConditions() {
  if (state.gameOver) return false;
  if (!hasMatingMaterial(state.grid, "w") && !hasMatingMaterial(state.grid, "b")) {
    finishMatchWithReason(0.5, "Недостатньо матеріалу для мату");
    return true;
  }
  const key = posKey(state.grid, state.turn);
  if (state.seenPos && (state.seenPos[key] || 0) >= 3) {
    finishMatchWithReason(0.5, "Триразове повторення позиції");
    return true;
  }
  if ((state.halfMoves || 0) >= 100) {
    finishMatchWithReason(0.5, "Правило 50 ходів");
    return true;
  }
  return false;
}
function openSummaryReview(startPly) {
  const sum = state.endSummary;
  if (!sum) return;
  const gm = { res: sum.outcome, opp: sum.oppName, delta: sum.deltaStr, side: sum.side, moves: sum.moves.slice() };
  closeEndPopupOnly();
  openGameReview(gm, startPly);
}
function buildEndPopupEl() {
  const sum = state.endSummary;
  if (!sum) return null;
  const backdrop = document.createElement("div");
  backdrop.className = "pgm-backdrop";
  const modal = document.createElement("div");
  modal.className = `pgm-modal pgm-${sum.variant}`;
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.innerHTML = `<h3 class="pgm-title">${sum.outcome}</h3><p class="pgm-reason">Причина: ${sum.reason}</p><div class="pgm-players"><div class="pgm-player"><img src="${sum.myAvatar}" alt=""><strong>${sum.myName}</strong><span>${sum.isTrainer ? `${sum.oldElo} Elo` : `${sum.oldElo} → ${sum.newElo} Elo`}</span></div><div class="pgm-vs">проти</div><div class="pgm-player"><img src="${sum.oppAvatar}" alt=""><strong>${sum.oppName}</strong><span>≈ ${sum.oppElo} Elo</span></div></div><div class="pgm-meta"><span>Зміна рейтингу: <strong>${sum.deltaStr}</strong></span><span>Тривалість: <strong>${sum.durationStr}</strong></span><span>Ходів: <strong>${sum.fullMoves}</strong> (${sum.plies})</span></div>`;
  const actions = document.createElement("div");
  actions.className = "pgm-actions";
  const bRematch = mkBtn("Реванш", true, () => {
    state.endSummary = null;
    state.endPopupShown = false;
    closeEndPopupOnly();
    if (state.online && state.online.active && typeof initCleanOnlineMatch === "function") initCleanOnlineMatch(state.playerSide === "w" ? "b" : "w");
    else resetGame();
  });
  const bNew = mkBtn("Нова гра", false, () => {
    state.endSummary = null;
    state.endPopupShown = false;
    closeEndPopupOnly();
    if (state.online && state.online.active && typeof closeOnlineRoom === "function") closeOnlineRoom();
    resetGame();
  });
  const bAnalysis = mkBtn("Аналіз", false, () => openSummaryReview(0));
  const bMenu = mkBtn("Меню", false, () => {
    state.endSummary = null;
    state.endPopupShown = false;
    closeEndPopupOnly();
    if (state.online && state.online.active && typeof closeOnlineRoom === "function") closeOnlineRoom();
    state.drawerOpen = false;
    state.screen = "menu";
    render();
  });
  bRematch.className = "mateus-item active";
  [bNew, bAnalysis, bMenu].forEach((b) => { b.className = "mateus-item"; });
  [bRematch, bNew, bAnalysis, bMenu].forEach((b) => actions.appendChild(b));
  modal.appendChild(actions);
  backdrop.appendChild(modal);
  return backdrop;
}
