try{const c=JSON.parse(localStorage.getItem("mateus_chess_cfg")||"{}");if(!c.matteMigrated){c.pieceSet="matte";c.matteMigrated=true;localStorage.setItem("mateus_chess_cfg",JSON.stringify(c));}}catch(_){}
const PIECE_SETS_6 = [
  { key: "matte", label: "2D Matte" },
  { key: "wood", label: "2D Classic Wood" },
  { key: "royal", label: "2D Royal Blue" },
  { key: "emerald", label: "2D Emerald" },
  { key: "png-marble", label: "PNG Мармур" },
  { key: "png-oak", label: "PNG Дуб" },
  { key: "png-diamond", label: "PNG Алмаз" }
];
const PIECE_SETS_2D = PIECE_SETS_6;
const PIECE_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="gw3d" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff"/><stop offset="100%" stop-color="#d8c398"/></linearGradient></defs></svg>`;

function renderAnyPieceSet(code, setKey) {
  const isW = code === code.toUpperCase();
  const kind = code.toLowerCase();
  const fileKey = (isW ? "w" : "b") + kind.toUpperCase();
  const key = setKey || "matte";
  if (key === "matte" || key === "wood" || key === "royal" || key === "emerald") {
    return `<img class="pc2d-prem" src="assets/pieces/2d-${key}/${fileKey}.png?v=106" alt="${fileKey}">`;
  }
  if (key === "png-oak") {
    return `<img class="pc3d pc-img ${isW ? "pc-w" : "pc-b"}" src="assets/pieces/oak/${fileKey}.png?v=106" alt="${fileKey}">`;
  }
  if (key === "png-diamond") {
    return `<img class="pc3d pc-img ${isW ? "pc-w" : "pc-b"}" src="assets/pieces/diamond/${fileKey}.png?v=106" alt="${fileKey}">`;
  }
  return `<img class="pc3d pc-img ${isW ? "pc-w" : "pc-b"}" src="assets/pieces/${fileKey}.png?v=106" alt="${fileKey}">`;
}
function renderPremium2DPiece(code, setKey) {
  return renderAnyPieceSet(code, setKey);
}
function pieceSvgHtml(code) {
  const ps = (typeof state !== "undefined" && state.cfg && state.cfg.pieceSet) || "matte";
  return renderAnyPieceSet(code, ps);
}
