/* ==========================================================================
   art.js — every illustration on the site is drawn here, in code.
   Nothing to edit unless you want to restyle the artwork.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- tiny helpers ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const f = (n) => Math.round(n * 10) / 10;

  // A closed, softly irregular blob (Catmull-Rom converted to cubic beziers).
  function blobPath(cx, cy, r, n, amp, seed) {
    const rnd = mulberry32(seed), pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, rr = r + (rnd() - 0.5) * 2 * amp;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    let d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += ' C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) +
        ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) +
        ' ' + f(p2[0]) + ' ' + f(p2[1]);
    }
    return d + 'Z';
  }

  /* ======================================================================
     1. THE WAX SEAL
     Real wax look = bevel lighting on the blob + grain + a raised rose whose
     petals each carry their own highlight and shadow.
     ====================================================================== */
  function rosePetals() {
    const cx = 160, cy = 126, out = [];
    for (let k = 0; k < 11; k++) {
      const r = 3 + k * 3.4, w = 8 + k * 1.55, h = 7 + k * 1.45;
      const a = (k * 137.5) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
      // local point (x, y) -> absolute, baked in so each petal is lit from the same side
      const P = (x, y) => {
        const ly = y - r;
        return f(cx + x * ca - ly * sa) + ' ' + f(cy + x * sa + ly * ca);
      };
      out.push('M' + P(-w, 0) +
        ' C' + P(-w, -h * 1.3) + ' ' + P(w, -h * 1.3) + ' ' + P(w, 0) +
        ' C' + P(w * 0.6, -h * 0.5) + ' ' + P(-w * 0.6, -h * 0.5) + ' ' + P(-w, 0) + 'Z');
    }
    return out;
  }

  function seal() {
    const blob = blobPath(160, 160, 124, 15, 9, 11);
    const petals = rosePetals().map((d, i) =>
      '<path d="' + d + '" fill="' + (i % 2 ? '#a9202f' : '#9a1a2a') + '" filter="url(#waxRelief)"/>').join('');
    return '' +
'<svg viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">' +
'<defs>' +
  '<radialGradient id="waxBase" cx="36%" cy="30%" r="85%"><stop offset="0" stop-color="#c52c3d"/><stop offset=".5" stop-color="#93182a"/><stop offset="1" stop-color="#5a0a16"/></radialGradient>' +
  '<radialGradient id="waxDish" cx="40%" cy="32%" r="80%"><stop offset="0" stop-color="#a81f31"/><stop offset="1" stop-color="#6c0f1e"/></radialGradient>' +
  '<filter id="waxShadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="9"/></filter>' +
  '<filter id="waxBevel" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">' +
    '<feGaussianBlur in="SourceAlpha" stdDeviation="3.6" result="b"/>' +
    '<feSpecularLighting in="b" surfaceScale="7" specularConstant="1.15" specularExponent="22" lighting-color="#ffd9d9" result="spec"><feDistantLight azimuth="235" elevation="46"/></feSpecularLighting>' +
    '<feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn"/>' +
    '<feDiffuseLighting in="b" surfaceScale="6" diffuseConstant="1.18" lighting-color="#ffffff" result="diff"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting>' +
    '<feComposite in="SourceGraphic" in2="diff" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/>' +
    '<feComposite in="lit" in2="specIn" operator="arithmetic" k1="0" k2="1" k3=".85" k4="0" result="lit2"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="9" result="n"/>' +
    '<feColorMatrix in="n" type="matrix" values=".33 .33 .33 0 0  .33 .33 .33 0 0  .33 .33 .33 0 0  0 0 0 0 1" result="g"/>' +
    '<feComponentTransfer in="g" result="g2"><feFuncR type="linear" slope=".3" intercept=".78"/><feFuncG type="linear" slope=".3" intercept=".78"/><feFuncB type="linear" slope=".3" intercept=".78"/></feComponentTransfer>' +
    '<feComposite in="g2" in2="SourceAlpha" operator="in" result="g3"/>' +
    '<feBlend in="lit2" in2="g3" mode="multiply"/>' +
  '</filter>' +
  '<filter id="waxRelief" x="-35%" y="-35%" width="170%" height="170%" color-interpolation-filters="sRGB">' +
    '<feGaussianBlur in="SourceAlpha" stdDeviation="1.25" result="b"/>' +
    '<feSpecularLighting in="b" surfaceScale="3.4" specularConstant="1.25" specularExponent="15" lighting-color="#ffd0d0" result="spec"><feDistantLight azimuth="235" elevation="40"/></feSpecularLighting>' +
    '<feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn"/>' +
    '<feDiffuseLighting in="b" surfaceScale="3.4" diffuseConstant="1.25" lighting-color="#ffffff" result="diff"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting>' +
    '<feComposite in="SourceGraphic" in2="diff" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="lit"/>' +
    '<feComposite in="lit" in2="specIn" operator="arithmetic" k1="0" k2="1" k3=".8" k4="0" result="lit2"/>' +
    '<feOffset in="SourceAlpha" dx="1.6" dy="2.2" result="so"/>' +
    '<feGaussianBlur in="so" stdDeviation="1.6" result="sb"/>' +
    '<feFlood flood-color="#240006" flood-opacity=".75"/>' +
    '<feComposite in2="sb" operator="in" result="shadow"/>' +
    '<feMerge><feMergeNode in="shadow"/><feMergeNode in="lit2"/></feMerge>' +
  '</filter>' +
'</defs>' +
'<path d="' + blob + '" transform="translate(5 15)" fill="#240409" opacity=".45" filter="url(#waxShadow)"/>' +
'<path d="' + blob + '" fill="url(#waxBase)" filter="url(#waxBevel)"/>' +
'<ellipse cx="118" cy="82" rx="46" ry="22" fill="#fff" opacity=".13" transform="rotate(-32 118 82)" filter="url(#waxShadow)"/>' +
'<circle cx="160" cy="160" r="93" fill="url(#waxDish)"/>' +
'<circle cx="160" cy="160" r="98" fill="none" stroke="#8a1426" stroke-width="8" filter="url(#waxRelief)"/>' +
'<g>' +
  '<path d="M160 168 C156 190 163 208 160 238" fill="none" stroke="#8f1828" stroke-width="5" stroke-linecap="round" filter="url(#waxRelief)"/>' +
  '<path d="M158 206 C138 198 124 202 112 188 C130 182 150 188 158 206Z" fill="#8c1727" filter="url(#waxRelief)"/>' +
  '<path d="M162 218 C182 208 198 212 210 198 C192 192 170 198 162 218Z" fill="#8c1727" filter="url(#waxRelief)"/>' +
  petals +
'</g>' +
'</svg>';
  }

  /* ======================================================================
     2. FLOWERS (symbols injected once, used by <use>)
     ====================================================================== */
  const FLOWERS = [
    { id: 'poppyRed',   layers: [{ n: 6, L: 45, w: .95, c: ['#f4857a', '#b3202c'], rot: 0 }, { n: 5, L: 34, w: .9, c: ['#e4483f', '#8f1220'], rot: 30 }], center: { r: 8, fill: '#2e160f', st: { n: 16, rr: 11.5, d: 1.5, fill: '#1c0b07' } } },
    { id: 'poppyOrange',layers: [{ n: 6, L: 45, w: .95, c: ['#f4a867', '#c0561a'], rot: 12 }, { n: 5, L: 34, w: .9, c: ['#e98a45', '#a8440f'], rot: 40 }], center: { r: 8, fill: '#3a1d10', st: { n: 16, rr: 11.5, d: 1.5, fill: '#1f0e07' } } },
    { id: 'ranunculus', layers: [{ n: 8, L: 45, w: .8, c: ['#fff3c6', '#e8c768'], rot: 0 }, { n: 8, L: 37, w: .8, c: ['#f9e5a4', '#dcb556'], rot: 22 }, { n: 7, L: 28, w: .78, c: ['#f3da8c', '#d0a645'], rot: 10 }, { n: 6, L: 19, w: .75, c: ['#ecc972', '#c6933a'], rot: 40 }], center: { r: 4, fill: '#b5822b' } },
    { id: 'succulent',  layers: [{ n: 10, L: 46, w: .52, c: ['#b4d2b2', '#5f8a67'], rot: 0, pointed: 1 }, { n: 9, L: 37, w: .52, c: ['#a3c7a4', '#4f7c5b'], rot: 20, pointed: 1 }, { n: 8, L: 27, w: .52, c: ['#94bb97', '#46725a'], rot: 10, pointed: 1 }, { n: 6, L: 17, w: .5, c: ['#b7d3a3', '#5e8a58'], rot: 35, pointed: 1 }], center: { r: 3.2, fill: '#e8e08a' } },
    { id: 'anemoneWhite',layers: [{ n: 6, L: 45, w: .98, c: ['#ffffff', '#e1e9e5'], rot: 0 }, { n: 5, L: 34, w: .92, c: ['#ffffff', '#dbe5df'], rot: 30 }], center: { r: 9, fill: '#a5b8ad', inner: '#53665c', st: { n: 18, rr: 12, d: 1.2, fill: '#3b4a44' } } },
    { id: 'anemoneMint', layers: [{ n: 6, L: 45, w: .98, c: ['#d3f1e7', '#79c1ad'], rot: 8 }, { n: 5, L: 34, w: .92, c: ['#bfe8db', '#69b49f'], rot: 38 }], center: { r: 9, fill: '#3c7c6b', inner: '#173f35', st: { n: 18, rr: 12, d: 1.2, fill: '#10302a' } } },
    { id: 'greyRose',    layers: [{ n: 8, L: 45, w: .82, c: ['#e2dde6', '#a69eaf'], rot: 0 }, { n: 8, L: 37, w: .82, c: ['#d4cfda', '#9890a3'], rot: 22 }, { n: 7, L: 28, w: .8, c: ['#c9c3d0', '#8d8599'], rot: 10 }, { n: 6, L: 19, w: .78, c: ['#bfb8c8', '#847c91'], rot: 40 }], center: { r: 4, fill: '#7d7589' } },
    { id: 'blueAnemone', layers: [{ n: 6, L: 45, w: .98, c: ['#b6d1f6', '#4f82d6'], rot: 0 }, { n: 5, L: 34, w: .92, c: ['#94b9ee', '#3f6fc4'], rot: 30 }], center: { r: 9, fill: '#1f3f8a', inner: '#0f1f4a', st: { n: 18, rr: 12, d: 1.2, fill: '#0b1638' } } },
    { id: 'purple',      layers: [{ n: 6, L: 45, w: .96, c: ['#c5aeea', '#7a4fc0'], rot: 18 }, { n: 5, L: 34, w: .9, c: ['#aa8be0', '#6a3fb0'], rot: 48 }], center: { r: 8, fill: '#2a1650', st: { n: 14, rr: 11, d: 1.4, fill: '#150a2c' } } },
    { id: 'sakura',      layers: [{ n: 5, L: 46, w: 1, c: ['#fee3ea', '#f08fae'], rot: 0 }, { n: 5, L: 30, w: .8, c: ['#fbcfdc', '#e97a9e'], rot: 36 }], center: { r: 5, fill: '#f6c35d', st: { n: 10, rr: 9, d: 1.3, fill: '#d98a2b' } } },
    { id: 'peony',       layers: [{ n: 7, L: 45, w: .92, c: ['#ffd2c0', '#ee7d6c'], rot: 0 }, { n: 7, L: 37, w: .9, c: ['#ffc1ac', '#e56a5b'], rot: 25 }, { n: 6, L: 28, w: .88, c: ['#ffb39d', '#da5a4c'], rot: 10 }, { n: 5, L: 19, w: .85, c: ['#ffa48e', '#cd4c3f'], rot: 40 }], center: { r: 3.5, fill: '#c0453a' } }
  ];

  function petalPath(L, w, pointed) {
    const wl = w * L * 0.9, top = pointed ? L * 0.62 : L;
    return 'M0 0 C' + f(-wl) + ' ' + f(-L * 0.25) + ' ' + f(-wl) + ' ' + f(-top) + ' 0 ' + f(-L) +
      ' C' + f(wl) + ' ' + f(-top) + ' ' + f(wl) + ' ' + f(-L * 0.25) + ' 0 0Z';
  }

  function flowerSymbol(def) {
    let g = '', body = '';
    def.layers.forEach((ly, i) => {
      g += '<linearGradient id="pg-' + def.id + i + '" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="' + ly.c[1] + '"/><stop offset="1" stop-color="' + ly.c[0] + '"/></linearGradient>';
      const d = petalPath(ly.L, ly.w, ly.pointed);
      for (let k = 0; k < ly.n; k++) {
        body += '<path d="' + d + '" fill="url(#pg-' + def.id + i + ')" stroke="rgba(40,10,20,.22)" stroke-width=".7" transform="rotate(' + f(ly.rot + k * 360 / ly.n) + ')"/>';
      }
    });
    const c = def.center;
    body += '<circle r="' + (c.r + (c.inner ? 3 : 1.5)) + '" fill="rgba(0,0,0,.14)"/>';
    body += '<circle r="' + c.r + '" fill="' + c.fill + '"/>';
    if (c.inner) body += '<circle r="' + f(c.r * 0.52) + '" fill="' + c.inner + '"/>';
    if (c.st) for (let k = 0; k < c.st.n; k++) {
      const a = k * 2 * Math.PI / c.st.n;
      body += '<circle cx="' + f(Math.cos(a) * c.st.rr) + '" cy="' + f(Math.sin(a) * c.st.rr) + '" r="' + c.st.d + '" fill="' + c.st.fill + '"/>';
    }
    return { defs: g, symbol: '<symbol id="fl-' + def.id + '" viewBox="-50 -50 100 100" overflow="visible">' + body + '</symbol>' };
  }

  function registerDefs(defsEl) {
    let html = '';
    FLOWERS.forEach((d) => { const s = flowerSymbol(d); html += s.defs + s.symbol; });
    // sakura button flower, flame gradients
    html +=
      '<linearGradient id="skGrad" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f08fae"/><stop offset=".55" stop-color="#f7b6c8"/><stop offset="1" stop-color="#fff0f4"/></linearGradient>' +
      '<radialGradient id="flameOuter" cx="50%" cy="72%" r="62%"><stop offset="0" stop-color="#fff6c8"/><stop offset=".45" stop-color="#ffc04d"/><stop offset="1" stop-color="#ff7a1c" stop-opacity=".95"/></radialGradient>' +
      '<radialGradient id="flameCore" cx="50%" cy="75%" r="60%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#8fc8ff" stop-opacity=".85"/></radialGradient>';
    defsEl.innerHTML = html;
    return FLOWERS.map((d) => 'fl-' + d.id);
  }

  function flowerUse(id, cls) {
    return '<svg class="' + (cls || 'fl') + '" viewBox="-50 -50 100 100" aria-hidden="true"><use href="#fl-' + id + '"/></svg>';
  }

  /* Sakura used for the button (top-right) and the lock icon */
  function sakura() {
    let p = '';
    for (let k = 0; k < 5; k++) {
      p += '<path d="M0 0 C-17 -9 -21 -36 -9 -48 L0 -40 L9 -48 C21 -36 17 -9 0 0Z" fill="url(#skGrad)" stroke="rgba(214,92,128,.35)" stroke-width=".8" transform="rotate(' + (k * 72) + ')"/>';
      p += '<path d="M0 -6 L0 -30" stroke="rgba(214,92,128,.32)" stroke-width="1" transform="rotate(' + (k * 72) + ')"/>';
    }
    let st = '';
    for (let k = 0; k < 9; k++) {
      const a = k * 40 * Math.PI / 180;
      st += '<line x1="0" y1="0" x2="' + f(Math.cos(a) * 12) + '" y2="' + f(Math.sin(a) * 12) + '" stroke="#e0628a" stroke-width="1.2"/><circle cx="' + f(Math.cos(a) * 12) + '" cy="' + f(Math.sin(a) * 12) + '" r="1.8" fill="#f2b84b"/>';
    }
    return '<svg viewBox="-52 -52 104 104" aria-hidden="true" focusable="false">' + p + '<circle r="5" fill="#e0628a"/>' + st + '</svg>';
  }

  /* ======================================================================
     3. CANDLE FLAME, BUTTERFLY, SMALL DECORATIONS
     ====================================================================== */
  function flame() {
    return '<svg class="flame__svg" viewBox="0 0 40 80" aria-hidden="true" focusable="false">' +
      '<path d="M20 2 C26 18 36 30 36 50 C36 66 29 76 20 76 C11 76 4 66 4 50 C4 32 14 22 20 2Z" fill="url(#flameOuter)"/>' +
      '<path d="M20 38 C24 47 28 53 28 61 C28 69 24 74 20 74 C16 74 12 69 12 61 C12 53 16 47 20 38Z" fill="url(#flameCore)"/></svg>';
  }

  function butterfly(c1, c2) {
    return '<svg viewBox="0 0 80 60" aria-hidden="true" focusable="false">' +
      '<g class="bf-wing bf-wing--l"><path d="M40 30 C28 6 6 2 4 18 C2 32 22 40 40 30Z" fill="' + c1 + '"/><path d="M40 32 C26 36 14 52 24 56 C34 58 40 44 40 32Z" fill="' + c2 + '"/></g>' +
      '<g class="bf-wing bf-wing--r"><path d="M40 30 C52 6 74 2 76 18 C78 32 58 40 40 30Z" fill="' + c1 + '"/><path d="M40 32 C54 36 66 52 56 56 C46 58 40 44 40 32Z" fill="' + c2 + '"/></g>' +
      '<ellipse cx="40" cy="32" rx="2.2" ry="11" fill="#5b2a3a"/><path d="M39 22 C36 12 32 10 30 8 M41 22 C44 12 48 10 50 8" stroke="#5b2a3a" stroke-width="1" fill="none"/></svg>';
  }

  function heart(color) {
    return '<svg viewBox="0 0 24 22" aria-hidden="true" focusable="false"><path d="M12 21 C3 14 1 9 1 6.2 C1 3 3.5 1 6.2 1 C8.6 1 10.8 2.4 12 4.6 C13.2 2.4 15.4 1 17.8 1 C20.5 1 23 3 23 6.2 C23 9 21 14 12 21Z" fill="' + color + '"/></svg>';
  }

  function daisy(petal, center) {
    let p = '';
    for (let k = 0; k < 8; k++) p += '<ellipse cx="0" cy="-11" rx="4.6" ry="9" fill="' + petal + '" transform="rotate(' + (k * 45) + ')"/>';
    return '<svg viewBox="-24 -24 48 48" aria-hidden="true" focusable="false">' + p + '<circle r="5.5" fill="' + center + '"/></svg>';
  }

  function bow(color, dark) {
    return '<svg viewBox="0 0 80 60" aria-hidden="true" focusable="false">' +
      '<path d="M40 28 C28 10 6 8 6 24 C6 40 28 40 40 28Z" fill="' + color + '"/>' +
      '<path d="M40 28 C52 10 74 8 74 24 C74 40 52 40 40 28Z" fill="' + color + '"/>' +
      '<path d="M40 30 C32 40 26 52 22 58 L32 54 L36 44Z" fill="' + dark + '"/>' +
      '<path d="M40 30 C48 40 54 52 58 58 L48 54 L44 44Z" fill="' + dark + '"/>' +
      '<rect x="34" y="21" width="12" height="14" rx="5" fill="' + dark + '"/></svg>';
  }

  function sparkle() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" fill="currentColor"/></svg>';
  }

  /* ======================================================================
     4. THE CARD COMPOSITION (gingham scene): envelope, card, camera, bouquet
     ====================================================================== */
  function sunflower(cx, cy, r, rot) {
    let s = '';
    for (let i = 0; i < 16; i++) s += '<ellipse cx="' + cx + '" cy="' + f(cy - r * 0.95) + '" rx="' + f(r * 0.26) + '" ry="' + f(r * 0.5) + '" fill="' + (i % 2 ? '#f6c83a' : '#f1b724') + '" transform="rotate(' + f(i * 22.5 + rot) + ' ' + cx + ' ' + cy + ')"/>';
    for (let i = 0; i < 16; i++) s += '<ellipse cx="' + cx + '" cy="' + f(cy - r * 0.7) + '" rx="' + f(r * 0.2) + '" ry="' + f(r * 0.36) + '" fill="#fadb62" transform="rotate(' + f(i * 22.5 + rot + 11) + ' ' + cx + ' ' + cy + ')"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + f(r * 0.44) + '" fill="#6a4020"/><circle cx="' + cx + '" cy="' + cy + '" r="' + f(r * 0.3) + '" fill="#4b2a13"/>';
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, rr = r * 0.3 * Math.sqrt(i / 16);
      s += '<circle cx="' + f(cx + Math.cos(a) * rr) + '" cy="' + f(cy + Math.sin(a) * rr) + '" r="' + f(r * 0.035) + '" fill="#8e5d2d"/>';
    }
    return s;
  }

  function cardComposition() {
    const rnd = mulberry32(21);
    let breath = '', leaves = '';
    for (let i = 0; i < 38; i++) {
      const a = rnd() * Math.PI * 2, d = 25 + rnd() * 62;
      const x = 75 + Math.cos(a) * d * 1.05, y = 98 + Math.sin(a) * d * 0.9;
      breath += '<line x1="' + f(75) + '" y1="150" x2="' + f(x) + '" y2="' + f(y) + '" stroke="#9db98a" stroke-width=".8" opacity=".7"/>' +
        '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(2.4 + rnd() * 2.2) + '" fill="#fffdf7"/>';
    }
    for (let i = 0; i < 11; i++) {
      const a = (-170 + i * 17) * Math.PI / 180;
      leaves += '<ellipse cx="' + f(75 + Math.cos(a) * 58) + '" cy="' + f(112 + Math.sin(a) * 52) + '" rx="8" ry="20" fill="' + (i % 2 ? '#7e9f69' : '#8fb077') + '" transform="rotate(' + f(i * 17 - 80) + ' ' + f(75 + Math.cos(a) * 58) + ' ' + f(112 + Math.sin(a) * 52) + ')"/>';
    }
    return '' +
'<svg viewBox="0 0 560 410" xmlns="http://www.w3.org/2000/svg" class="card-svg" role="img" aria-label="An envelope with a birthday card, a vintage camera and a bouquet of sunflowers">' +
'<defs>' +
  '<filter id="cardShadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="7" stdDeviation="7" flood-color="#33466b" flood-opacity=".28"/></filter>' +
  '<filter id="paperGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .6  0 0 0 0 .55  0 0 0 0 .5  0 0 0 .22 0" result="g"/><feComposite in="g" in2="SourceAlpha" operator="in" result="gi"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gi"/></feMerge></filter>' +
  '<linearGradient id="lensGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a6a96"/><stop offset=".5" stop-color="#1d2133"/><stop offset="1" stop-color="#3a456b"/></linearGradient>' +
'</defs>' +

/* envelope */
'<g class="c-env" filter="url(#cardShadow)">' +
  '<rect x="138" y="168" width="290" height="196" rx="7" fill="#e9dec7"/>' +
  '<path d="M138 172 L283 62 L428 172Z" fill="#efe6d2" stroke="#d9ccb0" stroke-width="1.5" stroke-linejoin="round"/>' +
  '<g transform="rotate(-3 283 190)"><g class="c-card" filter="url(#paperGrain)">' +
    '<rect x="172" y="70" width="224" height="178" rx="4" fill="#fffdf8" stroke="#ece4d2"/>' +
    '<text x="284" y="138" text-anchor="middle" class="svg-script" font-size="44" fill="#3b4a6e">Happy</text>' +
    '<text x="284" y="186" text-anchor="middle" class="svg-script" font-size="44" fill="#3b4a6e">Birthday</text>' +
  '</g></g>' +
  '<path d="M138 364 L138 204 L283 292 L428 204 L428 364Z" fill="#ece2cb"/>' +
  '<path d="M138 204 L283 292 L138 364Z" fill="#e2d5b9"/>' +
  '<path d="M428 204 L283 292 L428 364Z" fill="#e2d5b9"/>' +
  '<path d="M138 364 L283 292 L428 364Z" fill="#f0e8d4"/>' +
  '<path d="M138 204 L283 292 L428 204" fill="none" stroke="#d6c8a8" stroke-width="1.3"/>' +
  '<g transform="translate(366 300)"><path d="M0 8 C-8 2 -9 -4 -4 -5 C-1 -5.5 0 -3 0 -2 C0 -3 1 -5.5 4 -5 C9 -4 8 2 0 8Z" fill="#e0392f" transform="scale(1.7)"/></g>' +
  '<g transform="translate(396 322) rotate(12)"><path d="M0 8 C-8 2 -9 -4 -4 -5 C-1 -5.5 0 -3 0 -2 C0 -3 1 -5.5 4 -5 C9 -4 8 2 0 8Z" fill="#e0392f"/></g>' +
  '<g transform="translate(350 332) rotate(-10)"><path d="M0 8 C-8 2 -9 -4 -4 -5 C-1 -5.5 0 -3 0 -2 C0 -3 1 -5.5 4 -5 C9 -4 8 2 0 8Z" fill="#e0392f" transform="scale(.9)"/></g>' +
'</g>' +

/* camera */
'<g transform="translate(26 232) rotate(-5 100 60)"><g class="c-cam" filter="url(#cardShadow)">' +
  '<rect x="0" y="22" width="196" height="108" rx="15" fill="#eee6d6" stroke="#d3c8b0" stroke-width="1.5"/>' +
  '<rect x="14" y="9" width="52" height="18" rx="5" fill="#e2d9c6" stroke="#cfc4ac"/>' +
  '<circle cx="146" cy="16" r="9" fill="#d6cbb4" stroke="#c3b79d"/><circle cx="146" cy="16" r="4.5" fill="#f4eee0"/>' +
  '<rect x="26" y="38" width="30" height="18" rx="3" fill="#b9c2d0" stroke="#9aa6b8"/>' +
  '<rect x="148" y="38" width="30" height="16" rx="3" fill="#f6f0e0" stroke="#d3c8b0"/>' +
  '<rect x="0" y="52" width="30" height="64" rx="12" fill="#dcd2bd"/>' +
  '<circle cx="104" cy="80" r="44" fill="#d9d0bd" stroke="#c2b79e" stroke-width="2"/>' +
  '<circle cx="104" cy="80" r="37" fill="#2c2f3d"/>' +
  '<circle cx="104" cy="80" r="29" fill="url(#lensGlass)"/>' +
  '<circle cx="104" cy="80" r="19" fill="#1a1d2b"/>' +
  '<circle cx="104" cy="80" r="11" fill="#2d3558"/>' +
  '<ellipse cx="94" cy="68" rx="8" ry="5" fill="#fff" opacity=".5" transform="rotate(-35 94 68)"/>' +
  '<circle cx="116" cy="92" r="3" fill="#9fb4ff" opacity=".6"/>' +
  '<rect x="158" y="106" width="22" height="6" rx="3" fill="#cfc4ac"/>' +
'</g></g>' +

/* bouquet */
'<g transform="translate(402 36) rotate(6 75 200)"><g class="c-bq" filter="url(#cardShadow)">' +
  leaves + breath +
  '<path d="M12 152 L138 152 L88 326 Q75 336 62 326Z" fill="#f4ecdb" stroke="#ddd0b4" stroke-width="1.3"/>' +
  '<path d="M30 152 L118 152 L86 300 L64 300Z" fill="#e7dac0"/>' +
  '<path d="M44 152 L58 300 M76 152 L75 310 M108 152 L92 300" stroke="#d6c8a8" stroke-width="1" fill="none"/>' +
  sunflower(46, 94, 29, 4) + sunflower(106, 80, 25, 12) + sunflower(78, 136, 22, 0) +
  '<path d="M38 228 Q75 242 112 228 L108 246 Q75 260 42 246Z" fill="#7aa8e8"/>' +
  '<ellipse cx="52" cy="240" rx="24" ry="11" fill="#6a9ae0" transform="rotate(-22 52 240)"/>' +
  '<ellipse cx="98" cy="240" rx="24" ry="11" fill="#6a9ae0" transform="rotate(22 98 240)"/>' +
  '<path d="M75 244 L52 286 L64 282 L72 292Z" fill="#5d8ed8"/><path d="M75 244 L98 288 L86 283 L78 293Z" fill="#5d8ed8"/>' +
  '<circle cx="75" cy="242" r="8" fill="#7fabea"/>' +
'</g></g>' +
'</svg>';
  }

  /* ======================================================================
     5. PHOTO PLACEHOLDER (used whenever a photo file is missing)
     ====================================================================== */
  const PH = [['#fbe3e8', '#f3c3cf'], ['#fdeedd', '#f5d2b8'], ['#e6eefb', '#c7d8f2'], ['#f1e6f7', '#dcc7ee'], ['#e8f3ea', '#c9e2cf']];
  function placeholder(i, label) {
    const c = PH[i % PH.length];
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs>' +
      '<rect width="400" height="400" fill="url(#g)"/>' +
      '<g fill="#fff" opacity=".55"><circle cx="70" cy="80" r="26"/><circle cx="340" cy="320" r="36"/><circle cx="330" cy="70" r="14"/><circle cx="60" cy="330" r="18"/></g>' +
      '<path d="M200 252 C120 192 120 122 165 122 C185 122 200 137 200 152 C200 137 215 122 235 122 C280 122 280 192 200 252Z" fill="#e58aa2" opacity=".85"/>' +
      '<text x="200" y="312" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="26" fill="#9c5468">' + (label || 'your photo here') + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  window.Art = {
    seal: seal, sakura: sakura, flame: flame, butterfly: butterfly, heart: heart, daisy: daisy, bow: bow,
    sparkle: sparkle, cardComposition: cardComposition, placeholder: placeholder,
    registerDefs: registerDefs, flowerUse: flowerUse
  };
})();
