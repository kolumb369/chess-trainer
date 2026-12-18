const ONLINE_PREFIX = "mateus-chess-room-";

function ensureOnlineState() {
  if (!state.online) {
    state.online = {
      active: false,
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

function wireOnlineConn(conn, isHost) {
  const on = ensureOnlineState();
  on.conn = conn;
  conn.on("open", () => {
    on.active = true;
    const myColor = isHost ? "w" : "b";
    state.mode = "solo";
    state.chosenColor = myColor;
    state.playerSide = myColor;
    state.flipped = myColor === "b";
    if (isHost) {
      sendOnlinePacket({
        type: "start",
        hostName: state.cfg.nickname || "Гравець",
        timeMode: state.cfg.timeMode || "10+0"
      });
      state.screen = "game";
      resetGame();
      state.status = "Онлайн: твій хід (білі)";
      render();
    } else {
      sendOnlinePacket({
        type: "hello",
        guestName: state.cfg.nickname || "Гравець"
      });
    }
  });
  conn.on("data", (msg) => {
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "hello") {
      on.oppName = msg.guestName || "Суперник";
      render();
    } else if (msg.type === "start") {
      on.oppName = msg.hostName || "Суперник";
      if (msg.timeMode) {
        state.cfg.timeMode = msg.timeMode;
        if (typeof applySelectedTimeControl === "function") applySelectedTimeControl();
      }
      state.mode = "solo";
      state.chosenColor = "b";
      state.playerSide = "b";
      state.flipped = true;
      state.screen = "game";
      resetGame();
      state.status = "Онлайн: хід суперника (білі)";
      render();
    } else if (msg.type === "move" && Array.isArray(msg.mv)) {
      const mv = msg.mv;
      stepPiece(state.grid, mv, state);
      if (Array.isArray(state.matchMoves)) state.matchMoves.push(mv);
      state.lastMove = mv;
      state.animateMove = true;
      if (!state.clockStarted) {
        state.clockStarted = true;
        state.lastTickMs = Date.now();
      }
      if (typeof addIncrementForSide === "function") addIncrementForSide(state.turn);
      state.turn = state.turn === "w" ? "b" : "w";
      if (typeof playMoveTone === "function") playMoveTone(false);
      if (typeof finalizeIfTerminal === "function") finalizeIfTerminal(state.turn);
      render();
    }
  });
  conn.on("close", () => {
    on.active = false;
    on.statusText = "Суперник відʼєднався.";
    if (state.screen === "online") render();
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
