function ensureBoardElement(order) {
  let board = document.getElementById("live-board");
  const key = order.join("") + ":" + state.theme;
  if (!board || board.dataset.layout !== key) {
    board = document.createElement("div");
    board.id = "live-board";
    board.className = "board theme-" + state.theme;
    board.dataset.layout = key;
    order.forEach((r) => order.forEach((c) => {
      const sq = document.createElement("div");
      sq.dataset.r = String(r);
      sq.dataset.c = String(c);
      sq.onclick = () => onTap(r, c);
      board.appendChild(sq);
    }));
  }
  return board;
}

function patchBoardCells(board, order, dots) {
  const cells = board.children;
  let idx = 0;
  for (let oi = 0; oi < order.length; oi++) {
    const r = order[oi];
    for (let oj = 0; oj < order.length; oj++) {
      const c = order[oj];
      const sq = cells[idx++];
      const sel = state.selected && state.selected[0] === r && state.selected[1] === c;
      const dot = dots.some((mv) => mv[2] === r && mv[3] === c);
      const lm = state.lastMove && (
        (state.lastMove[0] === r && state.lastMove[1] === c) ||
        (state.lastMove[2] === r && state.lastMove[3] === c)
      );
      const hm = state.hintMove && (
        (state.hintMove[0] === r && state.hintMove[1] === c) ||
        (state.hintMove[2] === r && state.hintMove[3] === c)
      );
      const cls = "sq " + ((r + c) % 2 ? "dark" : "light")
        + (sel ? " sel" : "") + (dot ? " dot" : "") + (lm ? " last" : "") + (hm ? " hint-sq" : "");
      if (sq.className !== cls) sq.className = cls;

      const pCode = state.grid[r][c] || "";
      const tag = pCode + ":" + ((state.cfg && state.cfg.pieceSet) || "wood");
      if (sq.dataset.piece !== tag) {
        sq.dataset.piece = tag;
        sq.innerHTML = pCode ? pieceSvgHtml(pCode) : "";
      }
      const el = sq.firstElementChild;
      if (el) {
        el.classList.remove("glide");
        if (state.animateMove && state.lastMove && state.lastMove[2] === r && state.lastMove[3] === c) {
          const sign = state.flipped ? -1 : 1;
          el.style.setProperty("--dx", (state.lastMove[1] - state.lastMove[3]) * 104 * sign + "%");
          el.style.setProperty("--dy", (state.lastMove[0] - state.lastMove[2]) * 104 * sign + "%");
          void el.offsetWidth;
          el.classList.add("glide");
        }
      }
    }
  }
  board.querySelectorAll(".arrow-layer").forEach((el) => el.remove());
  if (state.hintMove || (state.threatMoves && state.threatMoves.length)) {
    const wrap = document.createElement("div");
    wrap.innerHTML = buildArrowsSvg(state.hintMove, state.threatMoves, state.flipped, state.altMoves);
    board.appendChild(wrap.firstElementChild);
  }
}
