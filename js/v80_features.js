/* Mateus Chess v113 — гарантований глобальний state + контроль часу без дублю в налаштуваннях */
var state = (typeof window !== "undefined" && window.state) ? window.state : {};
if (typeof window !== "undefined") {
  window.state = state;
}

(function (global) {
  "use strict";

  var TIME_CATEGORIES = [
    {
      id: "bullet",
      label: "Пуля (Bullet)",
      presets: [
        { id: "1+0", label: "1+0 (1 хв)", minutes: 1, increment: 0 },
        { id: "1+1", label: "1+1", minutes: 1, increment: 1 },
        { id: "2+0", label: "2+0 (2 хв)", minutes: 2, increment: 0 }
      ]
    },
    {
      id: "blitz",
      label: "Бліц (Blitz)",
      presets: [
        { id: "3+0", label: "3+0 (3 хв)", minutes: 3, increment: 0 },
        { id: "3+2", label: "3+2", minutes: 3, increment: 2 },
        { id: "5+0", label: "5+0 (5 хв)", minutes: 5, increment: 0 }
      ]
    },
    {
      id: "rapid",
      label: "Рапід (Rapid)",
      presets: [
        { id: "10+0", label: "10+0 (10 хв)", minutes: 10, increment: 0 },
        { id: "10+5", label: "10+5", minutes: 10, increment: 5 },
        { id: "20+0", label: "20+0 (20 хв)", minutes: 20, increment: 0 }
      ]
    },
    {
      id: "classical",
      label: "Класика (Classical)",
      presets: [
        { id: "60+0", label: "1 год (60+0)", minutes: 60, increment: 0 },
        { id: "120+0", label: "2 год (120+0)", minutes: 120, increment: 0 },
        { id: "none", label: "Без часу", minutes: 0, increment: 0 }
      ]
    }
  ];

  function ensureState() {
    if (!global.state || typeof global.state !== "object") {
      global.state = {};
    }
    return global.state;
  }

  function isSettingsContainer(el) {
    if (!el || !el.textContent) return false;
    var txt = el.textContent;
    return (
      txt.indexOf("ВИБІР ДОШКИ") !== -1 &&
      txt.indexOf("ВИБІР ФІГУР") !== -1 &&
      txt.indexOf("Назад у меню") !== -1
    );
  }

  function isTimeControlBlock(el) {
    if (!el || !el.textContent) return false;
    if (isSettingsContainer(el)) return false;
    var txt = el.textContent;
    return (
      txt.indexOf("Контроль:") !== -1 &&
      txt.indexOf("Пуля (Bullet)") !== -1 &&
      txt.indexOf("Бліц (Blitz)") !== -1 &&
      txt.indexOf("Рапід (Rapid)") !== -1 &&
      txt.indexOf("Класика (Classical)") !== -1
    );
  }

  function removeTimePickerFromSettings(root) {
    var scope = root || global.document;
    if (!scope || !scope.querySelectorAll) return;
    var nodes = scope.querySelectorAll("div, section, fieldset, article");
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (!isTimeControlBlock(node)) continue;
      var parent = node.parentElement;
      var insideSettings = false;
      while (parent) {
        if (isSettingsContainer(parent)) {
          insideSettings = true;
          break;
        }
        parent = parent.parentElement;
      }
      if (insideSettings && node.parentNode) {
        node.parentNode.removeChild(node);
      }
    }
  }

  function findPreset(presetId) {
    for (var i = 0; i < TIME_CATEGORIES.length; i++) {
      var list = TIME_CATEGORIES[i].presets;
      for (var j = 0; j < list.length; j++) {
        if (list[j].id === presetId) {
          return {
            category: TIME_CATEGORIES[i].id,
            categoryLabel: TIME_CATEGORIES[i].label,
            preset: list[j]
          };
        }
      }
    }
    return null;
  }

  function setTimeControl(presetId) {
    var st = ensureState();
    var found = findPreset(presetId);
    if (!found) return st.timeControl || null;
    st.timeControl = {
      id: found.preset.id,
      label: found.preset.label,
      category: found.category,
      categoryLabel: found.categoryLabel,
      minutes: found.preset.minutes,
      increment: found.preset.increment
    };
    return st.timeControl;
  }

  function encodeFriendElo(elo) {
    var val = Math.max(100, Math.min(3500, Math.round(Number(elo) || 400)));
    return "MC-" + val.toString(36).toUpperCase();
  }

  function decodeFriendElo(code) {
    if (typeof code !== "string") return null;
    var clean = code.trim().toUpperCase().replace(/^MC-/, "");
    var parsed = parseInt(clean, 36);
    if (!isFinite(parsed) || parsed < 100 || parsed > 3500) return null;
    return parsed;
  }

  function renderTimeControlInto(target) {
    if (!target || isSettingsContainer(target)) {
      removeTimePickerFromSettings(global.document);
      return null;
    }
    var parent = target.parentElement;
    while (parent) {
      if (isSettingsContainer(parent)) {
        removeTimePickerFromSettings(global.document);
        return null;
      }
      parent = parent.parentElement;
    }
    return target;
  }

  ensureState();

  if (global.document && typeof global.MutationObserver === "function") {
    var observer = new global.MutationObserver(function () {
      removeTimePickerFromSettings(global.document);
    });
    if (global.document.documentElement) {
      observer.observe(global.document.documentElement, {
        childList: true,
        subtree: true
      });
    }
  }

  removeTimePickerFromSettings(global.document);

  global.TIME_CATEGORIES = TIME_CATEGORIES;
  global.setTimeControl = setTimeControl;
  global.encodeFriendElo = encodeFriendElo;
  global.decodeFriendElo = decodeFriendElo;
  global.v80Features = {
    TIME_CATEGORIES: TIME_CATEGORIES,
    setTimeControl: setTimeControl,
    encodeFriendElo: encodeFriendElo,
    decodeFriendElo: decodeFriendElo,
    renderTimeControlInto: renderTimeControlInto,
    removeTimePickerFromSettings: removeTimePickerFromSettings
  };
})(window);
