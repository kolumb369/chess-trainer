const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const isWhite = (p) => p && p === p.toUpperCase();
const inBox = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

function botMoves(grid, wantWhite) {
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
      const d = wantWhite ? -1 : 1;
      const st = wantWhite ? 6 : 1;
      if (inBox(r + d, c) && !grid[r + d][c]) {
        out.push([r, c, r + d, c, ""]);
        if (r === st && !grid[r + 2 * d][c]) out.push([r, c, r + 2 * d, c, ""]);
      }
      for (const dc of [-1, 1]) {
        if (inBox(r + d, c + dc) && grid[r + d][c + dc] && isWhite(grid[r + d][c + dc]) !== wantWhite) {
          out.push([r, c, r + d, c + dc, grid[r + d][c + dc]]);
        }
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
function pickBotReply(grid, wantWhite) {
  const list = botMoves(grid, wantWhite);
  if (!list.length) return null;
  let best = null;
  let bestScore = -999;
  for (const m of list) {
    const [sr, sc, tr, tc, cap] = m;
    const p = grid[sr][sc].toLowerCase();
    let score = cap ? VAL[cap.toLowerCase()] * 10 : 0;
    const centerDist = Math.abs(tr - 3.5) + Math.abs(tc - 3.5);
    score += (7 - centerDist) * 0.4;
    if ((p === "n" || p === "b") && (sr === 0 || sr === 7)) score += 1.4;
    if (p === "q" && (sr === 0 || sr === 7)) score -= 0.8;
    if (score > bestScore) { bestScore = score; best = m; }
  }
  const [sr, sc, tr, tc, cap] = best;
  const uci = "abcdefgh"[sc] + (8 - sr) + "abcdefgh"[tc] + (8 - tr);
  const to = uci.slice(2, 4);
  const explain = cap
    ? "Бот забирає фігуру на " + to + ", покращуючи матеріал."
    : "Бот переводить фігуру на " + to + " для контролю центру й розвитку.";
  return { uci, explain };
}
