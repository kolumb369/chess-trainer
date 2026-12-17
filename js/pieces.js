const PIECE_SETS = ["staunton", "badge", "classic"];
const PIECE_SET_UA = { staunton: "Стаунтон", badge: "Фішки", classic: "Класика" };
const SVG_BODY = {
  p: '<circle cx="22.5" cy="14" r="5.5"/><path d="M15 22c0-3 15-3 15 0l-2 9h-11z"/><rect x="11" y="32" width="23" height="5" rx="2.5"/>',
  r: '<path d="M11 10h4v4h5v-4h5v4h5v-4h4v8H11z"/><path d="M14 18h17l-1.5 14h-14z"/><rect x="10" y="32" width="25" height="5" rx="2"/>',
  n: '<path d="M14 32c1-7 4-11 2-17 4-5 12-5 15 0 2 3 1 6-3 7l-3 1 4 9z"/><circle cx="25" cy="14" r="1.4" fill="currentColor"/><rect x="10" y="32" width="25" height="5" rx="2"/>',
  b: '<circle cx="22.5" cy="9" r="2.6"/><path d="M22.5 12c6 4 8 10 5 16H17.5c-3-6-1-12 5-16z"/><path d="M19 20h7M22.5 16.5v7" stroke-width="2.2"/><rect x="11" y="32" width="23" height="5" rx="2.5"/>',
  q: '<circle cx="9" cy="14" r="2.2"/><circle cx="16" cy="10" r="2.2"/><circle cx="22.5" cy="8.5" r="2.4"/><circle cx="29" cy="10" r="2.2"/><circle cx="36" cy="14" r="2.2"/><path d="M10 16l5 14h15l5-14-6 6-6.5-10-6.5 10z"/><rect x="11" y="32" width="23" height="5" rx="2"/>',
  k: '<path d="M22.5 6v7M19 9.5h7" stroke-width="2.8"/><path d="M13 29c-4-6-1-13 5-13 2.3 0 4 1.4 4.5 3 .5-1.6 2.2-3 4.5-3 6 0 9 7 5 13z"/><rect x="11" y="32" width="23" height="5" rx="2"/>'
};

function renderPieceHtml(code, styleName) {
  if (!code) return "";
  const white = code === code.toUpperCase();
  const kind = code.toLowerCase();
  if (styleName === "classic") {
    return `<span class="glyph ${white ? "gw" : "gb"}">${GLYPH[code]}</span>`;
  }
  const cls = `pc ${white ? "pw" : "pb"} pc-${styleName}`;
  if (styleName === "badge") {
    return `<span class="${cls}"><svg viewBox="0 0 45 45">${SVG_BODY[kind]}</svg></span>`;
  }
  return `<svg class="${cls}" viewBox="0 0 45 45">${SVG_BODY[kind]}</svg>`;
}
