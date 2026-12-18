const XMAS_NOTES = [
  [330, 0.28], [330, 0.28], [330, 0.52],
  [330, 0.28], [330, 0.28], [330, 0.52],
  [330, 0.28], [392, 0.28], [262, 0.38], [294, 0.18], [330, 0.72],
  [349, 0.28], [349, 0.28], [349, 0.38], [349, 0.18],
  [349, 0.28], [330, 0.28], [330, 0.28], [330, 0.2],
  [330, 0.28], [294, 0.28], [294, 0.28], [330, 0.28], [294, 0.45], [392, 0.48]
];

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
    gain.gain.linearRampToValueAtTime(0.026, t + 0.025);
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

function mountXmasDecor() {
  document.querySelectorAll(".xmas-snow-layer, .xmas-ctrl, .xmas-hat, .xmas-holly").forEach((el) => el.remove());
  const xs = getXmasState();
  if (xs.snow) {
    const layer = document.createElement("div");
    layer.className = "xmas-snow-layer";
    layer.style.cssText = "position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:820;";
    for (let i = 0; i < 18; i++) {
      const f = document.createElement("span");
      f.className = "xmas-flake";
      const sz = 11 + (i % 4) * 4;
      const src = i % 2 === 0 ? "assets/xmas/flake1.png?v=141" : "assets/xmas/flake2.png?v=141";
      f.style.cssText = `position:absolute;top:-18px;left:${(i * 37) % 98}vw;width:${sz}px;height:${sz}px;animation:xmasDriftSpin ${6.5 + (i % 5) * 1.6}s linear ${-0.7 * i}s infinite;`;
      f.innerHTML = `<img src="${src}" style="width:100%;height:100%;object-fit:contain;display:block;" alt="">`;
      layer.appendChild(f);
    }
    document.body.appendChild(layer);
  }
  document.querySelectorAll(".mateus-avatar, .p-badge").forEach((el) => {
    el.style.position = "relative";
    el.insertAdjacentHTML("beforeend", `<img class="xmas-hat" src="assets/xmas/hat.png?v=141" style="position:absolute;top:-11px;right:-7px;width:28px;height:24px;object-fit:contain;pointer-events:none;z-index:6;" alt="">`);
  });
  document.querySelectorAll(".board-frame").forEach((fr) => {
    fr.style.position = "relative";
    fr.insertAdjacentHTML("beforeend", `<img class="xmas-holly" src="assets/xmas/holly.png?v=141" style="position:absolute;top:-10px;right:-8px;width:30px;height:30px;object-fit:contain;pointer-events:none;z-index:8;" alt="">`);
  });
  const ctrl = document.createElement("div");
  ctrl.className = "xmas-ctrl";
  ctrl.style.cssText = "position:fixed;bottom:10px;left:10px;z-index:880;display:grid;grid-template-columns:30px 30px;gap:4px;";
  const bSnow = document.createElement("button");
  bSnow.type = "button";
  bSnow.textContent = "❄";
  bSnow.style.cssText = `width:30px;height:26px;padding:0;margin:0;border-radius:6px;display:grid;place-items:center;font-size:13px;border:1px solid ${xs.snow ? "#f6dc92" : "rgba(212,175,55,0.5)"};background:${xs.snow ? "#8e1414" : "rgba(20,14,9,0.85)"};color:#fff8e1;`;
  bSnow.onclick = () => { state.cfg.xmasSnow = !xs.snow; saveCfg(state.cfg); mountXmasDecor(); };
  const bMus = document.createElement("button");
  bMus.type = "button";
  bMus.textContent = "♪";
  bMus.style.cssText = `width:30px;height:26px;padding:0;margin:0;border-radius:6px;display:grid;place-items:center;font-size:13px;border:1px solid ${xs.music ? "#f6dc92" : "rgba(212,175,55,0.5)"};background:${xs.music ? "#8e1414" : "rgba(20,14,9,0.85)"};color:#fff8e1;`;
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
