const TIME_MODES = [
  { key: "3m", label: "3 хв", sec: 180 },
  { key: "5m", label: "5 хв", sec: 300 },
  { key: "10m", label: "10 хв", sec: 600 },
  { key: "off", label: "Без часу", sec: 0 }
];
const PROMO_LIST = [
  ["q", "Ферзь"],
  ["r", "Тура"],
  ["b", "Слон"],
  ["n", "Кінь"]
];
function getTimeSec(key) {
  const found = TIME_MODES.find((t) => t.key === key);
  return found ? found.sec : 600;
}
function formatMoveList(moves) {
  return (moves || []).map((m) => sqName(m[0], m[1]) + sqName(m[2], m[3]));
}
function encodeFriendCard(cfg) {
  const st = cfg.stats || { wins: 0, draws: 0, losses: 0 };
  const payload = {
    name: cfg.nickname || "Гравець",
    pts: cfg.points || 0,
    w: st.wins || 0,
    d: st.draws || 0,
    l: st.losses || 0
  };
  return btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
}
function decodeFriendCard(code) {
  try {
    const obj = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
    if (!obj || typeof obj.name !== "string") return null;
    return { name: obj.name.slice(0, 20), pts: Number(obj.pts) || 0 };
  } catch (_) {
    return null;
  }
}
