const PIECE_DEFS = `
<svg width="0" height="0" style="position:absolute">
  <defs>
    <linearGradient id="gw3d" x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="38%" stop-color="#faf2df"/>
      <stop offset="76%" stop-color="#e3d2ae"/>
      <stop offset="100%" stop-color="#b99e6b"/>
    </linearGradient>
    <linearGradient id="gb3d" x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0%" stop-color="#586170"/>
      <stop offset="35%" stop-color="#272c36"/>
      <stop offset="78%" stop-color="#13161c"/>
      <stop offset="100%" stop-color="#07090c"/>
    </linearGradient>
    <linearGradient id="goldTrim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#9e7422"/>
      <stop offset="50%" stop-color="#ffe7a3"/>
      <stop offset="100%" stop-color="#9e7422"/>
    </linearGradient>
  </defs>
</svg>`;
const SVG_3D = {
  p: '<ellipse cx="22.5" cy="39" rx="12.5" ry="2.2" fill="rgba(0,0,0,.38)" stroke="none"/>'
    + '<circle cx="22.5" cy="12.5" r="5.4"/>'
    + '<path d="M16.2 19.2c2 1.8 10.6 1.8 12.6 0l-1.3 2.4h-10z" fill="url(#goldTrim)"/>'
    + '<path d="M16.5 21.8c-1 4.2-2.4 7.6-4.2 10.4h20.4c-1.8-2.8-3.2-6.2-4.2-10.4z"/>'
    + '<rect x="10.2" y="32.2" width="24.6" height="3.2" rx="1.6" fill="url(#goldTrim)"/>'
    + '<rect x="9" y="35.2" width="27" height="3.3" rx="1.6"/>',
  r: '<ellipse cx="22.5" cy="39" rx="13.5" ry="2.2" fill="rgba(0,0,0,.4)" stroke="none"/>'
    + '<path d="M10.5 9h4.6v4.2h4.7V9h5.4v4.2h4.7V9h4.6v8.2H10.5z"/>'
    + '<rect x="12.2" y="17" width="20.6" height="2.6" rx="1.2" fill="url(#goldTrim)"/>'
    + '<path d="M14 19.6h17l1.8 12.6H12.2z"/>'
    + '<rect x="10" y="32.2" width="25" height="3.2" rx="1.6" fill="url(#goldTrim)"/>'
    + '<rect x="8.8" y="35.2" width="27.4" height="3.3" rx="1.6"/>',
  n: '<ellipse cx="22.5" cy="39" rx="13.5" ry="2.2" fill="rgba(0,0,0,.4)" stroke="none"/>'
    + '<path d="M14.2 32.2c.6-6.2 3.2-9.5 1.8-14.2-1.4-2.2-.8-5.5 2.1-7.4l1.2-3.4 3.4 2.4c4.8-.2 9.4 2.7 10.2 7.8.6 3.5-1.4 5.9-5.2 6.5l-3.6.6 4.4 7.7z"/>'
    + '<path d="M17.4 13.8c1.4 2.8 1.5 6.4-.2 10.6" fill="none" stroke="url(#goldTrim)" stroke-width="1.8"/>'
    + '<circle cx="25.8" cy="14" r="1.4" fill="url(#goldTrim)" stroke="none"/>'
    + '<rect x="10" y="32.2" width="25" height="3.2" rx="1.6" fill="url(#goldTrim)"/>'
    + '<rect x="8.8" y="35.2" width="27.4" height="3.3" rx="1.6"/>'
};
Object.assign(SVG_3D, {
  b: '<ellipse cx="22.5" cy="39" rx="13.2" ry="2.2" fill="rgba(0,0,0,.4)" stroke="none"/>'
    + '<circle cx="22.5" cy="8.2" r="2.6" fill="url(#goldTrim)"/>'
    + '<path d="M22.5 11c6.6 4.2 8.4 10.8 4.8 17.6H17.7c-3.6-6.8-1.8-13.4 4.8-17.6z"/>'
    + '<path d="M19.2 19.6h6.6M22.5 16.3v6.6" stroke="url(#goldTrim)" stroke-width="2.1"/>'
    + '<rect x="15.5" y="28.6" width="14" height="3.6" rx="1.6" fill="url(#goldTrim)"/>'
    + '<rect x="10" y="32.2" width="25" height="3.2" rx="1.6" fill="url(#goldTrim)"/>'
    + '<rect x="8.8" y="35.2" width="27.4" height="3.3" rx="1.6"/>',
  q: '<ellipse cx="22.5" cy="39" rx="14" ry="2.2" fill="rgba(0,0,0,.42)" stroke="none"/>'
    + '<circle cx="8.2" cy="13.2" r="2.2" fill="url(#goldTrim)"/>'
    + '<circle cx="15.2" cy="9.4" r="2.2" fill="url(#goldTrim)"/>'
    + '<circle cx="22.5" cy="7.8" r="2.5" fill="url(#goldTrim)"/>'
    + '<circle cx="29.8" cy="9.4" r="2.2" fill="url(#goldTrim)"/>'
    + '<circle cx="36.8" cy="13.2" r="2.2" fill="url(#goldTrim)"/>'
    + '<path d="M9.2 15.2l5 14h16.6l5-14-6.4 6.2-6.9-10.6-6.9 10.6z"/>'
    + '<rect x="12.5" y="29.2" width="20" height="3" rx="1.4" fill="url(#goldTrim)"/>'
    + '<rect x="9.6" y="32.2" width="25.8" height="3.2" rx="1.6" fill="url(#goldTrim)"/>'
    + '<rect x="8.4" y="35.2" width="28.2" height="3.3" rx="1.6"/>',
  k: '<ellipse cx="22.5" cy="39" rx="14" ry="2.2" fill="rgba(0,0,0,.42)" stroke="none"/>'
    + '<path d="M22.5 5v7.2M18.9 8.6h7.2" stroke="url(#goldTrim)" stroke-width="2.8" stroke-linecap="round"/>'
    + '<path d="M13 29.2c-4.4-6.2-1.4-14 5-14 2.3 0 4 1.3 4.5 3 .5-1.7 2.2-3 4.5-3 6.4 0 9.4 7.8 5 14z"/>'
    + '<rect x="12.2" y="29.2" width="20.6" height="3" rx="1.4" fill="url(#goldTrim)"/>'
    + '<rect x="9.6" y="32.2" width="25.8" height="3.2" rx="1.6" fill="url(#goldTrim)"/>'
    + '<rect x="8.4" y="35.2" width="28.2" height="3.3" rx="1.6"/>'
});
function pieceSvgHtml(code) {
  const w = code === code.toUpperCase();
  const key = (w ? "w" : "b") + code.toUpperCase();
  const th = (typeof state !== "undefined" && state.theme && state.theme !== "classic")
    ? state.theme + "/"
    : "";
  return `<img class="pc3d pc-img ${w ? "pc-w" : "pc-b"}" src="assets/pieces/${th}${key}.png?v=98" alt="">`;
}
function pieceSvgFallback(code) {
  const w = code === code.toUpperCase();
  const k = code.toLowerCase();
  return `<svg class="pc3d ${w ? "pc3d-w" : "pc3d-b"}" viewBox="0 0 45 45">${SVG_3D[k]}</svg>`;
}
