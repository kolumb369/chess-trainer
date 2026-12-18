const PIECE_SETS_6 = [
  { key: "wood", label: "2D Classic Wood" },
  { key: "royal", label: "2D Royal Blue" },
  { key: "emerald", label: "2D Emerald" },
  { key: "png-marble", label: "PNG Мармур" },
  { key: "png-oak", label: "PNG Дуб" },
  { key: "png-diamond", label: "PNG Алмаз" }
];
const PIECE_SETS_2D = PIECE_SETS_6;

function renderAnyPieceSet(code, setKey) {
  const isW = code === code.toUpperCase();
  const kind = code.toLowerCase();
  const fileKey = (isW ? "w" : "b") + kind.toUpperCase();
  const key = setKey || "wood";
  if (key === "wood" || key === "royal" || key === "emerald") {
    return `<img class="pc2d-prem" src="assets/pieces/2d-${key}/${fileKey}.png?v=101" alt="${fileKey}">`;
  }
  if (key === "png-oak") {
    return `<img class="pc3d pc-img ${isW ? "pc-w" : "pc-b"}" src="assets/pieces/oak/${fileKey}.png?v=101" alt="${fileKey}">`;
  }
  if (key === "png-diamond") {
    return `<img class="pc3d pc-img ${isW ? "pc-w" : "pc-b"}" src="assets/pieces/diamond/${fileKey}.png?v=101" alt="${fileKey}">`;
  }
  return `<img class="pc3d pc-img ${isW ? "pc-w" : "pc-b"}" src="assets/pieces/${fileKey}.png?v=101" alt="${fileKey}">`;
}
function renderPremium2DPiece(code, setKey) {
  return renderAnyPieceSet(code, setKey);
}
