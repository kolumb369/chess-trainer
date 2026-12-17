window.onerror = (m, s, l) => {
  const el = document.getElementById("app");
  if (el) el.textContent = "JS error: " + m + " (line " + l + ")";
};
const GLYPH = {
  K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
  k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟"
};
const THEMES = ["classic", "blue", "wood"];
const THEME_UA = { classic: "Зелена", blue: "Синя", wood: "Дерево" };
const state = {
  lessons: [], sideFilter: "all", idx: 0, grid: [],
  selected: null, flipped: false, theme: "classic",
  solved: false, status: "Завантаження...", score: 0
};
function filtered() {
  if (state.sideFilter === "all") return state.lessons;
  return state.lessons.filter((l) => l.side === state.sideFilter);
}
function parseFen(fen) {
  return fen.split(" ")[0].split("/").map((row) =>
    [...row].flatMap((c) => (/\d/.test(c) ? Array(+c).fill("") : [c]))
  );
}
function coord(r, c) { return "abcdefgh"[c] + (8 - r); }
function loadLesson(i) {
  const list = filtered();
  if (!list.length) return;
  state.idx = (i + list.length) % list.length;
  const cur = list[state.idx];
  state.grid = parseFen(cur.fen);
  let intro = "";
  if (cur.opponentFirst) {
    const u = cur.opponentFirst.uci;
    const [fr, fc] = [8 - +u[1], "abcdefgh".indexOf(u[0])];
    const [tr, tc] = [8 - +u[3], "abcdefgh".indexOf(u[2])];
    state.grid[tr][tc] = state.grid[fr][fc];
    state.grid[fr][fc] = "";
    intro = "Білі зіграли 1. " + cur.opponentFirst.label + ". ";
  }
  state.flipped = cur.side === "b";
  state.selected = null;
  state.solved = false;
  state.status = intro + "Знайди сильний хід (" + cur.moves.length + " вар.)";
  render();
}
function onTap(r, c) {
  if (!state.selected) {
    if (state.grid[r][c]) { state.selected = [r, c]; render(); }
    return;
  }
  const [sr, sc] = state.selected;
  const move = coord(sr, sc) + coord(r, c);
  const cur = filtered()[state.idx];
  const hit = cur.moves.find((m) => m.uci === move);
  state.selected = null;
  if (hit) {
    state.grid[r][c] = state.grid[sr][sc];
    state.grid[sr][sc] = "";
    state.solved = true;
    state.score += 1;
    state.status = "Вірно: " + hit.label + " — " + hit.explain;
  } else {
    const bad = cur.mistakes && cur.mistakes[move];
    state.status = bad ? "Помилковий дебют (" + move + "): " + bad : "Хід " + move + " не в списку. Підказка: " + cur.hint;
  }
  render();
}
function btn(text, active, fn) {
  const b = document.createElement("button");
  b.textContent = text;
  if (active) b.className = "active";
  b.onclick = fn;
  return b;
}
function render() {
  const root = document.getElementById("app");
  const cur = filtered()[state.idx];
  if (!cur) { root.textContent = state.status; return; }
  root.innerHTML = `<h3>${cur.title}</h3><p>Бали: ${state.score}</p>`;
  const top = document.createElement("div");
  top.className = "bar";
  [["all", "Усі"], ["w", "Білі"], ["b", "Чорні"]].forEach(([k, lbl]) =>
    top.appendChild(btn(lbl, state.sideFilter === k, () => {
      state.sideFilter = k; loadLesson(0);
    }))
  );
  top.appendChild(btn("Перевернути", state.flipped, () => {
    state.flipped = !state.flipped; render();
  }));
  top.appendChild(btn("Тема: " + THEME_UA[state.theme], false, () => {
    state.theme = THEMES[(THEMES.indexOf(state.theme) + 1) % THEMES.length];
    render();
  }));
  root.appendChild(top);
  const board = document.createElement("div");
  board.className = "board theme-" + state.theme;
  const order = state.flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  order.forEach((r) => order.forEach((c) => {
    const sq = document.createElement("div");
    const sel = state.selected && state.selected[0] === r && state.selected[1] === c;
    sq.className = "sq " + ((r + c) % 2 ? "dark" : "light") + (sel ? " sel" : "");
    sq.textContent = GLYPH[state.grid[r][c]] || "";
    sq.onclick = () => onTap(r, c);
    board.appendChild(sq);
  }));
  root.appendChild(board);
  const msg = document.createElement("p");
  msg.textContent = state.status;
  root.appendChild(msg);
  if (state.solved) {
    const ul = document.createElement("ul");
    ul.className = "notes";
    cur.moves.forEach((m) => {
      const li = document.createElement("li");
      li.textContent = m.label + " (" + m.uci + "): " + m.explain;
      ul.appendChild(li);
    });
    root.appendChild(ul);
  }
  const nav = document.createElement("div");
  nav.className = "bar";
  nav.appendChild(btn("Показати варіанти", state.solved, () => {
    state.solved = true; render();
  }));
  nav.appendChild(btn("Наступний урок", false, () => loadLesson(state.idx + 1)));
  root.appendChild(nav);
}
fetch("data/lessons.json?v=6")
  .then((r) => r.json())
  .then((list) => { state.lessons = list; loadLesson(0); });
