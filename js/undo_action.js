function handleUndoMove() {
  if (typeof state === "undefined" || !Array.isArray(state.history) || !state.history.length) return;
  const hadArrows = Boolean(
    state.hintMove ||
    (state.threatMoves && state.threatMoves.length) ||
    (state.altMoves && state.altMoves.length) ||
    state.advisor
  );
  const s = state.history.pop();
  state.grid = s.grid;
  state.turn = s.turn;
  state.lastMove = s.lastMove;
  state.castle = s.castle || cloneCastle(FRESH_CASTLE);
  state.ep = s.ep || null;
  state.playerPly = s.playerPly || 0;
  state.botPly = s.botPly || 0;
  if (Array.isArray(state.matchMoves) && state.matchMoves.length) {
    state.matchMoves.pop();
  }
  state.gameOver = false;
  state.endSummary = null;
  state.mistakeChoice = null;
  state.pendingPromo = null;
  state.confirmAct = null;
  state.busy = false;
  state.selected = null;

  if (state.mode === "trainer" && typeof refreshTrainerAdvisor === "function") {
    refreshTrainerAdvisor();
  } else if (hadArrows && typeof computeTrainerOptions === "function") {
    const ply = (state.matchMoves || []).length;
    const pack = computeTrainerOptions(state.grid, state, state.turn, ply, state.seenPos);
    state.advisor = pack;
    state.advisorIdx = 0;
    state.hintMove = pack.options[0] ? pack.options[0].move : null;
    state.altMoves = pack.options.slice(1).map((o) => o.move);
    state.threatMoves = pack.threats.map((t) => t.m);
    if (typeof buildAdvisorExplanation === "function" && pack.options.length) {
      state.coachText = buildAdvisorExplanation(pack, 0);
    }
  } else {
    state.hintMove = null;
    state.threatMoves = [];
    state.altMoves = [];
    state.advisor = null;
  }
  render();
}
