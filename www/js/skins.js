/* VORTARC — okçu karakterleri ve hedef tahtaları (katalog + çizim)
 * Bu dosya oyun durumuna dokunmaz: her çizim fonksiyonu ihtiyaç duyduğu her şeyi parametre olarak alır.
 * cur: 'free' | 'c' (altın) | 'g' (elmas) | 'iap' (gerçek para, CONFIG.products[prod])
 */
window.SKINS = (() => {
  const TAU = Math.PI * 2;
  const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ================= KATALOG ================= */
  const ARCHERS = [
    { id: 'sovalye', cur: 'free', cost: 0, cloth: '#15171e', steel: ['#eef3fa', '#a9b4c6', '#353d4b'], dark: '#353d4b', trim: '#d9a441', cape: ['#3d0911', '#9a1f2f'], helm: 'knight', plume: '#b3202f', eye: '#ffb446', eyeGlow: '#ff8a2a', bow: { wood: '#3a2414', tip: '#d9a441' } },
    { id: 'avci', cur: 'c', cost: 800, cloth: '#1d2418', steel: ['#e0c49a', '#9a7046', '#4a321e'], dark: '#3b2a1a', trim: '#7a5a32', cape: ['#132a16', '#3f6b2f'], helm: 'hood', hood: ['#3f7236', '#1c3a1a'], eye: '#e9ffd0', eyeGlow: '#b6ff7a', bow: { wood: '#6b4422', tip: '#c9a27a' } },
    { id: 'samuray', cur: 'c', cost: 2000, cloth: '#1a1013', steel: ['#ffb0a0', '#c42a32', '#4a0c12'], dark: '#2a1214', trim: '#e8c14a', cape: null, helm: 'kabuto', eye: '#ffffff', eyeGlow: '#ffd9a0', bow: { wood: '#1a1012', tip: '#e8c14a' } },
    { id: 'alev', cur: 'iap', prod: 'archerFlame', demo: '₺59,99', cloth: '#120a08', steel: ['#8a726c', '#2e211f', '#0d0807'], dark: '#1a1110', trim: '#ff6a2a', cape: ['#1e0604', '#ff5a1a'], capeFx: 'flame', helm: 'horned', eye: '#fff3a0', eyeGlow: '#ff5a1a', aura: 'flame', lava: '#ff7a2a', bow: { wood: '#1a0d0a', tip: '#ff6a2a', glow: '#ff5a1a' } },
    { id: 'ayaz', cur: 'iap', prod: 'archerFrost', demo: '₺59,99', cloth: '#0e1a2a', steel: ['#ffffff', '#a8e4ff', '#2c5a7a'], dark: '#1c3a52', trim: '#e8fbff', cape: ['#123a5a', '#bfeaff'], capeFx: 'frost', helm: 'winged', eye: '#dffbff', eyeGlow: '#3fd8ff', aura: 'frost', bow: { wood: '#dff6ff', tip: '#ffffff', glow: '#3fd8ff' } },
    { id: 'akinci', cur: 'iap', prod: 'archerAkinci', demo: '₺59,99', cloth: '#3a0c12', steel: ['#fff6cc', '#e8b53c', '#7a5212'], dark: '#5a3a0e', trim: '#fff3c0', cape: ['#40080f', '#c4202f'], capeFx: 'gold', helm: 'sorguc', eye: '#2a1a10', eyeGlow: '#ffc21a', aura: 'gold', bow: { wood: '#5a1a10', tip: '#ffd24a', glow: '#ffcf4a', turk: true } },
    { id: 'yildiz', cur: 'iap', prod: 'archerStar', demo: '₺59,99', cloth: '#070a1c', steel: ['#eaf6ff', '#7f93ff', '#1a1f4a'], dark: '#1a1f4a', trim: '#5ff0df', cape: ['#04061a', '#1e2a6e'], capeFx: 'stars', helm: 'halo', eye: '#e8fffb', eyeGlow: '#5ff0df', aura: 'star', bow: { wood: '#10143a', tip: '#5ff0df', glow: '#5ff0df' } }
  ];
  const BOARDS = [
    { id: 'klasik', cur: 'free', cost: 0, edge: '#6b3d22' },
    { id: 'sayili', cur: 'c', cost: 500, edge: '#6b3d22' },
    { id: 'kutuk', cur: 'c', cost: 1200, edge: '#5a3a1e' },
    { id: 'neon', cur: 'iap', prod: 'boardNeon', demo: '₺39,99', edge: '#1a0f2e' },
    { id: 'ejderha', cur: 'iap', prod: 'boardDragon', demo: '₺39,99', edge: '#1c2a12' },
    { id: 'galaksi', cur: 'iap', prod: 'boardGalaxy', demo: '₺39,99', edge: '#140a2e' },
    { id: 'ozel', cur: 'iap', prod: 'boardCustom', demo: '₺49,99', edge: '#2a2a2a', custom: true }
  ];

  /* ================= OKÇU ================= */
  // o: {x,y,k,t,d (germe 0..1),nx (kirişin yerel x'i),sk (skin),A (ok, kiriş parıltısı için)}
  function drawArcher(c, o) {
    const { k, t, d, nx, sk } = o, A = o.A || {}, b = Math.sin(t * 2) * 1.2, OUT = '#06070a', S = sk.steel;
    c.save(); c.translate(o.x, o.y); c.scale(k, k); c.lineJoin = 'round'; c.lineCap = 'round';
    const steel = (x0, y0, x1, y1) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, S[0]); g.addColorStop(.4, S[1]); g.addColorStop(1, S[2]); return g; };
    const poly = (pts, fill, lw = 2) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); if (lw) { c.strokeStyle = OUT; c.lineWidth = lw; c.stroke(); } };
    const limb = (pts, w, col) => { const p = () => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); }; p(); c.strokeStyle = OUT; c.lineWidth = w + 4; c.stroke(); p(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
    const glowOn = (col, blur) => { c.shadowColor = col; c.shadowBlur = blur; };
    const glowOff = () => { c.shadowBlur = 0; };

    aura(c, sk, t, 'back');

    // pelerin
    if (sk.cape) {
      const cw = i => Math.sin(t * 3 - i * .9) * (3 + i * 2.4);
      const P = [[-4, -36 + b], [-40, -18 + cw(1)], [-60 + cw(2), 34], [-76 + cw(3), 90]];
      const capePath = () => { c.beginPath(); c.moveTo(...P[0]); c.bezierCurveTo(...P[1], ...P[2], ...P[3]); c.lineTo(-58 + cw(3) * .6, 94); c.lineTo(-40 + cw(2) * .5, 88); c.lineTo(-26, 94); c.bezierCurveTo(-24, 40, -18, 0, -10, -26 + b); c.closePath(); };
      capePath(); const cg = c.createLinearGradient(-76, 0, 0, 0); cg.addColorStop(0, sk.cape[0]); cg.addColorStop(1, sk.cape[1]); c.fillStyle = cg; c.fill();
      if (sk.capeFx) { c.save(); capePath(); c.clip(); capeFx(c, sk, t); c.restore(); }
      capePath(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
      if (sk.capeFx === 'flame') flameEdge(c, P, t);
    }
    // bacaklar
    limb([[-12, 36], [-26, 62], [-36, 90]], 13, sk.cloth); limb([[-2, 36], [13, 62], [20, 90]], 13, sk.cloth);
    poly([[-31, 58], [-21, 61], [-31, 88], [-43, 86]], steel(-43, 58, -21, 88)); poly([[8, 57], [19, 61], [24, 88], [12, 88]], steel(8, 57, 24, 88));
    poly([[-36, 54], [-22, 56], [-24, 64], [-36, 62]], sk.trim, 1.5); poly([[9, 53], [21, 57], [20, 65], [8, 62]], sk.trim, 1.5);
    poly([[-49, 86], [-30, 86], [-27, 95], [-51, 95]], sk.dark); poly([[9, 86], [28, 86], [34, 95], [9, 95]], sk.dark);
    // gövde
    poly([[-26, -32 + b], [12, -34 + b], [7, 34], [-20, 36]], sk.cloth);
    poly([[-22, -28 + b], [10, -30 + b], [7, 12], [-17, 14]], steel(-22, -30, 10, 14));
    c.strokeStyle = sk.trim; c.lineWidth = 2; c.beginPath(); c.moveTo(-6, -27 + b); c.lineTo(-5, 12); c.moveTo(-18, -10 + b * .5); c.lineTo(8, -11 + b * .5); c.stroke();
    if (sk.helm === 'sorguc') { c.fillStyle = sk.trim; for (const [x, y] of [[-12, -18], [0, -19], [-11, 2], [1, 1]]) { c.beginPath(); c.arc(x, y + b * .5, 1.8, 0, TAU); c.fill(); } }
    poly([[-21, 20], [7, 18], [7, 27], [-21, 29]], '#2a1a10', 1.5); poly([[-9, 19], [-1, 19], [-1, 28], [-9, 28]], sk.trim, 1.5);
    poly([[-21, 28], [7, 26], [12, 46], [-25, 48]], steel(-25, 26, 12, 48));
    if (sk.lava) lava(c, sk.lava, t, b);
    // miğfer / baş
    helm(c, sk, t, b, poly, steel, glowOn, glowOff);
    // çeken kol
    const gx = 36;
    limb([[-14, -24 + b], [-32 - 4 * d, -17 - 3 * d], [nx, 0]], 11, sk.cloth);
    poly([[-24 - 2 * d, -16], [nx - 4, -5], [nx - 2, 4], [-22 - 2 * d, -8]], steel(nx, -10, -22, -8), 1.5);
    c.fillStyle = sk.dark; c.strokeStyle = OUT; c.lineWidth = 2; c.beginPath(); c.arc(nx, 0, 6, 0, TAU); c.fill(); c.stroke();
    // yay kolu
    limb([[4, -24 + b], [22, -10], [gx, 0]], 11, sk.cloth);
    poly([[17, -15], [32, -6], [29, 1], [14, -8]], steel(14, -15, 32, 1), 1.5);
    // apoletler
    c.fillStyle = steel(-6, -38, 18, -14); c.strokeStyle = OUT; c.lineWidth = 2;
    for (const [px, py, rx, ry] of [[6, -24 + b, 15, 10], [9, -17 + b, 12, 7]]) { c.beginPath(); c.ellipse(px, py, rx, ry, -.35, Math.PI, TAU); c.closePath(); c.fill(); c.stroke(); }
    c.strokeStyle = sk.trim; c.lineWidth = 2; c.beginPath(); c.ellipse(6, -24 + b, 15, 10, -.35, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    if (sk.lava) { c.save(); glowOn(sk.lava, 8); c.strokeStyle = rgba(sk.lava, .55 + .4 * Math.sin(t * 3)); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-2, -30 + b); c.lineTo(6, -26 + b); c.lineTo(12, -30 + b); c.stroke(); c.restore(); }
    // kiriş
    const strCol = d > .9 && A.fl && A.id !== 'klasik' ? A.fl : 'rgba(255,255,255,.8)';
    c.save(); if (d > .9 && A.fl && A.id !== 'klasik') glowOn(A.fl, 10); else if (sk.bow.glow) glowOn(sk.bow.glow, 6);
    c.strokeStyle = strCol; c.lineWidth = 1.4; c.beginPath(); c.moveTo(gx - 14, -66); c.lineTo(nx, 0); c.lineTo(gx - 14, 66); c.stroke(); c.restore();
    // yay
    const bow = () => { c.beginPath(); c.moveTo(gx - 6, -74); c.quadraticCurveTo(gx - 16, -68, gx - 14, -62); c.bezierCurveTo(gx + 22 + 4 * d, -46, gx + 10, -10, gx, 0); c.bezierCurveTo(gx + 10, 10, gx + 22 + 4 * d, 46, gx - 14, 62); c.quadraticCurveTo(gx - 16, 68, gx - 6, 74); };
    c.save(); if (sk.bow.glow) glowOn(sk.bow.glow, 10 + 4 * Math.sin(t * 4));
    bow(); c.strokeStyle = OUT; c.lineWidth = 8; c.stroke(); glowOff(); bow(); c.strokeStyle = sk.bow.wood; c.lineWidth = 5; c.stroke(); c.restore();
    c.strokeStyle = sk.bow.tip; c.lineWidth = 2; c.beginPath(); c.moveTo(gx - 6, -74); c.quadraticCurveTo(gx - 16, -68, gx - 14, -62); c.moveTo(gx - 6, 74); c.quadraticCurveTo(gx - 16, 68, gx - 14, 62); c.stroke();
    if (sk.bow.turk) { c.lineWidth = 3; c.beginPath(); c.moveTo(gx - 6, -74); c.quadraticCurveTo(gx + 2, -82, gx + 8, -77); c.moveTo(gx - 6, 74); c.quadraticCurveTo(gx + 2, 82, gx + 8, 77); c.stroke(); c.fillStyle = sk.bow.tip; for (const y of [-40, 40]) { c.beginPath(); c.arc(gx + 13, y, 2, 0, TAU); c.fill(); } }
    c.fillStyle = '#1c120b'; c.strokeStyle = sk.bow.tip; c.lineWidth = 1.5; c.beginPath(); c.rect(gx - 3, -8, 7, 16); c.fill(); c.stroke();
    aura(c, sk, t, 'front');
    c.restore();
  }

  function helm(c, sk, t, b, poly, steel, glowOn, glowOff) {
    const hx = -1, hy = -52 + b, OUT = '#06070a';
    const knight = () => poly([[hx - 15, hy + 13], [hx - 16, hy - 6], [hx - 7, hy - 17], [hx + 8, hy - 16], [hx + 16, hy - 6], [hx + 18, hy + 5], [hx + 12, hy + 16], [hx - 4, hy + 18]], steel(hx - 16, hy - 17, hx + 18, hy + 18));
    const slit = () => { c.fillStyle = OUT; c.beginPath(); c.moveTo(hx + 1, hy - 4); c.lineTo(hx + 19, hy + 1); c.lineTo(hx + 19, hy + 5); c.lineTo(hx + 1, hy + 1.5); c.fill(); };
    const eye = (x, y, big) => { const e = .7 + .3 * Math.sin(t * 3); c.save(); c.globalCompositeOperation = 'lighter'; glowOn(sk.eyeGlow, big ? 22 : 14); c.fillStyle = rgba(sk.eye, e); c.beginPath(); c.ellipse(x, y, 6.5, 2.2, .27, 0, TAU); c.fill(); if (big) { c.shadowBlur = 30; c.fillStyle = rgba(sk.eyeGlow, e * .7); c.beginPath(); c.ellipse(x + 2, y, 10, 3.4, .27, 0, TAU); c.fill(); } c.restore(); };
    const brow = () => { c.strokeStyle = sk.trim; c.lineWidth = 2.6; c.beginPath(); c.moveTo(hx - 3, hy - 9); c.lineTo(hx + 18, hy - 2); c.stroke(); };
    const jaw = () => poly([[hx + 4, hy + 7], [hx + 18, hy + 7], [hx + 13, hy + 17], [hx + 2, hy + 17]], sk.dark, 1.5);
    const plume = col => { c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(hx - 2, hy - 16); c.quadraticCurveTo(hx - 22, hy - 28, hx - 38 + Math.sin(t * 4) * 3, hy - 12 + Math.cos(t * 4) * 2); c.stroke(); };
    switch (sk.helm) {
      case 'hood': {
        const g = c.createLinearGradient(hx - 26, hy - 22, hx + 20, hy + 18); g.addColorStop(0, sk.hood[0]); g.addColorStop(1, sk.hood[1]);
        c.beginPath(); c.moveTo(hx - 20, hy + 20); c.quadraticCurveTo(hx - 30, hy - 2, hx - 12, hy - 22); c.quadraticCurveTo(hx + 6, hy - 26, hx + 16, hy - 12); c.quadraticCurveTo(hx + 24, hy + 2, hx + 18, hy + 18); c.closePath();
        c.fillStyle = g; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#0a0c08'; c.beginPath(); c.ellipse(hx + 9, hy + 3, 8.5, 10.5, .15, 0, TAU); c.fill();
        c.save(); glowOn(sk.eyeGlow, 6); c.fillStyle = sk.eye; for (const ex of [hx + 9, hx + 15]) { c.beginPath(); c.ellipse(ex, hy + 1, 1.8, 1, .2, 0, TAU); c.fill(); } c.restore();
        c.strokeStyle = rgba('#000000', .4); c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx - 8, hy - 18); c.quadraticCurveTo(hx - 2, hy - 4, hx - 6, hy + 14); c.stroke();
        break;
      }
      case 'kabuto': {
        poly([[hx - 14, hy - 2], [hx - 32, hy + 12], [hx - 26, hy + 18], [hx - 8, hy + 10]], steel(hx - 32, hy, hx - 8, hy + 18));
        c.strokeStyle = sk.trim; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx - 18, hy + 3); c.lineTo(hx - 28, hy + 11); c.moveTo(hx - 15, hy + 7); c.lineTo(hx - 25, hy + 15); c.stroke();
        c.beginPath(); c.ellipse(hx, hy - 1, 17, 16, 0, Math.PI, TAU); c.closePath(); c.fillStyle = steel(hx - 17, hy - 17, hx + 17, hy); c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
        poly([[hx - 18, hy - 2], [hx + 20, hy - 2], [hx + 20, hy + 2], [hx - 18, hy + 2]], sk.trim, 1.5);
        poly([[hx + 3, hy + 2], [hx + 19, hy + 2], [hx + 17, hy + 16], [hx + 3, hy + 16]], '#5a0e14', 1.5);
        c.fillStyle = OUT; c.fillRect(hx + 4, hy + 3, 15, 3);
        c.strokeStyle = '#e8e0d0'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx + 10, hy + 11); c.quadraticCurveTo(hx + 15, hy + 9, hx + 19, hy + 12); c.stroke();
        eye(hx + 11, hy + 4.5, false);
        c.fillStyle = sk.trim; c.strokeStyle = OUT; c.lineWidth = 1.2;
        for (const s of [-1, 1]) { c.beginPath(); c.moveTo(hx + 6, hy - 12); c.quadraticCurveTo(hx + 6 + s * 20, hy - 16, hx + 6 + s * 16, hy - 36); c.quadraticCurveTo(hx + 6 + s * 10, hy - 20, hx + 6, hy - 16); c.closePath(); c.fill(); c.stroke(); }
        break;
      }
      case 'horned': {
        for (const [x0, y0, x1, y1, x2, y2] of [[hx - 10, hy - 12, hx - 30, hy - 18, hx - 34, hy - 40], [hx + 6, hy - 14, hx + 12, hy - 32, hx + 26, hy - 42]]) {
          const g = c.createLinearGradient(x0, y0, x2, y2); g.addColorStop(0, '#3a2a26'); g.addColorStop(1, '#f2e6d0');
          c.beginPath(); c.moveTo(x0 - 5, y0 + 3); c.quadraticCurveTo(x1 - 4, y1, x2, y2); c.quadraticCurveTo(x1 + 6, y1 + 6, x0 + 6, y0 + 3); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.5; c.stroke();
        }
        knight(); slit();
        c.save(); glowOn(sk.lava, 10); c.strokeStyle = rgba(sk.lava, .6 + .35 * Math.sin(t * 3)); c.lineWidth = 1.6; c.beginPath(); c.moveTo(hx - 10, hy - 8); c.lineTo(hx - 5, hy + 2); c.lineTo(hx - 9, hy + 10); c.moveTo(hx + 4, hy - 14); c.lineTo(hx + 2, hy - 8); c.stroke(); c.restore();
        brow(); eye(hx + 11, hy + 1.8, true); jaw();
        break;
      }
      case 'winged': {
        for (let i = 0; i < 4; i++) {
          const a = -2.2 + i * .28 + Math.sin(t * 2 + i) * .03; c.save(); c.translate(hx - 8, hy - 6); c.rotate(a);
          const g = c.createLinearGradient(0, 0, 30, 0); g.addColorStop(0, '#dff6ff'); g.addColorStop(1, '#ffffff');
          c.beginPath(); c.ellipse(16 + i * 2, 0, 18 + i * 2, 4.5, 0, 0, TAU); c.fillStyle = g; c.fill(); c.strokeStyle = '#5a8aa8'; c.lineWidth = 1.2; c.stroke(); c.restore();
        }
        knight(); slit(); brow(); eye(hx + 11, hy + 1.8, true); jaw();
        c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(hx + 2, hy - 16); c.lineTo(hx + 5, hy - 22); c.lineTo(hx + 8, hy - 16); c.fill();
        break;
      }
      case 'sorguc': {
        const sway = Math.sin(t * 2.4) * 3;
        c.beginPath(); c.moveTo(hx - 18, hy + 2); c.lineTo(hx - 20, hy + 22); c.lineTo(hx - 4, hy + 24); c.lineTo(hx - 2, hy + 6); c.closePath(); c.fillStyle = steel(hx - 20, hy, hx, hy + 24); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.5; c.stroke();
        c.save(); c.clip(); c.strokeStyle = 'rgba(80,50,10,.6)'; c.lineWidth = 1; for (let y = hy + 4; y < hy + 26; y += 3.5) for (let x = hx - 22; x < hx; x += 4) { c.beginPath(); c.arc(x + (y % 7 ? 2 : 0), y, 2, 0, Math.PI); c.stroke(); } c.restore();
        poly([[hx + 4, hy + 1], [hx + 18, hy + 1], [hx + 19, hy + 9], [hx + 14, hy + 16], [hx + 4, hy + 15]], '#c98e65', 1.5);
        poly([[hx + 4, hy + 12], [hx + 16, hy + 12], [hx + 12, hy + 21], [hx + 3, hy + 19]], '#2a1a10', 1.2);
        c.strokeStyle = '#2a1a10'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(hx + 9, hy + 10); c.quadraticCurveTo(hx + 15, hy + 9, hx + 20, hy + 12); c.stroke();
        c.lineWidth = 2.4; c.beginPath(); c.moveTo(hx + 8, hy + 1); c.lineTo(hx + 18, hy + 4); c.stroke();
        c.fillStyle = '#1a0e08'; c.beginPath(); c.ellipse(hx + 14, hy + 6, 2.2, 1.4, .2, 0, TAU); c.fill();
        c.save(); glowOn(sk.eyeGlow, 8); c.fillStyle = rgba('#fff3c0', .9); c.beginPath(); c.arc(hx + 14.6, hy + 5.6, .8, 0, TAU); c.fill(); c.restore();
        c.beginPath(); c.moveTo(hx - 17, hy + 3); c.quadraticCurveTo(hx - 16, hy - 14, hx, hy - 26); c.quadraticCurveTo(hx + 16, hy - 14, hx + 19, hy + 3); c.closePath();
        c.fillStyle = steel(hx - 17, hy - 26, hx + 19, hy + 3); c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
        c.strokeStyle = sk.trim; c.lineWidth = 1.2; for (const s of [-.5, 0, .5]) { c.beginPath(); c.moveTo(hx + s * 30, hy + 2); c.quadraticCurveTo(hx + s * 14, hy - 12, hx, hy - 25); c.stroke(); }
        poly([[hx - 18, hy], [hx + 20, hy], [hx + 20, hy + 4], [hx - 18, hy + 4]], steel(hx, hy, hx, hy + 4), 1.5);
        c.fillStyle = '#c4202f'; for (const x of [hx - 10, hx, hx + 10]) { c.beginPath(); c.arc(x, hy + 2, 1.6, 0, TAU); c.fill(); }
        poly([[hx + 15, hy + 3], [hx + 18, hy + 3], [hx + 18, hy + 13], [hx + 15, hy + 13]], steel(hx + 15, hy, hx + 18, hy + 13), 1);
        c.strokeStyle = sk.trim; c.lineWidth = 3; c.beginPath(); c.moveTo(hx, hy - 26); c.lineTo(hx, hy - 36); c.stroke(); c.fillStyle = sk.trim; c.beginPath(); c.arc(hx, hy - 37, 2.4, 0, TAU); c.fill();
        // sorguç (tüy)
        c.save(); c.translate(hx + 8, hy - 16); c.lineCap = 'round';
        // üç tüylü sorguç: her tüy bir sap + iki yanda tüy telleri
        for (const [ang, len, col] of [[-.35, 44, '#f4efe6'], [.05, 54, '#ffffff'], [.4, 40, '#f4efe6']]) {
          c.save(); c.rotate(ang + Math.sin(t * 2.4 + ang * 3) * .06);
          const tipX = sway * .6, tipY = -len;
          c.beginPath(); c.moveTo(0, -3); c.quadraticCurveTo(4, -len * .55, tipX, tipY);
          c.quadraticCurveTo(-9, -len * .55, 0, -3); c.closePath();
          const fg = c.createLinearGradient(0, -3, tipX, tipY); fg.addColorStop(0, col); fg.addColorStop(.75, col); fg.addColorStop(1, '#c4202f');
          c.fillStyle = fg; c.fill(); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 1; c.stroke();
          c.strokeStyle = 'rgba(120,90,60,.45)'; c.lineWidth = .7; c.beginPath(); c.moveTo(0, -3); c.quadraticCurveTo(-1, -len * .55, tipX, tipY); c.stroke();
          c.restore();
        }
        c.fillStyle = sk.trim; c.beginPath(); c.ellipse(0, 0, 3.4, 5, 0, 0, TAU); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1; c.stroke(); c.fillStyle = '#2fa0d8'; c.beginPath(); c.arc(0, 0, 1.6, 0, TAU); c.fill(); c.restore();
        break;
      }
      case 'halo': {
        knight();
        c.save(); glowOn(sk.eyeGlow, 14); c.fillStyle = rgba(sk.eyeGlow, .9); c.fillRect(hx + 2, hy - 2, 17, 3.4); c.fillRect(hx + 12, hy - 2, 3.4, 13); c.restore();
        poly([[hx - 7, hy - 17], [hx + 8, hy - 16], [hx + 6, hy - 20], [hx - 5, hy - 21]], sk.trim, 1.5);
        const fy = hy - 30 + Math.sin(t * 2) * 2; c.save(); glowOn(sk.eyeGlow, 16); c.strokeStyle = sk.eyeGlow; c.lineWidth = 3; c.beginPath(); c.ellipse(hx - 1, fy, 15, 4.5, -.12, 0, TAU); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 1; c.stroke(); c.restore();
        break;
      }
      default: plume(sk.plume || '#b3202f'); knight();
        poly([[hx - 7, hy - 17], [hx + 8, hy - 16], [hx + 6, hy - 20], [hx - 5, hy - 21]], sk.trim, 1.5);
        slit(); brow(); eye(hx + 11, hy + 1.8, false); jaw();
    }
  }

  function capeFx(c, sk, t) {
    switch (sk.capeFx) {
      case 'flame': { c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(-80, 90, -10, -30); g.addColorStop(0, 'rgba(255,190,60,.55)'); g.addColorStop(.5, 'rgba(255,80,20,.25)'); g.addColorStop(1, 'rgba(255,60,10,0)'); c.fillStyle = g; c.fillRect(-90, -40, 90, 140);
        for (let i = 0; i < 7; i++) { const y = 90 - ((t * 50 + i * 21) % 130), x = -30 - (90 - y) * .38 + Math.sin(t * 3 + i) * 5; c.fillStyle = `rgba(255,${150 + i * 12},40,${.35 * (y + 40) / 130})`; c.beginPath(); c.arc(x, y, 3 + i % 3, 0, TAU); c.fill(); } break; }
      case 'frost': { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.2;
        for (let i = 0; i < 5; i++) { c.beginPath(); let x = -12 - i * 10, y = -20 + i * 6; c.moveTo(x, y); for (let j = 0; j < 6; j++) { x -= 4 + hash(i * 9 + j) * 6; y += 14; c.lineTo(x + (j % 2 ? 5 : -3), y); } c.stroke(); }
        for (let i = 0; i < 14; i++) { const a = .3 + .7 * Math.abs(Math.sin(t * 2 + i * 1.7)); c.fillStyle = `rgba(230,250,255,${a})`; c.beginPath(); c.arc(-14 - hash(i) * 60, -20 + hash(i + 40) * 110, 1.2 + hash(i + 7), 0, TAU); c.fill(); } break; }
      case 'stars': { c.globalCompositeOperation = 'lighter';
        for (const [x, y, r, col] of [[-40 + Math.sin(t * .4) * 8, 30, 40, 'rgba(95,240,223,.22)'], [-55, 70 + Math.cos(t * .3) * 6, 34, 'rgba(255,122,224,.2)'], [-25, -5, 26, 'rgba(127,147,255,.25)']]) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
        for (let i = 0; i < 22; i++) { const a = .2 + .8 * Math.abs(Math.sin(t * (1 + hash(i) * 2) + i)); c.fillStyle = `rgba(240,250,255,${a})`; c.beginPath(); c.arc(-12 - hash(i + 3) * 66, -24 + hash(i + 50) * 118, .7 + hash(i + 9) * 1.3, 0, TAU); c.fill(); } break; }
      case 'gold': { c.strokeStyle = 'rgba(255,214,90,.75)'; c.lineWidth = 2;
        for (let i = 0; i < 4; i++) { const y = 10 + i * 22; c.beginPath(); for (let x = -80; x < 0; x += 8) { const yy = y + Math.sin(x * .3 + i) * 3 + (x + 80) * -.35; x === -80 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
        c.fillStyle = 'rgba(255,224,120,.85)'; for (let i = 0; i < 10; i++) { const x = -18 - hash(i + 2) * 56, y = -10 + hash(i + 21) * 100; c.beginPath(); c.moveTo(x, y - 3); c.quadraticCurveTo(x + 3, y, x, y + 3); c.quadraticCurveTo(x - 3, y, x, y - 3); c.fill(); } break; }
    }
  }
  function flameEdge(c, P, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const bz = s => { const u = 1 - s; return [0, 1].map(j => u * u * u * P[0][j] + 3 * u * u * s * P[1][j] + 3 * u * s * s * P[2][j] + s * s * s * P[3][j]); };
    for (let i = 0; i < 9; i++) { const s = .25 + i * .085, [x, y] = bz(s), L = 9 + 6 * Math.sin(t * 9 + i * 1.7), g = c.createLinearGradient(x, y, x - L, y - L * .8);
      g.addColorStop(0, 'rgba(255,120,30,.85)'); g.addColorStop(1, 'rgba(255,230,120,0)'); c.fillStyle = g;
      c.beginPath(); c.moveTo(x + 3, y + 2); c.quadraticCurveTo(x - L * .4, y - 2, x - L, y - L * .8 + Math.sin(t * 7 + i) * 2); c.quadraticCurveTo(x - L * .2, y - L * .2, x - 3, y - 3); c.fill(); }
    c.restore();
  }
  function lava(c, col, t, b) {
    c.save(); c.shadowColor = col; c.shadowBlur = 8; c.strokeStyle = rgba(col, .55 + .4 * Math.sin(t * 3)); c.lineWidth = 1.6;
    for (const pts of [[[-15, -20], [-8, -8], [-12, 4]], [[2, -24], [-2, -12], [4, 0]], [[-33, 66], [-35, 74], [-33, 82]], [[14, 64], [17, 72], [16, 82]], [[-14, 32], [-6, 40]]]) {
      c.beginPath(); pts.forEach(([x, y], i) => { y += y < 20 ? b * .7 : 0; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
    c.restore();
  }
  function aura(c, sk, t, layer) {
    if (!sk.aura) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    if (layer === 'back') {
      const col = { flame: '#ff5a1a', frost: '#3fd8ff', gold: '#ffcf4a', star: '#5ff0df' }[sk.aura], p = .14 + .06 * Math.sin(t * 2.5);
      const g = c.createRadialGradient(-10, 10, 10, -10, 10, 120); g.addColorStop(0, rgba(col, p)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(-130, -110, 240, 240);
    } else if (sk.aura === 'flame') {
      for (let i = 0; i < 16; i++) { const ph = (t * .55 + i / 16) % 1, x = -55 + hash(i) * 100 + Math.sin(t * 2 + i) * 6, y = 95 - ph * 175, s = 2.6 * (1 - ph) + .8;
        c.fillStyle = `rgba(255,${140 + 100 * (1 - ph) | 0},40,${(1 - ph) * .9})`; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); }
    } else if (sk.aura === 'frost') {
      c.strokeStyle = 'rgba(230,250,255,.85)'; c.lineWidth = 1;
      for (let i = 0; i < 14; i++) { const ph = (t * .22 + i / 14) % 1, x = -62 + hash(i + 5) * 120 + Math.sin(t + i * 1.7) * 10, y = -95 + ph * 195, r = 2 + hash(i) * 2.5;
        c.globalAlpha = Math.sin(ph * Math.PI); c.save(); c.translate(x, y); c.rotate(t + i); for (let j = 0; j < 3; j++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.stroke(); } c.restore(); }
    } else if (sk.aura === 'gold') {
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .3, x = Math.cos(a) * 62 - 8, y = Math.sin(a) * 86 + 5, al = Math.max(0, Math.sin(t * 3 + i * 1.3)), r = 4 + 3 * al;
        c.fillStyle = `rgba(255,224,120,${al})`; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r * .35, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r * .35, y); c.quadraticCurveTo(x, y, x, y - r); c.fill();
        c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x, y, x, y + r * .35); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y - r * .35); c.quadraticCurveTo(x, y, x - r, y); c.fill(); }
    } else if (sk.aura === 'star') {
      for (let i = 0; i < 9; i++) { const a = t * 1.1 + i / 9 * TAU, x = Math.cos(a) * 58 - 6, y = -6 + Math.sin(a) * 18 + Math.cos(a) * 8;
        for (let j = 0; j < 4; j++) { const aa = a - j * .08; c.fillStyle = j ? `rgba(95,240,223,${.4 - j * .1})` : '#ffffff'; c.beginPath(); c.arc(Math.cos(aa) * 58 - 6, -6 + Math.sin(aa) * 18 + Math.cos(aa) * 8, 2.4 - j * .4, 0, TAU); c.fill(); } }
    }
    c.restore();
  }

  /* ================= HEDEF TAHTALARI =================
   * Çember koordinatlarında (yarıçap R) çizilir; perspektif için çağıran taraf scale(.62,1) uygular.
   * Puan halkaları her tahtada aynıdır: .2 (tam on iki × perf), .4, .6, .8, 1. */
  const TCOL = ['#f4f1ea', '#24272e', '#2f7fe0', '#e23a3a', '#ffcc33'];
  const ringR = perf => [1, .8, .6, .4, .2 * perf];
  function rings(c, R, perf, cols) { const rr = ringR(perf); for (let i = 0; i < 5; i++) { c.fillStyle = cols[i]; c.beginPath(); c.arc(0, 0, R * rr[i], 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = Math.max(1, R * .02); c.stroke(); } }
  function gloss(c, R) { c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(-R * .3, -R * .38, R * .35, R * .28, -.3, 0, TAU); c.fill(); }
  function guides(c, R, perf, col, w) { c.strokeStyle = col; c.lineWidth = w; for (const r of ringR(perf).slice(1)) { c.beginPath(); c.arc(0, 0, R * r, 0, TAU); c.stroke(); } }
  const FACES = {
    klasik(c, R, t, perf) { rings(c, R, perf, TCOL); gloss(c, R); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, Math.max(1.5, R * .04), 0, TAU); c.fill(); },
    sayili(c, R, t, perf) {
      rings(c, R, perf, TCOL);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${Math.max(6, R * .15)}px "Lilita One",sans-serif`; c.lineJoin = 'round';
      const nums = [2, 4, 6, 8], txt = ['#24272e', '#ffffff', '#ffffff', '#ffffff'];
      for (let i = 0; i < 4; i++) { const r = R * (.9 - i * .2); for (const y of [-r, r]) { c.fillStyle = txt[i]; c.fillText(nums[i], 0, y); } }
      c.font = `${Math.max(7, R * .17)}px "Lilita One",sans-serif`; c.fillStyle = '#7a2a00'; c.fillText('10', 0, 0); gloss(c, R);
    },
    kutuk(c, R, t, perf) {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, '#e8c48e'); g.addColorStop(.85, '#c18f55'); g.addColorStop(.9, '#5a3a1e'); g.addColorStop(1, '#3a2412'); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2);
      c.strokeStyle = 'rgba(110,64,26,.45)'; for (let i = 1; i < 18; i++) { const r = R * .86 * i / 18; c.lineWidth = i % 3 ? .8 : 1.6; c.beginPath(); for (let a = 0; a <= TAU + .01; a += .3) { const rr = r * (1 + .025 * Math.sin(a * 3 + i)); a ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(rr, 0); } c.stroke(); }
      c.strokeStyle = 'rgba(70,35,10,.5)'; c.lineWidth = Math.max(1, R * .02); c.beginPath(); c.moveTo(R * .1, R * .05); c.lineTo(R * .55, R * .25); c.stroke();
      guides(c, R, perf, 'rgba(160,30,20,.55)', Math.max(1, R * .025));
      c.fillStyle = '#b3202f'; c.beginPath(); c.arc(0, 0, R * .2 * perf, 0, TAU); c.fill(); c.fillStyle = '#ffcc33'; c.beginPath(); c.arc(0, 0, R * .07 * perf, 0, TAU); c.fill();
    },
    neon(c, R, t, perf) {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, '#1a0a2e'); g.addColorStop(1, '#050208'); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2);
      c.strokeStyle = 'rgba(120,80,255,.12)'; c.lineWidth = 1; for (let x = -R; x < R; x += R / 6) { c.beginPath(); c.moveTo(x, -R); c.lineTo(x, R); c.moveTo(-R, x); c.lineTo(R, x); c.stroke(); }
      const cols = ['#3df5ff', '#ff3df0', '#7dff5a', '#ffe53d'], rr = ringR(perf), beat = Math.pow(Math.max(0, Math.sin(t * 4.2)), 6);
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) { const col = cols[(i + Math.floor(t * 1.3)) % 4]; c.shadowColor = col; c.shadowBlur = R * (.15 + .2 * beat); c.strokeStyle = col; c.lineWidth = Math.max(1.5, R * (.035 + .02 * beat)); c.beginPath(); c.arc(0, 0, R * (rr[i] - .02), 0, TAU); c.stroke(); }
      const cg = c.createRadialGradient(0, 0, 0, 0, 0, R * rr[4]); cg.addColorStop(0, '#ffffff'); cg.addColorStop(.4, '#ff3df0'); cg.addColorStop(1, 'rgba(255,61,240,.15)'); c.shadowColor = '#ff3df0'; c.shadowBlur = R * .3; c.fillStyle = cg; c.beginPath(); c.arc(0, 0, R * rr[4] * (1 + .12 * beat), 0, TAU); c.fill();
      c.shadowBlur = 0; const a = t * 2.2; c.strokeStyle = 'rgba(61,245,255,.55)'; c.lineWidth = R * .06; c.beginPath(); c.arc(0, 0, R * .9, a, a + .7); c.stroke();
      c.restore();
    },
    ejderha(c, R, t, perf) {
      c.fillStyle = '#16260f'; c.fillRect(-R, -R, R * 2, R * 2);
      for (let row = 0; row < 3; row++) { const r = R * (.98 - row * .07), n = 26 - row * 3; for (let i = 0; i < n; i++) { const a = i / n * TAU + row * .12, x = Math.cos(a) * r, y = Math.sin(a) * r;
        c.fillStyle = row % 2 ? '#2e4a1c' : '#3c5e24'; c.strokeStyle = '#0b1407'; c.lineWidth = Math.max(.6, R * .012); c.beginPath(); c.arc(x, y, R * .075, 0, TAU); c.fill(); c.stroke(); } }
      const blinkPh = (t % 4.3), lid = blinkPh < .22 ? Math.sin(blinkPh / .22 * Math.PI) : 0, IR = R * .8;
      const ig = c.createRadialGradient(0, 0, R * .05, 0, 0, IR); ig.addColorStop(0, '#fff6b0'); ig.addColorStop(.35, '#ffc21a'); ig.addColorStop(.75, '#e0560f'); ig.addColorStop(1, '#4a0c05');
      c.fillStyle = ig; c.beginPath(); c.arc(0, 0, IR, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(120,30,0,.35)'; c.lineWidth = Math.max(.6, R * .012); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU + Math.sin(i) * .05; c.beginPath(); c.moveTo(Math.cos(a) * R * .22, Math.sin(a) * R * .22); c.lineTo(Math.cos(a) * IR * (.85 + hash(i) * .12), Math.sin(a) * IR * (.85 + hash(i) * .12)); c.stroke(); }
      guides(c, R, perf, 'rgba(60,10,0,.3)', Math.max(.8, R * .015));
      const pw = R * (.07 + .025 * Math.sin(t * 1.3)), ph = R * .2 * perf; c.fillStyle = '#050302'; c.beginPath(); c.ellipse(0, 0, pw, ph, 0, 0, TAU); c.fill();
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,240,180,.75)'; c.beginPath(); c.ellipse(-R * .22, -R * .28, R * .08, R * .05, -.5, 0, TAU); c.fill(); c.restore();
      c.strokeStyle = 'rgba(255,90,20,.55)'; c.lineWidth = Math.max(1, R * .03); c.beginPath(); c.arc(0, 0, IR, 0, TAU); c.stroke();
      if (lid > 0) { c.fillStyle = '#2e4a1c'; c.strokeStyle = '#0b1407'; c.lineWidth = Math.max(1, R * .03); const h = R * lid;
        c.beginPath(); c.moveTo(-R, -R); c.lineTo(R, -R); c.lineTo(R, -R + h); c.quadraticCurveTo(0, -R + h * 1.3, -R, -R + h); c.closePath(); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(-R, R); c.lineTo(R, R); c.lineTo(R, R - h); c.quadraticCurveTo(0, R - h * 1.3, -R, R - h); c.closePath(); c.fill(); c.stroke(); }
    },
    galaksi(c, R, t, perf, img, lite) {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, '#2a1650'); g.addColorStop(.6, '#0e0824'); g.addColorStop(1, '#04020c'); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2);
      c.save(); c.globalCompositeOperation = 'lighter'; const N = lite ? 70 : 150;
      for (let i = 0; i < N; i++) { const arm = i % 2, s = (i >> 1) / (N / 2), r = R * (.08 + s * .92), a = s * 4.2 + arm * Math.PI + t * .5 + (hash(i) - .5) * .5, rr = r * (1 + (hash(i + 9) - .5) * .12);
        c.fillStyle = arm ? `rgba(255,140,230,${.75 - s * .5})` : `rgba(110,240,255,${.75 - s * .5})`; c.beginPath(); c.arc(Math.cos(a) * rr, Math.sin(a) * rr, Math.max(.6, R * (.028 - s * .016)), 0, TAU); c.fill(); }
      for (let i = 0; i < (lite ? 10 : 24); i++) { const a = .3 + .7 * Math.abs(Math.sin(t * 2 + i)); c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.arc((hash(i + 3) - .5) * 2 * R, (hash(i + 77) - .5) * 2 * R, Math.max(.5, R * .012), 0, TAU); c.fill(); }
      const cr = R * .2 * perf, cg = c.createRadialGradient(0, 0, 0, 0, 0, cr * 1.6); cg.addColorStop(0, '#ffffff'); cg.addColorStop(.35, '#ffe9a8'); cg.addColorStop(.7, 'rgba(255,170,80,.5)'); cg.addColorStop(1, 'rgba(255,120,60,0)'); c.fillStyle = cg; c.beginPath(); c.arc(0, 0, cr * 1.6, 0, TAU); c.fill();
      c.restore(); guides(c, R, perf, 'rgba(180,200,255,.18)', Math.max(.8, R * .012));
    },
    ozel(c, R, t, perf, img) {
      if (img) { c.drawImage(img, -R, -R, R * 2, R * 2); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-R, -R, R * 2, R * 2); }
      else { const g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, '#3a4a5e'); g.addColorStop(1, '#1a2230'); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2);
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(1, R * .04); c.lineJoin = 'round'; c.beginPath(); c.rect(-R * .38, -R * .3, R * .76, R * .58); c.stroke();
        c.beginPath(); c.moveTo(-R * .3, R * .2); c.lineTo(-R * .08, -R * .05); c.lineTo(R * .08, R * .1); c.lineTo(R * .18, 0); c.lineTo(R * .3, R * .2); c.stroke(); c.beginPath(); c.arc(R * .16, -R * .14, R * .06, 0, TAU); c.stroke(); }
      c.save(); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = R * .06; guides(c, R, perf, 'rgba(255,255,255,.75)', Math.max(1, R * .025)); c.restore();
      c.strokeStyle = '#ffd24a'; c.lineWidth = Math.max(1.4, R * .04); c.beginPath(); c.arc(0, 0, R * .2 * perf, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,210,74,.22)'; c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(1, R * .03); c.beginPath(); c.arc(0, 0, R * .985, 0, TAU); c.stroke();
    }
  };
  // Tahtanın yüzünü çiz (kırpılmış). lite: parçalarda daha az ayrıntı.
  function drawBoard(c, bd, R, t, perf, img, lite) {
    c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip();
    (FACES[bd.id] || FACES.klasik)(c, R, t, perf || 1, img, lite);
    c.restore();
  }

  const PREMIUM = [...ARCHERS, ...BOARDS].filter(x => x.cur === 'iap');
  return { ARCHERS, BOARDS, PREMIUM, drawArcher, drawBoard };
})();
