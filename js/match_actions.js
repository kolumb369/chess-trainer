function handleResignClick() {
  if (typeof state === "undefined" || state.gameOver) return;
  if (state.confirmAct !== "resign") {
    state.confirmAct = "resign";
    state.coachText = "Натисни «Здатися» ще раз для підтвердження.";
    render();
    return;
  }
  state.confirmAct = null;
  state.drawerOpen = false;
  if (state.online && state.online.active && typeof sendOnlinePacket === "function") {
    sendOnlinePacket({ type: "resign" });
  }
  if (typeof finishMatchWithReason === "function") finishMatchWithReason(0, "Здача партії");
  else { state.gameOver = true; state.status = "ПОРАЗКА: Здача партії"; }
  render();
}

function handleDrawClick() {
  if (typeof state === "undefined" || state.gameOver) return;
  if (state.online && state.online.active && typeof sendOnlinePacket === "function") {
    if (state.online.drawSent) return;
    state.online.drawSent = true;
    sendOnlinePacket({ type: "draw_offer" });
    state.coachText = "Пропозицію нічиєї надіслано супернику.";
    render();
    return;
  }
  if (state.confirmAct !== "draw") {
    state.confirmAct = "draw";
    state.coachText = "Натисни «Нічия» ще раз для підтвердження.";
    render();
    return;
  }
  state.confirmAct = null;
  state.drawerOpen = false;
  if (typeof finishMatchWithReason === "function") finishMatchWithReason(0.5, "Нічия за згодою гравців");
  else { state.gameOver = true; state.status = "НІЧИЯ: Нічия за згодою гравців"; }
  render();
}
