const XMAS_NOTES = [
  [330, 0.28], [330, 0.28], [330, 0.52],
  [330, 0.28], [330, 0.28], [330, 0.52],
  [330, 0.28], [392, 0.28], [262, 0.38], [294, 0.18], [330, 0.72],
  [349, 0.28], [349, 0.28], [349, 0.38], [349, 0.18],
  [349, 0.28], [330, 0.28], [330, 0.28], [330, 0.2],
  [330, 0.28], [294, 0.28], [294, 0.28], [330, 0.28], [294, 0.45], [392, 0.48]
];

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
    .xmas-snow-layer {
      position: fixed;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 1;
      contain: strict;
    }
    .xmas-flake {
      position: absolute;
      top: 0;
      opacity: 0.72;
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
    .board-frame, .p-card, .bar, .coach-box, .eval-bar, .advisor-box, .mateus-list, .mateus-brand, .top-bar {
      position: relative;
      z-index: 4;
    }
    .mateus-avatar, .p-badge { overflow: visible !important; }
  `;
}

function getXmasState() {
  if (!state.cfg) return { snow: true, music: false };
  if (typeof state.cfg.xmasSnow !== "boolean") state.cfg.xmasSnow = true;
  if (typeof state.cfg.xmasMusic !== "boolean") state.cfg.xmasMusic = false;
  return { snow: state.cfg.xmasSnow, music: state.cfg.xmasMusic };
}

function playXmasBar() {
  const xs = getXmasState();
  if (!xs.music || state.cfg.sound === false) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!window.__xmasCtx) window.__xmasCtx = new AC();
  const ctx = window.__xmasCtx;
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  let t = ctx.currentTime + 0.04;
  for (let i = 0; i < XMAS_NOTES.length; i++) {
    const [freq, dur] = XMAS_NOTES[i];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.03, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
    t += dur + 0.04;
  }
  window.__xmasNextAt = Date.now() + Math.round((t - ctx.currentTime) * 1000) + 400;
}

function tickXmasMusic() {
  const xs = getXmasState();
  if (!xs.music || state.cfg.sound === false) return;
  if (!window.__xmasNextAt || Date.now() >= window.__xmasNextAt) playXmasBar();
}

function syncXmasSnowLayer() {
  const xs = getXmasState();
  const existing = document.querySelector(".xmas-snow-layer");
  if (!xs.snow) {
    if (existing) existing.remove();
    return;
  }
  if (existing) return;
  const layer = document.createElement("div");
  layer.className = "xmas-snow-layer";
  for (let i = 0; i < 42; i++) {
    const f = document.createElement("span");
    f.className = "xmas-flake";
    const sz = 6 + (i % 4) * 1.6;
    const src = i % 2 === 0 ? "assets/xmas/flake1.png?v=144" : "assets/xmas/flake2.png?v=144";
    const dur = 8 + (i % 6) * 1.5;
    const delay = -1 * ((i * 0.73) % dur);
    f.style.left = ((i * 23) % 98) + "vw";
    f.style.width = sz + "px";
    f.style.height = sz + "px";
    f.style.animationDuration = dur + "s";
    f.style.animationDelay = delay + "s";
    f.innerHTML = `<img src="${src}" alt="">`;
    layer.appendChild(f);
  }
  document.body.insertBefore(layer, document.body.firstChild);
}

function mountXmasDecor() {
  ensureXmasStyles();
  syncXmasSnowLayer();
  document.querySelectorAll(".xmas-ctrl, .xmas-hat, .xmas-holly").forEach((el) => el.remove());
  const xs = getXmasState();
  document.querySelectorAll(".mateus-brand").forEach((br) => {
    br.style.position = "relative";
    br.style.overflow = "visible";
    br.insertAdjacentHTML("beforeend", `<img class="xmas-hat" src="assets/xmas/hat.png?v=144" style="position:absolute;top:-18px;left:calc(50% - 10px);width:44px;height:36px;object-fit:contain;pointer-events:none;transform:rotate(10deg);z-index:30;" alt="">`);
  });
  document.querySelectorAll(".p-badge").forEach((el) => {
    el.style.position = "relative";
    el.insertAdjacentHTML("beforeend", `<img class="xmas-hat" src="assets/xmas/hat.png?v=144" style="position:absolute;top:-15px;right:-9px;width:34px;height:28px;object-fit:contain;pointer-events:none;z-index:20;" alt="">`);
  });
  document.querySelectorAll(".board-frame").forEach((fr) => {
    fr.style.position = "relative";
    fr.insertAdjacentHTML("beforeend", `<img class="xmas-holly" src="assets/xmas/holly.png?v=144" style="position:absolute;top:-12px;right:-10px;width:32px;height:32px;object-fit:contain;pointer-events:none;z-index:20;" alt="">`);
  });
  const ctrl = document.createElement("div");
  ctrl.className = "xmas-ctrl";
  ctrl.style.cssText = "position:fixed;bottom:8px;left:8px;z-index:880;display:grid;grid-template-columns:28px 28px;gap:4px;";
  const bSnow = document.createElement("button");
  bSnow.type = "button";
  bSnow.textContent = "❄";
  bSnow.style.cssText = `width:28px;height:24px;padding:0;margin:0;border-radius:6px;display:grid;place-items:center;font-size:12px;border:1px solid ${xs.snow ? "#f6dc92" : "rgba(212,175,55,0.5)"};background:${xs.snow ? "#8e1414" : "rgba(20,14,9,0.85)"};color:#fff8e1;`;
  bSnow.onclick = () => { state.cfg.xmasSnow = !xs.snow; saveCfg(state.cfg); syncXmasSnowLayer(); mountXmasDecor(); };
  const bMus = document.createElement("button");
  bMus.type = "button";
  bMus.textContent = "♪";
  bMus.style.cssText = `width:28px;height:24px;padding:0;margin:0;border-radius:6px;display:grid;place-items:center;font-size:12px;border:1px solid ${xs.music ? "#f6dc92" : "rgba(212,175,55,0.5)"};background:${xs.music ? "#8e1414" : "rgba(20,14,9,0.85)"};color:#fff8e1;`;
  bMus.onclick = () => {
    state.cfg.xmasMusic = !xs.music;
    window.__xmasNextAt = 0;
    saveCfg(state.cfg);
    if (state.cfg.xmasMusic) playXmasBar();
    mountXmasDecor();
  };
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
if (!window.__xmasLoop) window.__xmasLoop = setInterval(tickXmasMusic, 900);
mountXmasDecor();
