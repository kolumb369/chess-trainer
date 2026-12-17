const GLYPH = {
  K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
  k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟"
};
const state = {
  lessons: [],
  idx: 0,
  grid: [],
  selected: null,
  status: "Завантаження...",
  score: 0
};
function parseFen(fen) {
  return fen.split(" ")[0].split("/").map((row) => {
    const out = [];
    for (const ch of row) {
      if (/\d/.test(ch)) out.push(...Array(Number(ch)).fill(""));
      else out.push(ch);
    }
    return out;
  });
}
function coord(r, c) {
  return "abcdefgh"[c] + (8 - r);
}
function loadLesson(i) {
  state.idx = (i + state.lessons.length) % state.lessons.length;
  state.grid = parseFen(state.lessons[state.idx].fen);
  state.selected = null;
  state.status = "Зроби найкращий хід";
  render();
}
function onTap(r, c) {
  if (!state.selected) {
    if (state.grid[r][c]) {
      state.selected = [r, c];
      render();
    }
    return;
  }
  const [sr, sc] = state.selected;
  const move = coord(sr, sc) + coord(r, c);
  const cur = state.lessons[state.idx];
  state.selected = null;
  if (move === cur.best) {
    state.grid[r][c] = state.grid[sr][sc];
    state.grid[sr][sc] = "";
    state.score += 1;
    state.status = "Правильно! " + cur.explain;
  } else {
    state.status = "Не той хід (" + move + "). Підказка: " + cur.hint;
  }
  render();
}
function render() {
  const root = document.getElementById("app");
  const cur = state.lessons[state.idx];
  if (!cur) { root.textContent = state.status; return; }
  root.innerHTML = `<h3>${cur.title}</h3><p>Бали: ${state.score}</p>`;
  const board = document.createElement("div");
  board.className = "board";
  state.grid.forEach((row, r) => row.forEach((p, c) => {
    const sq = document.createElement("div");
    const isSel = state.selected && state.selected[0] === r && state.selected[1] === c;
    sq.className = "sq " + ((r + c) % 2 ? "dark" : "light") + (isSel ? " sel" : "");
    sq.textContent = GLYPH[p] || "";
    sq.onclick = () => onTap(r, c);
    board.appendChild(sq);
  }));
  root.appendChild(board);
  const msg = document.createElement("p");
  msg.textContent = state.status;
  root.appendChild(msg);
  const next = document.createElement("button");
  next.textContent = "Наступний урок";
  next.onclick = () => loadLesson(state.idx + 1);
  root.appendChild(next);
}
fetch("data/lessons.json?v=2")
  .then((r) => r.json())
  .then((list) => { state.lessons = list; loadLesson(0); });
