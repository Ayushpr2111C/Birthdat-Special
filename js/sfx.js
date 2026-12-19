/* ==========================================================================
   sfx.js — soft sound effects made with the Web Audio API (no files needed).
   They only start after her first tap, and can be switched off in config.js.
   ========================================================================== */
(function () {
  'use strict';
  let ctx = null, master = null, noiseBuf = null;
  const enabled = () => !(window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.soundEffects === false);

  function init() {
    if (ctx) return ctx.state === 'suspended' ? ctx.resume() : null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; }
  }

  function tone(freq, t0, dur, vol, type, glideTo) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  function noise(t0, dur, vol, filterType, f0, f1) {
    if (!ctx) return;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter(); flt.type = filterType; flt.frequency.setValueAtTime(f0, t0);
    if (f1) flt.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(flt); flt.connect(g); g.connect(master);
    s.start(t0); s.stop(t0 + dur + 0.05);
  }

  const bell = (f, t, v) => { tone(f, t, 1.6, v, 'sine'); tone(f * 2.01, t, 0.9, v * 0.35, 'sine'); tone(f * 3.97, t, 0.35, v * 0.12, 'sine'); };

  const sounds = {
    wax()     { const t = ctx.currentTime; noise(t, 0.09, 0.9, 'highpass', 1800); tone(150, t, 0.12, 0.5, 'triangle', 60); noise(t + 0.06, 0.18, 0.3, 'bandpass', 2600, 900); },
    chime()   { const t = ctx.currentTime; [784, 988, 1175, 1568].forEach((f, i) => bell(f, t + i * 0.11, 0.2)); },
    bloom()   { const t = ctx.currentTime; for (let i = 0; i < 14; i++) tone(520 + Math.random() * 1200, t + i * 0.2 + Math.random() * 0.1, 0.5, 0.05, 'sine'); noise(t, 2.8, 0.06, 'bandpass', 700, 3200); },
    key(n)    { const t = ctx.currentTime, f = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319][n % 10] || 660; tone(f, t, 0.35, 0.16, 'sine'); },
    back()    { const t = ctx.currentTime; tone(440, t, 0.14, 0.12, 'triangle', 330); },
    wrong()   { const t = ctx.currentTime; tone(330, t, 0.25, 0.14, 'sine', 262); tone(262, t + 0.16, 0.35, 0.12, 'sine', 220); },
    unlock()  { const t = ctx.currentTime; [523, 659, 784, 1047].forEach((f, i) => bell(f, t + i * 0.13, 0.17)); },
    swish()   { const t = ctx.currentTime; noise(t, 1.2, 0.35, 'lowpass', 300, 1400); noise(t + 0.1, 1.4, 0.22, 'bandpass', 500, 180); },
    thump()   { const t = ctx.currentTime; tone(90, t, 0.4, 0.6, 'sine', 40); noise(t, 0.25, 0.25, 'lowpass', 400, 80); },
    ignite()  { const t = ctx.currentTime; noise(t, 0.25, 0.3, 'highpass', 3000, 6000); tone(880, t + 0.05, 0.9, 0.08, 'sine', 1320); },
    pop()     { const t = ctx.currentTime; tone(520, t, 0.08, 0.3, 'triangle', 140); noise(t, 0.07, 0.4, 'highpass', 1500); },
    fanfare() { const t = ctx.currentTime; [[523, 0], [659, 0.14], [784, 0.28], [1047, 0.46], [784, 0.66], [1047, 0.8], [1319, 0.98]].forEach(([f, d]) => { tone(f, t + d, 0.7, 0.14, 'triangle'); tone(f * 2, t + d, 0.5, 0.05, 'sine'); }); },
    page()    { const t = ctx.currentTime; noise(t, 0.5, 0.3, 'bandpass', 1800, 700); noise(t + 0.25, 0.4, 0.18, 'highpass', 2600); },
    sparkle() { const t = ctx.currentTime; [1568, 2093, 2637].forEach((f, i) => tone(f, t + i * 0.07, 0.5, 0.07, 'sine')); },
    tap()     { const t = ctx.currentTime; tone(700, t, 0.12, 0.1, 'sine', 500); }
  };

  window.SFX = {
    init: init,
    play(name, arg) {
      if (!enabled() || !ctx || ctx.state === 'closed' || !sounds[name]) return;
      try { sounds[name](arg); } catch (e) { /* ignore */ }
    }
  };
})();
