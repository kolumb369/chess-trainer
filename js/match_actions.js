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
/* Mateus Chess v115 — збереження оригінальних обробників match_actions + авто-відновлення стрілок після «Повернути» */
if (typeof handleResignClick !== "function") {
  function handleResignClick(cb) {
    if (typeof window !== "undefined" && !window.confirm("Ви справді хочете здатися в цій партії?")) {
      return false;
    }
    if (typeof cb === "function") return cb();
    if (typeof window !== "undefined" && typeof window.resignGame === "function") {
      return window.resignGame();
    }
    return true;
  }
}
if (typeof window !== "undefined" && typeof window.handleResignClick !== "function") {
  window.handleResignClick = handleResignClick;
}

if (typeof handleDrawClick !== "function") {
  function handleDrawClick(cb) {
    if (typeof window !== "undefined" && !window.confirm("Запропонувати або зафіксувати нічию?")) {
      return false;
    }
    if (typeof cb === "function") return cb();
    if (typeof window !== "undefined" && typeof window.offerDraw === "function") {
      return window.offerDraw();
    }
    return true;
  }
}
if (typeof window !== "undefined" && typeof window.handleDrawClick !== "function") {
  window.handleDrawClick = handleDrawClick;
}

(function (global) {
  "use strict";

  function restoreArrowsAfterUndo() {
    var st = global.state;
    if (!st || st.gameOver) return;
    var advisor = global.coachAdvisor || global.CoachAdvisor || global.coach_advisor || global;
    var names = [
      "getRecommendations",
      "recommendMoves",
      "getCoachSuggestions",
      "analyzePosition",
      "computeCoachMoves",
      "suggestMoves"
    ];
    var res;
    for (var i = 0; i < names.length; i++) {
      if (advisor && typeof advisor[names[i]] === "function") {
        res = advisor[names[i]](st);
        break;
      }
    }
    var list = Array.isArray(res)
      ? res
      : (res && Array.isArray(res.moves) ? res.moves : (Array.isArray(st.coachMoves) ? st.coachMoves : []));
    var arrows = [];
    for (var j = 0; j < list.length; j++) {
      var item = list[j];
      if (!item) continue;
      if (typeof item === "string") {
        var clean = item.replace(/[^a-h1-8]/gi, "").toLowerCase();
        if (clean.length >= 4) arrows.push({ from: clean.slice(0, 2), to: clean.slice(2, 4), kind: "coach" });
      } else {
        var f = item.from || item.src || (item.move && item.move.from);
        var t = item.to || item.dst || (item.move && item.move.to);
        if (typeof f === "string" && typeof t === "string") {
          arrows.push({ from: f.toLowerCase(), to: t.toLowerCase(), score: item.score, kind: "coach" });
        }
      }
    }
    st.hintsVisible = true;
    st.showArrows = true;
    st.coachArrowsActive = true;
    st.coachMoves = list;
    st.recommendedMoves = list;
    st.arrows = arrows;
    st.hintArrows = arrows;
    if (arrows.length > 0) st.hintMove = arrows[0];
    var boardApi = global.boardDom || global.BoardDOM || global.board_dom || global;
    var drawNames = ["renderArrows", "drawArrows", "updateArrows", "syncArrows"];
    for (var k = 0; k < drawNames.length; k++) {
      if (boardApi && typeof boardApi[drawNames[k]] === "function") {
        boardApi[drawNames[k]](arrows, st);
        break;
      }
    }
  }

  var undoNames = ["undoMove", "undoLastMove", "onUndoClick", "handleUndo"];
  for (var u = 0; u < undoNames.length; u++) {
    var fnName = undoNames[u];
    if (typeof global[fnName] === "function" && !global[fnName].__v115Wrapped) {
      (function (origFn) {
        var wrapped = function () {
          var out = origFn.apply(this, arguments);
          restoreArrowsAfterUndo();
          return out;
        };
        wrapped.__v115Wrapped = true;
        global[fnName] = wrapped;
      })(global[fnName]);
    }
  }
})(window);
