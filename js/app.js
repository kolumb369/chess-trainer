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
  lessons: [], books: [], showBooks: false, sideFilter: "all", idx: 0, grid: [],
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
  state.baseGrid = state.grid.map((row) => row.slice());
  state.lastMove = null;
  state.tried = [];
  state.status = intro + "Знайди сильний хід (" + cur.moves.length + " вар.)";
  render();
}
function describeAny(move, piece, cur) {
  const hit = cur.moves.find((m) => m.uci === move);
  if (hit) return { ok: true, text: hit.label + " (" + move + "): " + hit.explain };
  if (cur.mistakes && cur.mistakes[move]) {
    return { ok: false, text: "Помилка (" + move + "): " + cur.mistakes[move] };
  }
  const to = move.slice(2, 4);
  const center = ["d4", "e4", "d5", "e5"].includes(to);
  const edge = to[0] === "a" || to[0] === "h";
  const kind = piece.toLowerCase();
  let note = "Переводить фігуру на " + to + " і змінює баланс позиції.";
  if (center) note = "Бореться за центр на полі " + to + ", але є точніші варіанти уроку.";
  else if (kind === "p" && edge) note = "Крайній пішак на " + to + " майже не допомагає контролювати центр.";
  else if (kind === "n" || kind === "b") note = "Виводить легку фігуру на " + to + ", готуючи подальшу гру.";
  else if (kind === "q") note = "Ранній вихід ферзя на " + to + " ризикує потрапити під темпи суперника.";
  return { ok: false, text: "Хід " + move + ": " + note };
}
function resetPos() {
  state.grid = state.baseGrid.map((row) => row.slice());
  state.lastMove = null;
  state.selected = null;
}
function onTap(r, c) {
  if (!state.selected) {
    if (state.lastMove) {
      resetPos();
      if (state.grid[r][c]) state.selected = [r, c];
      render();
      return;
    }
    if (state.grid[r][c]) { state.selected = [r, c]; render(); }
    return;
  }
  const [sr, sc] = state.selected;
  state.selected = null;
  if (sr === r && sc === c) { render(); return; }
  const piece = state.grid[sr][sc];
  const move = coord(sr, sc) + coord(r, c);
  const cur = filtered()[state.idx];
  const info = describeAny(move, piece, cur);
  state.grid[r][c] = piece;
  state.grid[sr][sc] = "";
  state.lastMove = [sr, sc, r, c];
  if (info.ok && !state.tried.some((t) => t.startsWith("✓ " + move))) {
    state.score += 1;
  }
  const tag = (info.ok ? "✓ " : "• ") + move + " — " + info.text;
  state.tried = [tag, ...state.tried.filter((t) => !t.includes(" " + move + " "))];
  state.status = info.text + " Торкнись будь-якої фігури, щоб повернути позицію й спробувати ще.";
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
  top.appendChild(btn("Книги (" + state.books.length + ")", state.showBooks, () => {
    state.showBooks = !state.showBooks; render();
  }));
  top.appendChild(btn("Тема: " + THEME_UA[state.theme], false, () => {
    state.theme = THEMES[(THEMES.indexOf(state.theme) + 1) % THEMES.length];
    render();
  }));
  root.appendChild(top);
  if (state.showBooks) {
    const box = document.createElement("div");
    state.books.forEach((b) => {
      const h = document.createElement("h4");
      h.textContent = b.title + " (" + b.pages + " стор.)";
      box.appendChild(h);
      const ul = document.createElement("ul");
      ul.className = "notes";
      b.snippets.forEach((s) => {
        const li = document.createElement("li");
        li.textContent = "Стор. " + s.page + ": " + s.text;
        ul.appendChild(li);
      });
      box.appendChild(ul);
    });
    root.appendChild(box);
  }
  const board = document.createElement("div");
  board.className = "board theme-" + state.theme;
  const order = state.flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  order.forEach((r, ri) => order.forEach((c, ci) => {
    const sq = document.createElement("div");
    const sel = state.selected && state.selected[0] === r && state.selected[1] === c;
    const lm = state.lastMove && ((state.lastMove[0] === r && state.lastMove[1] === c) || (state.lastMove[2] === r && state.lastMove[3] === c));
    sq.className = "sq " + ((r + c) % 2 ? "dark" : "light") + (sel ? " sel" : "") + (lm ? " last" : "");
    sq.textContent = GLYPH[state.grid[r][c]] || "";
    if (ci === 0) { const rk = document.createElement("span"); rk.className = "rk"; rk.textContent = String(8 - r); sq.appendChild(rk); }
    if (ri === 7) { const fl = document.createElement("span"); fl.className = "fl"; fl.textContent = "abcdefgh"[c]; sq.appendChild(fl); }
    sq.onclick = () => onTap(r, c);
    board.appendChild(sq);
  }));
  root.appendChild(board);
  const msg = document.createElement("p");
  msg.textContent = state.status;
  root.appendChild(msg);
  if (state.tried && state.tried.length) {
    const log = document.createElement("ul");
    log.className = "notes";
    state.tried.forEach((line) => { const li = document.createElement("li"); li.textContent = line; log.appendChild(li); });
    root.appendChild(log);
  }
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
  nav.appendChild(btn("Повернути хід", false, () => { resetPos(); render(); }));
  nav.appendChild(btn("Наступний урок", false, () => loadLesson(state.idx + 1)));
  root.appendChild(nav);
}
fetch("data/lessons.json?v=9")
  .then((r) => r.json())
  .then((list) => { state.lessons = list; loadLesson(0); });

fetch("data/books.json?v=9").then((r) => r.json()).then((b) => { state.books = b; render(); });
