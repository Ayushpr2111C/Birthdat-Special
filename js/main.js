/* ==========================================================================
   main.js — the story: scene flow, interactions, music.
   Personal content lives in config.js, not here.
   ========================================================================== */
(function () {
  'use strict';

  const C = window.BIRTHDAY_CONFIG || {};
  const T = C.texts || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ---------- fill text from config ---------- */
  $$('[data-text]').forEach((el) => { el.textContent = T[el.dataset.text] || ''; });
  document.title = 'Happy Birthday, ' + (C.nickname || '');
  $('#nickname').textContent = C.nickname || '';
  $('#from').textContent = T.from || '';
  $('#candle-next').textContent = T.candleButton || 'Continue';
  $('#hb-title').textContent = T.candleTitle || 'HAPPY BIRTHDAY!';
  $('#hb-sub').textContent = T.candleSubtitle || '';
  $('#lock-hint').textContent = C.passwordHint || '';
  document.body.dataset.book = C.scrapbookTheme === 'pink' ? 'pink' : 'blue';

  /* ---------- draw art ---------- */
  const defsEl = $('#svg-lib defs');
  const flowerIds = Art.registerDefs(defsEl);
  $('#seal-art').innerHTML = Art.seal();
  $('#blossom-art').innerHTML = Art.sakura();
  $('#lock-blossom').innerHTML = Art.sakura();
  $('#card-art').innerHTML = Art.cardComposition();

  /* ---------- scene manager ---------- */
  const scenes = {};
  $$('.scene').forEach((s) => { scenes[s.id.replace('scene-', '')] = s; });
  let current = 'seal';
  let busy = false;

  function show(name, focusSel) {
    const prev = scenes[current], next = scenes[name];
    if (prev && prev !== next) {
      prev.classList.remove('is-active');
      prev.classList.add('is-leaving');
      setTimeout(() => prev.classList.remove('is-leaving'), 1300);
      prev.setAttribute('aria-hidden', 'true');
    }
    next.classList.add('is-active');
    next.removeAttribute('aria-hidden');
    current = name;
    document.body.dataset.scene = name;
    window.scrollTo(0, 0);
    if (focusSel) { const f = $(focusSel); if (f) setTimeout(() => f.focus({ preventScroll: true }), 80); }
  }
  Object.keys(scenes).forEach((k) => { if (k !== 'seal') scenes[k].setAttribute('aria-hidden', 'true'); });

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 2600);
  }

  /* ======================================================================
     MUSIC
     ====================================================================== */
  const bgm = $('#bgm'), mbtn = $('#music-btn');
  const M = C.music || {};
  let musicOk = true, musicOn = false;

  if (M.src) bgm.src = M.src; else { musicOk = false; }
  bgm.volume = typeof M.volume === 'number' ? M.volume : 0.5;
  bgm.addEventListener('error', () => { musicOk = false; setMusic(false); });

  function setMusic(on) {
    musicOn = on;
    mbtn.classList.toggle('is-on', on);
    mbtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    mbtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
  }
  function playMusic(quiet) {
    if (!musicOk) { if (!quiet) toast('Add your song to assets/audio/music.mp3'); return Promise.resolve(false); }
    return bgm.play().then(() => { setMusic(true); return true; }).catch(() => {
      if (bgm.error || bgm.networkState === 3) {            // file missing or unreadable
        musicOk = false;
        if (!quiet) toast('Add your song to assets/audio/music.mp3');
      } else if (!quiet) toast('Your browser blocked the music. Tap the button again.');
      setMusic(false); return false;
    });
  }
  function pauseMusic() { bgm.pause(); setMusic(false); }
  mbtn.addEventListener('click', () => {
    SFX.init();
    if (musicOn) { pauseMusic(); userPaused = true; } else { userPaused = false; playMusic(false); }
  });
  let userPaused = false, autoTried = false;
  function firstTap() {
    SFX.init();
    if (!autoTried && M.startOnFirstTap !== false && !userPaused) { autoTried = true; playMusic(true); }
  }
  document.addEventListener('pointerdown', firstTap, { once: true, capture: true });
  document.addEventListener('keydown', firstTap, { once: true, capture: true });

  /* ======================================================================
     AMBIENT petals and butterflies
     ====================================================================== */
  const amb = $('#ambient');
  const petalColors = ['#f8c9d6', '#fbd9e2', '#f3b5c7', '#fde8ee', '#f6c1cd'];
  function petalEl() {
    const p = document.createElement('i');
    p.className = 'petal';
    const s = rand(9, 20);
    p.style.cssText = 'left:' + rand(-5, 100) + '%;width:' + s + 'px;height:' + (s * 1.3) + 'px;background:' + pick(petalColors) +
      ';animation-duration:' + rand(9, 18) + 's,' + rand(2.5, 5) + 's;animation-delay:' + rand(-18, 0) + 's,' + rand(-5, 0) + 's';
    return p;
  }
  if (!reduceMotion) {
    for (let i = 0; i < 18; i++) amb.appendChild(petalEl());
    const cols = [['#f7a9c0', '#f4c6d6'], ['#b8c9f5', '#d6e0fa'], ['#f9d28f', '#fbe5b6']];
    for (let i = 0; i < 4; i++) {
      const b = document.createElement('div'); b.className = 'butterfly';
      const c = cols[i % cols.length];
      b.innerHTML = Art.butterfly(c[0], c[1]);
      b.style.cssText = 'top:' + rand(12, 70) + '%;animation-duration:' + rand(26, 40) + 's;animation-delay:' + (-rand(0, 30)) + 's;--s:' + rand(0.55, 0.9);
      amb.appendChild(b);
    }
  }

  /* ======================================================================
     SCENE 1 — WAX SEAL
     ====================================================================== */
  const sealBtn = $('#seal-btn');
  sealBtn.addEventListener('click', async () => {
    if (busy || current !== 'seal') return;
    busy = true; SFX.init(); SFX.play('wax');
    const sc = scenes.seal;
    sc.classList.add('is-opening');
    // crack fragments
    const wrap = $('#seal-wrap');
    if (!reduceMotion) {
      for (let i = 0; i < 14; i++) {
        const sh = document.createElement('i'); sh.className = 'shard';
        const a = rand(0, Math.PI * 2), d = rand(60, 190), sz = rand(6, 18);
        sh.style.cssText = 'width:' + sz + 'px;height:' + (sz * rand(0.6, 1.1)) + 'px;--dx:' + Math.cos(a) * d + 'px;--dy:' + (Math.sin(a) * d - 30) + 'px;--r:' + rand(-240, 240) + 'deg';
        wrap.appendChild(sh);
      }
    }
    await sleep(reduceMotion ? 200 : 1250);
    SFX.play('chime');
    show('blossom');
    busy = false;
    setTimeout(() => $('#blossom-btn').focus({ preventScroll: true }), 600);
  });

  /* ======================================================================
     SCENE 2 — BLOSSOM -> BLOOM
     ====================================================================== */
  const bloomLayer = $('#bloom-layer');
  $('#blossom-btn').addEventListener('click', async (e) => {
    if (busy || current !== 'blossom') return;
    busy = true; SFX.init(); SFX.play('bloom');
    const sc = scenes.blossom; sc.classList.add('is-blooming');
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = rect.left + rect.width / 2, oy = rect.top + rect.height / 2;
    const W = window.innerWidth, H = window.innerHeight;
    const count = reduceMotion ? 40 : (W < 600 ? 150 : 260);
    const frag = document.createDocumentFragment();
    const base = Math.max(W, H) / (W < 600 ? 5.2 : 8.2);
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div'); el.className = 'bloom';
      const size = base * rand(0.7, 1.55);
      const tx = rand(-0.05, 1.05) * W, ty = rand(-0.05, 1.05) * H;
      const dist = Math.hypot(tx - ox, ty - oy) / Math.hypot(W, H);
      el.style.cssText = 'left:' + (tx - size / 2) + 'px;top:' + (ty - size / 2) + 'px;width:' + size + 'px;height:' + size + 'px;' +
        '--ox:' + (ox - tx) + 'px;--oy:' + (oy - ty) + 'px;--rot:' + rand(-200, 200) + 'deg;--rot2:' + rand(-40, 40) + 'deg;' +
        'animation-delay:' + (dist * 1.9 + rand(0, 0.5)).toFixed(2) + 's;z-index:' + Math.floor(rand(1, 99));
      el.innerHTML = Art.flowerUse(pick(flowerIds).replace('fl-', ''), 'fl');
      frag.appendChild(el);
    }
    bloomLayer.appendChild(frag);
    await sleep(reduceMotion ? 800 : 5200);
    sc.classList.add('is-bloom-done');
    await sleep(reduceMotion ? 100 : 900);
    show('lock', '#lock-title');
    SFX.play('sparkle');
    busy = false;
    // tidy up the heavy layer after the scene has left
    setTimeout(() => { bloomLayer.innerHTML = ''; sc.classList.remove('is-blooming', 'is-bloom-done'); }, 1500);
  });

  /* ======================================================================
     SCENE 3 — LOCK SCREEN
     ====================================================================== */
  const PASS = String(C.password || '19').replace(/\D/g, '') || '19';
  const dotsEl = $('#dots'), errEl = $('#lock-error');
  let entry = '';
  for (let i = 0; i < PASS.length; i++) dotsEl.appendChild(document.createElement('i'));
  const dotNodes = $$('i', dotsEl);

  function renderDots() {
    dotNodes.forEach((d, i) => d.classList.toggle('on', i < entry.length));
    dotsEl.setAttribute('aria-label', entry.length + ' of ' + PASS.length + ' digits entered');
  }

  async function submitCode() {
    if (entry === PASS) {
      busy = true; errEl.textContent = '';
      dotsEl.classList.add('ok'); SFX.play('unlock');
      await sleep(reduceMotion ? 200 : 900);
      busy = false;
      startCurtains();
    } else {
      SFX.play('wrong');
      errEl.textContent = T.lockError || 'Not quite. Try again.';
      dotsEl.classList.remove('shake'); void dotsEl.offsetWidth; dotsEl.classList.add('shake');
      await sleep(650);
      entry = ''; renderDots();
    }
  }
  function press(k) {
    if (busy || current !== 'lock') return;
    SFX.init();
    if (k === 'back') { if (entry.length) { entry = entry.slice(0, -1); SFX.play('back'); renderDots(); } return; }
    if (entry.length >= PASS.length) return;
    errEl.textContent = '';
    entry += k; SFX.play('key', +k); renderDots();
    if (entry.length === PASS.length) { busy = true; setTimeout(() => { busy = false; submitCode(); }, 220); }
  }
  $$('.key[data-key]').forEach((b) => b.addEventListener('click', () => press(b.dataset.key)));
  document.addEventListener('keydown', (e) => {
    if (current !== 'lock') return;
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('back');
  });
  renderDots();

  /* ======================================================================
     SCENE 4 — CURTAINS
     ====================================================================== */
  const AGE = String(C.age || PASS);
  $('#gold-age').textContent = AGE;
  const sparksEl = $('#gold-sparks');
  async function startCurtains() {
    show('curtains');
    const sc = scenes.curtains;
    sc.classList.remove('is-open', 'is-closing', 'is-glow');
    sc.classList.add('is-closed');
    await sleep(reduceMotion ? 100 : 900);
    SFX.play('thump');
    await sleep(reduceMotion ? 100 : 800);
    SFX.play('swish');
    sc.classList.remove('is-closed'); sc.classList.add('is-open');
    await sleep(reduceMotion ? 200 : 1700);   // the number appears while the curtains are still drawing apart
    SFX.play('sparkle');
    sc.classList.add('is-glow');
    if (!reduceMotion) for (let i = 0; i < 26; i++) {
      const s = document.createElement('i'); s.className = 'gspark';
      s.style.cssText = 'left:' + rand(30, 70) + '%;top:' + rand(30, 62) + '%;--dx:' + rand(-90, 90) + 'px;--dy:' + rand(-120, 20) + 'px;animation-delay:' + rand(0, 1.8) + 's;width:' + rand(3, 8) + 'px;height:' + rand(3, 8) + 'px';
      sparksEl.appendChild(s);
    }
    await sleep(reduceMotion ? 400 : 3600);
    startCandle();
  }

  /* ======================================================================
     SCENE 5 — CANDLES & CELEBRATION
     ====================================================================== */
  const candlesEl = $('#candles');
  const digits = AGE.split('');
  digits.forEach((d) => {
    const c = document.createElement('div'); c.className = 'candle';
    c.innerHTML = '<span class="flame">' + Art.flame() + '</span><span class="wick"></span><span class="wax"><b>' + d + '</b></span>';
    candlesEl.appendChild(c);
  });

  const cvs = $('#confetti'), cx = cvs.getContext('2d');
  let parts = [], raf = 0, running = false;
  function sizeCanvas() { const r = window.devicePixelRatio || 1; cvs.width = innerWidth * r; cvs.height = innerHeight * r; cx.setTransform(r, 0, 0, r, 0, 0); }
  window.addEventListener('resize', () => { if (running) sizeCanvas(); });
  const confColors = ['#f4a6b8', '#f9d27a', '#9fc4f2', '#b9e0c3', '#f58b7c', '#d6b8f0', '#fff'];
  function burst(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = rand(-Math.PI, 0), v = rand(4, 13);
      parts.push({ x, y, vx: Math.cos(a) * v * rand(0.5, 1.3), vy: Math.sin(a) * v - rand(1, 4), w: rand(5, 11), h: rand(3, 6), r: rand(0, 6), vr: rand(-0.3, 0.3), c: pick(confColors), life: rand(150, 280), g: rand(0.12, 0.2), shape: Math.random() < 0.25 ? 'c' : 'r' });
    }
  }
  function rain(n) {
    for (let i = 0; i < n; i++) parts.push({ x: rand(0, innerWidth), y: rand(-60, -10), vx: rand(-0.7, 0.7), vy: rand(1.2, 3), w: rand(5, 10), h: rand(3, 6), r: rand(0, 6), vr: rand(-0.15, 0.15), c: pick(confColors), life: rand(260, 480), g: 0.012, shape: Math.random() < 0.3 ? 'c' : 'r' });
  }
  function tick() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vy += p.g; p.vx *= 0.992; p.x += p.vx + Math.sin(p.life / 14) * 0.4; p.y += p.vy; p.r += p.vr; p.life--;
      if (p.life <= 0 || p.y > innerHeight + 30) { parts.splice(i, 1); continue; }
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r);
      cx.globalAlpha = Math.min(1, p.life / 50); cx.fillStyle = p.c;
      if (p.shape === 'c') { cx.beginPath(); cx.arc(0, 0, p.w / 2.4, 0, 7); cx.fill(); } else cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cx.restore();
    }
    if (running) raf = requestAnimationFrame(tick);
  }
  function startConfetti() { if (reduceMotion || running) return; sizeCanvas(); running = true; raf = requestAnimationFrame(tick); }
  function stopConfetti() { running = false; cancelAnimationFrame(raf); parts = []; cx.clearRect(0, 0, cvs.width, cvs.height); }

  const balloonsEl = $('#balloons');
  const balColors = [['#ff9db1', '#e0566f'], ['#ffd37a', '#e9a02b'], ['#9fd0ff', '#4b8fe0'], ['#b8e3c2', '#4fae6e'], ['#d9b8f5', '#9a62d8'], ['#ffb18a', '#e8683c']];
  let balloonTimer = 0;
  function launchBalloon() {
    const b = document.createElement('div'); b.className = 'balloon';
    const col = pick(balColors), s = rand(0.7, 1.35);
    b.style.cssText = 'left:' + rand(-2, 96) + '%;--c1:' + col[0] + ';--c2:' + col[1] + ';--s:' + s + ';--sway:' + rand(-60, 60) + 'px;animation-duration:' + rand(9, 15) + 's';
    b.innerHTML = '<span class="balloon__body"></span><span class="balloon__knot"></span><span class="balloon__string"></span>';
    b.addEventListener('click', () => { SFX.play('pop'); burst(b.getBoundingClientRect().left + 30, b.getBoundingClientRect().top + 30, 14); b.remove(); });
    b.addEventListener('animationend', () => b.remove());
    balloonsEl.appendChild(b);
  }

  async function startCandle() {
    show('candle');
    const sc = scenes.candle;
    sc.classList.remove('is-lit', 'is-reveal', 'is-party');
    $('#candle-next').disabled = true;
    await sleep(reduceMotion ? 100 : 1000);
    sc.classList.add('is-lit'); SFX.play('ignite');
    await sleep(reduceMotion ? 200 : 2300);
    sc.classList.add('is-reveal'); SFX.play('fanfare');
    const r = $('#hb-title').getBoundingClientRect();
    startConfetti(); burst(innerWidth / 2, Math.max(120, r.top + 40), 120);
    await sleep(reduceMotion ? 100 : 700);
    sc.classList.add('is-party');
    for (let i = 0; i < 7; i++) setTimeout(launchBalloon, i * 380);
    balloonTimer = setInterval(() => { if (current === 'candle') { launchBalloon(); if (Math.random() < 0.5) rain(10); } }, 1400);
    rain(40);
    setTimeout(() => { $('#candle-next').disabled = false; $('#hb-title').focus({ preventScroll: true }); }, reduceMotion ? 100 : 1500);
  }
  $('#candle-next').addEventListener('click', () => {
    SFX.play('page');
    clearInterval(balloonTimer);
    show('intro', '#intro-title');
    startIntro();
    setTimeout(() => { stopConfetti(); balloonsEl.innerHTML = ''; }, 1500);
  });

  /* ======================================================================
     SCENE 6 — INTRO + POLAROID CURVE
     ====================================================================== */
  const loopEl = $('#loop');
  const heroPhotos = (C.heroPhotos && C.heroPhotos.length) ? C.heroPhotos : [];

  function polaroid(src, i, cls) {
    const fig = document.createElement('figure'); fig.className = cls;
    const img = new Image();
    img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
    img.onerror = () => { img.onerror = null; img.src = Art.placeholder(i); };
    img.src = src;
    fig.appendChild(img);
    return fig;
  }

  // Photos sit along a spiral-ish S-curve: a loop in the upper part, then a tail flowing off to the lower right.
  function layoutLoop() {
    const w = loopEl.clientWidth, h = loopEl.clientHeight;
    if (!w || !h) return;
    const els = $$('.pol', loopEl), n = els.length;
    const small = w < 520;
    const size = Math.max(54, Math.min(w, h * 1.1) * (small ? 0.2 : 0.155));
    els.forEach((el, i) => {
      const t = i / Math.max(1, n - 1);              // 0..1 along the path
      let x, y, rot;
      if (t < 0.55) {                               // the loop
        const a = Math.PI * 0.9 + (t / 0.55) * Math.PI * 2.05;
        const R = Math.min(w, h) * (small ? 0.2 : 0.21);
        x = w * 0.45 + Math.cos(a) * R * 1.02;
        y = h * 0.34 + Math.sin(a) * R * 1.08;
        rot = (a * 180 / Math.PI) + 90;
      } else {                                      // the tail
        const u = (t - 0.55) / 0.45;
        x = w * 0.5 + u * w * 0.36 + Math.sin(u * 3) * 6;
        y = h * 0.58 + u * h * 0.3 + Math.sin(u * 3.4) * h * 0.05;
        rot = -8 + u * 22;
      }
      el.style.width = size + 'px';
      el.style.setProperty('--x', (x - size / 2) + 'px');
      el.style.setProperty('--y', (y - size * 0.62) + 'px');
      el.style.setProperty('--rot', (rot * 0.32 + (i % 2 ? 5 : -5)) + 'deg');
      el.style.setProperty('--d', (i * 0.11) + 's');
      el.style.setProperty('--fl', (4 + (i % 4) * 0.7) + 's');
      el.style.zIndex = String(i);
    });
  }
  let introBuilt = false;
  function startIntro() {
    if (!introBuilt) {
      introBuilt = true;
      heroPhotos.forEach((src, i) => loopEl.appendChild(polaroid(src, i, 'pol')));
      if (!heroPhotos.length) for (let i = 0; i < 10; i++) loopEl.appendChild(polaroid('', i, 'pol'));
    }
    requestAnimationFrame(() => { layoutLoop(); requestAnimationFrame(() => scenes.intro.classList.add('is-in')); });
  }
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layoutLoop, 120); });

  $('#intro-next').addEventListener('click', () => { SFX.play('page'); show('card'); scenes.card.classList.add('is-in'); setTimeout(() => $('#card-btn').focus({ preventScroll: true }), 700); });

  /* ======================================================================
     SCENE 7 — INTERACTIVE CARD -> opens the scrapbook
     ====================================================================== */
  $('#card-btn').addEventListener('click', async () => {
    if (busy || current !== 'card') return;
    busy = true; SFX.play('page');
    const sc = scenes.card;
    buildBook();
    sc.classList.add('is-opening');
    show('book', '#book-title');           // the book sits underneath while the cover swings open
    setTimeout(() => { sc.classList.remove('is-opening', 'is-in'); busy = false; }, reduceMotion ? 150 : 1450);
    setTimeout(() => { SFX.play('sparkle'); }, 600);
  });

  /* ======================================================================
     SCENE 8 — SCRAPBOOK
     ====================================================================== */
  const decoSets = [
    () => Art.bow('#f6a4bc', '#e0728f'), () => Art.daisy('#fff', '#f4c24a'), () => Art.heart('#e8506f'),
    () => Art.butterfly('#f7a9c0', '#f4c6d6'), () => Art.daisy('#ffe3ec', '#f08aa8'), () => Art.bow('#a9c4f2', '#6f94d8')
  ];
  let bookBuilt = false, io;
  function buildBook() {
    if (bookBuilt) return; bookBuilt = true;
    const host = $('#memories');
    (C.memories || []).forEach((m, i) => {
      const side = i % 2 ? 'right' : 'left';
      const sec = document.createElement('article');
      sec.className = 'mem mem--' + side + ' reveal';
      const tilt = (i % 2 ? 1 : -1) * rand(1.5, 3.8);
      const tapeColors = ['#fde7a3', '#f9c5d3', '#c8def7', '#d4ecd0'];
      sec.innerHTML =
        '<figure class="mem__photo" style="--tilt:' + tilt.toFixed(1) + 'deg">' +
          '<span class="tape tape--a" style="background:' + tapeColors[i % 4] + '"></span>' +
          '<span class="tape tape--b" style="background:' + tapeColors[(i + 1) % 4] + '"></span>' +
          '<img alt="' + (m.heading || 'A memory').replace(/"/g, '&quot;') + '" loading="lazy" decoding="async">' +
          '<figcaption>' + (m.caption || '') + '</figcaption>' +
          '<span class="deco deco--1">' + decoSets[i % decoSets.length]() + '</span>' +
          '<span class="deco deco--2">' + decoSets[(i + 3) % decoSets.length]() + '</span>' +
        '</figure>' +
        '<div class="mem__text">' +
          '<h3>' + (m.heading || '') + '</h3>' +
          '<p>' + (m.text || '') + '</p>' +
          '<span class="mem__heart">' + Art.heart('#e8506f') + '</span>' +
        '</div>';
      const img = $('img', sec);
      img.onerror = () => { img.onerror = null; img.src = Art.placeholder(i, 'add your photo'); };
      img.src = m.photo || Art.placeholder(i, 'add your photo');
      host.appendChild(sec);
    });
    // finale flowers
    const ff = $('#finale-flowers');
    ['sakura', 'peony', 'ranunculus', 'anemoneWhite', 'sakura', 'poppyRed', 'greyRose'].forEach((id, i) => {
      const s = document.createElement('span'); s.className = 'ff'; s.style.setProperty('--i', i);
      s.innerHTML = Art.flowerUse(id, 'fl'); ff.appendChild(s);
    });
    $$('.finale__main,.finale__wish,.finale__sign,#replay').forEach((e) => e.classList.add('reveal'));
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
      $$('.reveal').forEach((el) => io.observe(el));
    } else $$('.reveal').forEach((el) => el.classList.add('in'));
  }
  $('#replay').addEventListener('click', () => {
    SFX.play('page');
    scenes.book.scrollTop = 0; window.scrollTo(0, 0);
    scenes.intro.classList.remove('is-in');
    show('intro', '#intro-title'); startIntro();
    setTimeout(() => scenes.card.classList.remove('is-in'), 800);
  });

  /* ---------- keyboard: Enter/Space already work on buttons; Esc does nothing destructive ---------- */
  window.addEventListener('load', () => { sealBtn.focus({ preventScroll: true }); scenes.seal.classList.add('is-active'); });
  scenes.seal.classList.add('is-active');

  // A tiny dev shortcut: add #skip=lock (or curtains, candle, intro, card, book) to the URL while editing.
  const m = /skip=(\w+)/.exec(location.hash);
  if (m) {
    const t = m[1];
    SFX.init();
    if (t === 'lock') show('lock'); else if (t === 'curtains') startCurtains(); else if (t === 'candle') startCandle();
    else if (t === 'intro') { show('intro'); startIntro(); } else if (t === 'card') { show('card'); scenes.card.classList.add('is-in'); }
    else if (t === 'book') { buildBook(); show('book'); } else if (t === 'blossom') show('blossom');
  }
})();
