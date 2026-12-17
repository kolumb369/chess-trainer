const GLYPH = {
  K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
  k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟"
};
const state = {
  version: "v18", lastBot: null,
  grid: [],
  turn: "w",
  selected: null,
  status: "Версія v18: твій хід (білі)"
};
const inside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const white = (p) => p !== "" && p === p.toUpperCase();
const copyG = (g) => g.map((row) => row.slice());
const sqName = (r, c) => "abcdefgh"[c] + (8 - r);

function startGrid() {
  return [
    ["r","n","b","q","k","b","n","r"],
    ["p","p","p","p","p","p","p","p"],
    ["","","","","","","",""],
    ["","","","","","","",""],
    ["","","","","","","",""],
    ["","","","","","","",""],
    ["P","P","P","P","P","P","P","P"],
    ["R","N","B","Q","K","B","N","R"]
  ];
}
function stepPiece(g, m) {
  const [sr, sc, tr, tc] = m;
  let p = g[sr][sc];
  g[sr][sc] = "";
  if (p === "P" && tr === 0) p = "Q";
  if (p === "p" && tr === 7) p = "q";
  g[tr][tc] = p;
}
function rawMoves(g, side) {
  const w = side === "w", out = [];
  const slide = (r, c, dirs) => {
    for (const [dr, dc] of dirs) {
      let nr = r + dr, nc = c + dc;
      while (inside(nr, nc)) {
        const t = g[nr][nc];
        if (!t) out.push([r, c, nr, nc]);
        else { if (white(t) !== w) out.push([r, c, nr, nc]); break; }
        nr += dr; nc += dc;
      }
    }
  };
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = g[r][c];
    if (!p || white(p) !== w) continue;
    const k = p.toLowerCase();
    if (k === "p") {
      const d = w ? -1 : 1, home = w ? 6 : 1;
      if (inside(r + d, c) && !g[r + d][c]) {
        out.push([r, c, r + d, c]);
        if (r === home && !g[r + 2 * d][c]) out.push([r, c, r + 2 * d, c]);
      }
      for (const dc of [-1, 1]) {
        const nr = r + d, nc = c + dc;
        if (inside(nr, nc) && g[nr][nc] && white(g[nr][nc]) !== w) out.push([r, c, nr, nc]);
      }
    } else if (k === "n") {
      for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
        const nr = r + dr, nc = c + dc;
        if (inside(nr, nc) && (!g[nr][nc] || white(g[nr][nc]) !== w)) out.push([r, c, nr, nc]);
      }
    } else if (k === "b") slide(r, c, [[-1,-1],[-1,1],[1,-1],[1,1]]);
    else if (k === "r") slide(r, c, [[-1,0],[1,0],[0,-1],[0,1]]);
    else if (k === "q") slide(r, c, [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]]);
    else if (k === "k") {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = r + dr, nc = c + dc;
        if (inside(nr, nc) && (!g[nr][nc] || white(g[nr][nc]) !== w)) out.push([r, c, nr, nc]);
      }
    }
  }
  return out;
}
function kingInCheck(g, side) {
  const king = side === "w" ? "K" : "k";
  const opp = side === "w" ? "b" : "w";
  let kr = -1, kc = -1;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    if (g[r][c] === king) { kr = r; kc = c; }
  }
  return kr < 0 || rawMoves(g, opp).some((m) => m[2] === kr && m[3] === kc);
}
function validMoves(g, side) {
  return rawMoves(g, side).filter((m) => {
    const cg = copyG(g);
    stepPiece(cg, m);
    return !kingInCheck(cg, side);
  });
}
function botBlackMove() {
  const list = validMoves(state.grid, "b");
  if (!list.length) return null;
  const val = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
  let best = list[0], bestSc = -999;
  for (const m of list) {
    const cap = state.grid[m[2]][m[3]];
    let sc = cap ? val[cap.toLowerCase()] * 10 : 0;
    sc += (7 - Math.abs(m[2] - 3.5) - Math.abs(m[3] - 3.5)) * 0.3;
    if (sc > bestSc) { bestSc = sc; best = m; }
  }
  stepPiece(state.grid, best);
  state.lastBot = best;
  return sqName(best[0], best[1]) + sqName(best[2], best[3]);
}
function onTap(r, c) {
  const w = state.turn === "w";
  const cell = state.grid[r][c];
  if (!state.selected) {
    if (cell && white(cell) === w) { state.selected = [r, c]; render(); }
    else { state.status = state.version + ": зараз хід " + (w ? "білих" : "чорних"); render(); }
    return;
  }
  const [sr, sc] = state.selected;
  state.selected = null;
  if (cell && white(cell) === w) {
    if (sr !== r || sc !== c) state.selected = [r, c];
    render();
    return;
  }
  const ok = validMoves(state.grid, state.turn).some(
    (m) => m[0] === sr && m[1] === sc && m[2] === r && m[3] === c
  );
  if (!ok) {
    state.status = state.version + ": ЗАБОРОНЕНО " + sqName(sr, sc) + " -> " + sqName(r, c);
    render();
    return;
  }
  stepPiece(state.grid, [sr, sc, r, c]);
  const myMove = sqName(sr, sc) + sqName(r, c);
  const reply = botBlackMove();
  state.turn = "w";
  const left = validMoves(state.grid, "w").length;
  state.status = state.version + ": ти " + myMove +
    (reply ? " | чорні " + reply : (kingInCheck(state.grid, "b") ? " | МАТ!" : " | ПАТ!")) +
    (reply && !left ? (kingInCheck(state.grid, "w") ? " | ТОБІ МАТ!" : " | ПАТ!") : "");
  render();
}
function render() {
  const root = document.getElementById("app");
  root.innerHTML = `<p>${state.status}</p>`;
  const dots = state.selected
    ? validMoves(state.grid, state.turn).filter((m) => m[0] === state.selected[0] && m[1] === state.selected[1])
    : [];
  const board = document.createElement("div");
  board.className = "board theme-classic";
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const sq = document.createElement("div");
    const sel = state.selected && state.selected[0] === r && state.selected[1] === c;
    const dot = dots.some((m) => m[2] === r && m[3] === c);
    const lm = state.lastBot && ((state.lastBot[0] === r && state.lastBot[1] === c) || (state.lastBot[2] === r && state.lastBot[3] === c));
    sq.className = "sq " + ((r + c) % 2 ? "dark" : "light") + (sel ? " sel" : "") + (dot ? " dot" : "") + (lm ? " last" : "");
    sq.textContent = GLYPH[state.grid[r][c]] || "";
    sq.onclick = () => onTap(r, c);
    board.appendChild(sq);
  }
  root.appendChild(board);
}
state.grid = startGrid();
render();
