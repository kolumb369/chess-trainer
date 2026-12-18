function ensureXmasStyles() {
  let st = document.getElementById("xmas-anim-style");
  if (!st) {
    st = document.createElement("style");
    st.id = "xmas-anim-style";
    document.head.appendChild(st);
  }
  st.textContent = `
    @keyframes xmasSmoothFall {
      0% { transform: translate3d(0, -14px, 0); }
      100% { transform: translate3d(14px, 103vh, 0); }
    }
    .menu-card.menu-bg {
      position: relative;
      z-index: 2;
    }
    .xmas-snow-layer {
      position: fixed;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 6;
      contain: strict;
    }
    .xmas-flake {
      position: absolute;
      top: 0;
      opacity: 0.96;
      will-change: transform;
      backface-visibility: hidden;
      animation-name: xmasSmoothFall;
      animation-timing-function: linear;
      animation-iteration-count: infinite;
    }
    .xmas-flake > img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }
    .mateus-list, .mateus-brand, .mateus-item, .menu-title, .menu-sub, .bmp-word,
    .board-frame, .p-card, .bar, .coach-box, .eval-bar, .advisor-box, .top-bar {
      position: relative;
      z-index: 20;
    }
    .mateus-avatar, .p-badge { overflow: visible !important; }
  `;
}

function getXmasState() {
  if (!state.cfg) return { snow: true, music: true };
  if (typeof state.cfg.xmasSnow !== "boolean") state.cfg.xmasSnow = true;
  if (typeof state.cfg.xmasMusic !== "boolean") state.cfg.xmasMusic = true;
  return { snow: state.cfg.xmasSnow, music: state.cfg.xmasMusic };
}

function getXmasAudio() {
  if (!window.__xmasAudio) {
    const a = new Audio("assets/xmas/music.mp3?v=153");
    a.loop = true;
    a.volume = 0.35;
    window.__xmasAudio = a;
  }
  return window.__xmasAudio;
}

function playXmasBar() {
  const xs = getXmasState();
  const a = getXmasAudio();
  if (!xs.music || state.cfg.sound === false) {
    a.pause();
    return;
  }
  a.play().catch(() => {});
}

function syncXmasSnowLayer() {
  const xs = getXmasState();
  const existing = document.querySelector(".xmas-snow-layer");
  if (!xs.snow) {
    if (existing) existing.remove();
    return;
  }
  if (existing && existing.parentElement === document.body) return;
  if (existing) existing.remove();
  const layer = document.createElement("div");
  layer.className = "xmas-snow-layer";
  for (let i = 0; i < 110; i++) {
    const f = document.createElement("span");
    f.className = "xmas-flake";
    const sz = 8 + (i % 4) * 2;
    const src = i % 2 === 0 ? "assets/xmas/flake1.png?v=153" : "assets/xmas/flake2.png?v=153";
    const dur = 8 + (i % 6) * 1.5;
    const delay = -1 * ((i * 0.73) % dur);
    f.style.left = ((i * 13 + (i % 3) * 7) % 98) + "vw";
    f.style.width = sz + "px";
    f.style.height = sz + "px";
    f.style.animationDuration = dur + "s";
    f.style.animationDelay = delay + "s";
    f.innerHTML = `<img src="${src}" alt="">`;
    layer.appendChild(f);
  }
  document.body.appendChild(layer);
}

function mountXmasDecor() {
  ensureXmasStyles();
  syncXmasSnowLayer();
  document.querySelectorAll(".xmas-ctrl, .xmas-hat, .xmas-holly").forEach((el) => el.remove());
  const xs = getXmasState();
  document.querySelectorAll(".mateus-brand").forEach((br) => {
    br.style.position = "relative";
    br.style.overflow = "visible";
    br.insertAdjacentHTML("beforeend", `<img class="xmas-hat" src="assets/xmas/hat.png?v=153" style="position:absolute;top:-18px;left:calc(50% - 10px);width:44px;height:36px;object-fit:contain;pointer-events:none;transform:rotate(10deg);z-index:30;" alt="">`);
  });
  document.querySelectorAll(".p-badge").forEach((el) => {
    el.style.position = "relative";
    el.insertAdjacentHTML("beforeend", `<img class="xmas-hat" src="assets/xmas/hat.png?v=153" style="position:absolute;top:-15px;right:-9px;width:34px;height:28px;object-fit:contain;pointer-events:none;z-index:25;" alt="">`);
  });
  document.querySelectorAll(".board-frame").forEach((fr) => {
    fr.style.position = "relative";
    fr.insertAdjacentHTML("beforeend", `<img class="xmas-holly" src="assets/xmas/holly.png?v=153" style="position:absolute;top:-12px;right:-10px;width:32px;height:32px;object-fit:contain;pointer-events:none;z-index:25;" alt="">`);
    fr.insertAdjacentHTML("beforeend", `<img class="xmas-holly" src="assets/xmas/holly.png?v=153" style="position:absolute;top:-12px;left:-10px;width:32px;height:32px;object-fit:contain;pointer-events:none;transform:scaleX(-1);z-index:25;" alt="">`);
  });
  if (typeof state === "undefined" || state.screen !== "menu") return;
  const ctrl = document.createElement("div");
  ctrl.className = "xmas-ctrl";
  ctrl.style.cssText = "position:fixed;bottom:calc(10px + env(safe-area-inset-bottom, 0px));left:50%;transform:translateX(-50%);z-index:1500;display:grid;grid-template-columns:36px 36px;gap:8px;";
  const bSnow = document.createElement("button");
  bSnow.type = "button";
  bSnow.textContent = "❄";
  bSnow.style.cssText = `width:36px;height:30px;min-height:30px;padding:0;margin:0;border-radius:6px;display:grid;place-items:center;font-size:14px;border:1.5px solid ${xs.snow ? "#f6dc92" : "rgba(212,175,55,0.55)"};background:${xs.snow ? "#8e1414" : "rgba(20,14,9,0.9)"};color:#fff8e1;`;
  bSnow.onclick = () => { state.cfg.xmasSnow = !xs.snow; saveCfg(state.cfg); mountXmasDecor(); };
  const bMus = document.createElement("button");
  bMus.type = "button";
  bMus.textContent = "♪";
  bMus.style.cssText = `width:36px;height:30px;min-height:30px;padding:0;margin:0;border-radius:6px;display:grid;place-items:center;font-size:14px;border:1.5px solid ${xs.music ? "#f6dc92" : "rgba(212,175,55,0.55)"};background:${xs.music ? "#8e1414" : "rgba(20,14,9,0.9)"};color:#fff8e1;`;
  bMus.onclick = () => { state.cfg.xmasMusic = !xs.music; saveCfg(state.cfg); playXmasBar(); mountXmasDecor(); };
  ctrl.appendChild(bSnow);
  ctrl.appendChild(bMus);
  document.body.appendChild(ctrl);
}

if (typeof render === "function" && typeof _origRenderXmas !== "function") {
  var _origRenderXmas = render;
  render = function () {
    const out = _origRenderXmas.apply(this, arguments);
    mountXmasDecor();
    return out;
  };
}
if (!window.__xmasUnlockBound) {
  window.__xmasUnlockBound = true;
  document.addEventListener("pointerdown", (e) => {
    if (e.target && e.target.closest && e.target.closest(".xmas-ctrl")) return;
    playXmasBar();
  }, { passive: true });
}
mountXmasDecor();
playXmasBar();
