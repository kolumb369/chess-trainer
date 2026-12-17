const FRESH_CASTLE = { wK: true, wQ: true, bK: true, bQ: true };
const cloneCastle = (c) => ({ wK: c.wK, wQ: c.wQ, bK: c.bK, bQ: c.bQ });

function applyCoreMove(g, m, meta) {
  const [sr, sc, tr, tc] = m;
  let p = g[sr][sc];
  const k = p.toLowerCase();
  const isEp = k === "p" && sc !== tc && !g[tr][tc] && meta && meta.ep &&
    meta.ep[0] === tr && meta.ep[1] === tc;
  if (isEp) g[sr][tc] = "";
  g[sr][sc] = "";
  if (p === "P" && tr === 0) p = "Q";
  if (p === "p" && tr === 7) p = "q";
  g[tr][tc] = p;
  if (k === "k" && Math.abs(tc - sc) === 2) {
    if (tc === 6) { g[sr][5] = g[sr][7]; g[sr][7] = ""; }
    if (tc === 2) { g[sr][3] = g[sr][0]; g[sr][0] = ""; }
  }
  if (!meta) return;
  if (p === "K") { meta.castle.wK = false; meta.castle.wQ = false; }
  if (p === "k") { meta.castle.bK = false; meta.castle.bQ = false; }
  if ((sr === 7 && sc === 7) || (tr === 7 && tc === 7)) meta.castle.wK = false;
  if ((sr === 7 && sc === 0) || (tr === 7 && tc === 0)) meta.castle.wQ = false;
  if ((sr === 0 && sc === 7) || (tr === 0 && tc === 7)) meta.castle.bK = false;
  if ((sr === 0 && sc === 0) || (tr === 0 && tc === 0)) meta.castle.bQ = false;
  meta.ep = (k === "p" && Math.abs(tr - sr) === 2) ? [(sr + tr) / 2, sc] : null;
}

function extraSpecialMoves(g, side, meta) {
  const out = [];
  const w = side === "w";
  const r = w ? 7 : 0;
  if (meta && meta.ep) {
    const [er, ec] = meta.ep;
    const pr = w ? er + 1 : er - 1;
    const pawn = w ? "P" : "p";
    for (const dc of [-1, 1]) {
      const pc = ec + dc;
      if (inside(pr, pc) && g[pr][pc] === pawn) out.push([pr, pc, er, ec]);
    }
  }
  const king = w ? "K" : "k";
  const rook = w ? "R" : "r";
  const opp = w ? "b" : "w";
  const attacked = (rr, cc) => rawMoves(g, opp).some((x) => x[2] === rr && x[3] === cc);
  if (meta && meta.castle && g[r][4] === king && !attacked(r, 4)) {
    if (meta.castle[w ? "wK" : "bK"] && g[r][7] === rook && !g[r][5] && !g[r][6] && !attacked(r, 5) && !attacked(r, 6)) {
      out.push([r, 4, r, 6]);
    }
    if (meta.castle[w ? "wQ" : "bQ"] && g[r][0] === rook && !g[r][1] && !g[r][2] && !g[r][3] && !attacked(r, 3) && !attacked(r, 2)) {
      out.push([r, 4, r, 2]);
    }
  }
  return out;
}
