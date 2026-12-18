const ONLINE_PREFIX = "mateus-chess-room-";

function isOnlineMatchActive() {
  return Boolean(typeof state !== "undefined" && state.online && state.online.active);
}

function getMyOnlineProfile() {
  const st = (state.cfg && state.cfg.stats) || { wins: 0, draws: 0, losses: 0 };
  return {
    name: (state.cfg && state.cfg.nickname) || "Гравець",
    elo: 500 + ((state.cfg && state.cfg.points) || 0),
    wins: st.wins || 0,
    draws: st.draws || 0,
    losses: st.losses || 0
  };
}

function ensureOnlineState() {
  if (!state.online) {
    state.online = {
      active: false,
      started: false,
      peer: null,
      conn: null,
      roomCode: "",
      joinInput: "",
      role: "",
      oppName: "Суперник",
      oppElo: 500,
      oppStats: { wins: 0, draws: 0, losses: 0 },
      incomingDraw: false,
      drawSent: false,
      profileOpen: false,
      statusText: "Створи кімнату або введи 4-значний код друга."
    };
  }
  return state.online;
}

function closeOnlineRoom() {
  const on = ensureOnlineState();
  try { if (on.conn) on.conn.close(); } catch (_) {}
  try { if (on.peer) on.peer.destroy(); } catch (_) {}
  on.active = false;
  on.started = false;
  on.peer = null;
  on.conn = null;
  on.roomCode = "";
  on.role = "";
  on.incomingDraw = false;
  on.drawSent = false;
  on.profileOpen = false;
  on.statusText = "Зʼєднання закрито.";
}

function sendOnlinePacket(pkt) {
  const on = ensureOnlineState();
  if (on.conn && on.conn.open) {
    try { on.conn.send(pkt); } catch (_) {}
  }
}

if (typeof botMove === "function" && typeof _origBotMoveOnline !== "function") {
  var _origBotMoveOnline = botMove;
  botMove = function () {
    if (isOnlineMatchActive()) return "";
    return _origBotMoveOnline.apply(this, arguments);
  };
}

if (typeof checkMistakeBeforeBot === "function" && typeof _origMistakeOnline !== "function") {
  var _origMistakeOnline = checkMistakeBeforeBot;
  checkMistakeBeforeBot = function () {
    if (isOnlineMatchActive()) return null;
    return _origMistakeOnline.apply(this, arguments);
  };
}

if (typeof handleUndoMove === "function" && typeof _origUndoOnline !== "function") {
  var _origUndoOnline = handleUndoMove;
  handleUndoMove = function () {
    if (isOnlineMatchActive()) return;
    return _origUndoOnline.apply(this, arguments);
  };
}

if (typeof finalizeIfTerminal === "function" && typeof _origFinalizeOnline !== "function") {
  var _origFinalizeOnline = finalizeIfTerminal;
  finalizeIfTerminal = function (sideToMove) {
    if (isOnlineMatchActive()) {
      const leg = validMoves(state.grid, sideToMove, state);
      if (leg.length > 0) return checkAutoDrawConditions();
      const inChk = kingInCheck(state.grid, sideToMove);
      if (inChk) {
        const playerWon = sideToMove !== state.playerSide;
        finishMatchWithReason(playerWon ? 1 : 0, "Мат");
      } else {
        finishMatchWithReason(0.5, "Пат");
      }
      return true;
    }
    return _origFinalizeOnline.apply(this, arguments);
  };
}

function initCleanOnlineMatch(myColor) {
  const on = ensureOnlineState();
  on.active = true;
  on.started = true;
  on.incomingDraw = false;
  on.drawSent = false;
  on.profileOpen = false;
  state.mode = "solo";
  state.grid = startGrid();
  state.turn = "w";
  state.chosenColor = myColor;
  state.playerSide = myColor;
  state.flipped = myColor === "b";
  state.selected = null;
  state.lastMove = null;
  state.hintMove = null;
  state.threatMoves = [];
  state.altMoves = [];
  state.advisor = null;
  state.history = [];
  state.matchMoves = [];
  state.castle = cloneCastle(FRESH_CASTLE);
  state.ep = null;
  state.halfMoves = 0;
  state.seenPos = {};
  state.playerPly = 0;
  state.botPly = 0;
  state.busy = false;
  state.gameOver = false;
  state.ratedDone = false;
  state.endSummary = null;
  state.endPopupShown = false;
  state.pendingPromo = null;
  state.confirmAct = null;
  state.mistakeChoice = null;
  state.allowWeakOnce = false;
  state.animateMove = false;
  state.drawerOpen = false;
  state.screen = "game";
  if (typeof closeEndPopupOnly === "function") closeEndPopupOnly();
  if (typeof applySelectedTimeControl === "function") applySelectedTimeControl();
  state.status = myColor === "w" ? "Онлайн: твій хід (білі)" : "Онлайн: хід суперника (білі)";
  state.coachText = myColor === "w" ? "Партія почалася! Зроби перший хід білими." : "Партія почалася! Очікуй перший хід білих.";
  render();
}

function wireOnlineConn(conn, isHost) {
  const on = ensureOnlineState();
  on.conn = conn;
  on.started = false;
  conn.on("open", () => {
    on.active = true;
    const me = getMyOnlineProfile();
    if (isHost) {
      sendOnlinePacket({ type: "start", profile: me, timeMode: state.cfg.timeMode || "10+0" });
      if (!on.started) initCleanOnlineMatch("w");
    } else {
      sendOnlinePacket({ type: "hello", profile: me });
    }
  });
  conn.on("data", (msg) => {
    if (!msg || typeof msg !== "object") return;
    if (msg.profile) {
      on.oppName = msg.profile.name || "Суперник";
      on.oppElo = Number(msg.profile.elo) || 500;
      on.oppStats = { wins: msg.profile.wins || 0, draws: msg.profile.draws || 0, losses: msg.profile.losses || 0 };
    }
    if (msg.type === "hello" && isHost) {
      sendOnlinePacket({ type: "start", profile: getMyOnlineProfile(), timeMode: state.cfg.timeMode || "10+0" });
      if (!on.started) initCleanOnlineMatch("w");
      else render();
    } else if (msg.type === "start" && !isHost) {
      if (msg.timeMode) state.cfg.timeMode = msg.timeMode;
      if (!on.started) initCleanOnlineMatch("b");
    } else if (msg.type === "move" && Array.isArray(msg.mv) && !state.gameOver) {
      const mover = state.turn;
      if (mover === state.playerSide) return;
      on.incomingDraw = false;
      on.drawSent = false;
      stepPiece(state.grid, msg.mv, state);
      if (Array.isArray(state.matchMoves)) state.matchMoves.push(msg.mv);
      state.lastMove = msg.mv;
      state.animateMove = true;
      state.selected = null;
      state.busy = false;
      if (!state.clockStarted) { state.clockStarted = true; state.lastTickMs = Date.now(); }
      if (typeof addIncrementForSide === "function") addIncrementForSide(mover);
      state.turn = mover === "w" ? "b" : "w";
      state.status = state.turn === state.playerSide ? "Онлайн: твій хід" : "Онлайн: хід суперника";
      if (typeof playMoveTone === "function") playMoveTone(false);
      if (typeof finalizeIfTerminal === "function") finalizeIfTerminal(state.turn);
      render();
    } else if (msg.type === "draw_offer" && !state.gameOver) {
      on.incomingDraw = true;
      state.coachText = on.oppName + " пропонує нічию.";
      render();
    } else if (msg.type === "draw_decline" && !state.gameOver) {
      on.drawSent = false;
      state.coachText = on.oppName + " відхилив пропозицію нічиєї.";
      render();
    } else if (msg.type === "draw_accept" && !state.gameOver) {
      on.incomingDraw = false;
      on.drawSent = false;
      if (typeof finishMatchWithReason === "function") {
        finishMatchWithReason(0.5, "Нічия за згодою гравців");
        render();
      }
    } else if (msg.type === "resign" && !state.gameOver) {
      if (typeof finishMatchWithReason === "function") {
        finishMatchWithReason(1, "Суперник здався");
        render();
      }
    } else if (msg.type === "emote" && msg.id && typeof spawnEmotePopup === "function") {
      spawnEmotePopup(msg.id);
    }
  });
  conn.on("close", () => {
    on.active = false;
    on.started = false;
    on.statusText = "Суперник відʼєднався.";
    if (state.screen === "game" && !state.gameOver) { state.status = "Суперник відʼєднався"; render(); }
    else if (state.screen === "online") render();
  });
}

function hostOnlineRoom() {
  const on = ensureOnlineState();
  closeOnlineRoom();
  if (typeof Peer === "undefined") { on.statusText = "Не вдалося завантажити PeerJS — перевір інтернет."; render(); return; }
  const code = String(1000 + Math.floor(Math.random() * 9000));
  on.roomCode = code; on.role = "host"; on.statusText = "Створення кімнати " + code + "..."; render();
  const peer = new Peer(ONLINE_PREFIX + code);
  on.peer = peer;
  peer.on("open", () => { on.statusText = "Код кімнати: " + code + ". Передай другу й чекай підключення."; render(); });
  peer.on("connection", (conn) => wireOnlineConn(conn, true));
  peer.on("error", (err) => { on.statusText = "Помилка мережі: " + (err && err.type ? err.type : "спробуй ще раз"); render(); });
}

function joinOnlineRoom(rawCode) {
  const on = ensureOnlineState();
  const code = String(rawCode || on.joinInput || "").replace(/\D/g, "").slice(0, 4);
  if (code.length !== 4) { on.statusText = "Введи рівно 4 цифри коду кімнати."; render(); return; }
  closeOnlineRoom();
  if (typeof Peer === "undefined") { on.statusText = "Не вдалося завантажити PeerJS — перевір інтернет."; render(); return; }
  on.roomCode = code; on.role = "guest"; on.statusText = "Підключення до кімнати " + code + "..."; render();
  const peer = new Peer();
  on.peer = peer;
  peer.on("open", () => wireOnlineConn(peer.connect(ONLINE_PREFIX + code, { reliable: true }), false));
  peer.on("error", (err) => { on.statusText = "Не знайдено кімнату " + code + " (" + (err && err.type ? err.type : "помилка") + ")."; render(); });
}

function renderOnlineCard(card) {
  const on = ensureOnlineState();
  card.innerHTML = `<h2 class="menu-title">Онлайн пошук</h2><p class="menu-sub">Гра один проти одного за 4-значним кодом</p>`;
  const st = document.createElement("div"); st.className = "lb-row"; st.textContent = on.statusText; card.appendChild(st);
  const cBtn = mkBtn("Створити кімнату (білі)", true, hostOnlineRoom); cBtn.className = "mateus-item active"; card.appendChild(cBtn);
  const inp = document.createElement("input"); inp.className = "menu-input"; inp.placeholder = "Введи 4 цифри коду друга"; inp.maxLength = 4; inp.value = on.joinInput;
  inp.oninput = () => { on.joinInput = inp.value; }; card.appendChild(inp);
  const jBtn = mkBtn("Приєднатися за кодом (чорні)", false, () => joinOnlineRoom(on.joinInput)); jBtn.className = "mateus-item"; card.appendChild(jBtn);
  const bBtn = mkBtn("Назад у меню", false, () => { closeOnlineRoom(); state.screen = "menu"; render(); }); bBtn.className = "mateus-item"; card.appendChild(bBtn);
}

function syncOnlineMatchUi() {
  document.querySelectorAll(".online-draw-offer, .online-opp-modal").forEach((el) => el.remove());
  const on = isOnlineMatchActive();
  document.querySelectorAll(".eval-bar").forEach((el) => { el.style.display = on ? "none" : ""; });
  document.querySelectorAll(".act-btn").forEach((btn) => {
    const t = (btn.textContent || "").trim();
    const hide = on && ["Повернути", "Undo", "Підказка", "Hint", "Аналіз", "Analysis"].some((w) => t.includes(w));
    btn.style.display = hide ? "none" : "";
  });
  if (!on || state.screen !== "game") return;
  const oppCard = document.querySelector(".p-card");
  if (oppCard) {
    const nm = oppCard.querySelector(".p-name");
    if (nm) nm.textContent = state.online.oppName || "Суперник";
    const sub = oppCard.querySelector(".p-sub, .p-elo");
    if (sub) sub.textContent = `ELO ${state.online.oppElo || 500} · Профіль`;
    oppCard.style.cursor = "pointer";
    oppCard.onclick = () => { state.online.profileOpen = true; syncOnlineMatchUi(); };
  }
  if (state.online.incomingDraw && !state.gameOver) {
    const box = document.createElement("div");
    box.className = "mistake-bar online-draw-offer";
    box.style.cssText = "position:fixed;left:50%;bottom:74px;transform:translateX(-50%);width:min(90vw,320px);z-index:1150;";
    box.innerHTML = `<div>${state.online.oppName} пропонує нічию</div>`;
    const row = document.createElement("div");
    row.className = "mistake-actions";
    const okB = mkBtn("Прийняти", true, () => { state.online.incomingDraw = false; sendOnlinePacket({ type: "draw_accept" }); finishMatchWithReason(0.5, "Нічия за згодою гравців"); render(); });
    const noB = mkBtn("Відхилити", false, () => { state.online.incomingDraw = false; sendOnlinePacket({ type: "draw_decline" }); render(); });
    okB.className = "mateus-item active"; noB.className = "mateus-item";
    row.appendChild(okB); row.appendChild(noB); box.appendChild(row);
    document.body.appendChild(box);
  }
  if (state.online.profileOpen) {
    const st = state.online.oppStats || { wins: 0, draws: 0, losses: 0 };
    const modal = document.createElement("div");
    modal.className = "pgm-backdrop online-opp-modal";
    modal.innerHTML = `<div class="pgm-modal pgm-draw"><h3 class="pgm-title">${state.online.oppName}</h3><p class="pgm-reason">Рейтинг: ${state.online.oppElo || 500} Elo</p><div class="pgm-meta"><span>Перемог: <strong>${st.wins}</strong></span><span>Нічиїх: <strong>${st.draws}</strong></span><span>Поразок: <strong>${st.losses}</strong></span></div></div>`;
    const closeB = mkBtn("Закрити", true, () => { state.online.profileOpen = false; syncOnlineMatchUi(); });
    closeB.className = "mateus-item active";
    modal.firstElementChild.appendChild(closeB);
    document.body.appendChild(modal);
  }
}

if (typeof render === "function" && typeof _origRenderOnlineV137 !== "function") {
  var _origRenderOnlineV137 = render;
  render = function () {
    const out = _origRenderOnlineV137.apply(this, arguments);
    syncOnlineMatchUi();
    return out;
  };
}
