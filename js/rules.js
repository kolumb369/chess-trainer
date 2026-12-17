const PIECE_NAME = {
  p: "пішак", n: "кінь", b: "слон",
  r: "тура", q: "ферзь", k: "король"
};
const RULE_TEXT = {
  p: "ходить вперед на 1 (зі старту на 2), б’є по діагоналі й на проході",
  n: "стрибає літерою Г (2+1) і може перестрибувати фігури",
  b: "ходить по діагоналях до першої перешкоди",
  r: "ходить по вертикалях і горизонталях до першої перешкоди",
  q: "поєднує ходи тури й слона",
  k: "ходить на 1 клітинку або робить рокіровку, не стаючи під бій"
};

function initRulesState(fen) {
  const parts = fen.split(" ");
  return {
    turn: parts[1] || "w",
    castling: parts[2] || "KQkq",
    ep: parts[3] && parts[3] !== "-" ? parts[3] : null,
    halfMove: Number(parts[4] || 0)
  };
}

function updateRights(rules, grid, m) {
  const [sr, sc, tr, tc] = m;
  const p = grid[sr][sc];
  const k = p.toLowerCase();
  let c = rules.castling;
  if (p === "K") c = c.replace("K", "").replace("Q", "");
  if (p === "k") c = c.replace("k", "").replace("q", "");
  if (sr === 7 && sc === 0 || tr === 7 && tc === 0) c = c.replace("Q", "");
  if (sr === 7 && sc === 7 || tr === 7 && tc === 7) c = c.replace("K", "");
  if (sr === 0 && sc === 0 || tr === 0 && tc === 0) c = c.replace("q", "");
  if (sr === 0 && sc === 7 || tr === 0 && tc === 7) c = c.replace("k", "");
  const ep = k === "p" && Math.abs(tr - sr) === 2
    ? "abcdefgh"[sc] + (8 - (sr + tr) / 2)
    : null;
  rules.castling = c || "-";
  rules.ep = ep;
  rules.turn = rules.turn === "w" ? "b" : "w";
}
function targetsForSquare(grid, r, c) {
  const p = grid[r][c];
  if (!p) return [];
  const wantW = isWhite(p);
  return legalMoves(grid, wantW).filter((m) => m[0] === r && m[1] === c);
}

function explainIllegalMove(grid, sr, sc, tr, tc) {
  const p = grid[sr][sc];
  const target = grid[tr][tc];
  const k = p.toLowerCase();
  const wantW = isWhite(p);
  if (target && isWhite(target) === wantW) {
    return "Не можна бити власну фігуру (" + PIECE_NAME[target.toLowerCase()] + ").";
  }
  const geo = pseudoMoves(grid, wantW).some(
    (m) => m[0] === sr && m[1] === sc && m[2] === tr && m[3] === tc
  );
  if (!geo) {
    return "Порушено правило: " + PIECE_NAME[k] + " " + RULE_TEXT[k] + ".";
  }
  return inCheck(grid, wantW)
    ? "Король під шахом: цей хід не знімає загрозу."
    : "Не можна залишати власного короля під шахом (зв’язка).";
}
