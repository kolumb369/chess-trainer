const GLYPH = {
  K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
  k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟"
};
const THEMES = ["classic", "blue", "wood", "marble", "neon"];
const THEME_UA = { classic: "Зелена", blue: "Синя", wood: "Дерево", marble: "Мармур", neon: "Неон" };
const LEVELS = ["easy", "medium", "hard"];
const LEVEL_UA = { easy: "Новачок", medium: "Середній", hard: "Сильний" };
const state = {
  lessons: [], sideFilter: "all",
  idx: 0, grid: [], node: null, rules: initRulesState("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"), history: [], selected: null,
  lastMove: null, flipped: false, theme: "classic", pieceSet: "staunton", botLevel: "medium",
  varPos: -1, tried: [], status: "Завантаження...", score: 0
};
function filtered() {
  return state.sideFilter === "all"
    ? state.lessons
    : state.lessons.filter((l) => l.side === state.sideFilter);
}
function parseFen(fen) {
  return fen.split(" ")[0].split("/").map((row) =>
    [...row].flatMap((c) => (/\d/.test(c) ? Array(+c).fill("") : [c]))
  );
}
function coord(r, c) { return "abcdefgh"[c] + (8 - r); }
function applyUci(grid, uci) {
  const [fr, fc] = [8 - +uci[1], "abcdefgh".indexOf(uci[0])];
  const [tr, tc] = [8 - +uci[3], "abcdefgh".indexOf(uci[2])];
  if (state.rules) updateRights(state.rules, grid, [fr, fc, tr, tc, grid[tr][tc] || ""]);
  makeMove(grid, [fr, fc, tr, tc, grid[tr][tc] || ""]);
  return [fr, fc, tr, tc];
}
function currentOptions() {
  const cur = filtered()[state.idx];
  const playerWhite = cur.side !== "b";
  if (isWhite(state.grid[sr][sc]) !== playerWhite) {
    state.status = "Зараз хід " + (playerWhite ? "білих." : "чорних.");
    render();
    return;
  }
  const legal = legalMoves(state.grid, playerWhite).some(
    (m) => m[0] === sr && m[1] === sc && m[2] === r && m[3] === c
  );
  if (!legal) {
    state.status = inCheck(state.grid, playerWhite)
      ? "Твій король під шахом — зроби хід, який знімає шах."
      : explainIllegalMove(state.grid, sr, sc, r, c);
    render();
    return;
  }
  if (!cur) return [];
  if (state.node && Object.keys(state.node).length) {
    return Object.entries(state.node).map(([uci, v]) => ({
      uci, label: v.label, explain: v.explain
    }));
  }
  return cur.moves || [];
}
function loadLesson(i) {
  const list = filtered();
  if (!list.length) return;
  state.idx = (i + list.length) % list.length;
  const cur = list[state.idx];
  state.grid = parseFen(cur.fen);
  state.node = cur.tree || null;
  state.rules = initRulesState(cur.fen);
  state.history = [];
  state.selected = null;
  state.lastMove = null;
  state.varPos = -1;
  state.tried = [];
  let intro = "";
  if (cur.opponentFirst) {
    state.lastMove = applyUci(state.grid, cur.opponentFirst.uci);
    intro = "Суперник: 1. " + cur.opponentFirst.label + ". ";
  }
  state.flipped = cur.side === "b";
  state.status = intro + "Зроби хід або гортай варіанти.";
  render();
}
function undoMove() {
  const snap = state.history.pop();
  if (!snap) return;
  state.grid = snap.grid;
  state.node = snap.node;
  state.lastMove = snap.lastMove;
  state.selected = null;
  state.varPos = -1;
  state.status = "Повернуто на попередній хід.";
  render();
}
function onTap(r, c) {
  if (!state.selected) {
    if (state.grid[r][c]) { state.selected = [r, c]; render(); }
    return;
  }
  const [sr, sc] = state.selected;
  state.selected = null;
  if (sr === r && sc === c || !state.grid[sr][sc]) { render(); return; }
  const move = coord(sr, sc) + coord(r, c);
  const cur = filtered()[state.idx];
  const branch = state.node && state.node[move];
  if (branch) {
    state.history.push({
      grid: state.grid.map((row) => row.slice()),
      node: state.node,
      lastMove: state.lastMove
    });
    state.lastMove = applyUci(state.grid, move);
    let msg = "Твій хід " + branch.label + ": " + branch.explain;
    if (branch.reply) {
      state.lastMove = applyUci(state.grid, branch.reply.uci);
      msg += " | Відповідь " + branch.reply.label + ": " + branch.reply.explain;
    }
    state.node = branch.next || {};
    state.varPos = -1;
    state.score += 1;
    state.tried = [msg, ...state.tried.slice(0, 5)];
    state.status = msg;
    render();
    return;
  }
  state.history.push({
    grid: state.grid.map((row) => row.slice()),
    node: state.node,
    lastMove: state.lastMove
  });
  state.lastMove = applyUci(state.grid, move);
  state.node = {};
  const hit = (cur.moves || []).find((m) => m.uci === move);
  const bad = cur.mistakes && cur.mistakes[move];
  let msg = hit
    ? hit.label + " (" + move + "): " + hit.explain
    : bad
      ? "Помилка (" + move + "): " + bad
      : "Твій хід " + move + ".";
  const bot = pickBotReply(state.grid, cur.side === "b", state.botLevel);
  if (bot) {
    state.lastMove = applyUci(state.grid, bot.uci);
    msg += " | Бот (" + bot.uci + "): " + bot.explain;
    if (!legalMoves(state.grid, playerWhite).length) {
      msg += inCheck(state.grid, playerWhite) ? " — МАТ!" : " — ПАТ!";
    }
  } else {
    msg += inCheck(state.grid, !playerWhite) ? " — МАТ БОТУ!" : " — ПАТ!";
  }
  state.tried = [msg, ...state.tried.slice(0, 5)];
  state.status = msg;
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
  top.appendChild(btn("Бот: " + LEVEL_UA[state.botLevel], false, () => {
    state.botLevel = LEVELS[(LEVELS.indexOf(state.botLevel) + 1) % LEVELS.length];
    render();
  }));
  top.appendChild(btn("Фігури: " + PIECE_SET_UA[state.pieceSet], false, () => {
    state.pieceSet = PIECE_SETS[(PIECE_SETS.indexOf(state.pieceSet) + 1) % PIECE_SETS.length];
    render();
  }));
  top.appendChild(btn("Дошка: " + THEME_UA[state.theme], false, () => {
    state.theme = THEMES[(THEMES.indexOf(state.theme) + 1) % THEMES.length];
    render();
  }));
  root.appendChild(top);
  const board = document.createElement("div");
  board.className = "board theme-" + state.theme;
  const dots = state.selected ? targetsForSquare(state.grid, state.selected[0], state.selected[1]) : [];
  const order = state.flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  order.forEach((r, ri) => order.forEach((c, ci) => {
    const sq = document.createElement("div");
    const sel = state.selected && state.selected[0] === r && state.selected[1] === c;
    const lm = state.lastMove && (
      (state.lastMove[0] === r && state.lastMove[1] === c) ||
      (state.lastMove[2] === r && state.lastMove[3] === c)
    );
    sq.className = "sq " + ((r + c) % 2 ? "dark" : "light") + (sel ? " sel" : "") + (lm ? " last" : "") + (dots.some((m) => m[2] === r && m[3] === c) ? " dot" : "");
    sq.innerHTML = renderPieceHtml(state.grid[r][c], state.pieceSet);
    if (ci === 0) { const rk = document.createElement("span"); rk.className = "rk"; rk.textContent = String(8 - r); sq.appendChild(rk); }
    if (ri === 7) { const fl = document.createElement("span"); fl.className = "fl"; fl.textContent = "abcdefgh"[c]; sq.appendChild(fl); }
    sq.onclick = () => onTap(r, c);
    board.appendChild(sq);
  }));
  root.appendChild(board);
  const msg = document.createElement("p");
  msg.textContent = state.status;
  root.appendChild(msg);
  const opts = currentOptions();
  const varLabel = opts.length && state.varPos >= 0
    ? `Показати варіанти (${state.varPos + 1}/${opts.length})`
    : `Показати варіанти (${opts.length ? "0/" + opts.length : "0/0"})`;
  const nav = document.createElement("div");
  nav.className = "bar";
  nav.appendChild(btn(varLabel, state.varPos >= 0, () => {
    if (!opts.length) return;
    state.varPos = (state.varPos + 1) % opts.length;
    const o = opts[state.varPos];
    state.status = `Варіант (${state.varPos + 1}/${opts.length}): ${o.label} (${o.uci}) — ${o.explain}`;
    render();
  }));
  nav.appendChild(btn("Повернути хід", false, undoMove));
  nav.appendChild(btn("Наступний урок", false, () => loadLesson(state.idx + 1)));
  root.appendChild(nav);
  if (state.tried.length) {
    const ul = document.createElement("ul");
    ul.className = "notes";
    state.tried.forEach((line) => { const li = document.createElement("li"); li.textContent = line; ul.appendChild(li); });
    root.appendChild(ul);
  }
}
fetch("data/lessons.json?v=15").then((r) => r.json()).then((list) => { state.lessons = list; loadLesson(0); });
