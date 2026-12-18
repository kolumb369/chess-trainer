function buildEvalBarEl(grid) {
  const cp = typeof evaluatePos === "function" ? evaluatePos(grid, "w") : 0;
  const clamped = Math.max(-900, Math.min(900, cp));
  const wPct = Math.round(50 + 46 * Math.tanh(clamped / 320));
  const pawns = (cp / 100).toFixed(1);
  const label = cp > 0 ? "+" + pawns : pawns;
  const bar = document.createElement("div");
  bar.className = "eval-bar";
  bar.innerHTML = `<div class="eval-white" style="width:${wPct}%"></div><div class="eval-black"></div><span class="eval-num">${label}</span>`;
  return bar;
}

function checkMistakeBeforeBot(prevGrid, prevMeta, side, playedMove) {
  if (state.mode === "solo" || typeof chooseBestEngineMove !== "function") return null;
  const opp = side === "w" ? "b" : "w";
  const best = chooseBestEngineMove(prevGrid, side, "fast", state.seenPos);
  if (!best) return null;
  const pUci = sqName(playedMove[0], playedMove[1]) + sqName(playedMove[2], playedMove[3]);
  const bUci = sqName(best[0], best[1]) + sqName(best[2], best[3]);
  if (pUci === bUci) return null;
  const gBest = copyG(prevGrid);
  stepPiece(gBest, best, { castle: cloneCastle(prevMeta.castle), ep: prevMeta.ep });
  const bestVal = -quiesce(gBest, opp, -99999, 99999, 1);
  const playedVal = -quiesce(state.grid, opp, -99999, 99999, 1);
  const drop = bestVal - playedVal;
  if (drop < 120) return null;
  return {
    playedUci: pUci,
    bestUci: bUci,
    dropPawns: (drop / 100).toFixed(1),
    mv: playedMove
  };
}
