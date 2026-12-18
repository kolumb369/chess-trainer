const PIECE_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="gw3d" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff"/><stop offset="100%" stop-color="#d8c398"/></linearGradient></defs></svg>`;
function pieceSvgHtml(code) {
  const ps = (typeof state !== "undefined" && state.cfg && state.cfg.pieceSet) || "wood";
  return renderAnyPieceSet(code, ps);
}
