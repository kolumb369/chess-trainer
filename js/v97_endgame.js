function mountEndPopupDirect() {
  document.querySelectorAll(".endgame-popup").forEach((el) => el.remove());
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
  const oldElo = 500 + (state.cfg.points || 0);
  let delta = 0;
  let newElo = oldElo;

  if (isTrainer && !state.ratedDone) {
    state.ratedDone = true;
    const games = Array.isArray(state.cfg.games) ? state.cfg.games : [];
    games.unshift({
      res: outcome,
      reason: reasonText,
      opp: "Тренажер (" + LEVEL_UA[state.level] + ")",
      oppElo: currentOppElo(),
      delta: "0",
      eloAfter: oldElo,
      side: state.playerSide,
      moves: (state.matchMoves || []).slice()
    });
    state.cfg.games = games.slice(0, 12);
    saveCfg(state.cfg);
  } else if (isRated && !state.ratedDone) {
    state.ratedDone = true;
    const oppElo = isOnline ? 500 : currentOppElo();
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
    games.unshift({
      res: outcome,
      reason: reasonText,
      opp: isOnline ? (state.online.oppName || "Онлайн суперник") : LEVEL_UA[state.level],
      oppElo,
      delta: sign,
      eloAfter: newElo,
      side: state.playerSide,
      moves: (state.matchMoves || []).slice()
    });
    state.cfg.games = games.slice(0, 12);
    saveCfg(state.cfg);
  }

  const sign = delta >= 0 ? "+" + delta : String(delta);
  state.endSummary = {
    outcome,
    reason: reasonText,
    isTrainer,
    oldElo,
    deltaStr: isTrainer
      ? "Тренувальна партія — рейтинг не змінюється"
      : (!isRated ? "0 (без рейтингу)" : `${sign} Elo`),
    newElo,
    side: state.playerSide,
    moves: (state.matchMoves || []).slice()
  };
  state.status = `${outcome}: ${reasonText}`;
  state.coachText = isTrainer
    ? `${outcome}. Причина: ${reasonText}. Тренувальна партія — рейтинг не змінюється.`
    : `${outcome}. Причина: ${reasonText}. Elo: ${oldElo} → ${newElo} (${state.endSummary.deltaStr}).`;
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

function buildEndPopupEl() {
  const sum = state.endSummary;
  if (!sum) return null;
  const bn = document.createElement("div");
  bn.className = "mate-banner endgame-popup";
  bn.style.zIndex = "1200";
  bn.innerHTML =
    `<h3 class="mate-banner-title">${sum.outcome}</h3>` +
    `<p class="mate-banner-sub">Причина: ${sum.reason}</p>` +
    (sum.isTrainer
      ? `<p class="mate-banner-sub">Тренувальна партія — рейтинг не змінюється</p>`
      : `<div class="end-elo-grid"><div><span>Було</span><strong>${sum.oldElo} Elo</strong></div><div><span>Зміна</span><strong>${sum.deltaStr}</strong></div><div><span>Стало</span><strong>${sum.newElo} Elo</strong></div></div>`);
  const btns = document.createElement("div");
  btns.className = "end-btn-col";
  const bRev = mkBtn("Аналіз партії", true, () => {
    const gm = {
      res: sum.outcome,
      opp: (state.online && state.online.active) ? (state.online.oppName || "Онлайн") : (state.mode === "solo" ? "Сам із собою" : LEVEL_UA[state.level]),
      delta: sum.deltaStr,
      side: sum.side,
      moves: sum.moves.slice()
    };
    state.endSummary = null;
    document.querySelectorAll(".endgame-popup").forEach((el) => el.remove());
    openGameReview(gm, gm.moves.length);
  });
  const bReplay = mkBtn("Зіграти ще раз", false, () => {
    state.endSummary = null;
    document.querySelectorAll(".endgame-popup").forEach((el) => el.remove());
    if (state.online && state.online.active && typeof initCleanOnlineMatch === "function") {
      initCleanOnlineMatch(state.playerSide);
    } else {
      resetGame();
    }
  });
  const bMenu = mkBtn("Головне меню", false, () => {
    state.endSummary = null;
    document.querySelectorAll(".endgame-popup").forEach((el) => el.remove());
    state.drawerOpen = false;
    state.screen = "menu";
    render();
  });
  bRev.className = "mateus-item active";
  bReplay.className = "mateus-item";
  bMenu.className = "mateus-item";
  btns.appendChild(bRev);
  btns.appendChild(bReplay);
  btns.appendChild(bMenu);
  bn.appendChild(btns);
  return bn;
}
