const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const isWhite = (p) => p && p === p.toUpperCase();
const inBox = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const cloneGrid = (g) => g.map((row) => row.slice());

function makeMove(g, m) {
  const [sr, sc, tr, tc] = m;
  const p = g[sr][sc];
  g[tr][tc] = p;
  g[sr][sc] = "";
  if (p === "P" && tr === 0) g[tr][tc] = "Q";
  if (p === "p" && tr === 7) g[tr][tc] = "q";
  if (p.toLowerCase() === "k" && Math.abs(tc - sc) === 2) {
    if (tc === 6) { g[sr][5] = g[sr][7]; g[sr][7] = ""; }
    if (tc === 2) { g[sr][3] = g[sr][0]; g[sr][0] = ""; }
  }
}

function pseudoMoves(grid, wantWhite) {
  const out = [];
  const slide = (r, c, dirs) => {
    for (const [dr, dc] of dirs) {
      let [nr, nc] = [r + dr, c + dc];
      while (inBox(nr, nc)) {
        const t = grid[nr][nc];
        if (!t) out.push([r, c, nr, nc, ""]);
        else { if (isWhite(t) !== wantWhite) out.push([r, c, nr, nc, t]); break; }
        nr += dr; nc += dc;
      }
    }
  };
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = grid[r][c];
    if (!p || isWhite(p) !== wantWhite) continue;
    const k = p.toLowerCase();
    if (k === "p") {
      const d = wantWhite ? -1 : 1, st = wantWhite ? 6 : 1;
      if (inBox(r + d, c) && !grid[r + d][c]) {
        out.push([r, c, r + d, c, ""]);
        if (r === st && !grid[r + 2 * d][c]) out.push([r, c, r + 2 * d, c, ""]);
      }
      for (const dc of [-1, 1]) {
        const t = inBox(r + d, c + dc) ? grid[r + d][c + dc] : "";
        if (t && isWhite(t) !== wantWhite) out.push([r, c, r + d, c + dc, t]);
      }
    } else if (k === "n") {
      for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
        const [nr, nc] = [r + dr, c + dc];
        if (inBox(nr, nc) && (!grid[nr][nc] || isWhite(grid[nr][nc]) !== wantWhite)) {
          out.push([r, c, nr, nc, grid[nr][nc] || ""]);
        }
      }
    } else if (k === "b") slide(r, c, [[-1,-1],[-1,1],[1,-1],[1,1]]);
    else if (k === "r") slide(r, c, [[-1,0],[1,0],[0,-1],[0,1]]);
    else if (k === "q") slide(r, c, [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]]);
    else if (k === "k") {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const [nr, nc] = [r + dr, c + dc];
        if (inBox(nr, nc) && (!grid[nr][nc] || isWhite(grid[nr][nc]) !== wantWhite)) {
          out.push([r, c, nr, nc, grid[nr][nc] || ""]);
        }
      }
    }
  }
  return out;
}
function inCheck(grid, wantWhite) {
  const king = wantWhite ? "K" : "k";
  let kr = -1, kc = -1;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    if (grid[r][c] === king) { kr = r; kc = c; }
  }
  if (kr < 0) return true;
  return pseudoMoves(grid, !wantWhite).some((m) => m[2] === kr && m[3] === kc);
}

function legalMoves(grid, wantWhite) {
  const list = pseudoMoves(grid, wantWhite);
  const home = wantWhite ? 7 : 0;
  const king = wantWhite ? "K" : "k";
  const rook = wantWhite ? "R" : "r";
  if (grid[home][4] === king && !inCheck(grid, wantWhite)) {
    if (!grid[home][5] && !grid[home][6] && grid[home][7] === rook) {
      const g1 = cloneGrid(grid); makeMove(g1, [home, 4, home, 5, ""]);
      if (!inCheck(g1, wantWhite)) list.push([home, 4, home, 6, ""]);
    }
    if (!grid[home][3] && !grid[home][2] && !grid[home][1] && grid[home][0] === rook) {
      const g1 = cloneGrid(grid); makeMove(g1, [home, 4, home, 3, ""]);
      if (!inCheck(g1, wantWhite)) list.push([home, 4, home, 2, ""]);
    }
  }
  return list.filter((m) => {
    const copy = cloneGrid(grid);
    makeMove(copy, m);
    return !inCheck(copy, wantWhite);
  });
}

function evalBoard(grid, wantWhite) {
  let s = 0;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = grid[r][c];
    if (!p) continue;
    const v = VAL[p.toLowerCase()] + (7 - Math.abs(r - 3.5) - Math.abs(c - 3.5)) * 0.05;
    s += isWhite(p) === wantWhite ? v : -v;
  }
  return s;
}

function pickBotReply(grid, wantWhite, level) {
  const list = legalMoves(grid, wantWhite);
  if (!list.length) return null;
  if (level === "easy") {
    const chosen = list[Math.floor(Math.random() * Math.min(list.length, 6))];
    const uci = "abcdefgh"[chosen[1]] + (8 - chosen[0]) + "abcdefgh"[chosen[3]] + (8 - chosen[2]);
    return { uci, explain: "Новачок: спокійний легальний хід на " + uci.slice(2, 4) + "." };
  }
  let best = list[0], bestScore = -9999;
  for (const m of list) {
    const g1 = cloneGrid(grid);
    makeMove(g1, m);
    let score = evalBoard(g1, wantWhite);
    if (level === "hard") {
      const opp = legalMoves(g1, !wantWhite);
      let worst = 9999;
      for (const om of opp) {
        const g2 = cloneGrid(g1);
        makeMove(g2, om);
        const sc = evalBoard(g2, wantWhite);
        if (sc < worst) worst = sc;
      }
      score = opp.length ? worst : 500;
    }
    if (score > bestScore) { bestScore = score; best = m; }
  }
  const uci = "abcdefgh"[best[1]] + (8 - best[0]) + "abcdefgh"[best[3]] + (8 - best[2]);
  const tag = level === "hard" ? "Сильний (2 півходи)" : "Середній";
  const explain = best[4]
    ? tag + ": забирає фігуру на " + uci.slice(2, 4) + "."
    : tag + ": покращує позицію та контроль центру на " + uci.slice(2, 4) + ".";
  return { uci, explain };
}
