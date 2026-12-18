/* Mateus Chess v111 — дії матчу: Здатися, Нічия, Повернути з авто-відновленням стрілок */
(function (global) {
  "use strict";

  function getState() {
    return global.state || null;
  }

  function callIfFn(obj, names, args) {
    if (!obj) return undefined;
    for (var i = 0; i < names.length; i++) {
      var fn = obj[names[i]];
      if (typeof fn === "function") {
        return fn.apply(obj, args || []);
      }
    }
    return undefined;
  }

  function computeAdvisorSuggestions(st) {
    var advisor = global.coachAdvisor || global.CoachAdvisor || global.coach_advisor || global;
    var res = callIfFn(
      advisor,
      [
        "getRecommendations",
        "recommendMoves",
        "getCoachSuggestions",
        "analyzePosition",
        "computeCoachMoves",
        "suggestMoves"
      ],
      [st]
    );
    if (Array.isArray(res)) return res;
    if (res && Array.isArray(res.moves)) return res.moves;
    if (res && Array.isArray(res.alternatives)) return res.alternatives;
    if (st && Array.isArray(st.coachMoves)) return st.coachMoves;
    if (st && Array.isArray(st.recommendedMoves)) return st.recommendedMoves;
    return [];
  }

  function normalizeArrow(item) {
    if (!item) return null;
    if (typeof item === "string") {
      var clean = item.replace(/[^a-h1-8]/gi, "").toLowerCase();
      if (clean.length >= 4) {
        return { from: clean.slice(0, 2), to: clean.slice(2, 4), kind: "coach" };
      }
      return null;
    }
    var from = item.from || item.src || (item.move && item.move.from);
    var to = item.to || item.dst || (item.move && item.move.to);
    if (typeof from === "string" && typeof to === "string") {
      return {
        from: from.toLowerCase(),
        to: to.toLowerCase(),
        score: item.score,
        label: item.label || item.san || "",
        kind: "coach"
      };
    }
    return null;
  }

  function syncArrowsAfterUndo() {
    var st = getState();
    if (!st || st.gameOver) return;

    var shouldShow = Boolean(
      st.hintsVisible ||
      st.showArrows ||
      st.coachArrowsActive ||
      st.mode === "trainer" ||
      (Array.isArray(st.arrows) && st.arrows.length > 0) ||
      (Array.isArray(st.coachMoves) && st.coachMoves.length > 0)
    );
    if (!shouldShow) return;

    var suggestions = computeAdvisorSuggestions(st);
    var arrows = [];
    for (var i = 0; i < suggestions.length; i++) {
      var arrow = normalizeArrow(suggestions[i]);
      if (arrow) arrows.push(arrow);
    }

    st.hintsVisible = true;
    st.showArrows = true;
    st.coachArrowsActive = true;
    st.coachMoves = suggestions;
    st.recommendedMoves = suggestions;
    st.arrows = arrows;
    st.hintArrows = arrows;

    if (arrows.length > 0) {
      st.hintMove = arrows[0];
    }

    var boardApi = global.boardDom || global.BoardDOM || global.board_dom || global;
    callIfFn(boardApi, ["renderArrows", "drawArrows", "updateArrows", "syncArrows"], [arrows, st]);
    callIfFn(global, ["renderBoard", "updateBoard", "renderMatch", "renderAll", "render"], [st]);
  }

  function performUndo(baseUndoFn) {
    var st = getState();
    if (typeof baseUndoFn === "function") {
      baseUndoFn(st);
    } else {
      callIfFn(global, ["undoMove", "undoLastMove", "revertMove", "stepBack"], [st]);
    }
    syncArrowsAfterUndo();
  }

  function confirmResign(onConfirm) {
    var st = getState();
    if (!st || st.gameOver) return false;
    if (!global.confirm("Ви справді хочете здатися в цій партії?")) return false;
    if (typeof onConfirm === "function") {
      onConfirm(st);
    } else {
      callIfFn(global, ["resignGame", "handleResign", "finishByResign"], [st]);
    }
    return true;
  }

  function confirmDraw(onConfirm) {
    var st = getState();
    if (!st || st.gameOver) return false;
    if (!global.confirm("Запропонувати або зафіксувати нічию?")) return false;
    if (typeof onConfirm === "function") {
      onConfirm(st);
    } else {
      callIfFn(global, ["offerDraw", "acceptDraw", "handleDraw", "finishByDraw"], [st]);
    }
    return true;
  }

  function wrapExistingUndo() {
    var names = ["undoMove", "undoLastMove", "onUndoClick", "handleUndo"];
    for (var i = 0; i < names.length; i++) {
      var name = names[i];
      if (typeof global[name] === "function" && !global[name].__v111Wrapped) {
        (function (fnName, orig) {
          var wrapped = function () {
            var out = orig.apply(this, arguments);
            syncArrowsAfterUndo();
            return out;
          };
          wrapped.__v111Wrapped = true;
          global[fnName] = wrapped;
        })(name, global[name]);
      }
    }
  }

  wrapExistingUndo();

  global.matchActions = {
    confirmResign: confirmResign,
    confirmDraw: confirmDraw,
    performUndo: performUndo,
    syncArrowsAfterUndo: syncArrowsAfterUndo
  };
})(window);
