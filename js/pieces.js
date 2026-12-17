const PIECE_DEFS = `
<svg width="0" height="0" style="position:absolute">
  <defs>
    <linearGradient id="gw3d" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f3eee2"/>
      <stop offset="100%" stop-color="#d4cab4"/>
    </linearGradient>
    <linearGradient id="gb3d" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#4b5563"/>
      <stop offset="50%" stop-color="#1f242d"/>
      <stop offset="100%" stop-color="#0d1015"/>
    </linearGradient>
  </defs>
</svg>`;
const SVG_3D = {
  p: '<circle cx="22.5" cy="14" r="5.6"/><path d="M15 22.5c0-3 15-3 15 0l-2 9h-11z"/><rect x="11" y="32" width="23" height="5" rx="2.5"/>',
  r: '<path d="M11 10h4v4h5v-4h5v4h5v-4h4v8H11z"/><path d="M14 18h17l-1.5 14h-14z"/><rect x="10" y="32" width="25" height="5" rx="2"/>',
  n: '<path d="M14 32c1-7 4-11 2-17 4-5 12-5 15 0 2 3 1 6-3 7l-3 1 4 9z"/><circle cx="25" cy="14" r="1.4"/><rect x="10" y="32" width="25" height="5" rx="2"/>',
  b: '<circle cx="22.5" cy="9" r="2.7"/><path d="M22.5 12c6 4 8 10 5 16H17.5c-3-6-1-12 5-16z"/><rect x="11" y="32" width="23" height="5" rx="2.5"/>',
  q: '<circle cx="9" cy="14" r="2.2"/><circle cx="16" cy="10" r="2.2"/><circle cx="22.5" cy="8.5" r="2.4"/><circle cx="29" cy="10" r="2.2"/><circle cx="36" cy="14" r="2.2"/><path d="M10 16l5 14h15l5-14-6 6-6.5-10-6.5 10z"/><rect x="11" y="32" width="23" height="5" rx="2"/>',
  k: '<path d="M22.5 6v7M19 9.5h7" stroke-width="2.8"/><path d="M13 29c-4-6-1-13 5-13 2.3 0 4 1.4 4.5 3 .5-1.6 2.2-3 4.5-3 6 0 9 7 5 13z"/><rect x="11" y="32" width="23" height="5" rx="2"/>'
};
function pieceSvgHtml(code) {
  const w = code === code.toUpperCase();
  const k = code.toLowerCase();
  return `<svg class="pc3d ${w ? "pc3d-w" : "pc3d-b"}" viewBox="0 0 45 45">${SVG_3D[k]}</svg>`;
}
