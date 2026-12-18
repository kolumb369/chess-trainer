function openGameReview(gameObj, ply) {
  if (!gameObj || !Array.isArray(gameObj.moves)) return;
  const total = gameObj.moves.length;
  const target = (typeof ply === "number" && Number.isFinite(ply))
    ? Math.max(0, Math.min(Math.trunc(ply), total))
    : 0;
  const g = startGrid();
  const meta = { castle: cloneCastle(FRESH_CASTLE), ep: null, halfMoves: 0 };
  let last = null;
  for (let i = 0; i < target; i++) {
    stepPiece(g, gameObj.moves[i], meta);
    last = gameObj.moves[i];
  }
  state.reviewGame = gameObj;
  state.reviewPly = target;
  state.grid = g;
  state.lastMove = last;
  state.flipped = gameObj.side === "b";
  state.screen = "review";
  render();
}
