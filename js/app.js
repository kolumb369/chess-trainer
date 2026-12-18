function handleResignClick() {
  if (state.gameOver) return;
  if (state.confirmAct !== "resign") {
    state.confirmAct = "resign";
    state.coachText = "Натисни «Здатися» ще раз для підтвердження.";
    render();
    return;
  }
  state.confirmAct = null;
  state.drawerOpen = false;
  if (typeof finishMatchWithReason === "function") {
    finishMatchWithReason(0, "Здача партії");
  } else {
    state.gameOver = true;
    state.status = "ПОРАЗКА: Здача партії";
  }
  render();
}
function handleDrawClick() {
  if (state.gameOver) return;
  if (state.confirmAct !== "draw") {
    state.confirmAct = "draw";
    state.coachText = "Натисни «Нічия» ще раз для підтвердження.";
    render();
    return;
  }
  state.confirmAct = null;
  state.drawerOpen = false;
  if (typeof finishMatchWithReason === "function") {
    finishMatchWithReason(0.5, "Нічия за згодою гравців");
  } else {
    state.gameOver = true;
    state.status = "НІЧИЯ: Нічия за згодою гравців";
  }
  render();
}
function buildAdvisorExplanation(pack, idx) {
  const opt = pack.options[idx];
  if (!opt) return "У цій позиції доступних ходів немає.";
  const op = (pack.phase === "opening" && typeof detectOpeningByMoves === "function")
    ? detectOpeningByMoves(state.matchMoves || [])
    : null;
  const alts = pack.options.filter((_, j) => j !== idx)
    .map((o) => `${o.shortSan || o.uci} — ${o.pros.split(",")[0]}`)
    .join("; ");
  if (op) {
    return `Дебют: ${op.name}. Рекомендований хід: ${opt.shortSan || opt.uci} (${opt.evalTxt}). Альтернативи: ${alts || "немає"}. Пояснення: ${op.idea} ${op.goals}`;
  }
  return `${pack.phaseUa}. Рекомендований хід: ${opt.shortSan || opt.uci} (${opt.evalTxt}). Альтернативи: ${alts || "немає"}. ${opt.summary}`;
}
function refreshTrainerAdvisor() {
  if (state.mode !== "trainer" || state.gameOver) {
    state.advisor = null;
    state.altMoves = [];
    return;
  }
  const ply = (state.matchMoves || []).length;
  const pack = computeTrainerOptions(state.grid, state, state.turn, ply, state.seenPos);
  state.advisor = pack;
  state.advisorIdx = 0;
  if (pack.options.length) {
    state.hintMove = pack.options[0].move;
    state.altMoves = pack.options.slice(1).map((o) => o.move);
    state.threatMoves = pack.threats.map((t) => t.m);
    state.coachText = buildAdvisorExplanation(pack, 0);
  } else {
    state.hintMove = null;
    state.altMoves = [];
  }
}
function renderBitmapTitle(text) {
  return `<div class="bmp-word">` + text.toUpperCase().split("").map((ch) =>
    ch === " " ? `<span class="bmp-gap"></span>` : `<img src="assets/font/${ch}.png?v=106" alt="${ch}">`
  ).join("") + `</div>`;
}
function finalizeIfTerminal(sideToMove) {
  const leg = validMoves(state.grid, sideToMove, state);
  if (leg.length > 0) return checkAutoDrawConditions();
  const inChk = kingInCheck(state.grid, sideToMove);
  if (inChk) {
    const playerWon = sideToMove !== state.playerSide;
    finishMatchWithReason(state.mode === "solo" ? 0.5 : (playerWon ? 1 : 0), "Мат");
  } else {
    finishMatchWithReason(0.5, "Пат");
  }
  return true;
}
function spawnEmotePopup(emId) {
  if (!emId) return;
  document.querySelectorAll(".emote-stage").forEach((el) => el.remove());
  const stg = document.createElement("div");
  stg.className = "emote-stage";
  const img = document.createElement("img");
  img.src = "assets/emotes/" + emId + ".png?v=106";
  img.alt = "";
  stg.appendChild(img);
  stg.addEventListener("animationend", () => stg.remove(), { once: true });
  document.body.appendChild(stg);
}
const PLAYER_EMOTES = [
  { id: "e5", label: "Браво" },
  { id: "e6", label: "Монокль" },
  { id: "e7", label: "Кава" },
  { id: "e8", label: "Мат поруч" }
];
const BOT_QUIPS = {
  e1: "Непогана спроба, але пастку я бачив.",
  e2: "Ого, несподіваний хід!",
  e3: "Ой, здається, хтось подарував фігуру.",
  e4: "Король почувається як удома."
};
const WORLD_TIERS = [
  { name: "Історичний пік (Магнус Карлсен, 2014)", pts: 2882, tag: "Рекорд FIDE" },
  { name: "Поріг гросмейстера (GM)", pts: 2500, tag: "Титул FIDE" },
  { name: "Поріг міжнародного майстра (IM)", pts: 2400, tag: "Титул FIDE" },
  { name: "Поріг майстра FIDE (FM)", pts: 2300, tag: "Титул FIDE" },
  { name: "Поріг кандидата в майстри (CM)", pts: 2200, tag: "Титул FIDE" },
  { name: "Клубний гравець", pts: 1400, tag: "Орієнтир" },
  { name: "Базовий старт Mateus Chess", pts: 500, tag: "Старт" }
];
function calcEloDelta(myElo, oppElo, score, k = 32) {
  const expected = 1 / (1 + Math.pow(10, (oppElo - myElo) / 400));
  return Math.round(k * (score - expected));
}
function currentOppElo() {
  return state.level === "easy" ? 400 : state.level === "hard" ? 1100 : 600;
}
function recordMatchResult(score, resName) {
  if (state.mode === "solo" || state.mode === "trainer" || state.ratedDone) return "";
  state.ratedDone = true;
  const myElo = 500 + (state.cfg.points || 0);
  const oppElo = currentOppElo();
  const delta = calcEloDelta(myElo, oppElo, score, 32);
  const nextPts = Math.max(-400, (state.cfg.points || 0) + delta);
  state.cfg.points = nextPts;
  const st = state.cfg.stats || { wins: 0, draws: 0, losses: 0 };
  if (score === 1) st.wins += 1;
  else if (score === 0.5) st.draws += 1;
  else st.losses += 1;
  state.cfg.stats = st;
  const sign = delta >= 0 ? "+" + delta : String(delta);
  const games = Array.isArray(state.cfg.games) ? state.cfg.games : [];
  games.unshift({
    res: resName,
    opp: LEVEL_UA[state.level],
    oppElo,
    delta: sign,
    eloAfter: 500 + nextPts,
    side: state.playerSide,
    moves: (state.matchMoves || []).slice()
  });
  state.cfg.games = games.slice(0, 12);
  saveCfg(state.cfg);
  return `${resName}: ${sign} Elo (${500 + nextPts}).`;
}
function openGameReview(gameObj, ply) {
  const g = startGrid();
  const meta = { castle: cloneCastle(FRESH_CASTLE), ep: null };
  const clamped = Math.max(0, Math.min(ply, gameObj.moves.length));
  let last = null;
  for (let i = 0; i < clamped; i++) {
    stepPiece(g, gameObj.moves[i], meta);
    last = gameObj.moves[i];
  }
  state.reviewGame = gameObj;
  state.reviewPly = clamped;
  state.grid = g;
  state.lastMove = last;
  state.flipped = gameObj.side === "b";
  state.screen = "review";
  render();
}
function buildArrowsSvg(good, threats, flipped, altMoves) {
  const pt = (r, c) => [(flipped ? 7 - c : c) * 12.5 + 6.25, (flipped ? 7 - r : r) * 12.5 + 6.25];
  const line = (m, col, w, op) => {
    if (!m) return "";
    const [x1, y1] = pt(m[0], m[1]);
    const [x2, y2] = pt(m[2], m[3]);
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const ex = x2 - ux * 3.1, ey = y2 - uy * 3.1;
    const lx = ex - ux * 2.5 - uy * 2.0, ly = ey - uy * 2.5 + ux * 2.0;
    const rx = ex - ux * 2.5 + uy * 2.0, ry = ey - uy * 2.5 - ux * 2.0;
    return `<line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/><polygon points="${x2},${y2} ${lx},${ly} ${rx},${ry}" fill="${col}" opacity="${op}"/>`;
  };
  const alts = (Array.isArray(altMoves) ? altMoves : []).map((m) => line(m, "#38bdf8", "1.45", "0.68")).join("");
  const red = (Array.isArray(threats) ? threats : (threats ? [threats] : [])).map((m) => line(m, "#ef4444", "1.95", "0.86")).join("");
  return `<svg class="arrow-layer" viewBox="0 0 100 100">${alts}${red}${line(good, "#22c55e", "2.25", "0.95")}</svg>`;
}
function fmtClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function syncClockDom() {
  const modeKey = (state.cfg && state.cfg.timeMode) || "10+0";
  const isOff = modeKey === "off";
  if (!state.clockStarted) {
    const presetSec = getTimeSec(modeKey);
    if (state.clockW !== presetSec || state.clockB !== presetSec) {
      state.clockW = presetSec;
      state.clockB = presetSec;
    }
    state.lastTickMs = Date.now();
  } else if (state.screen === "game" && !state.gameOver && !isOff) {
    const now = Date.now();
    if (state.lastTickMs) {
      const dt = (now - state.lastTickMs) / 1000;
      if (dt > 0 && dt < 5) {
        if (state.turn === "w") state.clockW = Math.max(0, state.clockW - dt);
        else state.clockB = Math.max(0, state.clockB - dt);
        if (state.clockW <= 0 || state.clockB <= 0) {
          const lostSide = state.clockW <= 0 ? "w" : "b";
          const winSide = lostSide === "w" ? "b" : "w";
          if (!hasMatingMaterial(state.grid, winSide)) {
            finishMatchWithReason(0.5, "Недостатньо матеріалу для мату");
          } else {
            const won = winSide === state.playerSide;
            finishMatchWithReason(state.mode === "solo" ? 0.5 : (won ? 1 : 0), "Закінчився час");
          }
          render();
          return;
        }
      }
    }
    state.lastTickMs = now;
  } else {
    state.lastTickMs = Date.now();
  }
  const oppSide = state.playerSide === "w" ? "b" : "w";
  const oppEl = document.getElementById("clock-opp");
  const meEl = document.getElementById("clock-me");
  if (oppEl) {
    oppEl.style.display = isOff ? "none" : "";
    if (!isOff) oppEl.textContent = "⏱ " + fmtClock(oppSide === "w" ? state.clockW : state.clockB);
  }
  if (meEl) {
    meEl.style.display = isOff ? "none" : "";
    if (!isOff) meEl.textContent = "⏱ " + fmtClock(state.playerSide === "w" ? state.clockW : state.clockB);
  }
}
if (!window.__mateusClock) {
  window.__mateusClock = setInterval(syncClockDom, 500);
}
const CFG_KEY = "chess_trainer_cfg_v1";
const DEFAULT_CFG = { nickname: "Гравець", sound: true, graphics: "high", coords: true, autoHint: true };
function loadCfg() {
  try { return Object.assign({}, DEFAULT_CFG, JSON.parse(localStorage.getItem(CFG_KEY) || "{}")); }
  catch (_) { return Object.assign({}, DEFAULT_CFG); }
}
function saveCfg(cfg) {
  try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (_) {}
}
function playMoveTone(isCapture) {
  if (!state.cfg || !state.cfg.sound) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!state.audioCtx) state.audioCtx = new Ctx();
    const ctx = state.audioCtx;
    if (ctx.state === "suspended") ctx.resume();
    const hit = (offset, bodyHz, clickHz, vol) => {
      const t = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(bodyHz, t);
      osc.frequency.exponentialRampToValueAtTime(52, t + 0.055);
      og.gain.setValueAtTime(vol, t);
      og.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      osc.connect(og); og.connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.07);
      const len = Math.floor(ctx.sampleRate * 0.018);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.value = clickHz;
      flt.Q.value = 3.2;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(vol * 1.15, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.018);
      src.connect(flt); flt.connect(ng); ng.connect(ctx.destination);
      src.start(t);
    };
    if (isCapture) {
      hit(0, 210, 1280, 0.24);
      hit(0.052, 165, 940, 0.30);
    } else {
      hit(0, 175, 960, 0.26);
    }
  } catch (_) {}
}
window.onerror = (m, s, l) => {
  const el = document.getElementById("app");
  if (el) el.textContent = "JS error: " + m + " (line " + l + ")";
};
const GLYPH = {
  K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
  k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟"
};
const MODES = ["bot", "solo", "trainer"];
const MODE_UA = { bot: "Бот", solo: "Сам із собою", trainer: "Тренажер" };
const LEVELS = ["easy", "medium", "hard"];
const LEVEL_UA = { easy: "Новачок", medium: "Середній", hard: "Сильний" };
const THEMES = ["classic", "oak", "diamond", "emerald"];
const OPENINGS = ["free", "london", "grob", "larsen", "french", "slav", "kid", "modern"];
const THEME_UA = { classic: "Мармур", oak: "Дуб", diamond: "Алмаз", emerald: "Смарагд" };
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const state = {
  version: "v34", screen: "menu", prevScreen: "menu", menuActive: "Головна", syncOpen: false, syncDraft: "", botEmote: "e1", botEmoteCd: 4, meEmote: null, popEmote: null, popSeq: 0, emoteOpen: false, cfg: loadCfg(), seenPos: {}, mode: "bot", level: "medium", theme: "classic", botOpening: "free", chosenColor: "w", playerSide: "w", botPly: 0, playerPly: 0, busy: false, castle: cloneCastle(FRESH_CASTLE), ep: null, halfMoves: 0, pendingPromo: null, confirmAct: null, mistakeChoice: null,
  flipped: false, grid: [], turn: "w", selected: null,
  lastMove: null, gameOver: false, ratedDone: false, endSummary: null, clockStarted: false, matchMoves: [], reviewGame: null, reviewPly: 0, clockW: getTimeSec((loadCfg && loadCfg().timeMode) || "10+0"), clockB: getTimeSec((loadCfg && loadCfg().timeMode) || "10+0"), lastTickMs: Date.now(), animateMove: false, lastActionKey: "", hintMove: null, threatMoves: [], altMoves: [], advisor: null, advisorIdx: 0, coachText: "Натисни «Підказка» у будь-який момент партії — отримаєш хід і розбір позиції.", history: [], lessons: [], lessonIdx: 0,
  status: "Mateus Chess: твій хід (білі)"
};
const inside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const white = (p) => p !== "" && p === p.toUpperCase();
const copyG = (g) => g.map((row) => row.slice());
const sqName = (r, c) => "abcdefgh"[c] + (8 - r);
function startGrid() {
  return [
    ["r","n","b","q","k","b","n","r"],
    ["p","p","p","p","p","p","p","p"],
    ["","","","","","","",""],["","","","","","","",""],
    ["","","","","","","",""],["","","","","","","",""],
    ["P","P","P","P","P","P","P","P"],
    ["R","N","B","Q","K","B","N","R"]
  ];
}
function stepPiece(g, m, meta) { applyCoreMove(g, m, meta); }
function rawMoves(g, side) {
  const w = side === "w", out = [];
  const slide = (r, c, dirs) => {
    for (const [dr, dc] of dirs) {
      let nr = r + dr, nc = c + dc;
      while (inside(nr, nc)) {
        const t = g[nr][nc];
        if (!t) out.push([r, c, nr, nc]);
        else { if (white(t) !== w) out.push([r, c, nr, nc]); break; }
        nr += dr; nc += dc;
      }
    }
  };
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = g[r][c];
    if (!p || white(p) !== w) continue;
    const k = p.toLowerCase();
    if (k === "p") {
      const d = w ? -1 : 1, home = w ? 6 : 1;
      if (inside(r + d, c) && !g[r + d][c]) {
        out.push([r, c, r + d, c]);
        if (r === home && !g[r + 2 * d][c]) out.push([r, c, r + 2 * d, c]);
      }
      for (const dc of [-1, 1]) {
        const nr = r + d, nc = c + dc;
        if (inside(nr, nc) && g[nr][nc] && white(g[nr][nc]) !== w) out.push([r, c, nr, nc]);
      }
    } else if (k === "n") {
      for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
        const nr = r + dr, nc = c + dc;
        if (inside(nr, nc) && (!g[nr][nc] || white(g[nr][nc]) !== w)) out.push([r, c, nr, nc]);
      }
    } else if (k === "b") slide(r, c, [[-1,-1],[-1,1],[1,-1],[1,1]]);
    else if (k === "r") slide(r, c, [[-1,0],[1,0],[0,-1],[0,1]]);
    else if (k === "q") slide(r, c, [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]]);
    else if (k === "k") {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = r + dr, nc = c + dc;
        if (inside(nr, nc) && (!g[nr][nc] || white(g[nr][nc]) !== w)) out.push([r, c, nr, nc]);
      }
    }
  }
  return out;
}
function kingInCheck(g, side) {
  const king = side === "w" ? "K" : "k", opp = side === "w" ? "b" : "w";
  let kr = -1, kc = -1;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (g[r][c] === king) { kr = r; kc = c; }
  return kr < 0 || rawMoves(g, opp).some((m) => m[2] === kr && m[3] === kc);
}
const validMoves = (g, side, meta) => [...rawMoves(g, side), ...extraSpecialMoves(g, side, meta)].filter((m) => {
  const cg = copyG(g); stepPiece(cg, m, meta ? { castle: cloneCastle(meta.castle), ep: meta.ep } : null); return !kingInCheck(cg, side);
});
function scoreGrid(g, side) {
  let s = 0;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = g[r][c];
    if (!p) continue;
    const v = VAL[p.toLowerCase()] + (7 - Math.abs(r - 3.5) - Math.abs(c - 3.5)) * 0.05;
    s += (white(p) === (side === "w")) ? v : -v;
  }
  return s;
}
function botMove(side) {
  let book = null;
  if (side === "w" && state.botOpening !== "free") {
    book = pickOpeningBookMove(state.grid, state.botOpening, state.botPly);
  } else if (side === "b" && state.botOpening !== "free") {
    book = pickBlackOpeningMove(state.grid, state.botOpening, state.botPly);
  }
  const best = book ? book.move : chooseBestEngineMove(state.grid, side, state.level, state.seenPos);
  if (!best) return null;
  stepPiece(state.grid, best, state);
  if (Array.isArray(state.matchMoves)) state.matchMoves.push(best);
  if (state.clockStarted) addIncrementForSide(side);
  state.botPly += 1;
  const k = posKey(state.grid, side === "w" ? "b" : "w");
  state.seenPos[k] = (state.seenPos[k] || 0) + 1;
  state.lastMove = best;
  state.animateMove = true;
  state.botEmoteCd = (typeof state.botEmoteCd === "number" ? state.botEmoteCd : 5) - 1;
  if (state.botEmoteCd <= 0) {
    state.botEmote = kingInCheck(state.grid, state.playerSide) ? "e4" : (state.grid[best[2]][best[3]] ? "e1" : (Math.random() < 0.5 ? "e2" : "e1"));
    state.botEmoteCd = 5 + Math.floor(Math.random() * 2);
    spawnEmotePopup(state.botEmote);
  }
  const uci = sqName(best[0], best[1]) + sqName(best[2], best[3]);
  if (book) state.coachText = book.note;
  return uci;
}
function resetGame() {
  state.grid = startGrid();
  state.turn = "w";
  state.selected = null;
  state.lastMove = null;
  state.gameOver = false;
  state.ratedDone = false;
  state.endSummary = null;
  state.clockStarted = false;
  state.matchMoves = [];
  state.reviewGame = null;
  state.reviewPly = 0;
  applySelectedTimeControl();
  state.halfMoves = 0;
  state.pendingPromo = null;
  state.confirmAct = null;
  state.mistakeChoice = null;
  state.lastTickMs = Date.now();
  if (state.gameOver && state.endSummary) {
    const pop = buildEndPopupEl();
    if (pop) root.appendChild(pop);
  }
  state.animateMove = false;
  state.lastActionKey = "";
  state.hintMove = null;
  state.threatMoves = [];
  state.altMoves = [];
  state.advisor = null;
  state.advisorIdx = 0;
  state.history = [];
  state.seenPos = {};
  state.botPly = 0;
  state.playerPly = 0;
  state.botEmoteCd = 4;
  const opDef = BOT_OPENINGS[state.botOpening];
  const isBlackDef = Boolean(opDef && opDef.side === "b");
  state.playerSide = isBlackDef ? "w" : state.chosenColor;
  state.castle = cloneCastle(FRESH_CASTLE);
  state.ep = null;
  state.busy = false;
  state.gameOver = false;
  state.flipped = state.playerSide === "b";
  if (state.playerSide === "b") {
    const first = botMove("w");
    state.turn = "b";
    state.status = (state.mode === "trainer" ? "Тренажер" : "Бот") + " (білі, " + BOT_OPENINGS[state.botOpening].name + "): " + first + " | твій хід (чорні)";
    if (state.mode === "trainer") {
      refreshTrainerAdvisor();
    }
  } else if (isBlackDef) {
    const wf = opDef.whiteFirst;
    const wMove = [8 - +wf[1], "abcdefgh".indexOf(wf[0]), 8 - +wf[3], "abcdefgh".indexOf(wf[2])];
    stepPiece(state.grid, wMove, state);
    const bFirst = botMove("b");
    state.playerPly = 1;
    state.turn = "w";
    state.coachText = opDef.seq[0].note;
    state.status = opDef.name + ": 1. " + wf + " " + (bFirst || "") + " | твій 2-й хід (білі)";
  } else {
    state.status = state.mode === "trainer" ? "Тренажер (" + BOT_OPENINGS[state.botOpening].name + "): твій хід (білі)" : "Mateus Chess: твій хід (білі)";
    if (state.mode === "trainer") {
      refreshTrainerAdvisor();
    } else {
      state.coachText = "Початок партії: контролюй центр, виводь коней і слонів та бережи короля.";
    }
  }
  render();
}
function onTap(r, c) {
  if (state.gameOver || state.mistakeChoice) return;
  const w = state.turn === "w", cell = state.grid[r][c];
  if (!state.selected) {
    if (cell && white(cell) === w) { state.selected = [r, c]; render(); }
    return;
  }
  const [sr, sc] = state.selected;
  state.selected = null;
  if (cell && white(cell) === w) { if (sr !== r || sc !== c) state.selected = [r, c]; render(); return; }
  if (state.busy) return;
  const ok = validMoves(state.grid, state.turn, state).some((m) => m[0] === sr && m[1] === sc && m[2] === r && m[3] === c);
  if (!ok) { state.status = "Заборонено: " + sqName(sr, sc) + " -> " + sqName(r, c); render(); return; }
  state.busy = true;
  state.history.push({ grid: copyG(state.grid), turn: state.turn, lastMove: state.lastMove, castle: cloneCastle(state.castle), ep: state.ep, playerPly: state.playerPly, botPly: state.botPly });
  const wasCap = Boolean(state.grid[r][c]);
  stepPiece(state.grid, [sr, sc, r, c], state);
  if (Array.isArray(state.matchMoves)) state.matchMoves.push([sr, sc, r, c]);
  if (!state.clockStarted && (state.mode === "solo" || (w ? "w" : "b") === state.playerSide)) { state.clockStarted = true; state.lastTickMs = Date.now(); }
  if (state.clockStarted) addIncrementForSide(w ? "w" : "b");
  if (finalizeIfTerminal(w ? "b" : "w")) { render(); return; }
  playMoveTone(wasCap);
  const pk = posKey(state.grid, w ? "b" : "w");
  state.seenPos[pk] = (state.seenPos[pk] || 0) + 1;
  const mv = sqName(sr, sc) + sqName(r, c);
  state.lastMove = [sr, sc, r, c];
  state.animateMove = true;
  state.hintMove = null;
  state.threatMoves = [];
  state.altMoves = [];
  state.advisor = null;
  state.advisorIdx = 0;
  state.coachText = analyzeMoveDetailed(state.history[state.history.length - 1].grid, state.grid, w ? "w" : "b", [sr, sc, r, c], state.seenPos);
  if (state.mode === "solo") {
    state.turn = w ? "b" : "w";
    state.status = "Хід " + mv + " | далі " + (state.turn === "w" ? "білі" : "чорні");
  } else {
    const botSide = state.playerSide === "w" ? "b" : "w";
    const prevHint = state.hintMove;
    state.playerPly += 1;
    const rep = botMove(botSide);
    state.turn = state.playerSide;
    if (finalizeIfTerminal(state.playerSide)) { render(); return; }
    if (state.mode === "trainer") {
      const recUci = prevHint ? sqName(prevHint[0], prevHint[1]) + sqName(prevHint[2], prevHint[3]) : "";
      const nextGuide = buildTrainerGuide(state.grid, state.playerSide, state.botOpening, state.playerPly, state.seenPos);
      state.hintMove = nextGuide.move;
      const evalPlayed = evaluatePos(state.grid, state.playerSide);
      const isWeak = recUci && mv !== recUci && evalPlayed < -120;
      refreshTrainerAdvisor();
      state.coachText = (isWeak ? "Альтернатива " + mv + " (було " + recUci + ") — позицію перераховано. " : "Хід " + mv + " прийнято — позицію перераховано. ") + state.coachText;
      state.status = "Тренажер | Ти: " + mv + (rep ? " | Суперник: " + rep : " | Кінець партії");
    } else {
      const repInfo = inspectPosition(state.grid, state.playerSide);
      const posTxt = buildPositionReport(state.grid, state.playerSide);
      state.coachText = repInfo.status === "ok" ? state.coachText.split(" Король ")[0] + " " + posTxt : posTxt;
      if (repInfo.status === "checkmate" || repInfo.status === "stalemate") {
        state.gameOver = true;
        const sc = repInfo.status === "stalemate" ? 0.5 : (state.turn === state.playerSide ? 0 : 1);
        const rTxt = recordMatchResult(sc, sc === 1 ? "Перемога" : sc === 0 ? "Поразка" : "Пат");
        if (rTxt) state.coachText = rTxt + " " + state.coachText;
        state.status = (repInfo.status === "checkmate" ? "МАТ! " : "ПАТ! ") + "Ти: " + mv + (rep ? " | Бот: " + rep : "");
      } else {
        state.status = (repInfo.status === "check" ? "ШАХ! " : "") + "Ти: " + mv + (rep ? " | Бот: " + rep : "");
      }
    }
  }
  state.busy = false;
  render();
}
function mkBtn(txt, active, fn) {
  const b = document.createElement("button");
  b.textContent = txt;
  if (active) b.className = "active";
  b.onclick = fn;
  return b;
}
const AVATARS = [
  { id: "sage", icon: "🧙", label: "Мудрець", need: 0, tier: "std" },
  { id: "knight", icon: "♞", label: "Вершник", need: 0, tier: "std" },
  { id: "rook", icon: "♜", label: "Башта", need: 0, tier: "std" },
  { id: "queen", icon: "♛", label: "Ферзь (100)", need: 100, tier: "pts" },
  { id: "crown", icon: "♚", label: "Корона (300)", need: 300, tier: "pts" },
  { id: "prem", icon: "★", label: "Своє фото", need: 9999, tier: "prem" }
];
const BASE_RATING = [
  { name: "Мудрець", pts: 240 },
  { name: "Євген", pts: 120 },
  { name: "Андрій", pts: 90 }
];
function renderMenuOrSettings(root) {
  const card = document.createElement("div");
  const curAv = AVATARS.find((a) => a.id === state.cfg.avatar) || AVATARS[0];
  card.className = "menu-card" + (state.screen === "menu" ? " menu-bg" : " sub-gold");
  if (state.screen === "menu") {
    const avHtml = `<img src="assets/avatar-main.png?v=106" alt="">`;
    const crown = `<svg class="mateus-crown" viewBox="0 0 36 20"><path fill="#e8c97a" d="M3 16L1 5l9 5 8-8 8 8 9-5-2 11z"/></svg>`;
    card.innerHTML = `<img class="menu-bg-img" src="assets/menu-bg.png?v=106" alt=""><div class="mateus-brand"><div class="mateus-avatar">${avHtml}</div>${crown}${renderBitmapTitle("MATEUS CHESS")}<p class="menu-sub">THINK. PLAN. WIN.</p><div class="mateus-rule">◆</div></div>`;
    const list = document.createElement("div");
    list.className = "mateus-list";
    const items = [
      ["M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z", "Головна", state.menuActive === "Головна", () => { state.menuActive = "Головна"; state.screen = "menu"; render(); }],
      ["M7 20h10v-2H7zm2-3h6l1-6-3-3 1-3-4 1-2 4 2 2z", "Грати", state.menuActive === "Грати", () => { state.menuActive = "Грати"; state.mode = "bot"; state.screen = "game"; resetGame(); }],
      ["M4 18h3v-6H4zm6 0h3V9h-3zm6 0h3V5h-3z", "Тренування", state.menuActive === "Тренування", () => { state.menuActive = "Тренування"; state.mode = "trainer"; state.screen = "game"; resetGame(); }],
      ["M4 4h16v14H6l-2 2z", "Сам із собою", state.menuActive === "Сам із собою", () => { state.menuActive = "Сам із собою"; state.mode = "solo"; state.screen = "game"; resetGame(); }],
      ["M4 5h7v14H4zm9 0h7v14h-7z", "Дебюти", state.menuActive === "Дебюти", () => { state.menuActive = "Дебюти"; state.mode = "trainer"; state.drawerOpen = true; state.screen = "game"; resetGame(); }],
      ["M6 4h12v4a6 6 0 0 1-12 0zm4 12h4v3h-4z", "Рейтинг", state.menuActive === "Рейтинг", () => { state.menuActive = "Рейтинг"; state.prevScreen = "menu"; state.screen = "rating"; render(); }],
      ["M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0-5l2 2 3-1 1 3 3 1-1 3 1 3-3 1-1 3-3-1-2 2-2-2-3 1-1-3-3-1 1-3-1-3 3-1 1-3 3 1z", "Налаштування", state.menuActive === "Налаштування", () => { state.menuActive = "Налаштування"; state.prevScreen = "menu"; state.screen = "settings"; render(); }]
    ];
    items.forEach(([pathD, txt, act, fn]) => {
      const b = document.createElement("button");
      b.className = "mateus-item" + (act ? " active" : "");
      b.innerHTML = `<svg class="m-ico" viewBox="0 0 24 24"><path d="${pathD}"/></svg><span>${txt}</span>${act ? `<span class="m-arrow">▸</span>` : ""}`;
      b.onclick = fn;
      list.appendChild(b);
    });
    card.appendChild(list);
  } else if (state.screen === "rating") {
    const myElo = 500 + (state.cfg.points || 0);
    const st = state.cfg.stats || { wins: 0, draws: 0, losses: 0 };
    const total = st.wins + st.draws + st.losses;
    const winPct = total ? Math.round((st.wins / total) * 100) : 0;
    const meName = state.cfg.nickname || "Гравець";
    const extraFriends = Array.isArray(state.cfg.friends) ? state.cfg.friends : [];
    const ladder = [
      ...[...BASE_RATING, ...extraFriends].map((r) => ({ name: r.name, elo: 500 + r.pts, me: false })),
      { name: meName, elo: myElo, me: true }
    ].sort((a, b) => b.elo - a.elo);
    const myRank = ladder.findIndex((r) => r.me) + 1;
    card.innerHTML = `<h2 class="menu-title">${meName}</h2><p class="menu-sub">Місце #${myRank} · ${myElo} Elo</p>`;
    const statRow = document.createElement("div");
    statRow.className = "lb-row";
    statRow.textContent = `Партій: ${total} · Перемог: ${st.wins} · Нічиїх: ${st.draws} · Поразок: ${st.losses} (${winPct}%)`;
    card.appendChild(statRow);
    ladder.forEach((r, idx) => {
      const div = document.createElement("div");
      div.className = "lb-row";
      div.textContent = `#${idx + 1} ${r.name}${r.me ? " (ви)" : ""} — ${r.elo} Elo`;
      card.appendChild(div);
    });
    const games = Array.isArray(state.cfg.games) ? state.cfg.games : [];
    if (!games.length) {
      const empty = document.createElement("div");
      empty.className = "lb-row";
      empty.textContent = "Зіграних партій ще немає — заверши матч проти бота, щоб з’явився аналіз.";
      card.appendChild(empty);
    } else {
      games.forEach((gm) => {
        const b = mkBtn(`${gm.res} vs ${gm.opp} (${gm.delta} Elo · ${gm.moves.length} півходів) — Аналіз`, false, () => openGameReview(gm, gm.moves.length));
        b.className = "mateus-item";
        card.appendChild(b);
      });
    }
    const syncRow = document.createElement("div");
    syncRow.className = "bar";
    syncRow.appendChild(mkBtn("Мій код Elo", state.syncOpen, () => {
      state.syncOpen = !state.syncOpen;
      state.syncDraft = encodeFriendCard(state.cfg);
      if (state.syncOpen && navigator.clipboard) navigator.clipboard.writeText(state.syncDraft).catch(() => {});
      render();
    }));
    syncRow.appendChild(mkBtn("Імпорт друга", false, () => {
      state.syncOpen = true;
      state.syncDraft = "";
      render();
    }));
    card.appendChild(syncRow);
    if (state.syncOpen) {
      const box = document.createElement("div");
      box.className = "sync-card";
      const inp = document.createElement("input");
      inp.className = "menu-input";
      inp.placeholder = "Встав код профілю друга";
      inp.value = state.syncDraft;
      inp.oninput = () => { state.syncDraft = inp.value; };
      box.appendChild(inp);
      box.appendChild(mkBtn("Зберегти друга в таблицю", true, () => {
        const parsed = decodeFriendCard(state.syncDraft);
        if (!parsed) return;
        const list = Array.isArray(state.cfg.friends) ? state.cfg.friends : [];
        state.cfg.friends = [...list.filter((f) => f.name !== parsed.name), parsed];
        state.syncOpen = false;
        saveCfg(state.cfg);
        render();
      }));
      card.appendChild(box);
    }
    const back = mkBtn("Назад у меню", true, () => { state.screen = "menu"; render(); });
    back.className = "mateus-item active";
    card.appendChild(back);
  } else if (state.screen === "review" && state.reviewGame) {
    const gm = state.reviewGame;
    const side = gm.side || "w";
    const info = analyzeReviewStep(gm.moves, state.reviewPly, side);
    state.grid = info.grid;
    state.lastMove = info.last;
    card.innerHTML = `<h2 class="menu-title">Аналіз партії</h2><p class="menu-sub">${gm.res} vs ${gm.opp} (${gm.delta} Elo) · Півхід ${state.reviewPly}/${gm.moves.length} · ${info.badge}</p>`;
    const bWrap = document.createElement("div");
    bWrap.className = "board-frame review-frame";
    const base = Array.from({ length: 8 }, (_, i) => i);
    const ord = state.flipped ? base.slice().reverse() : base;
    const rCol = document.createElement("div");
    rCol.className = "ranks-col";
    ord.forEach((r) => { const s = document.createElement("span"); s.textContent = String(8 - r); rCol.appendChild(s); });
    bWrap.appendChild(rCol);
    const bd = document.createElement("div");
    bd.className = "board theme-" + state.theme;
    ord.forEach((r) => ord.forEach((c) => {
      const sq = document.createElement("div");
      const lm = info.last && ((info.last[0] === r && info.last[1] === c) || (info.last[2] === r && info.last[3] === c));
      sq.className = "sq " + ((r + c) % 2 ? "dark" : "light") + (lm ? " last" : "");
      if (info.grid[r][c]) sq.innerHTML = pieceSvgHtml(info.grid[r][c]);
      bd.appendChild(sq);
    }));
    if (info.bestMove || (info.threatMoves && info.threatMoves.length)) {
      const aw = document.createElement("div");
      aw.innerHTML = buildArrowsSvg(info.bestMove, info.threatMoves, state.flipped);
      bd.appendChild(aw.firstElementChild);
    }
    bWrap.appendChild(bd);
    const fRow = document.createElement("div");
    fRow.className = "files-row";
    ord.forEach((c) => { const s = document.createElement("span"); s.textContent = "abcdefgh"[c]; fRow.appendChild(s); });
    bWrap.appendChild(fRow);
    card.appendChild(bWrap);

    const rep = document.createElement("div");
    rep.className = "coach-box";
    rep.textContent = info.text;
    card.appendChild(rep);

    if (info.alternatives.length) {
      const altBox = document.createElement("div");
      altBox.className = "alt-line";
      altBox.textContent = "Альтернативи (оцінка в пішаках): " + info.alternatives.join(" · ");
      card.appendChild(altBox);
    }

    const chips = document.createElement("div");
    chips.className = "move-chips";
    formatMoveList(gm.moves).forEach((lbl, idx) => {
      const b = mkBtn(`${idx + 1}. ${lbl}`, state.reviewPly === idx + 1, () => openGameReview(gm, idx + 1));
      b.className = "move-chip" + (state.reviewPly === idx + 1 ? " active" : "");
      chips.appendChild(b);
    });
    card.appendChild(chips);

    const nav = document.createElement("div");
    nav.className = "bar";
    const bPrev = mkBtn("‹ Назад", false, () => openGameReview(gm, state.reviewPly - 1));
    const bNext = mkBtn("Вперед ›", false, () => openGameReview(gm, state.reviewPly + 1));
    const bBack = mkBtn("До рейтингу", true, () => { state.screen = "rating"; render(); });
    bPrev.className = "mateus-item";
    bNext.className = "mateus-item";
    bBack.className = "mateus-item active";
    nav.appendChild(bPrev);
    nav.appendChild(bNext);
    nav.appendChild(bBack);
    card.appendChild(nav);
  } else {
    card.innerHTML = `<h2 class="menu-title">Налаштування</h2>`;
    const lbl = document.createElement("label");
    lbl.className = "menu-label";
    lbl.textContent = "Нікнейм";
    const inp = document.createElement("input");
    inp.className = "menu-input";
    inp.maxLength = 20;
    inp.value = state.cfg.nickname;
    inp.oninput = () => { state.cfg.nickname = inp.value.trim() || "Гравець"; saveCfg(state.cfg); };
    lbl.appendChild(inp);
    card.appendChild(lbl);
    const avBox = document.createElement("div");
    avBox.className = "av-grid";
    AVATARS.forEach((a) => {
      const unlocked = a.tier === "std" || (a.tier === "pts" && (state.cfg.points || 0) >= a.need);
      const act = state.cfg.avatar === a.id;
      const b = mkBtn(a.icon + " " + a.label, act, () => {
        if (!unlocked) return;
        state.cfg.avatar = a.id;
        saveCfg(state.cfg);
        render();
      });
      b.className = "mateus-item" + (act ? " active" : "") + (!unlocked ? " av-lock" : "");
      avBox.appendChild(b);
    });
    card.appendChild(avBox);
    const addOpt = (txt, act, fn) => {
      const b = mkBtn(txt, act, fn);
      b.className = "mateus-item" + (act ? " active" : "");
      card.appendChild(b);
    };
    addOpt("Звук: " + (state.cfg.sound ? "Увімкнено" : "Вимкнено"), state.cfg.sound, () => {
      state.cfg.sound = !state.cfg.sound; saveCfg(state.cfg); render();
    });
    addOpt("Графіка: " + (state.cfg.graphics === "high" ? "Висока (3D + анімації)" : "Економна"), state.cfg.graphics === "high", () => {
      state.cfg.graphics = state.cfg.graphics === "high" ? "low" : "high"; saveCfg(state.cfg); render();
    });
    addOpt("Координати a–h / 1–8: " + (state.cfg.coords ? "Так" : "Ні"), state.cfg.coords, () => {
      state.cfg.coords = !state.cfg.coords; saveCfg(state.cfg); render();
    });
    addOpt("Автопідказки в тренажері: " + (state.cfg.autoHint ? "Так" : "Ні"), state.cfg.autoHint, () => {
      state.cfg.autoHint = !state.cfg.autoHint; saveCfg(state.cfg); render();
    });
    const bTitle = document.createElement("div");
    bTitle.className = "drawer-sec";
    bTitle.textContent = "Вибір дошки";
    card.appendChild(bTitle);
    const bWrap = document.createElement("div");
    bWrap.className = "pset-grid";
    THEMES.forEach((th) => {
      const act = state.theme === th;
      const b = mkBtn(THEME_UA[th], act, () => {
        state.theme = th;
        state.cfg.boardTheme = th;
        saveCfg(state.cfg);
        render();
      });
      b.className = "mateus-item" + (act ? " active" : "");
      bWrap.appendChild(b);
    });
    card.appendChild(bWrap);
    const pTitle = document.createElement("div");
    pTitle.className = "drawer-sec";
    pTitle.textContent = "Вибір фігур (6 комплектів)";
    card.appendChild(pTitle);
    const psWrap = document.createElement("div");
    psWrap.className = "pset-grid";
    PIECE_SETS_6.forEach((item) => {
      const act = (state.cfg.pieceSet || "wood") === item.key;
      const b = mkBtn(item.label, act, () => {
        state.cfg.pieceSet = item.key;
        saveCfg(state.cfg);
        render();
      });
      b.className = "mateus-item" + (act ? " active" : "");
      psWrap.appendChild(b);
    });
    card.appendChild(psWrap);
    card.appendChild(buildTimePickerWidget(() => render()));
    const backLbl = state.prevScreen === "game" ? "Назад до партії" : "Назад у меню";
    addOpt(backLbl, true, () => { state.screen = state.prevScreen || "menu"; render(); });
  }
  root.appendChild(card);
}
function matchSvg(d) {
  return `<svg viewBox="0 0 24 24">${d}</svg>`;
}
function render() {
  document.body.classList.toggle("gfx-low", state.cfg.graphics === "low");
  document.body.classList.toggle("in-game", state.screen === "game");
  document.querySelectorAll(".drawer-backdrop, .drawer-panel").forEach((el) => el.remove());
  const root = document.getElementById("app");
  if (!document.getElementById("p2d-wood-w")) document.body.insertAdjacentHTML("afterbegin", PIECE_DEFS);
  root.textContent = "";
  if (state.screen !== "game") { renderMenuOrSettings(root); return; }

  const head = document.createElement("div");
  head.className = "m-head";
  const backBtn = mkBtn("‹", false, () => { state.drawerOpen = false; state.screen = "menu"; render(); });
  backBtn.className = "m-icon-btn";
  head.appendChild(backBtn);
  const logo = document.createElement("div");
  logo.className = "m-logo";
  logo.innerHTML = `<div class="m-logo-title">MATEUS CHESS</div><div class="m-logo-sub">THINK · PLAN · WIN</div>`;
  head.appendChild(logo);
  const hRight = document.createElement("div");
  hRight.className = "m-head-right";
  const drBtn = mkBtn("☰", state.drawerOpen, () => { state.drawerOpen = !state.drawerOpen; render(); });
  drBtn.className = "m-icon-btn";
  const stBtn = mkBtn("⚙", false, () => { state.drawerOpen = false; state.prevScreen = "game"; state.screen = "settings"; render(); });
  stBtn.className = "m-icon-btn";
  hRight.appendChild(drBtn);
  hRight.appendChild(stBtn);
  head.appendChild(hRight);
  root.appendChild(head);

  const eloMap = { easy: "400", medium: "600", hard: "1100" };
  const oppCard = document.createElement("div");
  oppCard.className = "p-card" + (state.turn !== state.playerSide ? " turn-active" : "");
  oppCard.innerHTML = `<div class="p-badge"><img src="assets/pieces/bQ.png?v=106" alt=""></div><div class="p-meta"><span class="p-name">${MODE_UA[state.mode]}: ${LEVEL_UA[state.level]}</span><span class="p-elo">ELO ≈ ${eloMap[state.level] || "600"}</span></div><img class="emote-pop" src="assets/emotes/${state.botEmote || "e1"}.png?v=106" title="${BOT_QUIPS[state.botEmote] || ""}" alt=""><div class="p-clock" id="clock-opp">⏱ ${fmtClock(state.playerSide === "w" ? state.clockB : state.clockW)}</div>`;
  root.appendChild(oppCard);
  root.appendChild(buildEvalBarEl(state.grid));
  const frame = document.createElement("div");
  frame.className = "board-frame frame-" + state.theme;
  const base = Array.from({ length: 8 }, (_, i) => i);
  const order = state.flipped ? base.slice().reverse() : base;
  const ranks = document.createElement("div");
  ranks.className = "ranks-col";
  if (state.cfg.coords) order.forEach((r) => { const s = document.createElement("span"); s.textContent = String(8 - r); ranks.appendChild(s); });
  frame.appendChild(ranks);

  const dots = state.selected
    ? validMoves(state.grid, state.turn, state).filter((mv) => mv[0] === state.selected[0] && mv[1] === state.selected[1])
    : [];
  const board = document.createElement("div");
  board.className = "board theme-" + state.theme;
  order.forEach((r) => order.forEach((c) => {
    const sq = document.createElement("div");
    const sel = state.selected && state.selected[0] === r && state.selected[1] === c;
    const dot = dots.some((mv) => mv[2] === r && mv[3] === c);
    const lm = state.lastMove && ((state.lastMove[0] === r && state.lastMove[1] === c) || (state.lastMove[2] === r && state.lastMove[3] === c));
    const hm = state.hintMove && ((state.hintMove[0] === r && state.hintMove[1] === c) || (state.hintMove[2] === r && state.hintMove[3] === c));
    sq.className = "sq " + ((r + c) % 2 ? "dark" : "light") + (sel ? " sel" : "") + (dot ? " dot" : "") + (lm ? " last" : "") + (hm ? " hint-sq" : "");
    const pCode = state.grid[r][c];
    if (pCode) {
      sq.innerHTML = pieceSvgHtml(pCode);
      if (state.animateMove && state.lastMove && state.lastMove[2] === r && state.lastMove[3] === c) {
        const el = sq.firstElementChild;
        const sign = state.flipped ? -1 : 1;
        el.style.setProperty("--dx", (state.lastMove[1] - state.lastMove[3]) * 104 * sign + "%");
        el.style.setProperty("--dy", (state.lastMove[0] - state.lastMove[2]) * 104 * sign + "%");
        el.classList.add("glide");
      }
    }
    sq.onclick = () => onTap(r, c);
    board.appendChild(sq);
  }));
  frame.appendChild(board);
  if (state.hintMove || (state.threatMoves && state.threatMoves.length)) {
    const wrap = document.createElement("div");
    wrap.innerHTML = buildArrowsSvg(state.hintMove, state.threatMoves, state.flipped, state.altMoves);
    board.appendChild(wrap.firstElementChild);
  }

  const files = document.createElement("div");
  files.className = "files-row";
  if (state.cfg.coords) order.forEach((c) => { const s = document.createElement("span"); s.textContent = "abcdefgh"[c]; files.appendChild(s); });
  frame.appendChild(files);
  root.appendChild(frame);

  const meCard = document.createElement("div");
  meCard.className = "p-card" + (state.turn === state.playerSide ? " turn-active" : "");
  meCard.innerHTML = `<div class="p-badge"><img src="assets/avatar-main.png?v=106" alt=""></div><div class="p-meta"><span class="p-name">${state.cfg.nickname || "Ви"}<span class="mat-pill">${(() => { const d = computeMaterial(state.grid, state.playerSide).diff; return d > 0 ? "+" + d : d; })()}</span></span><span class="p-elo">ELO: ${500 + (state.cfg.points || 0)}</span></div>${state.meEmote ? `<img class="emote-pop" src="assets/emotes/${state.meEmote}.png?v=106" alt="">` : ""}<div class="p-clock" id="clock-me">⏱ ${fmtClock(state.playerSide === "w" ? state.clockW : state.clockB)}</div>`;
  const emBtn = mkBtn("😏", state.emoteOpen, () => { state.emoteOpen = !state.emoteOpen; render(); });
  emBtn.className = "emote-btn";
  meCard.appendChild(emBtn);
  root.appendChild(meCard);
  if (state.emoteOpen) {
    const tray = document.createElement("div");
    tray.className = "emote-tray";
    PLAYER_EMOTES.forEach((em) => {
      const b = document.createElement("button");
      b.className = "emote-pick";
      b.innerHTML = `<img src="assets/emotes/${em.id}.png?v=106" alt=""><span>${em.label}</span>`;
      b.onclick = () => { state.meEmote = em.id; state.emoteOpen = false; render(); spawnEmotePopup(em.id); };
      tray.appendChild(b);
    });
    root.appendChild(tray);
  }
  const acts = document.createElement("div");
  acts.className = "act-row";
  const aDefs = [
    ['<path d="M5 4v16M5 5h11l-2 4 2 4H5"/>', "Здатися", handleResignClick],
    ['<path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/>', "Нічия", handleDrawClick],
    ['<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>', "Повернути", () => {
      const s = state.history.pop();
      if (s) { state.grid = s.grid; state.turn = s.turn; state.lastMove = s.lastMove; state.castle = s.castle || cloneCastle(FRESH_CASTLE); state.ep = s.ep || null; state.playerPly = s.playerPly || 0; state.botPly = s.botPly || 0; state.gameOver = false; state.busy = false; state.selected = null; state.hintMove = null;
  state.threatMoves = [];
  state.altMoves = [];
  state.advisor = null;
  state.advisorIdx = 0; render(); }
    }],
    ['<circle cx="12" cy="10" r="5"/><path d="M9 18h6M10 21h4"/>', "Підказка", () => {
      const pack = computeTrainerOptions(state.grid, state, state.turn, (state.matchMoves || []).length, state.seenPos);
      state.advisor = pack;
      state.advisorIdx = 0;
      state.hintMove = pack.options[0] ? pack.options[0].move : null;
      state.altMoves = pack.options.slice(1).map((o) => o.move);
      state.threatMoves = pack.threats.map((t) => t.m);
      state.coachText = buildAdvisorExplanation(pack, 0);
      render();
    }],
    ['<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.2-4.2"/>', "Аналіз", () => {
      state.busy = false;
      state.selected = null;
      const res = computeCoachArrows(state.grid, state.turn, state.seenPos);
      state.hintMove = res.good;
      state.threatMoves = res.threats || [];
      state.coachText = buildPositionReport(state.grid, state.turn) + " " + res.why;
      render();
    }]
  ];
  aDefs.forEach(([ico, lbl, fn]) => {
    const b = document.createElement("button");
    b.className = "act-btn";
    b.innerHTML = matchSvg(ico) + `<span>${lbl}</span>`;
    b.onclick = fn;
    acts.appendChild(b);
  });
  if (state.pendingPromo) {
    const pBar = document.createElement("div");
    pBar.className = "promo-bar";
    PROMO_LIST.forEach(([ch, nm]) => pBar.appendChild(mkBtn(nm, ch === "q", () => {
      const [psr, psc, ptr, ptc] = state.pendingPromo;
      state.pendingPromo = null;
      stepPiece(state.grid, [psr, psc, ptr, ptc, ch], state);
      if (Array.isArray(state.matchMoves)) state.matchMoves.push([psr, psc, ptr, ptc, ch]);
      state.turn = state.mode === "solo" ? (state.turn === "w" ? "b" : "w") : state.playerSide;
      render();
    })));
    root.appendChild(pBar);
  }
  if (state.mistakeChoice) {
    const mc = state.mistakeChoice;
    const mb = document.createElement("div");
    mb.className = "mistake-bar";
    mb.innerHTML = `<div>Хід ${mc.playedUci} втрачає −${mc.dropPawns} пішака (краще ${mc.bestUci})</div>`;
    const row = document.createElement("div");
    row.className = "mistake-actions";
    const keepBtn = mkBtn("Залишити мій", false, () => {
      state.mistakeChoice = null;
      state.allowWeakOnce = true;
      const botSide = state.playerSide === "w" ? "b" : "w";
      const rep = botMove(botSide);
      state.turn = state.playerSide;
      finalizeIfTerminal(state.playerSide);
      state.status = "Ти: " + mc.playedUci + (rep ? " | Бот: " + rep : "");
      render();
    });
    const undoBtn = mkBtn("Повернути позицію", true, () => {
      const s = state.history.pop();
      state.mistakeChoice = null;
      state.allowWeakOnce = false;
      if (s) {
        state.grid = s.grid;
        state.turn = s.turn;
        state.lastMove = s.lastMove;
        state.castle = s.castle || cloneCastle(FRESH_CASTLE);
        state.ep = s.ep || null;
        state.playerPly = s.playerPly || 0;
        state.botPly = s.botPly || 0;
        if (Array.isArray(state.matchMoves) && state.matchMoves.length) state.matchMoves.pop();
      }
      state.busy = false;
      state.selected = null;
      state.status = "Позицію повернуто — обери інший хід";
      render();
    });
    keepBtn.className = "mateus-item";
    undoBtn.className = "mateus-item active";
    row.appendChild(keepBtn);
    row.appendChild(undoBtn);
    mb.appendChild(row);
    root.appendChild(mb);
  }
  root.appendChild(acts);

  if (state.advisor && state.advisor.options && state.advisor.options.length) {
    const ab = document.createElement("div");
    ab.className = "advisor-box";
    const hd = document.createElement("div");
    hd.className = "advisor-head";
    const curOp = (state.advisor.phase === "opening" && typeof detectOpeningByMoves === "function") ? detectOpeningByMoves(state.matchMoves || []) : null;
    hd.textContent = curOp ? `Дебют: ${curOp.name}` : `${state.advisor.phaseUa}: найкращий хід і альтернативи`;
    ab.appendChild(hd);
    const rw = document.createElement("div");
    rw.className = "advisor-row";
    state.advisor.options.forEach((opt, idx) => {
      const b = document.createElement("button");
      b.className = "adv-chip" + (idx === 0 ? " best" : "") + (state.advisorIdx === idx ? " selected" : "");
      b.textContent = `${idx === 0 ? "★ " : ""}${opt.uci} (${opt.evalTxt})`;
      b.onclick = () => {
        state.advisorIdx = idx;
        state.hintMove = opt.move;
        state.altMoves = state.advisor.options.filter((_, j) => j !== idx).map((o) => o.move);
        state.coachText = buildAdvisorExplanation(state.advisor, idx);
        render();
      };
      rw.appendChild(b);
    });
    ab.appendChild(rw);
    root.appendChild(ab);
  }
  const coach = document.createElement("div");
  coach.className = "coach-box";
  coach.textContent = state.coachText;
  root.appendChild(coach);
  if (state.drawerOpen) {
    const back = document.createElement("div");
    back.className = "drawer-backdrop";
    back.onclick = () => { state.drawerOpen = false; render(); };
    document.body.appendChild(back);

    const panel = document.createElement("div");
    panel.className = "drawer-panel";
    panel.appendChild(mkBtn("Закрити меню ✕", true, () => { state.drawerOpen = false; render(); }));

    const st = document.createElement("div");
    st.className = "hud";
    st.textContent = state.status;
    panel.appendChild(st);

    const s1 = document.createElement("div");
    s1.className = "drawer-sec";
    s1.textContent = "Режим, бот і дошка";
    panel.appendChild(s1);
    const top = document.createElement("div");
    top.className = "bar";
    top.appendChild(mkBtn("Режим: " + MODE_UA[state.mode], true, () => {
      state.mode = MODES[(MODES.indexOf(state.mode) + 1) % MODES.length];
      resetGame();
    }));
    top.appendChild(mkBtn("Бот: " + LEVEL_UA[state.level], false, () => {
      state.level = LEVELS[(LEVELS.indexOf(state.level) + 1) % LEVELS.length];
      render();
    }));
    top.appendChild(mkBtn("Дошка: " + THEME_UA[state.theme], false, () => {
      state.theme = THEMES[(THEMES.indexOf(state.theme) + 1) % THEMES.length];
      render();
    }));
    panel.appendChild(top);
    const s2 = document.createElement("div");
    s2.className = "drawer-sec";
    s2.textContent = "Дебюти та схеми (білі)";
    panel.appendChild(s2);
    const wBar = document.createElement("div");
    wBar.className = "bar-4";
    ["free", "london", "grob", "larsen"].forEach((key) =>
      wBar.appendChild(mkBtn(BOT_OPENINGS[key].name, state.botOpening === key, () => {
        state.botOpening = key;
        state.drawerOpen = false;
        resetGame();
      }))
    );
    panel.appendChild(wBar);

    const s3 = document.createElement("div");
    s3.className = "drawer-sec";
    s3.textContent = "Захисти бота (чорні, з 2-го ходу)";
    panel.appendChild(s3);
    const bBar = document.createElement("div");
    bBar.className = "bar-4";
    ["french", "slav", "kid", "modern"].forEach((key) =>
      bBar.appendChild(mkBtn(BOT_OPENINGS[key].name, state.botOpening === key, () => {
        state.botOpening = key;
        state.drawerOpen = false;
        resetGame();
      }))
    );
    panel.appendChild(bBar);

    const s4 = document.createElement("div");
    s4.className = "drawer-sec";
    s4.textContent = "Колір і дошка";
    panel.appendChild(s4);
    const colBar = document.createElement("div");
    colBar.className = "bar";
    colBar.appendChild(mkBtn("За білих", state.chosenColor === "w", () => { state.chosenColor = "w"; state.drawerOpen = false; resetGame(); }));
    colBar.appendChild(mkBtn("За чорних", state.chosenColor === "b", () => { state.chosenColor = "b"; state.drawerOpen = false; resetGame(); }));
    colBar.appendChild(mkBtn("Повернути", state.flipped, () => { state.flipped = !state.flipped; render(); }));
    panel.appendChild(colBar);
    const bSec = document.createElement("div");
    bSec.className = "drawer-sec";
    bSec.textContent = "Дошка";
    panel.appendChild(bSec);
    const bGrid = document.createElement("div");
    bGrid.className = "pset-grid";
    THEMES.forEach((th) => {
      const b = mkBtn(THEME_UA[th], state.theme === th, () => {
        state.theme = th;
        state.cfg.boardTheme = th;
        saveCfg(state.cfg);
        render();
      });
      bGrid.appendChild(b);
    });
    panel.appendChild(bGrid);
    const pSec = document.createElement("div");
    pSec.className = "drawer-sec";
    pSec.textContent = "Фігури (6 видів)";
    panel.appendChild(pSec);
    const pGrid = document.createElement("div");
    pGrid.className = "pset-grid";
    PIECE_SETS_6.forEach((item) => {
      const b = mkBtn(item.label, (state.cfg.pieceSet || "wood") === item.key, () => {
        state.cfg.pieceSet = item.key;
        saveCfg(state.cfg);
        render();
      });
      pGrid.appendChild(b);
    });
    panel.appendChild(pGrid);
    panel.appendChild(buildTimePickerWidget(resetGame));

    const mat = computeMaterial(state.grid, state.playerSide);
    const matBox = document.createElement("div");
    matBox.className = "mat-box";
    const bal = mat.diff > 0 ? `+${mat.diff} на мою користь` : mat.diff < 0 ? `${mat.diff} (перевага суперника)` : "0 (рівність)";
    matBox.textContent = `Мої втрати: ${mat.myLost.length ? mat.myLost.join(", ") : "немає"} | Втрати суперника: ${mat.oppLost.length ? mat.oppLost.join(", ") : "немає"} | Баланс: ${bal}`;
    panel.appendChild(matBox);

    const navBar = document.createElement("div");
    navBar.className = "bar";
    navBar.appendChild(mkBtn("Далі схема", false, () => { state.botOpening = OPENINGS[(OPENINGS.indexOf(state.botOpening) + 1) % OPENINGS.length]; resetGame(); }));
    navBar.appendChild(mkBtn("Заново", false, () => { state.drawerOpen = false; resetGame(); }));
    navBar.appendChild(mkBtn("Меню", false, () => { state.drawerOpen = false; state.screen = "menu"; render(); }));
    panel.appendChild(navBar);
    document.body.appendChild(panel);
  }
  syncClockDom();
  state.animateMove = false;
}
fetch("data/lessons.json?v=106").then((r) => r.json()).then((d) => { state.lessons = d; }).catch(() => {});
resetGame();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js?v=106").catch(() => {});
