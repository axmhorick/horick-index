/*RETRO*/
// 🕹️ The No Name Index: retro broadcast view for the PRIVATE Game Sim (Dec 26, 2026).
// A pixel-art field (crowd, sideline, squashed field with upside-down far-side numbers, end zones in team colors,
// a midfield badge and the bowl's name), pixel players lined up in the call sheet's formations, coverage rings when you
// are on defense, receiver initials, your call in a box, the offense's QB line, and a broadcast score bar
// (rank, team, record, color block with the school's abbreviation, timeouts, score, quarter, clock, down & distance).
// Everything is drawn here from plain shapes and a built-in 5x7 pixel font: no team, bowl, sponsor or network logos.
// Draws into a canvas placed before the call sheet's full field (#ffBox), which it hides while on. Toggle: 🕹️ button.
const NNIRETRO = (() => {
  const $ = (id) => document.getElementById(id);
  const other = (s) => (s === 'home' ? 'away' : 'home');
  let W = 480; const H = 250, PX = 8;                 // canvas size, pixels per yard along the field
  const STAND = 34, SIDE = 18, FT = 54, FH = 160, FB = FT + FH, BAR = 216;   // layout rows
  const PYD = FH / 53.3;                         // pixels per yard across the field (squashed, like a TV game)
  const BOWLS = __RETRO_BOWLS__;
  let on = true; try { on = localStorage.getItem('nniRetro') !== '0'; } catch (e) {}
  let cur = null, prev = null, anim = null, qb = { home: { td: 0, int: 0 }, away: { td: 0, int: 0 } }, lastCall = null, banner = null, crowd = null, timer = null;

  // ---------- colors ----------
  const hex = (c, d) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '')); return m ? '#' + m[1] : d; };
  const rgb = (c) => { const n = parseInt(hex(c, '#777777').slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const lum = (c) => { const [r, g, b] = rgb(c); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
  const shade = (c, f) => { const [r, g, b] = rgb(c); const k = (v) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))); return `rgb(${k(r)},${k(g)},${k(b)})`; };
  const ink = (c) => (lum(c) > 0.6 ? '#111' : '#fff');

  // ---------- 5x7 pixel font ----------
  const F = {
    A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31],
    F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12],
    K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31], M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14],
    P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17], Y: [17, 17, 10, 4, 4, 4, 4],
    Z: [31, 1, 2, 4, 8, 16, 31], 0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14],
    4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14],
    9: [14, 17, 17, 15, 1, 2, 12], '&': [12, 18, 20, 8, 21, 18, 13], '-': [0, 0, 0, 31, 0, 0, 0], '.': [0, 0, 0, 0, 0, 12, 12], "'": [4, 4, 8, 0, 0, 0, 0],
    '/': [1, 1, 2, 4, 8, 16, 16], ':': [0, 12, 12, 0, 12, 12, 0], '#': [10, 10, 31, 10, 31, 10, 10], '(': [2, 4, 8, 8, 8, 4, 2], ')': [8, 4, 2, 2, 2, 4, 8],
    '>': [8, 4, 2, 1, 2, 4, 8], '+': [0, 4, 4, 31, 4, 4, 0], '!': [4, 4, 4, 4, 4, 0, 4], '%': [24, 25, 2, 4, 8, 19, 3], ' ': [0, 0, 0, 0, 0, 0, 0],
  };
  const tw = (t, s = 1) => String(t).length * 6 * s - s;
  function text(c, t, x, y, col, s = 1, outline) {
    t = String(t).toUpperCase();
    if (outline) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) text(c, t, x + dx, y + dy, outline, s);
    c.fillStyle = col;
    for (let i = 0; i < t.length; i++) { const gl = F[t[i]] || F[' ']; for (let r = 0; r < 7; r++) for (let b = 0; b < 5; b++) if (gl[r] & (16 >> b)) c.fillRect(x + (i * 6 + b) * s, y + r * s, s, s); }
  }
  const ctext = (c, t, cx, y, col, s, o) => text(c, t, Math.round(cx - tw(t, s) / 2), y, col, s, o);

  // ---------- names ----------
  const AB = { 'Notre Dame': 'ND', 'Texas A&M': 'A&M', 'Miami-OH': 'M-OH', 'N. Carolina': 'UNC', 'S. Carolina': 'SC', 'Ole Miss': 'MISS', 'Va. Tech': 'VT', 'Ga. Tech': 'GT',
    Alabama: 'BAMA', Georgia: 'UGA', Oklahoma: 'OU', Michigan: 'MICH', Tennessee: 'TENN', Kentucky: 'UK', Missouri: 'MIZZ', Nebraska: 'NEB', Wisconsin: 'WIS', Illinois: 'ILL',
    Indiana: 'IU', Louisville: 'LOU', Pittsburgh: 'PITT', Clemson: 'CLEM', Arizona: 'ARIZ', Houston: 'HOU', Florida: 'UF', Virginia: 'UVA', Washington: 'UW', Northwestern: 'NU',
    Minnesota: 'MINN', Stanford: 'STAN', California: 'CAL', Colorado: 'COLO', Maryland: 'MD', Arkansas: 'ARK', Kansas: 'KU', Syracuse: 'CUSE', Vanderbilt: 'VANDY', Cincinnati: 'CINCY',
    Memphis: 'MEM', Liberty: 'LIB', Marshall: 'MRSH', Wyoming: 'WYO', 'Wake Forest': 'WAKE', 'Boston Coll.': 'BC', 'W. Virginia': 'WVU', 'New Mexico': 'UNM', 'N. Mex. St.': 'NMSU' };
  function abbr(n) {
    n = String(n || ''); if (AB[n]) return AB[n];
    const w = n.replace(/[.']/g, '').split(/[\s-]+/).filter(Boolean);
    if (w.length > 1) return (w[w.length - 1] === 'St' ? w.slice(0, -1).map((x) => x[0]).join('') + 'SU' : w.map((x) => x[0]).join('')).toUpperCase().slice(0, 4);
    return n.length <= 6 ? n.toUpperCase() : n.slice(0, 4).toUpperCase();
  }
  const bowlOf = (g) => { const a = g.away.name, h = g.home.name; const b = BOWLS.find((r) => (r[2] === a && r[3] === h) || (r[2] === h && r[3] === a)); return b ? b[0] : ''; };
  const CALLN = { base: 'BASE D', run_stop: 'LOAD BOX', blitz: 'BLITZ', cover2: 'COVER 2', prevent: 'PREVENT', inside_run: 'INSIDE RUN', outside_run: 'OUTSIDE RUN', qb_sneak: 'QB SNEAK',
    screen: 'SCREEN', short_pass: 'SHORT PASS', medium_pass: 'MID PASS', deep_pass: 'DEEP SHOT', play_action: 'PLAY ACTION', punt: 'PUNT', field_goal: 'FIELD GOAL', pat_kick: 'PAT', two_run: '2PT RUN', two_pass: '2PT PASS' };
  const PASS = new Set(['screen', 'short_pass', 'medium_pass', 'deep_pass', 'play_action', 'two_pass']);

  // ---------- seeded noise ----------
  const rnd = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

  // ---------- crowd ----------
  function makeCrowd(g) {
    const R = rnd(7 + g.home.name.length * 31 + g.away.name.length), cells = [];
    const pal = [hex(g.home.color, '#888'), hex(g.home.color, '#888'), hex(g.away.color, '#888'), '#e8e4d8', '#2a2f45', '#3a3f5c', '#c79a72', '#8a5a3c', '#5b4636', '#d8b48c', '#1d2236'];
    for (let y = 6; y < STAND - 2; y += 2) for (let x = 0; x < W; x += 2) if (R() < 0.78) cells.push([x, y, pal[Math.floor(R() * pal.length)]]);
    return { cells, pal, R };
  }
  function drawCrowd(c, g, hype) {
    c.fillStyle = '#141a2c'; c.fillRect(0, 0, W, STAND);
    for (let y = 8; y < STAND; y += 6) { c.fillStyle = '#1a2136'; c.fillRect(0, y, W, 1); }
    for (const x of [W * 0.125, W * 0.375, W * 0.625, W * 0.875]) { const gr = c.createRadialGradient(x, 0, 2, x, 0, 46); gr.addColorStop(0, 'rgba(255,250,225,.22)'); gr.addColorStop(1, 'rgba(255,250,225,0)'); c.fillStyle = gr; c.fillRect(x - 50, 0, 100, STAND); }
    const R = crowd.R;
    for (const cl of crowd.cells) { if (R() < (hype ? 0.18 : 0.012)) cl[2] = crowd.pal[Math.floor(R() * crowd.pal.length)]; c.fillStyle = cl[2]; c.fillRect(cl[0], cl[1] - (hype && R() < 0.3 ? 1 : 0), 2, 2); }
    c.fillStyle = '#0d1120'; c.fillRect(0, STAND - 2, W, 2);
  }
  function drawSideline(c, g) {
    c.fillStyle = '#5d6a55'; c.fillRect(0, STAND, W, SIDE);
    c.fillStyle = '#6f7d66'; c.fillRect(0, STAND + SIDE - 5, W, 5);
    const R = rnd(99);
    const bench = (x0, x1, side) => { const col = hex(g[side].color, '#888'), tr = lum(col) > 0.6 ? '#222' : '#eee';
      for (let x = x0; x < x1; x += 7 + Math.floor(R() * 4)) { const y = STAND + 4 + Math.floor(R() * 3);
        c.fillStyle = col; c.fillRect(x, y, 4, 3); c.fillStyle = col; c.fillRect(x, y + 3, 4, 5); c.fillStyle = tr; c.fillRect(x + 1, y + 4, 2, 1); c.fillStyle = '#ddd'; c.fillRect(x, y + 8, 4, 2); c.fillStyle = '#222'; c.fillRect(x, y + 10, 1, 2); c.fillRect(x + 3, y + 10, 1, 2); } };
    bench(Math.round(W * 0.146), Math.round(W * 0.437), 'home'); bench(Math.round(W * 0.562), Math.round(W * 0.854), 'away');
    for (const x of [Math.round(W * 0.06), Math.round(W * 0.48), Math.round(W * 0.94)]) { c.fillStyle = '#c33'; c.fillRect(x, STAND + 8, 10, 5); c.fillStyle = '#fff'; c.fillRect(x + 2, STAND + 9, 6, 1); }   // coolers and gear
    for (const x of [Math.round(W * 0.446), Math.round(W * 0.462), Math.round(W * 0.537), Math.round(W * 0.933)]) { c.fillStyle = '#d7b48a'; c.fillRect(x + 1, STAND + 3, 3, 3); c.fillStyle = x > W / 2 ? '#333' : '#e9e9e9'; c.fillRect(x, STAND + 6, 5, 6); c.fillStyle = '#333'; c.fillRect(x, STAND + 12, 2, 3); c.fillRect(x + 3, STAND + 12, 2, 3); }
  }

  // ---------- sprites ----------
  const STANDS = ['..HHH..', '.HHSHH.', '.HHHHMM', '..HHHM.', 'JJJJJJJ', 'KJJTJJK', 'KJJTJJK', '.JJJJJ.', '.PPPPP.', '.PP.PP.', '.BB.BB.', '.BB.BB.'];
  const RUN = ['..HHH..', '.HHSHH.', '.HHHHMM', '..HHHM.', 'JJJJJJJ', 'KJJTJJK', '.JJTJJ.', '.JJJJJ.', '.PPPPP.', 'PP...PP', 'BB...BB', 'B.....B'];
  const LINE = ['..HHH..', '.HHSHH.', 'JJHHHMM', 'JJJJJJK', 'KJJTJJ.', '.JJJJJ.', '.PPPPP.', '.PP.PP.', '.BB.BB.'];
  function sprite(c, x, y, k, face, kind, frame) {
    const m = kind === 'line' ? LINE : frame ? RUN : STANDS, h = m.length, pal = { H: k.helmet, S: k.stripe, M: '#c9ccd2', K: k.skin, J: k.fill, T: k.trim, P: k.pants, B: '#1b1b1f' };
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x - 4, y - 1, 9, 2);
    for (let r = 0; r < h; r++) for (let i = 0; i < 7; i++) { const ch = m[r][face > 0 ? i : 6 - i]; if (ch === '.') continue; c.fillStyle = pal[ch]; c.fillRect(x - 3 + i, y - h + r, 1, 1); }
  }
  function kit(g, side, fill, trim) {
    const SK = ['#c68a5e', '#8d5a3b', '#e0b48e', '#6b4429'];
    fill = hex(fill, '#888'); trim = hex(trim, '#fff');
    const white = lum(fill) > 0.86;
    return { fill, trim, helmet: white ? hex(g[side].color, '#888') : fill, stripe: white ? '#fff' : trim, pants: white ? '#d9d9d9' : lum(fill) > 0.55 ? shade(fill, -0.35) : '#e9e9e4', skin: SK[(g[side].name.length) % SK.length] };
  }
  function ring(c, x, y, rx, ry, col) {
    c.fillStyle = col;
    for (let a = 0; a < 64; a++) { const t = (a / 64) * Math.PI * 2; c.fillRect(Math.round(x + Math.cos(t) * rx), Math.round(y + Math.sin(t) * ry), 1, 1); }
  }

  // ---------- formations (same spots as the call sheet's full field) ----------
  function forms(g) {
    const goal = g.togo >= 100 - g.ball && 100 - g.ball <= 3, long = g.down >= 3 && g.togo >= 7, short = g.togo <= 2;
    const ol = [[-1, 0], [-1.2, -2.5], [-1.2, 2.5], [-1.5, -5], [-1.5, 5]];
    let O, D, roles;
    if (goal || (short && g.down >= 3)) {
      O = ol.concat([[-1.4, 7.6], [-1.4, -7.6], [-3.5, 0], [-6.2, 0], [-8.8, 0], [-1.4, 13]]); roles = ['', '', '', '', '', 'TE', '', 'QB', 'RB', 'RB', 'WR1'];
      D = [[1.6, -6.3], [1.6, -3.7], [1.6, -1.2], [1.6, 1.3], [1.6, 3.8], [1.6, 6.4], [4.8, -3], [4.8, 3], [3.4, 13], [3.6, -10.5], [8, 0]];
    } else if (long) {
      O = ol.concat([[-6, 0], [-6.2, 3], [-0.8, -21], [-1.5, -14.5], [-1.5, 14.5], [-0.8, 21]]); roles = ['', '', '', '', '', 'QB', 'RB', 'WR1', 'SLOT', 'TE', 'WR2'];
      D = [[1.6, -6], [1.6, -1.9], [1.6, 1.9], [1.6, 6], [6, 0], [7, -21], [7, 21], [6, -14], [6, 14], [14, -9], [14, 9]];
    } else {
      O = ol.concat([[-1.4, 7.6], [-6, 0], [-6.2, 3], [-0.8, -20], [-1.5, -13.5], [-0.8, 19]]); roles = ['', '', '', '', '', 'TE', 'QB', 'RB', 'WR1', 'SLOT', 'WR2'];
      D = [[1.6, -6], [1.6, -1.9], [1.6, 1.9], [1.6, 6], [5.4, -3.4], [5.4, 3.4], [6, -20], [6, 19], [5, -13], [12, -8], [12, 8]];
    }
    return [O, D, roles];
  }
  const initials = (n) => { const w = String(n || '').split(/\s+/).filter(Boolean); return w.length > 1 ? w[0][0] + '.' + w[w.length - 1][0] : ''; };

  // ---------- the scene ----------
  function state(g, me) {
    const fav = me === 'home' || me === 'away' ? me : 'home';
    const ko = !!g.ko, poss = ko ? other(g.ko.kicker || g.poss || fav) : g.poss || fav, off = ko ? (g.ko.kicker || other(poss)) : poss;
    const dir = off === fav ? 1 : -1, ballYd = ko ? (g.ko.from || 35) : g.pat ? 97 : g.ball;
    const fx = (yd) => (dir === 1 ? 10 + yd : 110 - yd);           // field x in yards (0..120, end zones 0-10 and 110-120)
    const los = fx(ballYd), gain = !ko && !g.pat && !g.over && g.togo < 100 - g.ball ? fx(g.ball + g.togo) : null;
    return { fav, ko, off, dir, los, gain };
  }
  function draw(c, g, me, t) {
    const S = state(g, me), L = S.fav, Rt = other(L);
    let los = S.los, cam;
    const mid = S.gain != null ? (S.los + S.gain) / 2 : S.los + 6 * S.dir;
    cam = Math.max(0, Math.min(120 - W / PX, mid - W / PX / 2));
    if (anim && t < 1) { const e = 1 - Math.pow(1 - t, 2); los = anim.los0 + (S.los - anim.los0) * e; cam = anim.cam0 + (cam - anim.cam0) * e; }
    const X = (yd) => Math.round((yd - cam) * PX), Y = (yAcross) => Math.round(FT + FH / 2 + yAcross * PYD);
    c.imageSmoothingEnabled = false;
    drawCrowd(c, g, banner && banner.until > performance.now());
    drawSideline(c, g);
    // turf
    c.fillStyle = '#e9efe6'; c.fillRect(0, FT - 2, W, 2); c.fillRect(0, FB, W, 2);
    for (let yd = Math.floor(cam / 5) * 5; yd < cam + W / PX + 5; yd += 5) { c.fillStyle = (yd / 5) % 2 ? '#3f9140' : '#3a8a3b'; c.fillRect(X(yd), FT, 5 * PX, FH); }
    const R = rnd(3);
    for (let i = 0; i < 900; i++) { const x = Math.floor(R() * 121 * PX), y = FT + Math.floor(R() * FH); const sx = x - Math.round(cam * PX); if (sx < 0 || sx >= W) continue; c.fillStyle = R() < 0.5 ? 'rgba(20,60,20,.35)' : 'rgba(170,230,160,.18)'; c.fillRect(sx, y, 1, 1); }
    // end zones
    for (const [side, x0] of [[L, 0], [Rt, 110]]) {
      const sx = X(x0); if (sx > W || sx + 10 * PX < 0) continue;
      const col = hex(g[side].color, '#555'); c.fillStyle = col; c.fillRect(sx, FT, 10 * PX, FH);
      c.fillStyle = 'rgba(255,255,255,.06)'; for (let k = 0; k < FH; k += 8) c.fillRect(sx, FT + k, 10 * PX, 3);
      const nm = String(g[side].name).toUpperCase().slice(0, 12), s = nm.length > 9 ? 2 : 3;
      c.save(); c.translate(sx + 5 * PX, FT + FH / 2); c.rotate(x0 ? Math.PI / 2 : -Math.PI / 2); ctext(c, nm, 0, -Math.round(3.5 * s), ink(col) === '#fff' ? 'rgba(255,255,255,.9)' : 'rgba(0,0,0,.6)', s); c.restore();
    }
    // lines, hashes, numbers
    for (let yd = 10; yd <= 110; yd += 5) { const sx = X(yd); if (sx < -2 || sx > W + 2) continue; c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(sx, FT, yd === 10 || yd === 110 ? 2 : 1, FH); }
    for (let yd = 11; yd < 110; yd++) { if (yd % 5 === 0) continue; const sx = X(yd); if (sx < 0 || sx > W) continue; c.fillStyle = 'rgba(255,255,255,.6)'; for (const hy of [FT + 1, FT + Math.round(FH * 0.37), FT + Math.round(FH * 0.63), FB - 4]) c.fillRect(sx, hy, 1, 3); }
    for (let yd = 20; yd <= 100; yd += 10) {
      const sx = X(yd); if (sx < -30 || sx > W + 30) continue; const n = String(yd <= 60 ? yd - 10 : 110 - yd);
      ctext(c, n, sx, FB - 30, 'rgba(255,255,255,.82)', 2);
      c.save(); c.translate(sx, FT + 30); c.rotate(Math.PI); ctext(c, n, 0, 0, 'rgba(255,255,255,.82)', 2); c.restore();
      if (n !== '50') { const ax = yd < 60 ? -1 : 1; c.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 3; k++) { c.fillRect(sx + ax * (16 + k), FB - 24 - (2 - k), 1, 1 + 2 * (2 - k)); c.fillRect(sx + ax * (16 + k), FT + 23 - (2 - k), 1, 1 + 2 * (2 - k)); } }
    }
    // midfield badge (home colors, school abbreviation) and the bowl's name
    const hx = X(60);
    if (hx > -40 && hx < W + 40) {
      const col = hex(g.home.color, '#555'), cy = FT + FH / 2 + 6, ab = abbr(g.home.name);
      for (let r = 17; r >= 0; r--) { const rr = r; c.fillStyle = r > 15 ? '#fff' : r > 14 ? shade(col, -0.4) : col; for (let a = -rr; a <= rr; a++) { const h = Math.round(Math.sqrt(rr * rr - a * a) * 0.62); c.fillRect(hx + a, cy - h, 1, 2 * h + 1); } }
      ctext(c, ab, hx, cy - (ab.length <= 3 ? 7 : 3), ink(col), ab.length <= 3 ? 2 : 1);
    }
    const bowl = bowlOf(g);
    if (bowl) for (const yd of [35, 85]) {
      const bx = X(yd); if (bx < -60 || bx > W + 60) continue;
      const words = bowl.toUpperCase().split(' '), l2 = words.pop(), l1 = words.join(' ').slice(0, 14), wd = Math.max(tw(l1), tw(l2)) + 10, by = FT + FH / 2 - 12;
      c.fillStyle = 'rgba(12,24,60,.82)'; c.fillRect(bx - wd / 2, by, wd, 24); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(bx - wd / 2, by, wd, 1); c.fillRect(bx - wd / 2, by + 23, wd, 1);
      ctext(c, l1, bx, by + 3, '#fff', 1); ctext(c, l2, bx, by + 13, '#ffd54a', 1);
    }
    // line of scrimmage and line to gain
    if (!g.over) { c.fillStyle = 'rgba(70,140,255,.95)'; c.fillRect(X(los), FT, 1, FH); if (S.gain != null) { c.fillStyle = 'rgba(255,214,0,.95)'; c.fillRect(X(S.gain), FT, 1, FH); } }
    // players
    const K = typeof NNIBC !== 'undefined' && NNIBC.kits ? NNIBC.kits(g, S.off) : { o: { fill: g[S.off].color, trim: '#fff' }, d: { fill: g[other(S.off)].color, trim: '#fff' } };
    const ko_ = kit(g, S.off, K.o.fill, K.o.trim), kd = kit(g, other(S.off), K.d.fill, K.d.trim);
    const ppl = [], frame = anim && t < 1 ? Math.floor(performance.now() / 90) % 2 : 0;
    const dwOn = me === other(S.off) && !S.ko;
    if (!g.over) {
      if (S.ko) {
        for (const [x, y] of [[10, -18], [10, -9], [10, 0], [10, 9], [10, 18], [16, -12], [16, 0], [16, 12], [24, -6], [24, 6], [40, 0]]) ppl.push({ x, y, k: kd, f: -1 });
        for (let i = 0; i < 11; i++) if (i !== 5) ppl.push({ x: -1.2, y: (i - 5) * 4.6, k: ko_, f: 1 });
        ppl.push({ x: -6, y: 2, k: ko_, f: 1 });
      } else {
        const [O, D, roles] = forms(g), ros = g[S.off].roster || {};
        D.forEach(([x, y]) => ppl.push({ x, y, k: kd, f: -1, line: x < 2, ring: dwOn && x >= 2 }));
        O.forEach(([x, y], i) => { const rl = roles[i], p = rl && ros[rl]; ppl.push({ x, y, k: ko_, f: 1, line: i < 5 || (x > -2 && Math.abs(y) < 9 && rl !== 'QB'), lab: rl && rl !== 'QB' && rl !== 'RB' && p ? initials(p.n) : '' }); });
      }
      ppl.sort((a, b) => a.y - b.y);
      for (const p of ppl) {
        const sx = X(los + p.x * S.dir), sy = Y(p.y);
        if (p.ring) ring(c, sx, sy, 7, 3, '#6fb2ff');
        sprite(c, sx, sy, p.k, p.f * S.dir, p.line && !frame ? 'line' : 'stand', p.f * S.dir > 0 || p.k === ko_ ? frame : 0);
        if (p.lab) text(c, p.lab, S.dir > 0 ? sx - 6 - tw(p.lab) : sx + 6, sy - 10, '#0c0c10', 1);
      }
      if (!S.ko) { c.fillStyle = '#7a3e14'; c.fillRect(X(los + 0.4 * S.dir) - 1, Y(0) - 2, 3, 2); c.fillStyle = '#fff'; c.fillRect(X(los + 0.4 * S.dir), Y(0) - 2, 1, 1); }
    }
    // QB line (offense), top right
    const qs = g.stats && g.stats[S.off], qbp = (g[S.off].roster || {}).QB;
    if (qs && qbp && !g.over) { const nm = String(qbp.n).split(/\s+/), q = qb[S.off]; const line = `${nm[0][0]} ${nm[nm.length - 1]}  ${qs.comp}/${qs.att} ${qs.passYds} YDS ${q.td} TD ${q.int} INT`; text(c, line, W - 6 - tw(line), 5, '#fff', 1, '#101420'); }
    // your call
    if (lastCall && !g.over) { const bx = 8, by = FB - 36; c.fillStyle = '#0f2350'; c.fillRect(bx, by, 78, 28); c.fillStyle = '#fff'; c.fillRect(bx, by, 78, 1); c.fillRect(bx, by + 27, 78, 1); c.fillRect(bx, by, 1, 28); c.fillRect(bx + 77, by, 1, 28);
      ctext(c, 'CALL', bx + 39, by + 4, '#fff', 1); ctext(c, lastCall.slice(0, 12), bx + 39, by + 15, '#fff', 1); }
    // banner (touchdown / field goal / turnover)
    if (banner && banner.until > performance.now() && !g.over) { const s = 3, w = tw(banner.t, s) + 16; c.fillStyle = 'rgba(8,14,32,.85)'; c.fillRect(W / 2 - w / 2, FT + 54, w, 34); ctext(c, banner.t, W / 2, FT + 60, banner.col || '#ffd54a', s, '#000'); }
    // game over
    if (g.over) { const w = 140; c.fillStyle = 'rgba(8,12,24,.9)'; c.fillRect(W / 2 - w / 2, FT + 36, w, 22); ctext(c, 'GAME OVER', W / 2, FT + 40, '#fff', 2);
      c.fillStyle = 'rgba(8,12,24,.9)'; c.fillRect(W / 2 - 60, FT + 86, 120, 30); ctext(c, 'CONTINUE >', W / 2, FT + 97, '#fff', 1); c.fillStyle = '#fff'; c.fillRect(W / 2 - 60, FT + 86, 120, 1); c.fillRect(W / 2 - 60, FT + 115, 120, 1); }
    bar(c, g);
  }
  function bar(c, g) {
    const y = BAR; c.fillStyle = '#0a1430'; c.fillRect(0, y, W, H - y); c.fillStyle = '#16264d'; c.fillRect(0, y + 10, W, 1);
    const ko = !!g.ko, poss = g.over ? null : ko ? other(g.ko.kicker || g.poss) : g.poss;
    const dd = g.over ? '' : ko ? 'KICKOFF' : g.pat ? 'TRY' : `${['', '1ST', '2ND', '3RD', '4TH'][g.down] || ''} & ${g.togo >= 100 - g.ball ? 'GOAL' : g.togo}`;
    if (dd) { const w = tw(dd) + 22; c.fillStyle = '#123a3a'; c.fillRect(W / 2 - w / 2, y, w, 10); c.fillStyle = '#1f5c55'; c.fillRect(W / 2 - w / 2, y, w, 1); ctext(c, dd, W / 2, y + 2, '#fff', 1); }
    const cl = g.over ? (g.ot ? 'FINAL OT' : 'FINAL') : `${g.qtr > 4 ? 'OT' : ['', '1ST', '2ND', '3RD', '4TH'][g.qtr]}  ${Math.floor(g.clock / 60)}:${String(g.clock % 60).padStart(2, '0')}`;
    ctext(c, cl, W / 2, y + 17, '#fff', 1);
    const to = (g._tact && g._tact.to) || { home: 3, away: 3 };
    const C = W / 2, narrow = W < 400;
    for (const [side, L] of [['away', true], ['home', false]]) {
      const t = g[side], col = hex(t.color, '#555'), rk = t.rank && t.rank <= 25 ? t.rank + ' ' : '', rec = t.record ? ' ' + t.record : '';
      const room = Math.floor((C - 130) / 6) - rk.length - rec.length, nm = String(t.name).toUpperCase(), name = rk + (nm.length > room ? nm.slice(0, Math.max(3, room - 1)).trim() + '.' : nm) + rec;
      const bx = L ? (narrow ? 4 : C - 120) : (narrow ? C + 74 : C + 76), bw = narrow ? C - 92 : 36;
      if (!narrow) { if (L) text(c, name, 6, y + 17, '#fff', 1); else text(c, name, W - 6 - tw(name), y + 17, '#fff', 1); }
      c.fillStyle = col; for (let r = 0; r < 23; r++) c.fillRect(Math.round(bx + (L ? 22 - r : r) * 0.4), y + 11 + r, bw, 1);
      const ab = (narrow ? rk : '') + abbr(t.name); ctext(c, ab, bx + 4 + bw / 2, y + 19, ink(col), 1);
      const tx = L ? C - 78 : C + 66; for (let k = 0; k < 3; k++) { c.fillStyle = k < (to[side] ?? 3) ? '#f2f2f2' : '#3a4566'; c.fillRect(tx, y + 15 + k * 5, 6, 2); }
      const pts = String((g.score || {})[side] ?? 0), px = L ? C - 40 - tw(pts, 2) : C + 40;
      text(c, pts, px, y + 14, '#fff', 2);
      if (poss === side) { c.fillStyle = '#fff'; const ax = Math.round(px + tw(pts, 2) / 2); c.fillRect(ax - 3, y + 3, 7, 1); c.fillRect(ax - 2, y + 4, 5, 1); c.fillRect(ax - 1, y + 5, 3, 1); c.fillRect(ax, y + 6, 1, 1); }
    }
  }

  // ---------- mount & loop ----------
  function css() {
    if ($('rbCss')) return; const st = document.createElement('style'); st.id = 'rbCss';
    st.textContent = `#rbBox{position:relative;margin:8px 0 4px;border-radius:10px;overflow:hidden;border:2px solid #0a1430;box-shadow:0 10px 30px rgba(0,0,0,.55);background:#0a1430}
#rbBox canvas{display:block;width:100%;height:auto;image-rendering:pixelated;image-rendering:crisp-edges;cursor:default}
#rbTog{position:absolute;top:6px;left:6px;z-index:2;font:600 11px/1 system-ui,sans-serif;padding:5px 8px;border-radius:6px;border:1px solid rgba(255,255,255,.35);background:rgba(10,20,48,.75);color:#fff;cursor:pointer}
#rbOff{margin:6px 0 0;font:600 12px/1 system-ui,sans-serif;padding:6px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.25);background:#0f2350;color:#fff;cursor:pointer}
body.rb-on #ffBox{display:none!important}`;
    document.head.appendChild(st);
  }
  function mount() {
    css(); const ff = $('ffBox') || $('field'); if (!ff) return null;
    let box = $('rbBox');
    if (!box) { box = document.createElement('div'); box.id = 'rbBox'; box.innerHTML = `<canvas width="${W}" height="${H}" aria-label="Retro broadcast view of the field"></canvas><button id="rbTog" type="button" title="Back to the regular field">🕹️ Retro view: on</button>`;
      box.querySelector('#rbTog').onclick = () => setOn(false);
      box.querySelector('canvas').onclick = () => { if (cur && cur.g.over) { const r = $('report'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }; }
    if (box.nextSibling !== ff) ff.parentNode.insertBefore(box, ff);
    let offB = $('rbOff');
    if (!offB) { offB = document.createElement('button'); offB.id = 'rbOff'; offB.type = 'button'; offB.textContent = '🕹️ Retro view'; offB.onclick = () => setOn(true); }
    const ff2 = $('ffBox'); if (ff2 && offB.previousSibling !== ff2) ff2.after(offB);
    box.style.display = on ? '' : 'none'; offB.style.display = on ? 'none' : ''; document.body.classList.toggle('rb-on', on);
    const cv = box.querySelector('canvas'), want = (box.parentNode.clientWidth || 480) < 600 ? 320 : 480;
    if (cv.width !== want) { cv.width = want; W = want; if (cur) crowd = makeCrowd(cur.g); }
    return cv;
  }
  function setOn(v) { on = v; try { localStorage.setItem('nniRetro', v ? '1' : '0'); } catch (e) {} render(); }
  function render() {
    if (!cur) return; const cv = mount(); if (!cv || !on) return;
    const c = cv.getContext('2d'); const now = performance.now();
    const t = anim ? Math.min(1, (now - anim.t0) / anim.dur) : 1;
    try { draw(c, cur.g, cur.me, t); } catch (e) { console.error('retro', e); }
    if (anim && t < 1) requestAnimationFrame(render); else anim = null;
  }
  function loop() { clearInterval(timer); timer = setInterval(() => { if (!on || !cur || document.hidden || anim) return; const g = $('game'); if (g && g.classList.contains('hidden')) return; render(); }, 260); }
  function onEvent(ev, start) {
    const d = ev.detail || {}; if (!d.g) return;
    const g = d.g;
    if (start || !crowd) { crowd = makeCrowd(g); qb = { home: { td: 0, int: 0 }, away: { td: 0, int: 0 } }; lastCall = null; prev = null; anim = null; }
    const e = d.entry;
    if (e && e.side && (e.type === 'play' || e.type === 'penalty')) {
      const txt = String(e.text || '');
      if (e.offKey && PASS.has(e.offKey)) { if (/intercept/i.test(txt)) qb[e.side].int++; else if (/touchdown/i.test(txt) && !/fumble|return/i.test(txt) && e.type === 'play') qb[e.side].td++; }
      const mine = e.side === d.me ? e.offKey : e.defKey; if (mine) lastCall = CALLN[mine] || String(mine).replace(/_/g, ' ').toUpperCase();
    }
    // banners from the score change
    const sc = { home: g.score.home, away: g.score.away };
    if (prev && prev.score) {
      for (const s of ['home', 'away']) { const dlt = sc[s] - prev.score[s]; if (dlt >= 6) banner = { t: 'TOUCHDOWN!', until: performance.now() + 2200, col: '#ffd54a' }; else if (dlt === 3) banner = { t: 'FIELD GOAL', until: performance.now() + 1800, col: '#9ff0a8' }; else if (dlt === 2 && !/try|two/i.test(String(e && e.text))) banner = { t: 'SAFETY', until: performance.now() + 1800, col: '#ff9a8a' }; }
      if (e && /intercept|fumble.*recover|recovered by/i.test(String(e.text || '')) && !banner) banner = { t: 'TURNOVER!', until: performance.now() + 1800, col: '#ff8a7a' };
    }
    // jog the players to the new spot when the same team keeps the ball
    const S = state(g, d.me);
    if (prev && prev.off === S.off && !S.ko && !prev.ko && Math.abs(prev.los - S.los) <= 60 && performance.now() - (prev.at || 0) > 280) {
      const mid = prev.gain != null ? (prev.los + prev.gain) / 2 : prev.los + 6 * prev.dir;
      anim = { los0: prev.los, cam0: Math.max(0, Math.min(120 - W / PX, mid - W / PX / 2)), t0: performance.now(), dur: 650 };
    } else anim = null;
    prev = { ...S, score: sc, at: performance.now() };
    cur = { g, me: d.me };
    requestAnimationFrame(() => setTimeout(render, 30));
    loop();
  }
  window.addEventListener('nni:start', (ev) => onEvent(ev, true));
  window.addEventListener('nni:after', (ev) => onEvent(ev, false));
  window.addEventListener('resize', () => render());
  return { render, setOn };
})();
