const ONLINE_PREFIX = "mateus-chess-room-";

function isOnlineMatchActive() {
  return Boolean(typeof state !== "undefined" && state.online && state.online.active);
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
  on.statusText = "Зʼєднання закрито.";
}

function sendOnlinePacket(pkt) {
  const on = ensureOnlineState();
  if (on.conn && on.conn.open) {
    try { on.conn.send(pkt); } catch (_) {}
  }
}

function initCleanOnlineMatch(myColor) {
  const on = ensureOnlineState();
  on.active = true;
  on.started = true;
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
    if (isHost) {
      sendOnlinePacket({
        type: "start",
        hostName: state.cfg.nickname || "Гравець",
        timeMode: state.cfg.timeMode || "10+0"
      });
      if (!on.started) initCleanOnlineMatch("w");
    } else {
      sendOnlinePacket({
        type: "hello",
        guestName: state.cfg.nickname || "Гравець"
      });
    }
  });
  conn.on("data", (msg) => {
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "hello" && isHost) {
      on.oppName = msg.guestName || "Суперник";
      sendOnlinePacket({
        type: "start",
        hostName: state.cfg.nickname || "Гравець",
        timeMode: state.cfg.timeMode || "10+0"
      });
      if (!on.started) initCleanOnlineMatch("w");
      else render();
    } else if (msg.type === "start" && !isHost) {
      on.oppName = msg.hostName || "Суперник";
      if (msg.timeMode) state.cfg.timeMode = msg.timeMode;
      if (!on.started) initCleanOnlineMatch("b");
    } else if (msg.type === "move" && Array.isArray(msg.mv) && !state.gameOver) {
      const mv = msg.mv;
      const mover = state.turn;
      if (mover === state.playerSide) return;
      stepPiece(state.grid, mv, state);
      if (Array.isArray(state.matchMoves)) state.matchMoves.push(mv);
      state.lastMove = mv;
      state.animateMove = true;
      state.selected = null;
      state.busy = false;
      if (!state.clockStarted) {
        state.clockStarted = true;
        state.lastTickMs = Date.now();
      }
      if (typeof addIncrementForSide === "function") addIncrementForSide(mover);
      state.turn = mover === "w" ? "b" : "w";
      state.status = state.turn === state.playerSide ? "Онлайн: твій хід" : "Онлайн: хід суперника";
      if (typeof playMoveTone === "function") playMoveTone(false);
      if (typeof finalizeIfTerminal === "function") finalizeIfTerminal(state.turn);
      render();
    } else if (msg.type === "resign" && !state.gameOver) {
      if (typeof finishMatchWithReason === "function") {
        finishMatchWithReason(1, "Суперник здався");
        render();
      }
    } else if (msg.type === "draw" && !state.gameOver) {
      if (typeof finishMatchWithReason === "function") {
        finishMatchWithReason(0.5, "Нічия за згодою гравців");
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
    if (state.screen === "game" && !state.gameOver) {
      state.status = "Суперник відʼєднався";
      render();
    } else if (state.screen === "online") {
      render();
    }
  });
}

function hostOnlineRoom() {
  const on = ensureOnlineState();
  closeOnlineRoom();
  if (typeof Peer === "undefined") {
    on.statusText = "Не вдалося завантажити PeerJS — перевір інтернет.";
    render();
    return;
  }
  const code = String(1000 + Math.floor(Math.random() * 9000));
  on.roomCode = code;
  on.role = "host";
  on.statusText = "Створення кімнати " + code + "...";
  render();
  const peer = new Peer(ONLINE_PREFIX + code);
  on.peer = peer;
  peer.on("open", () => {
    on.statusText = "Код кімнати: " + code + ". Передай другу й чекай підключення.";
    render();
  });
  peer.on("connection", (conn) => wireOnlineConn(conn, true));
  peer.on("error", (err) => {
    on.statusText = "Помилка мережі: " + (err && err.type ? err.type : "спробуй ще раз");
    render();
  });
}

function joinOnlineRoom(rawCode) {
  const on = ensureOnlineState();
  const code = String(rawCode || on.joinInput || "").replace(/\D/g, "").slice(0, 4);
  if (code.length !== 4) {
    on.statusText = "Введи рівно 4 цифри коду кімнати.";
    render();
    return;
  }
  closeOnlineRoom();
  if (typeof Peer === "undefined") {
    on.statusText = "Не вдалося завантажити PeerJS — перевір інтернет.";
    render();
    return;
  }
  on.roomCode = code;
  on.role = "guest";
  on.statusText = "Підключення до кімнати " + code + "...";
  render();
  const peer = new Peer();
  on.peer = peer;
  peer.on("open", () => {
    const conn = peer.connect(ONLINE_PREFIX + code, { reliable: true });
    wireOnlineConn(conn, false);
  });
  peer.on("error", (err) => {
    on.statusText = "Не знайдено кімнату " + code + " (" + (err && err.type ? err.type : "помилка") + ").";
    render();
  });
}

function renderOnlineCard(card) {
  const on = ensureOnlineState();
  card.innerHTML = `<h2 class="menu-title">Онлайн пошук</h2><p class="menu-sub">Гра один проти одного за 4-значним кодом</p>`;
  const st = document.createElement("div");
  st.className = "lb-row";
  st.textContent = on.statusText;
  card.appendChild(st);

  const createBtn = mkBtn("Створити кімнату (білі)", true, hostOnlineRoom);
  createBtn.className = "mateus-item active";
  card.appendChild(createBtn);

  const inp = document.createElement("input");
  inp.className = "menu-input";
  inp.placeholder = "Введи 4 цифри коду друга";
  inp.maxLength = 4;
  inp.value = on.joinInput;
  inp.oninput = () => { on.joinInput = inp.value; };
  card.appendChild(inp);

  const joinBtn = mkBtn("Приєднатися за кодом (чорні)", false, () => joinOnlineRoom(on.joinInput));
  joinBtn.className = "mateus-item";
  card.appendChild(joinBtn);

  const backBtn = mkBtn("Назад у меню", false, () => {
    closeOnlineRoom();
    state.screen = "menu";
    render();
  });
  backBtn.className = "mateus-item";
  card.appendChild(backBtn);
}

function syncOnlineActionButtons() {
  const on = Boolean(typeof state !== "undefined" && state.online && state.online.active);
  document.querySelectorAll(".act-btn").forEach((btn) => {
    const t = (btn.textContent || "").trim();
    const hide = on && ["Повернути", "Undo", "Підказка", "Hint", "Аналіз", "Analysis"].some((w) => t.includes(w));
    btn.style.display = hide ? "none" : "";
  });
}
if (typeof handleUndoMove === "function" && typeof _origUndoOnline !== "function") {
  var _origUndoOnline = handleUndoMove;
  handleUndoMove = function () {
    if (isOnlineMatchActive()) return;
    return _origUndoOnline.apply(this, arguments);
  };
}
if (typeof render === "function" && typeof _origRenderOnlineUi !== "function") {
  var _origRenderOnlineUi = render;
  render = function () {
    const out = _origRenderOnlineUi.apply(this, arguments);
    syncOnlineActionButtons();
    return out;
  };
}
