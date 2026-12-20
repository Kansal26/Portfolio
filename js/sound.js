(() => {
  let ctx = null;
  let master = null;
  let on = false;

  function smoothCurve(from, to, steps = 48) {
    const arr = new Float32Array(steps);
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const s = t * t * (3 - 2 * t);
      arr[i] = from + (to - from) * s;
    }
    return arr;
  }

  function ensureContext() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    // Procedural gentle garden breeze (bandpass-filtered noise)
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      ch[i] = last * 1.8;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 420;
    filter.Q.value = 0.7;

    noise.connect(filter);
    filter.connect(master);
    noise.start();
  }

  function updateButton() {
    const btn = document.getElementById("sound");
    if (!btn) return;
    btn.setAttribute("aria-pressed", String(on));
    btn.textContent = on ? "Sound: On" : "Sound: Off";
  }

  function set(enabled) {
    on = !!enabled;
    try {
      localStorage.setItem("picnic-sound", on ? "1" : "0");
    } catch (_) {}
    updateButton();

    if (on) {
      ensureContext();
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueCurveAtTime(smoothCurve(master.gain.value, 0.35), now, 1.8);
    } else if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueCurveAtTime(smoothCurve(master.gain.value, 0.0001), now, 0.9);
    }
  }

  function toggle() {
    set(!on);
  }

  function play(name, delay = 0) {
    if (!on || !ctx) return;
    const t = ctx.currentTime + delay;

    if (name === "shutter") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1400, t);
      osc.frequency.exponentialRampToValueAtTime(180, t + 0.055);
      gain.gain.setValueAtTime(0.32, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.07);
    } else if (name === "slurp") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(520, t + 0.14);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    }
  }

  const btn = document.getElementById("sound");
  if (btn) btn.addEventListener("click", toggle);

  window.Garden = { set, toggle, play, isPlaying: () => on };
})();
