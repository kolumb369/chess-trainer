const PIECE_SETS_6 = [
  { key: "wood", label: "2D Classic Wood" },
  { key: "royal", label: "2D Royal Blue" },
  { key: "emerald", label: "2D Emerald" },
  { key: "png-marble", label: "PNG Мармур" },
  { key: "png-oak", label: "PNG Дуб" },
  { key: "png-diamond", label: "PNG Алмаз" }
];
const PIECE_SETS_2D = PIECE_SETS_6;
const PIECE_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="p2d-wood-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fffdf6"/><stop offset="100%" stop-color="#e8d8b7"/></linearGradient>
  <linearGradient id="p2d-wood-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6b4428"/><stop offset="100%" stop-color="#3c2312"/></linearGradient>
  <linearGradient id="p2d-royal-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#dde6f2"/></linearGradient>
  <linearGradient id="p2d-royal-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#274b87"/><stop offset="100%" stop-color="#12264a"/></linearGradient>
  <linearGradient id="p2d-emerald-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fcf7e8"/><stop offset="100%" stop-color="#e5d7b2"/></linearGradient>
  <linearGradient id="p2d-emerald-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e6349"/><stop offset="100%" stop-color="#0d3526"/></linearGradient>
  <linearGradient id="gw3d" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff"/><stop offset="100%" stop-color="#d8c398"/></linearGradient>
</defs></svg>`;

const PREMIUM_2D_SHAPES = {
  p: "<circle cx=\"24\" cy=\"17.2\" r=\"4.4\"/><path d=\"M19.8 22.4h8.4l-1.1 2.2c1.2 3.2 2.4 6.5 4.2 10.6H16.7c1.8-4.1 3-7.4 4.2-10.6z\"/><line x1=\"19.6\" y1=\"22.4\" x2=\"28.4\" y2=\"22.4\" stroke=\"#e2be68\" stroke-width=\"1.35\"/><rect x=\"14.2\" y=\"35.2\" width=\"19.6\" height=\"3.2\" rx=\"1.6\"/><rect x=\"12.8\" y=\"38.4\" width=\"22.4\" height=\"3.1\" rx=\"1.5\"/>",
  r: "<path d=\"M14.4 13.5h3.8v3.4h3.9v-3.4h3.8v3.4h3.9v-3.4h3.8v6.2H14.4z\"/><path d=\"M16.4 19.7h15.2l1.4 15.5H15z\"/><line x1=\"15.8\" y1=\"21.4\" x2=\"32.2\" y2=\"21.4\" stroke=\"#e2be68\" stroke-width=\"1.3\"/><line x1=\"15.2\" y1=\"33.4\" x2=\"32.8\" y2=\"33.4\" stroke=\"#e2be68\" stroke-width=\"1.3\"/><rect x=\"12.6\" y=\"35.2\" width=\"22.8\" height=\"3.2\" rx=\"1.5\"/><rect x=\"11.6\" y=\"38.4\" width=\"24.8\" height=\"3.1\" rx=\"1.5\"/>",
  n: "<path d=\"M15.6 35.2c.5-5.6 2.2-9.2 1.2-13.2-.6-2.5.4-5.4 2.8-7.1l1.2-3.4 3.2 2.2c4.4.1 8.4 2.9 9.1 7.3.5 3.1-1.3 5.2-4.6 5.6l-3.3.4 4.2 8.2z\"/><path d=\"M19.2 17.6c1.2 2.6 1.2 6.2-.4 10.6\" fill=\"none\" stroke=\"#e2be68\" stroke-width=\"1.25\"/><circle cx=\"26.4\" cy=\"17.2\" r=\"1.15\" fill=\"#e2be68\" stroke=\"none\"/><rect x=\"12.6\" y=\"35.2\" width=\"22.8\" height=\"3.2\" rx=\"1.5\"/><rect x=\"11.6\" y=\"38.4\" width=\"24.8\" height=\"3.1\" rx=\"1.5\"/>",
  b: "<circle cx=\"24\" cy=\"10.8\" r=\"2.1\"/><path d=\"M24 13.1c5.2 3.8 6.8 9.7 4.2 17.8h-8.4c-2.6-8.1-1-14 4.2-17.8z\"/><line x1=\"24\" y1=\"16.2\" x2=\"28.1\" y2=\"20.4\" stroke=\"#e2be68\" stroke-width=\"1.45\" stroke-linecap=\"round\"/><rect x=\"17.8\" y=\"30.9\" width=\"12.4\" height=\"2.6\" rx=\"1.3\"/><line x1=\"17.8\" y1=\"33.5\" x2=\"30.2\" y2=\"33.5\" stroke=\"#e2be68\" stroke-width=\"1.25\"/><rect x=\"12.6\" y=\"35.2\" width=\"22.8\" height=\"3.2\" rx=\"1.5\"/><rect x=\"11.6\" y=\"38.4\" width=\"24.8\" height=\"3.1\" rx=\"1.5\"/>",
  q: "<circle cx=\"11.8\" cy=\"16.2\" r=\"1.8\"/><circle cx=\"17.6\" cy=\"12.6\" r=\"1.8\"/><circle cx=\"24\" cy=\"11.1\" r=\"2\"/><circle cx=\"30.4\" cy=\"12.6\" r=\"1.8\"/><circle cx=\"36.2\" cy=\"16.2\" r=\"1.8\"/><path d=\"M12.6 18.2l4.2 13.8h14.4l4.2-13.8-5.3 5.5L24 13.5l-6.1 10.2z\"/><line x1=\"16.4\" y1=\"31.8\" x2=\"31.6\" y2=\"31.8\" stroke=\"#e2be68\" stroke-width=\"1.35\"/><rect x=\"12.4\" y=\"35.2\" width=\"23.2\" height=\"3.2\" rx=\"1.5\"/><rect x=\"11.4\" y=\"38.4\" width=\"25.2\" height=\"3.1\" rx=\"1.5\"/>",
  k: "<line x1=\"24\" y1=\"5.2\" x2=\"24\" y2=\"11.6\" stroke=\"#e2be68\" stroke-width=\"2\" stroke-linecap=\"round\"/><line x1=\"20.9\" y1=\"8.2\" x2=\"27.1\" y2=\"8.2\" stroke=\"#e2be68\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M16.2 32c-3.4-5.4-1.2-12.8 4.1-13.2 1.8-.1 3.1 1 3.7 2.4.6-1.4 1.9-2.5 3.7-2.4 5.3.4 7.5 7.8 4.1 13.2z\"/><line x1=\"24\" y1=\"11.6\" x2=\"24\" y2=\"19.6\" stroke=\"#e2be68\" stroke-width=\"1.35\"/><line x1=\"16\" y1=\"32\" x2=\"32\" y2=\"32\" stroke=\"#e2be68\" stroke-width=\"1.35\"/><rect x=\"12.2\" y=\"35.2\" width=\"23.6\" height=\"3.2\" rx=\"1.5\"/><rect x=\"11.2\" y=\"38.4\" width=\"25.6\" height=\"3.1\" rx=\"1.5\"/>"
};

function renderAnyPieceSet(code, setKey) {
  const isW = code === code.toUpperCase();
  const kind = code.toLowerCase();
  const fileKey = (isW ? "w" : "b") + kind.toUpperCase();
  const key = setKey || "wood";
  if (key === "wood" || key === "royal" || key === "emerald") {
    const fillUrl = `url(#p2d-${key}-${isW ? "w" : "b"})`;
    return `<svg class="pc2d-prem" viewBox="0 0 48 48" fill="${fillUrl}" stroke="#d9b45a" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round">${PREMIUM_2D_SHAPES[kind]}</svg>`;
  }
  if (key === "png-oak") {
    return `<img class="pc3d pc-img ${isW ? "pc-w" : "pc-b"}" src="assets/pieces/oak/${fileKey}.png?v=103" alt="${fileKey}">`;
  }
  if (key === "png-diamond") {
    return `<img class="pc3d pc-img ${isW ? "pc-w" : "pc-b"}" src="assets/pieces/diamond/${fileKey}.png?v=103" alt="${fileKey}">`;
  }
  return `<img class="pc3d pc-img ${isW ? "pc-w" : "pc-b"}" src="assets/pieces/${fileKey}.png?v=103" alt="${fileKey}">`;
}
function renderPremium2DPiece(code, setKey) {
  return renderAnyPieceSet(code, setKey);
}
function pieceSvgHtml(code) {
  const ps = (typeof state !== "undefined" && state.cfg && state.cfg.pieceSet) || "wood";
  return renderAnyPieceSet(code, ps);
}
