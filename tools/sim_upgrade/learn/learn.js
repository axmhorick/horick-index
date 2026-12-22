/*LEARN*/
// 🧠 The No Name Index: Film Room → Game Sim & Dynasty (Dec 22).
// 1) 🧊 3D replay of any sim snap: the Film Room's perspective renderer (broadcast, All-22, QB eyes, safety eyes, sky),
//    with the coverage shell, rush and routes drawn on the field. Tracks come from the chalkboard replay (SimReplay.build).
//    🎬 Postgame film session: the 5 plays that swung your win probability most, each with why it worked or failed.
// 2) 🧠 Reads that change outcomes: on defense, read run / quick pass / dropback from the offense's pre-snap look; on
//    offense, read the shell (hold, rotate or pressure). Right reads help the play, wrong ones risk a bust. On offense the
//    staff suggests an audible. Every read is graded in the film session.
// 3) 🎓 Football IQ: 6 lessons with 3D examples and quizzes. Passing a lesson (80%+) unlocks a small coaching perk in
//    your games and, in Dynasty, earns Coach XP once.
// 4) 📋 Dynasty game-week plan: scouting report (opponent tendencies by situation), sim clips of what they like,
//    a weekly call sheet, and a practice split (film study, install, conditioning). Private build: PFF tendencies.
const NNILEARN = (() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, f) => a + (b - a) * f;
  const E = typeof SimEngine === 'object' ? SimEngine : null, A = typeof SimAdv === 'object' ? SimAdv : null;
  const D = window.__SIM__ || { teams: {} };
  const PRIV = () => !!window.__TEND__;
  const other = (s) => (s === 'home' ? 'away' : 'home');
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const LS = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const T0 = 0.14, DUR = 4.4, PRE = 1.1; // snap time (sim units), seconds per sim unit, pre-snap hold
  const strip = (h) => String(h || '').replace(/<button[^>]*class="term"[^>]*>([^<]*)<\/button>/g, '$1');

  // ======================================================================== scene (world: X along the field 0..120, Y across 0..53.33)
  function at(kf, t) { if (!kf || !kf.length) return [0, 0]; if (t <= kf[0][0]) return [kf[0][1], kf[0][2]]; for (let i = 1; i < kf.length; i++) { const [t1, x1, y1] = kf[i], [t0, x0, y0] = kf[i - 1]; if (t <= t1) { const f = t1 > t0 ? (t - t0) / (t1 - t0) : 1; return [lerp(x0, x1, f), lerp(y0, y1, f)]; } } const L = kf[kf.length - 1]; return [L[1], L[2]]; }
  const SHELL = { 2: { S: [-11, 12.5], S2: [11, 12.5] }, 1: { S: [0, 12.5], S2: [6, 7] }, 0: { S: [-3, 6], S2: [6, 7] } };
  const HI = { c0: 0, c1: 1, c3: 1, c2: 2, c2m: 2, c4: 2, c6: 2 };
  function sceneFrom(g, e, o = {}) {
    if (typeof NNIBC !== 'object' || !NNIBC.makeScene || !e || !e.side) return null;
    let S0; try { S0 = NNIBC.makeScene(g, e, e.side); } catch (err) { console.error(err); return null; }
    if (!S0) return null;
    const B = S0.B, W = (x, y) => S0.toW(x, y);
    const conv = (kf) => kf.map((k) => { const w = W(k[1], k[2]); return [k[0], w[0], w[1]]; });
    const ids = B.O.map((p) => p.id).concat(B.X.map((p) => p.id)), nO = B.O.length;
    const P = S0.players.map((p, i) => ({ side: p.side, kf: conv(p.kf), loc: (i < nO ? B.O[i] : B.X[i - nO]).kf, num: p.num, hot: p.hot, k: p.k, lab: p.lab || '', id: ids[i] }));
    const rush = new Set(); B.X.forEach((p, i) => { if (B.rushers && B.rushers.has(p)) rush.add(nO + i); });
    const tEnd = Math.max(0.86, ...P.map((p) => p.kf[p.kf.length - 1][0]), ...S0.ball.map((b) => b[0]));
    const S = { P, ball: conv(S0.ball), air: S0.air || [], los: S0.los, fd: S0.fdX, oc: B.oc, dc: B.dc, isRun: B.isRun, rush, tEnd, e, g,
      oCol: (g[e.side] && g[e.side].color) || '#555', dCol: (g[other(e.side)] && g[other(e.side)].color) || '#777',
      oName: (g[e.side] && g[e.side].name) || 'Offense', dName: (g[other(e.side)] && g[other(e.side)].name) || 'Defense',
      tgt: B.O.indexOf(B.target), car: B.O.indexOf(B.carrier), tk: B.tk ? nO + B.X.indexOf(B.tk) : -1, nO };
    S.qb = P.findIndex((p) => p.side === 'o' && p.lab === 'Q');
    S.deep = P.reduce((bi, p, i) => (p.side === 'd' && (bi < 0 || p.kf[0][1] > P[bi].kf[0][1]) ? i : bi), -1);
    if (o.shown && HI[o.shown] != null && HI[o.shown] !== HI[B.dc.cov]) disguise(S, W, HI[o.shown], HI[B.dc.cov], o.tell);
    return S;
  }
  // put the safeties in the shell the defense SHOWS before the snap (they rotate to the real one at the snap);
  // the tell: the safety who will rotate cheats a little (shallower, toward his new spot)
  function disguise(S, W, hiShown, hiReal, tell) {
    for (const id of ['S', 'S2']) {
      const p = S.P.find((q) => q.side === 'd' && q.id === id); if (!p) continue;
      let [x, y] = SHELL[hiShown][id];
      const goes = SHELL[hiReal][id];
      if (tell && Math.hypot(goes[0] - x, goes[1] - y) > 3) { x = lerp(x, goes[0], 0.22); y = y - 1.8; }
      const w = W(x, y);
      p.kf = p.kf.map((k) => (k[0] <= T0 + 1e-6 ? [k[0], w[0], w[1]] : k));
    }
  }
  function ballAt(S, t) {
    const [x, y] = at(S.ball, t); let h = 0.9;
    for (const [t0, t1, d] of S.air) if (t >= t0 && t <= t1) { const f = (t - t0) / (t1 - t0); h = 0.9 + Math.sin(Math.PI * f) * Math.min(9, 1.2 + d * 0.22); }
    if (t < T0) h = 0.3;
    return [x, y, h];
  }
  // a synthetic game for lessons and scouting clips
  function stubG(oT, dT) {
    const t = (n, c) => ({ name: n, color: (D.teams[n] && D.teams[n].color) || c, roster: (D.teams[n] && D.teams[n].roster) || {} });
    return { away: t(oT || 'Offense', '#2b5fb8'), home: t(dT || 'Defense', '#b3261e'), neutral: true, score: { home: 0, away: 0 } };
  }
  function fakeE(oc, dc, o = {}) {
    const run = A && A.CON[oc.concept] ? A.CON[oc.concept].kind === 'run' : !!o.run;
    return { side: 'away', ball0: o.ball0 || 35, togo: o.togo || 10, down: o.down || 1, offKey: run ? 'inside_run' : 'short_pass', defKey: 'base',
      adv: { oc, dc: Object.assign({ pkg: 'nickel', front: 'over', cov: 'c3', pres: 'none' }, dc), rpo: null },
      res: o.res || (run ? 'run' : 'comp'), yards: o.yards != null ? o.yards : run ? 5 : 9, text: o.text || (run ? 'Run' : 'Complete'),
      offRole: run ? (oc.concept === 'sneak' || oc.concept === 'qbpower' ? 'QB' : 'RB') : (o.role || 'WR1'), defRole: '' };
  }

  // ======================================================================== the 3D renderer (canvas, perspective, near-plane clipping)
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  function hex(c) { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return [120, 120, 120]; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const CROWD = []; { let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2200; i++) { const sd = rnd(), row = rnd(); let x, y; if (sd < 0.4) { x = -2 + rnd() * 124; y = -7 - row * 26; } else if (sd < 0.8) { x = -2 + rnd() * 124; y = 60.3 + row * 26; } else if (sd < 0.9) { x = -8 - row * 22; y = -4 + rnd() * 61; } else { x = 128 + row * 22; y = -4 + rnd() * 61; } CROWD.push([x, 1.5 + row * 17, y, ['#c9d4ff', '#ffd29a', '#ff9b9b', '#9be7ff', '#ffffff', '#ffcf4a'][Math.floor(rnd() * 6)]]); } }

  function makeViewer(cv) {
    const ctx = cv.getContext('2d'); let W = 0, H = 0, DPR = 1;
    const cam = { pos: [0, 0, 0], f: [1, 0, 0], r: [0, 0, 1], u: [0, 1, 0], focal: 600, near: 0.3 };
    const V = { S: null, mode: 'broadcast', shell: false, routes: false, labels: 1, follow: null, hide: false, c: -PRE, playing: false, rate: 1, freeze: null, onFreeze: null, onTick: null, orbit: { yaw: 1.6, pitch: 0.45, dist: 42 } };
    function resize() { DPR = Math.min(2, window.devicePixelRatio || 1); const r = cv.getBoundingClientRect(); W = r.width || 600; H = r.height || 340; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
    function setCam(pos, look) { const f = norm(sub(look, pos)); const r = norm(cross(f, [0, 1, 0])); cam.pos = pos; cam.f = f; cam.r = r; cam.u = cross(r, f); }
    const toCam = (p) => { const v = sub(p, cam.pos); return [dot(v, cam.r), dot(v, cam.u), dot(v, cam.f)]; };
    const scr = (c) => [W / 2 + c[0] / c[2] * cam.focal, H / 2 - c[1] / c[2] * cam.focal];
    function proj(x, h, y) { const c = toCam([x, h, y]); if (c[2] < cam.near) return null; const s = scr(c); s.push(c[2]); return s; }
    function poly(pts, fill) {
      const P = pts.map((p) => toCam([p[0], p[2] || 0, p[1]])), out = [];
      for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ia = a[2] >= cam.near, ib = b[2] >= cam.near; if (ia) out.push(a); if (ia !== ib) { const k = (cam.near - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, cam.near]); } }
      if (out.length < 3) return; ctx.beginPath(); out.forEach((c, i) => { const s = scr(c); i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    }
    function line(a, b, w, color, h = 0.02) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2; poly([[a[0] + nx, a[1] + ny, h], [b[0] + nx, b[1] + ny, h], [b[0] - nx, b[1] - ny, h], [a[0] - nx, a[1] - ny, h]], color); }
    function paint(txt, x0, y0, x1, y1, h, color, stroke) {
      const a = proj(x0, 0.02, y0), b = proj(x1, 0.02, y1), up = proj((x0 + x1) / 2 + 1, 0.02, (y0 + y1) / 2), c = proj((x0 + x1) / 2, 0.02, (y0 + y1) / 2); if (!a || !b || !c || !up) return;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 30) return; const per = len / Math.hypot(x1 - x0, y1 - y0);
      ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); ctx.scale(1, clamp(Math.hypot(up[0] - c[0], up[1] - c[1]) / per, 0.15, 1));
      const fs = Math.min(len / Math.max(4, txt.length * 0.62), h * per); ctx.font = `700 ${fs}px Oswald, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (stroke) { ctx.lineWidth = Math.max(1, fs * 0.08); ctx.strokeStyle = stroke; ctx.strokeText(txt, 0, 0); } ctx.fillStyle = color; ctx.fillText(txt, 0, 0); ctx.restore();
    }
    function field(S) {
      const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#05070d'); gr.addColorStop(0.55, '#0b1426'); gr.addColorStop(1, '#0b1426'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      poly([[-4, -7, 0], [124, -7, 0], [124, -33, 18], [-4, -33, 18]], '#141a29'); poly([[-4, 60.3, 0], [124, 60.3, 0], [124, 86.3, 18], [-4, 86.3, 18]], '#141a29');
      poly([[-8, -6, 0], [-8, 59.3, 0], [-30, 59.3, 15], [-30, -6, 15]], '#10151f'); poly([[128, -6, 0], [128, 59.3, 0], [150, 59.3, 15], [150, -6, 15]], '#10151f');
      ctx.globalAlpha = 0.38; for (const c of CROWD) { const s = proj(c[0], c[1], c[2]); if (!s || s[2] > 240) continue; const r = clamp(0.32 * cam.focal / s[2], 0.4, 3); ctx.fillStyle = c[3]; ctx.fillRect(s[0] - r / 2, s[1] - r / 2, r, r); } ctx.globalAlpha = 1;
      for (const [lx, ly] of [[-8, -24], [40, -30], [80, -30], [128, -24], [-8, 77], [40, 83], [80, 83], [128, 77]]) { const tp = proj(lx, 34, ly), ft = proj(lx, 12, ly); if (!tp) continue; const R = clamp(60 * cam.focal / tp[2], 18, 140), gg = ctx.createRadialGradient(tp[0], tp[1], 0, tp[0], tp[1], R); gg.addColorStop(0, 'rgba(255,250,225,.95)'); gg.addColorStop(0.12, 'rgba(255,240,190,.55)'); gg.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(tp[0], tp[1], R, 0, Math.PI * 2); ctx.fill(); if (ft) { ctx.strokeStyle = 'rgba(160,170,190,.35)'; ctx.lineWidth = Math.max(1, 0.4 * cam.focal / tp[2]); ctx.beginPath(); ctx.moveTo(tp[0], tp[1]); ctx.lineTo(ft[0], ft[1]); ctx.stroke(); } }
      for (let x = -4; x < 124; x += 16) { const col = (x / 16) % 2 ? mix(S.oCol, '#0b1222', 0.5) : mix(S.dCol, '#0b1222', 0.5); poly([[x, -7.2, 0.4], [x + 16, -7.2, 0.4], [x + 16, -7.6, 1.6], [x, -7.6, 1.6]], col); poly([[x, 60.5, 0.4], [x + 16, 60.5, 0.4], [x + 16, 60.9, 1.6], [x, 60.9, 1.6]], col); }
      poly([[-12, -9], [132, -9], [132, 62.3], [-12, 62.3]], '#1d4a2a');
      for (let x = 10; x < 110; x += 5) poly([[x, 0], [x + 5, 0], [x + 5, 53.33], [x, 53.33]], ((x - 10) / 5) % 2 ? '#2b6a39' : '#306f3e');
      poly([[0, 0], [10, 0], [10, 53.33], [0, 53.33]], mix(S.oCol, '#0b1426', 0.35)); poly([[110, 0], [120, 0], [120, 53.33], [110, 53.33]], mix(S.dCol, '#0b1426', 0.35));
      for (let y = 13.33; y < 53.3; y += 26.66) poly([[10, y], [110, y], [110, y + 13.33], [10, y + 13.33]], 'rgba(255,255,255,.025)');
      paint(String(S.oName).toUpperCase(), 5, 49, 5, 4.3, 7, 'rgba(255,255,255,.85)', mix(S.oCol, '#000', 0.4)); paint(String(S.dName).toUpperCase(), 115, 4.3, 115, 49, 7, 'rgba(255,255,255,.85)', mix(S.dCol, '#000', 0.4)); paint('NNI', 60, 23.5, 60, 30.2, 5, 'rgba(255,255,255,.18)');
      const wl = 'rgba(255,255,255,.88)';
      line([0, 0], [120, 0], 0.35, wl); line([0, 53.33], [120, 53.33], 0.35, wl); line([0, 0], [0, 53.33], 0.35, wl); line([120, 0], [120, 53.33], 0.35, wl);
      for (let x = 10; x <= 110; x += 5) line([x, 0], [x, 53.33], x === 10 || x === 110 ? 0.3 : 0.14, wl);
      for (let x = 11; x < 110; x++) { if ((x - 10) % 5 === 0) continue; for (const y of [0.4, 20, 33.33, 52.93]) line([x, y - 0.3], [x, y + 0.3], 0.1, 'rgba(255,255,255,.6)'); }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let x = 20; x <= 100; x += 10) for (const y of [9, 44.33]) { const s = proj(x, 0, y); if (!s || s[2] > 140) continue; const sz = 2.2 * cam.focal / s[2]; if (sz < 5) continue; ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.font = `700 ${sz}px Oswald, Inter, sans-serif`; ctx.save(); ctx.translate(s[0], s[1]); ctx.scale(1, clamp(Math.abs(cam.f[1]) * 1.2, 0.25, 1)); ctx.fillText(String(x <= 60 ? x - 10 : 110 - x), 0, 0); ctx.restore(); }
      line([S.los, 0], [S.los, 53.33], 1.0, 'rgba(70,150,255,.18)', 0.035); line([S.los, 0], [S.los, 53.33], 0.3, 'rgba(90,170,255,.98)', 0.04);
      if (S.fd != null && S.fd < 110) { line([S.fd, 0], [S.fd, 53.33], 1.1, 'rgba(255,214,0,.2)', 0.035); line([S.fd, 0], [S.fd, 53.33], 0.32, 'rgba(255,224,40,.98)', 0.04); }
    }
    function zone(x0, x1, y0, y1, fill, lab) {
      poly([[x0, y0, 0.03], [x1, y0, 0.03], [x1, y1, 0.03], [x0, y1, 0.03]], fill);
      for (const [a, b] of [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0]]]) line(a, b, 0.12, 'rgba(255,255,255,.35)', 0.04);
      if (lab) { const c = proj((x0 + x1) / 2, 0.1, (y0 + y1) / 2); if (c && c[2] < 120) { ctx.font = `700 ${clamp(1.3 * cam.focal / c[2], 8, 14)}px Oswald, Inter, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillText(lab, c[0], c[1]); } }
    }
    function shell(S, t) {
      if (!V.shell || V.hide || S.isRun || t < T0) return;
      const L = S.los, cov = S.dc.cov, Dz = 'rgba(62,160,255,.17)', U = 'rgba(255,207,74,.15)', Ex = (x) => Math.min(x, 119.5);
      const deep = (y0, y1, l) => zone(Ex(L + 12), Ex(L + 30), y0, y1, Dz, l), und = (y0, y1, l, d0 = 3, d1 = 11) => zone(Ex(L + d0), Ex(L + d1), y0, y1, U, l);
      if (cov === 'c3') { deep(0, 17.8, 'DEEP 1/3'); deep(17.8, 35.5, 'DEEP 1/3'); deep(35.5, 53.33, 'DEEP 1/3'); und(0, 9, 'FLAT', 0, 9); und(44.3, 53.33, 'FLAT', 0, 9); und(9, 20, 'CURL'); und(20, 33.3, 'HOOK'); und(33.3, 44.3, 'CURL'); }
      else if (cov === 'c2' || cov === 'c2m') { deep(0, 26.67, 'DEEP 1/2'); deep(26.67, 53.33, 'DEEP 1/2'); if (cov === 'c2') { und(0, 10, 'FLAT', 0, 8); und(43.3, 53.33, 'FLAT', 0, 8); und(10, 20, 'CURL'); und(20, 33.3, 'HOOK'); und(33.3, 43.3, 'CURL'); } }
      else if (cov === 'c4') { for (let k = 0; k < 4; k++) deep(k * 13.33, (k + 1) * 13.33, 'DEEP 1/4'); und(0, 10, 'FLAT', 0, 8); und(43.3, 53.33, 'FLAT', 0, 8); und(13.3, 26.67, 'HOOK'); und(26.67, 40, 'HOOK'); }
      else if (cov === 'c6') { deep(0, 13.33, 'DEEP 1/4'); deep(13.33, 26.67, 'DEEP 1/4'); deep(26.67, 53.33, 'DEEP 1/2'); und(0, 10, 'FLAT', 0, 8); und(43.3, 53.33, 'FLAT', 0, 8); und(14, 39.3, 'HOOK'); }
      else if (cov === 'c1') { deep(13.3, 40, 'DEEP MIDDLE'); }
      if (['c0', 'c1', 'c2m'].includes(cov)) { const c = proj(Ex(L + 6), 0.1, 26.67); if (c) { ctx.font = `700 ${clamp(1.6 * cam.focal / c[2], 9, 16)}px Oswald, Inter, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,120,130,.9)'; ctx.fillText(cov === 'c0' ? 'MAN · NO HELP' : 'MAN UNDER', c[0], c[1]); } }
    }
    function trails(S, t) {
      if (!V.routes) return;
      S.P.forEach((p, i) => { if (p.side !== 'o' || !p.lab) return; const kf = p.kf.filter((k) => k[0] >= T0); const hot = i === S.tgt || i === S.car;
        for (let j = 1; j < kf.length; j++) { if (kf[j - 1][0] > t + 0.02 && !V.full) break; line([kf[j - 1][1], kf[j - 1][2]], [kf[j][1], kf[j][2]], hot ? 0.32 : 0.2, hot ? '#ffcf4a' : 'rgba(150,230,255,.75)', 0.06); } });
    }
    function player(it, S) {
      const { p, x, y, i } = it, off = p.side === 'o', t = it.t;
      const base = proj(x, 0, y), top = proj(x, 2.0, y); if (!base || !top) return;
      const r = Math.max(1.2, 0.4 * cam.focal / base[2]);
      const k = p.k || { fill: off ? S.oCol : '#f2f4f8', num: '#fff', trim: off ? '#fff' : S.dCol };
      const white = /^#f[0-9a-f]f[0-9a-f]f[0-9a-f]$/i.test(k.fill) || k.fill === '#f4f4f0';
      const jersey = k.fill, trim = k.trim || '#fff', pants = white ? mix(trim, '#222', 0.15) : '#e9eaee', helm = white ? trim : mix(k.fill, '#000', 0.15);
      const [px, py] = at(p.kf, Math.max(0, t - 0.03)); let hx = x - px, hy = y - py; const sp = Math.hypot(hx, hy) / 0.03 / DUR;
      if (sp < 0.4) { hx = off ? 1 : -1; hy = 0; } else { const n = Math.hypot(hx, hy); hx /= n; hy /= n; }
      const ah = proj(x + hx * 0.8, 0, y + hy * 0.8), fsx = ah ? clamp((ah[0] - base[0]) / Math.max(4, r * 2), -1, 1) : 0, away = ah ? ah[2] > base[2] + 0.25 : false;
      const run = clamp(sp / 6, 0, 1), sw = Math.sin(t * DUR * 11 + (x + y) * 0.7) * run, sg = Math.sign(fsx || 1);
      const sh = proj(x + 0.3, 0, y + 0.3); if (sh) { ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(sh[0], sh[1], r * 1.3, r * 0.45, 0, 0, Math.PI * 2); ctx.fill(); }
      if (V.shell && !V.hide && !off && S.rush.has(i) && t >= T0 - 0.02) { const blz = !/^DL/.test(p.id); ctx.strokeStyle = blz ? '#ff5468' : '#ff9a3d'; ctx.lineWidth = Math.max(1.5, r * 0.25); ctx.beginPath(); ctx.ellipse(base[0], base[1], r * 1.7, r * 0.6, 0, 0, Math.PI * 2); ctx.stroke(); }
      if (!V.hide && t > T0 + 0.05 && (i === S.tgt || i === S.car || i === S.tk)) { ctx.strokeStyle = i === S.tk ? 'rgba(255,120,90,.9)' : 'rgba(255,214,0,.9)'; ctx.lineWidth = Math.max(1.2, r * 0.18); ctx.beginPath(); ctx.ellipse(base[0], base[1], r * 2, r * 0.75, 0, 0, Math.PI * 2); ctx.stroke(); }
      const hip = proj(x, 0.95, y), sho = proj(x, 1.55, y), head = proj(x, 1.83, y); if (!hip || !sho || !head) return;
      const lw = Math.max(1, r * 0.42); ctx.lineCap = 'round';
      for (const s2 of [-1, 1]) { const fx = base[0] + s2 * r * 0.32 + sw * s2 * r * 0.9 * (Math.abs(fsx) + 0.25) * sg, fy = base[1] - (s2 * sw > 0 ? r * 0.25 * run : 0), kx = (hip[0] + s2 * r * 0.3 + fx) / 2, ky = (hip[1] + fy) / 2;
        ctx.strokeStyle = pants; ctx.lineWidth = lw * 1.15; ctx.beginPath(); ctx.moveTo(hip[0] + s2 * r * 0.3, hip[1]); ctx.lineTo(kx, ky); ctx.stroke();
        ctx.strokeStyle = '#1a1d26'; ctx.lineWidth = lw * 0.9; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.fillStyle = '#0c0d10'; ctx.beginPath(); ctx.ellipse(fx + fsx * r * 0.15, fy, r * 0.32, r * 0.16, 0, 0, Math.PI * 2); ctx.fill(); }
      for (const s2 of [-1, 1]) { const shx = sho[0] + s2 * r * 0.85, hx2 = shx - s2 * sw * r * 0.6 * sg + s2 * r * 0.1, hy2 = hip[1] - r * 0.1;
        ctx.strokeStyle = jersey; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(shx, sho[1] + r * 0.2); ctx.lineTo((shx + hx2) / 2, (sho[1] + hy2) / 2); ctx.stroke();
        ctx.strokeStyle = '#2a2d36'; ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.moveTo((shx + hx2) / 2, (sho[1] + hy2) / 2); ctx.lineTo(hx2, hy2); ctx.stroke(); }
      ctx.fillStyle = jersey; ctx.beginPath(); ctx.moveTo(hip[0] - r * 0.62, hip[1] + r * 0.1); ctx.lineTo(hip[0] + r * 0.62, hip[1] + r * 0.1);
      ctx.lineTo(sho[0] + r * 0.95, sho[1] + r * 0.25); ctx.quadraticCurveTo(sho[0] + r * 0.98, sho[1] - r * 0.25, sho[0] + r * 0.5, sho[1] - r * 0.28);
      ctx.lineTo(sho[0] - r * 0.5, sho[1] - r * 0.28); ctx.quadraticCurveTo(sho[0] - r * 0.98, sho[1] - r * 0.25, sho[0] - r * 0.95, sho[1] + r * 0.25); ctx.closePath(); ctx.fill();
      ctx.lineWidth = Math.max(0.6, r * 0.1); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.stroke();
      ctx.strokeStyle = trim; ctx.lineWidth = Math.max(0.6, r * 0.14); for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sho[0] + s2 * r * 0.66, sho[1] - r * 0.15); ctx.lineTo(sho[0] + s2 * r * 0.9, sho[1] + r * 0.3); ctx.stroke(); }
      if (V.labels && r > 4 && p.num) { ctx.fillStyle = k.num || '#fff'; ctx.font = `700 ${Math.min(r * 1.0, 22)}px Oswald, Inter, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(p.num), (hip[0] + sho[0]) / 2, (hip[1] + sho[1]) / 2 + r * 0.05); }
      const hr = r * 0.62, hcx = head[0], hcy = head[1];
      ctx.fillStyle = helm; ctx.beginPath(); ctx.arc(hcx, hcy, hr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.arc(hcx - hr * 0.3, hcy - hr * 0.35, hr * 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = white ? '#fff' : trim; ctx.lineWidth = Math.max(0.6, hr * 0.22); ctx.beginPath(); ctx.arc(hcx, hcy, hr * 0.92, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      if (!away && r > 2) { const mx = hcx + fsx * hr * 0.55; ctx.strokeStyle = '#c9ced8'; ctx.lineWidth = Math.max(0.6, hr * 0.16); ctx.beginPath(); ctx.moveTo(mx - hr * 0.45, hcy + hr * 0.05); ctx.lineTo(mx + hr * 0.45, hcy + hr * 0.05); ctx.moveTo(mx - hr * 0.4, hcy + hr * 0.38); ctx.lineTo(mx + hr * 0.4, hcy + hr * 0.38); ctx.moveTo(mx, hcy - hr * 0.05); ctx.lineTo(mx, hcy + hr * 0.5); ctx.stroke(); }
      const tag = V.labels >= 2 ? (off ? p.lab : p.id.replace(/b+$/, '').replace(/^DL\d$/, 'DL')) : '';
      if (tag && r > 2.5) { ctx.font = `600 ${clamp(r * 0.9, 9, 13)}px Inter, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; const w = ctx.measureText(tag).width + 6; ctx.fillStyle = 'rgba(5,8,16,.7)'; ctx.fillRect(hcx - w / 2, hcy - hr - 15, w, 14); ctx.fillStyle = off ? '#fff' : '#ffd7a8'; ctx.fillText(tag, hcx, hcy - hr - 2); }
    }
    function ball(S, t) {
      const b = ballAt(S, t), s = proj(b[0], b[2], b[1]); if (!s) return; const r = clamp(0.28 * cam.focal / s[2], 1.5, 14);
      if (b[2] > 1.4) { ctx.lineCap = 'round'; let prev = null; for (let k = 12; k >= 0; k--) { const bb = ballAt(S, t - k * 0.009); if (bb[2] < 1.2) { prev = null; continue; } const q = proj(bb[0], bb[2], bb[1]); if (q && prev) { ctx.strokeStyle = `rgba(255,235,170,${(0.6 * (1 - k / 12)).toFixed(2)})`; ctx.lineWidth = Math.max(1, clamp(0.18 * cam.focal / q[2], 1, 6) * (1 - k / 14)); ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); } prev = q; } }
      const g = proj(b[0], 0, b[1]); if (g && b[2] > 1.2) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(g[0], g[1], r, r * 0.4, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#7a3e1d'; ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(0.5, r * 0.15); ctx.beginPath(); ctx.ellipse(s[0], s[1], r * 1.4, r, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    function pos(S, i, t) { return at(S.P[i].kf, t); }
    function updateCam(S, t) {
      const b = ballAt(S, t); if (!V.follow) V.follow = [b[0], b[1]]; V.follow[0] = lerp(V.follow[0], b[0], 0.12); V.follow[1] = lerp(V.follow[1], b[1], 0.12);
      const F = V.follow, por = W < 620, m = V.mode; cam.focal = Math.min(W, H * 1.6) * 0.9;
      if (m === 'broadcast') { const fx = clamp(F[0], 12, 108); setCam([fx - 1, por ? 12 : 15, 53.33 + (por ? 20 : 27)], [fx + 2, 0, lerp(26.67, F[1], por ? 0.55 : 0.3)]); cam.focal = por ? W * 1.55 : Math.min(W * 1.15, H * 2.0); }
      else if (m === 'all22') { const fx = clamp(Math.max(S.los, F[0] - 6), 0, 110); if (por) { setCam([fx - 26, 30, 26.67], [fx + 7, 0, 26.67]); cam.focal = W * 1.05; } else { setCam([fx - 22, 27, 26.67], [fx + 14, 0, 26.67]); cam.focal = Math.min(W * 0.95, H * 1.6); } }
      else if (m === 'qb' && S.qb >= 0) { let [qx, qy] = pos(S, S.qb, t); if (S.car >= 0 && S.car !== S.qb && t > T0 + 0.25) { const [cx, cy] = pos(S, S.car, t); qx = lerp(qx, cx - 6, 0.6); qy = lerp(qy, cy, 0.6); } setCam([qx - 0.6, 2.25, qy], [qx + 24, 0.9, lerp(qy, 26.67, 0.12)]); cam.focal = Math.min(W, H * 1.4) * 0.5; }
      else if (m === 'safety' && S.deep >= 0) { const [sx, sy] = pos(S, S.deep, t); setCam([sx + 1.2, 2.4, sy], [Math.min(sx - 8, b[0]), 1.3, lerp(sy, b[1], 0.6)]); cam.focal = Math.min(W, H * 1.4) * 0.7; }
      else if (m === 'sky') { const fx = clamp(F[0] + 4, 10, 110); setCam([fx, por ? 70 : 58, 26.67 + 6], [fx, 0, 26.67]); cam.focal = Math.min(W * 1.05, H * 1.9); }
      else { const O = V.orbit, c = [F[0] + (O.dx == null ? 6 : O.dx), O.h || 0, F[1]]; setCam([c[0] + Math.cos(O.yaw) * Math.cos(O.pitch) * O.dist, Math.sin(O.pitch) * O.dist, c[2] + Math.sin(O.yaw) * Math.cos(O.pitch) * O.dist], c); }
    }
    V.draw = function () {
      const S = V.S; if (!S) return; if (!W) resize();
      const t = clamp(V.c / DUR, 0, S.tEnd + 0.04);
      updateCam(S, t); ctx.clearRect(0, 0, W, H); field(S); shell(S, t); trails(S, t);
      const items = [];
      S.P.forEach((p, i) => { if (V.mode === 'qb' && i === S.qb && !(S.car >= 0 && S.car !== S.qb && t > T0 + 0.3)) return; if (V.mode === 'safety' && i === S.deep) return; const [x, y] = at(p.kf, t), c = toCam([x, 0, y]); if (c[2] < cam.near + 0.4) return; items.push({ p, x, y, z: c[2], i, t }); });
      items.sort((a, b) => b.z - a.z);
      const bb = ballAt(S, t), bz = toCam([bb[0], bb[2], bb[1]])[2]; let done = false;
      for (const it of items) { if (!done && it.z < bz) { ball(S, t); done = true; } player(it, S); }
      if (!done) ball(S, t);
      const vg = ctx.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.35, W / 2, H * 0.55, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.38)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      if (V.onEnd2 && !V.banned && t >= S.tEnd - 0.01 && !V.hide) { V.banned = 1; V.onEnd2(); }
      if (V.onTick) V.onTick(V.c, t);
    };
    let last = 0, raf = 0;
    function loop(ts) {
      raf = 0; if (!cv.isConnected) { V.playing = false; return; }
      if (V.playing) { const dt = last ? Math.min(0.1, (ts - last) / 1000) : 0; V.c += dt * V.rate;
        if (V.freeze != null && V.c >= V.freeze) { V.c = V.freeze; V.playing = false; const f = V.onFreeze; V.freeze = null; V.onFreeze = null; if (f) setTimeout(f, 0); }
        const endC = (V.S ? V.S.tEnd : 0.9) * DUR + 0.7; if (V.c >= endC) { V.c = endC; V.playing = false; if (V.onEnd) V.onEnd(); } }
      last = ts; V.draw(); if (V.playing) raf = requestAnimationFrame(loop);
    }
    V.play = (from) => { if (from != null) { V.c = from; V.follow = null; if (from < 0) V.banned = 0; } V.playing = true; last = 0; if (!raf) raf = requestAnimationFrame(loop); };
    V.pause = () => { V.playing = false; };
    V.seek = (c) => { V.c = c; V.follow = null; V.draw(); };
    V.set = (S) => { V.S = S; V.c = -PRE; V.follow = null; V.banned = 0; V.draw(); };
    V.resize = () => { resize(); V.draw(); };
    V.endC = () => (V.S ? V.S.tEnd : 0.9) * DUR + 0.7;
    // drag to orbit (switches to the free camera)
    let drag = null;
    cv.addEventListener('pointerdown', (ev) => { drag = [ev.clientX, ev.clientY]; });
    window.addEventListener('pointerup', () => { drag = null; });
    cv.addEventListener('pointermove', (ev) => { if (!drag || ev.buttons === 0) return; const dx = ev.clientX - drag[0], dy = ev.clientY - drag[1]; if (Math.abs(dx) + Math.abs(dy) < 3) return; drag = [ev.clientX, ev.clientY]; if (V.mode !== 'orbit') { V.mode = 'orbit'; if (V.onCam) V.onCam('orbit'); } V.orbit.yaw += dx * 0.01; V.orbit.pitch = clamp(V.orbit.pitch + dy * 0.006, 0.12, 1.4); if (!V.playing) V.draw(); });
    cv.addEventListener('wheel', (ev) => { if (V.mode !== 'orbit') return; ev.preventDefault(); V.orbit.dist = clamp(V.orbit.dist * (ev.deltaY > 0 ? 1.08 : 0.93), 12, 90); if (!V.playing) V.draw(); }, { passive: false });
    resize();
    return V;
  }

  // ======================================================================== modal viewer
  const CAMS = [['broadcast', '📺 TV'], ['all22', '🎯 All-22'], ['qb', '🏈 QB eyes'], ['safety', '🛡 Safety eyes'], ['sky', '🛰 Sky']];
  let OPEN = null;
  function close() { if (OPEN) { OPEN.V.pause(); OPEN.el.remove(); OPEN = null; document.body.classList.remove('l3-lock'); } }
  function modal(title, o = {}) {
    close();
    const el = document.createElement('div'); el.className = 'l3-back';
    el.innerHTML = `<div class="l3-box" role="dialog" aria-label="${esc(title)}"><div class="l3-head"><b>${esc(title)}</b><button class="btn l3-x" aria-label="Close">✕</button></div>
      <div class="l3-stage"><canvas class="l3-cv" aria-label="3D replay"></canvas><div class="l3-hud"></div><div class="l3-ban"></div></div>
      <div class="l3-ctl"><button class="btn l3-pp" aria-label="Play or pause">▶</button><input type="range" class="l3-scrub" min="0" max="1000" value="0" aria-label="Scrub"><button class="btn l3-rate">1×</button></div>
      <div class="l3-row l3-cams">${CAMS.map(([k, l]) => `<button class="l3-chip" data-cam="${k}">${l}</button>`).join('')}</div>
      <div class="l3-row l3-tog"><label><input type="checkbox" data-t="shell"> Coverage shell + rush</label><label><input type="checkbox" data-t="routes"> Routes</label><label><input type="checkbox" data-t="labels"> Positions</label></div>
      <div class="l3-q hidden"></div><div class="l3-info"></div><div class="l3-foot"></div></div>`;
    document.body.append(el); document.body.classList.add('l3-lock');
    const cv = el.querySelector('canvas'), V = makeViewer(cv), M = { el, V, cv };
    const pp = el.querySelector('.l3-pp'), sc = el.querySelector('.l3-scrub'), rt = el.querySelector('.l3-rate');
    const setCam = (k) => { V.mode = k; el.querySelectorAll('[data-cam]').forEach((b) => b.classList.toggle('on', b.dataset.cam === k)); if (!V.playing) V.draw(); };
    V.onCam = setCam; setCam(o.cam || 'broadcast');
    V.onTick = (c) => { const S = V.S; if (!S) return; const lo = -PRE, hi = V.endC(); sc.value = Math.round((c - lo) / (hi - lo) * 1000); pp.textContent = V.playing ? '⏸' : '▶'; };
    pp.onclick = () => { if (M.locked) return; if (V.playing) V.pause(); else V.play(V.c >= V.endC() - 0.01 ? -PRE : null); V.draw(); };
    sc.oninput = () => { if (M.locked) return; V.pause(); const lo = -PRE, hi = V.endC(); V.seek(lo + (+sc.value / 1000) * (hi - lo)); };
    const RATES = [1, 0.5, 0.25]; rt.onclick = () => { const i = (RATES.indexOf(V.rate) + 1) % RATES.length; V.rate = RATES[i]; rt.textContent = V.rate + '×'; };
    el.querySelectorAll('[data-cam]').forEach((b) => { b.onclick = () => setCam(b.dataset.cam); });
    el.querySelectorAll('[data-t]').forEach((c) => { const k = c.dataset.t; c.checked = k === 'labels' ? V.labels >= 2 : !!V[k]; c.onchange = () => { if (k === 'labels') V.labels = c.checked ? 2 : 1; else V[k] = c.checked; if (!V.playing) V.draw(); }; });
    el.querySelector('.l3-x').onclick = () => { close(); if (o.onClose) o.onClose(); };
    el.addEventListener('click', (ev) => { if (ev.target === el && !M.locked) { close(); if (o.onClose) o.onClose(); } });
    M.info = (h) => { el.querySelector('.l3-info').innerHTML = h || ''; };
    M.foot = (h) => { el.querySelector('.l3-foot').innerHTML = h || ''; };
    M.hud = (h) => { el.querySelector('.l3-hud').innerHTML = h || ''; };
    M.q = (h) => { const q = el.querySelector('.l3-q'); q.innerHTML = h || ''; q.classList.toggle('hidden', !h); return q; };
    M.toggles = (on) => { el.querySelectorAll('[data-t]').forEach((c) => { const k = c.dataset.t; c.checked = k === 'labels' ? V.labels >= 2 : !!V[k]; c.disabled = !!M.locked; }); };
    window.addEventListener('resize', () => { if (cv.isConnected) V.resize(); });
    requestAnimationFrame(() => V.resize());
    OPEN = M; return M;
  }
  function banner(M, e, S) {
    const tx = e.text || '', y = e.yards || 0; let t, col = S.oCol;
    if (/TOUCHDOWN/.test(tx)) t = 'TOUCHDOWN'; else if (/INTERCEPT/.test(tx)) { t = 'INTERCEPTED'; col = S.dCol; } else if (/SACK/.test(tx)) { t = 'SACK'; col = S.dCol; } else if (/FUMBLE/.test(tx)) { t = 'FUMBLE'; col = S.dCol; }
    else if (e.res === 'inc') { t = 'INCOMPLETE'; col = '#3a4256'; } else if (y >= (e.togo || 99)) t = 'FIRST DOWN'; else { t = y > 0 ? `+${y} YARDS` : y < 0 ? `LOSS OF ${-y}` : 'NO GAIN'; if (y <= 0) col = '#3a4256'; }
    const z = M.el.querySelector('.l3-ban'); if (!z) return; z.style.background = `linear-gradient(180deg, ${mix(col, '#ffffff', 0.12)}, ${mix(col, '#000000', 0.25)})`; z.textContent = t; z.classList.add('on'); setTimeout(() => z.classList.remove('on'), 2200);
  }
  const hudFor = (S) => `<span>${esc(S.oName)} ball · ${esc(ddTxt(S.e))}</span>`;
  function ddTxt(e) { const d = ['', '1st', '2nd', '3rd', '4th'][e.down] || ''; const yl = e.ball0 < 50 ? `own ${e.ball0}` : e.ball0 === 50 ? 'midfield' : `opp ${100 - e.ball0}`; return d ? `${d} & ${e.togo >= 100 - e.ball0 ? 'goal' : e.togo} at ${yl}` : yl; }

  // why a snap went the way it did (the sim's own film-room text)
  function explain(e, me) {
    let t = '';
    try { if (e.adv && A && A.film) t = A.film(e); else if (typeof SimCoach === 'object' && SimCoach.film) t = SimCoach.film(e, me || 'watch', null); } catch (err) { t = ''; }
    return t;
  }
  function callsLine(S) {
    const oc = S.oc, dc = S.dc; if (!A) return '';
    const C = A.CON[oc.concept], cv = A.COV[dc.cov], P = A.PRES && A.PRES[dc.pres];
    return `<p class="l3-calls"><span>🏈 ${esc(A.FORMS[oc.form] ? A.FORMS[oc.form].label : oc.form)} · ${esc(C ? C.label : oc.concept)}</span><span>🛡 ${esc(A.PKG[dc.pkg] ? A.PKG[dc.pkg].label.split(' (')[0] : dc.pkg)} · ${esc(A.FRONT[dc.front] || dc.front)} · ${esc(cv ? cv.long : dc.cov)}${P && dc.pres !== 'none' ? ' · ' + esc(P.label) : ''}</span></p>`;
  }
  // 🧊 open a played snap in 3D
  function open(g, e, me, o = {}) {
    if (e && e.res === 'penalty' && e.pres) e = Object.assign({}, e, { res: e.pres });
    const S = sceneFrom(g, e); if (!S) return false;
    const M = modal(o.title || '🧊 3D replay', { cam: o.cam });
    M.V.set(S); M.hud(hudFor(S));
    M.V.onEnd2 = () => banner(M, e, S);
    M.info(`<p class="l3-res">${esc(e.text || '')}</p>${callsLine(S)}<div class="l3-why">${explain(e, me)}</div>${e.read ? readLine(e.read) : ''}`);
    if (o.list && o.list.length > 1) navFoot(M, o, g, me); else M.foot(PRIV() ? '' : '<p class="hint">Drag the field to orbit. Turn on the coverage shell to see who had what.</p>');
    M.V.shell = o.shell != null ? o.shell : true; M.toggles();
    setTimeout(() => M.V.play(-PRE), 250);
    return true;
  }
  function navFoot(M, o, g, me) {
    const i = o.idx || 0, L = o.list;
    M.foot(`<div class="l3-nav"><button class="btn" data-nav="-1"${i ? '' : ' disabled'}>◀ Previous</button><span>${i + 1} of ${L.length}</span><button class="btn primary" data-nav="1"${i < L.length - 1 ? '' : ' disabled'}>Next ▶</button></div>`);
    M.el.querySelectorAll('[data-nav]').forEach((b) => { b.onclick = () => { const j = i + +b.dataset.nav; const it = L[j]; if (!it) return; open(g, it.e, me, Object.assign({}, o, { idx: j, title: it.title || o.title, cam: M.V.mode })); if (o.info && OPEN) OPEN.info(o.info(it) + OPEN.el.querySelector('.l3-info').innerHTML); }; });
  }

  // ======================================================================== 🎬 postgame film session
  function swings(g, me) {
    const L = (g.log || []).filter((e) => e && e.offKey && e.side && e.wpa != null && !/^ko_|^pat_|^two_/.test(e.offKey) && e.res !== 'penalty');
    const sg = (e) => (me === 'away' ? -e.wpa : e.wpa);
    return L.map((e) => ({ e, sw: me === 'watch' || !me ? Math.abs(e.wpa) : sg(e) })).sort((a, b) => Math.abs(b.sw) - Math.abs(a.sw)).slice(0, 5)
      .sort((a, b) => g.log.indexOf(a.e) - g.log.indexOf(b.e));
  }
  const LESSON_OF = (e) => { if (!e.offKey) return null; const run = /run|sneak/.test(e.offKey) || (e.adv && A && A.CON[e.adv.oc.concept] && A.CON[e.adv.oc.concept].kind === 'run');
    const dc = e.adv ? e.adv.dc : null; if (dc && dc.disg) return 'disguise'; if (dc && dc.pres && dc.pres !== 'none') return 'pressure'; if (e.defKey === 'blitz') return 'pressure'; return run ? 'runs' : (e.adv ? 'routes' : 'shells'); };
  function grade(R) { if (!R || !R.length) return null; const s = R.reduce((a, r) => a + (r.ok === 1 ? 1 : r.ok === 0.5 ? 0.5 : 0), 0) / R.length; return { s, n: R.length, L: s >= 0.85 ? 'A' : s >= 0.7 ? 'B' : s >= 0.55 ? 'C' : s >= 0.4 ? 'D' : 'F' }; }
  function readLine(r) { return `<p class="l3-read ${r.ok === 1 ? 'ok' : r.ok ? 'half' : 'bad'}">🧠 Your read: <b>${esc(r.ansL)}</b>. ${r.ok === 1 ? '✅ Right' : r.ok ? '🟨 Half right' : '❌ Wrong'}: it was <b>${esc(r.truthL)}</b>. ${esc(r.why || '')}</p>`; }
  function filmSession(g, me) {
    const L = swings(g, me); if (!L.length) return;
    const R = g._reads || [], G = grade(R);
    const head = (it) => `<div class="l3-sw"><b>${it.sw >= 0 ? '📈' : '📉'} ${it.sw >= 0 ? '+' : ''}${Math.round(it.sw * 100)}% win probability</b> <span class="hint">Q${it.e.q} ${fmtClock(it.e.clock)} · ${esc(it.e.dd || '')}</span>${LESSON_OF(it.e) ? ` <button class="l3-chip" data-iq="${LESSON_OF(it.e)}">🎓 ${esc(LESSONS[LESSON_OF(it.e)].t)}</button>` : ''}</div>`;
    const list = L.map((it, i) => Object.assign({}, it, { title: `🎬 Film session · play ${i + 1} of ${L.length}` }));
    const o = { list, idx: 0, title: list[0].title, info: head };
    open(g, list[0].e, me, o); if (!OPEN) return;
    OPEN.info(head(list[0]) + OPEN.el.querySelector('.l3-info').innerHTML);
    if (G) OPEN.hud(hudFor(sceneFrom(g, list[0].e) || { oName: '', e: list[0].e }) + `<span class="l3-grade">Reads ${G.L} · ${Math.round(G.s * G.n)}/${G.n}</span>`);
  }
  const fmtClock = (c) => `${Math.floor((c || 0) / 60)}:${String(Math.floor((c || 0) % 60)).padStart(2, '0')}`;
  function reportCard(g, me) {
    const R = g._reads || [], G = grade(R), L = swings(g, me);
    const rows = R.slice(-12).map((r) => `<tr><td>${r.kind === 'O' ? '🏈' : '🛡'} Q${r.q}</td><td>${esc(r.ansL)}</td><td>${esc(r.truthL)}</td><td>${r.ok === 1 ? '✅' : r.ok ? '🟨' : '❌'}</td></tr>`).join('');
    return `<div class="l3-card" id="lrnCard"><b>🎬 Film session</b><p class="hint" style="margin:4px 0">${L.length} plays swung this game the most. Watch them in 3D with what each side called and why it worked.</p>
      ${G ? `<p class="l3-gr"><span class="l3-big">${G.L}</span> Decision grade: ${Math.round(G.s * G.n)} of ${G.n} pre-snap reads right${G.n < 6 ? ' (small sample)' : ''}.</p><details class="sec"><summary>Your reads</summary><table class="l3-tbl"><tr><th></th><th>You read</th><th>It was</th><th></th></tr>${rows}</table></details>` : '<p class="hint">Turn on 🧠 Reads above the play calls to get a decision grade next game.</p>'}
      <button class="btn primary" data-film="1" style="width:100%">🎬 Watch the 5 plays that decided it</button></div>`;
  }

  // ======================================================================== 🧠 reads at the snap (Phase 2)
  const RUNK = ['inside_run', 'outside_run', 'qb_sneak'], QUICKK = ['screen', 'short_pass'];
  const QUICKC = ['screen_rb', 'bubble', 'slant', 'stick', 'mesh', 'spacing', 'snag', 'shallow', 'te_screen', 'jailbreak', 'rpo', 'rpo_glance', 'rpo_stick'];
  const famOfKey = (k) => (RUNK.includes(k) ? 'run' : QUICKK.includes(k) ? 'quick' : 'drop');
  const famOfConcept = (c) => { const C = A && A.CON[c]; if (!C) return 'drop'; if (C.kind === 'run') return 'run'; return QUICKC.includes(c) ? 'quick' : 'drop'; };
  const FAML = { run: 'Run', quick: 'Quick pass or screen', drop: 'Dropback or play action' };
  const SHL = { hold2: 'Two-high: they stay deep', hold1: 'Single-high: one deep safety', press: 'Pressure is coming' };
  const BDEF = { base: ['nickel', 'over', 'c3', 'none'], run_stop: ['base', 'bear', 'c1', 'none'], blitz: ['nickel', 'over', 'c1', 'all'], cover2: ['nickel', 'over', 'c2', 'none'], prevent: ['dime', 'odd', 'c4', 'none'] };
  const BOFF = { inside_run: ['11', 'pistol', 'iz'], outside_run: ['11', 'pistol', 'oz'], qb_sneak: ['13', 'jumbo', 'sneak'], screen: ['11', 'doubles', 'screen_rb'], short_pass: ['11', 'doubles', 'slant'], medium_pass: ['11', 'doubles', 'dagger'], deep_pass: ['11', 'doubles', 'fourverts'], play_action: ['12', 'pro', 'pa_shot'] };
  const shellOfDc = (dc) => (dc.pres === 'all' || dc.pres === 'fire' || dc.cov === 'c0' ? 'press' : HI[dc.cov] >= 2 ? 'hold2' : 'hold1');
  const LOOKFORM = { heavy: [['12', 'pro'], ['12', 'ace'], ['21', 'iform'], ['13', 'jumbo']], gun: [['11', 'doubles'], ['11', 'trips'], ['11', 'pistol'], ['12', 'trey']], spread: [['10', 'doubles'], ['10', 'trips'], ['11', 'empty']] };
  // who makes the pre-snap reads: you ('me'), your staff ('staff': no prompt, a decent staff is right a bit over half the time) or nobody ('off')
  const readMode = () => { const v = LS.get('nniReads', null); if (v === 'staff') return 'staff'; if (v == null) return localStorage.getItem('nniMode') === 'casual' ? 'off' : 'me'; return v ? 'me' : 'off'; };
  const readsOn = () => readMode() !== 'off';
  let ST = { g: null, me: null };
  const curG = () => (typeof window.__nniG === 'function' ? window.__nniG() : ST.g);
  const curMe = () => (typeof window.__nniMe === 'function' ? window.__nniMe() : ST.me);
  const PASS = { on: false };
  const GROUP = { inside_run: 'run', outside_run: 'run', qb_sneak: 'run', screen: 'screen', short_pass: 'short', medium_pass: 'medium', deep_pass: 'deep', play_action: 'pa' };
  const READDEF = { hold2: 'cover2', hold1: 'base', press: 'blitz' };
  function bestVs(g, defKey, cur) {
    const M = E && E.MATCH && E.MATCH[defKey]; if (!M) return null;
    const v = (k) => { const m = M[GROUP[k]]; return m ? m[0] + 2.2 * m[1] + 0.12 * (m[4] - 1) - 0.06 * (m[2] - 1) - 0.1 * (m[3] - 1) : 1; };
    const L = Object.keys(GROUP).filter((k) => (k !== 'qb_sneak' || g.togo <= 2) && (g.togo <= 3 || k !== 'qb_sneak') && !(100 - g.ball < 12 && k === 'deep_pass'));
    const best = L.sort((a, b) => v(b) - v(a))[0];
    if (cur === '__') return best;
    return best && cur && v(best) - v(cur) > 0.05 ? best : null;
  }
  function readModal(kind, g, me, info, done) {
    const M = modal(kind === 'O' ? '🧠 Read the defense' : '🧠 Read the offense', { cam: 'all22' });
    M.locked = true; M.V.labels = 2; M.V.shell = false; M.V.routes = false; M.toggles();
    M.V.set(info.S); M.V.seek(-0.35); M.hud(hudFor(info.S));
    const opts = info.opts.map(([k, l]) => `<button class="btn" data-ans="${k}">${esc(l)}</button>`).join('');
    const q = M.q(`<p><b>${esc(info.q)}</b></p><p class="hint">${esc(info.hint)}</p><div class="l3-opts">${opts}</div><button class="btn l3-skip" data-ans="">Skip the read</button>`);
    M.info(''); M.foot('<p class="hint">Reads change the play: a right read helps, a wrong one can bust. Turn them off with 🧠 Reads above the play calls.</p>');
    M.el.querySelector('.l3-x').onclick = () => { close(); done(null); };
    q.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => {
      const a = b.dataset.ans; if (!a) { close(); done(null); return; }
      const ok = info.score(a), res = { kind, ok, ans: a, ansL: info.L[a], truth: info.truth, truthL: info.L[info.truth], why: info.why, q: g.qtr, side: me };
      q.innerHTML = `<p class="l3-read ${ok === 1 ? 'ok' : ok ? 'half' : 'bad'}">${ok === 1 ? '✅ Right read' : ok ? '🟨 Half right' : '❌ Wrong read'}: ${esc(info.L[info.truth])}. ${esc(info.why)}</p>${info.after ? info.after(a, ok) : ''}<div class="l3-opts"><button class="btn primary" data-go="1">🏈 Snap it</button></div>`;
      // show what happens at the snap: the shell rotates (defense) or the play starts
      M.V.shell = true; M.toggles(); M.V.play(-0.35); M.V.freeze = 0.55 * DUR; M.V.onFreeze = () => {};
      q.querySelectorAll('[data-go],[data-aud]').forEach((x) => { x.onclick = () => { close(); done(res, x.dataset.aud || null); }; });
    }; });
  }
  function offenseRead(g, me, playKey, defKey, look, adv) {
    // what the defense SHOWS pre-snap (it may be disguised), with a tell when the shell will rotate
    let dc, shown, disg;
    if (adv) { dc = Object.assign({}, adv.dc); const lk = A.look(g, adv.dc); shown = lk.shown; disg = lk.disguised; }
    else { const b = BDEF[defKey] || BDEF.base; dc = { pkg: b[0], front: b[1], cov: b[2], pres: b[3] }; shown = BDEF[(look && look.shown) || defKey][2]; disg = look && look.disguised; }
    const tell = disg && Math.random() < 0.7;
    const oc = adv ? adv.oc : { pers: BOFF[playKey][0], form: BOFF[playKey][1], concept: BOFF[playKey][2] };
    const e = Object.assign(fakeE(oc, dc, { ball0: g.ball, togo: g.togo, down: g.down, res: 'inc', yards: 0 }), { side: g.poss });
    const S = sceneFrom(g, e, { shown, tell }); if (!S) return null;
    const truth = shellOfDc(dc), hiS = HI[shown];
    return { S, q: 'What are they really playing?', hint: `They show ${hiS >= 2 ? 'two deep safeties' : hiS === 1 ? 'one deep safety' : 'nobody deep'}. Watch the safeties' depth and the linebackers' feet: a safety who cheats in, or creeping linebackers, gives it away.`,
      opts: [['hold2', SHL.hold2], ['hold1', SHL.hold1], ['press', SHL.press]], L: SHL, truth,
      score: (a) => (a === truth ? 1 : (a !== 'press' && truth !== 'press' && disg && HI[shown] === (a === 'hold2' ? 2 : 1)) ? 0.5 : 0),
      why: truth === 'press' ? 'Extra rushers came: hot routes and quick throws beat it.' : disg ? `They showed ${hiS >= 2 ? 'two-high' : 'single-high'} and rotated at the snap${tell ? '; the cheating safety was the tell' : ''}.` : 'The shell held: what they showed is what they played.',
      after: adv ? null : (a) => { const best = bestVs(g, READDEF[a], playKey); return best ? `<p class="hint">📋 Staff: against ${SHL[a].split(':')[0].toLowerCase()}, <b>${esc(E.OFF_PLAYS[best].label)}</b> is the better call.</p><div class="l3-opts"><button class="btn" data-aud="${best}">🔁 Audible to ${esc(E.OFF_PLAYS[best].label)}</button></div>` : ''; } };
  }
  function defenseRead(g, me, defKey, playKey, look, adv) {
    let oc, truth;
    if (adv) { oc = adv.oc; truth = famOfConcept(oc.concept); }
    else { const k = (look && look.key) || 'gun', f = pick(LOOKFORM[k]); oc = { pers: f[0], form: f[1], concept: 'slant' }; truth = famOfKey(playKey); }
    const b = adv ? null : BDEF[defKey] || BDEF.base, dc = adv ? adv.dc : { pkg: b[0], front: b[1], cov: b[2], pres: b[3] };
    const e = Object.assign(fakeE(oc, dc, { ball0: g.ball, togo: g.togo, down: g.down, res: 'inc', yards: 0 }), { side: g.poss });
    const S = sceneFrom(g, e); if (!S) return null;
    if (!adv) { S.P.forEach((p) => { if (p.side === 'o') p.kf = p.kf.filter((k) => k[0] <= T0).concat([[S.tEnd, p.kf[0][1], p.kf[0][2]]]); }); S.ball = [[0, S.ball[0][1], S.ball[0][2]], [S.tEnd, S.ball[0][1], S.ball[0][2]]]; S.air = []; }
    const dd = g.down === 3 && g.togo >= 7 ? '3rd & long: most teams throw' : g.togo <= 2 ? 'Short yardage: most teams run' : g.down === 1 ? '1st & 10: about half run' : '';
    return { S, q: 'What is the offense about to run?', hint: `Count the backs and tight ends, check the QB's depth and the down and distance. ${dd}`,
      opts: [['run', FAML.run], ['quick', FAML.quick], ['drop', FAML.drop]], L: FAML, truth,
      score: (a) => (a === truth ? 1 : a !== 'run' && truth !== 'run' ? 0.5 : 0),
      why: truth === 'run' ? 'Run: your front had to win its gaps.' : truth === 'quick' ? 'Quick game: the ball comes out in under 2 seconds, so rush lanes and tight coverage matter.' : 'Dropback: the QB holds it, so the rush and deep help matter.' };
  }
  // the effect of a read on the next snap, through the engine's per-snap hook
  function readFx(r) {
    const k = r.ok === 1 ? 1 : r.ok ? 0.5 : -1;
    if (r.kind === 'O') return k > 0 ? { comp: 0.035 * k, pym: 1 + 0.05 * k, rym: 1 + 0.04 * k, intm: 1 - 0.22 * k } : { comp: -0.012, intm: 1.28, pym: 0.98 };
    return k > 0 ? { comp: -0.035 * k, pym: 1 - 0.07 * k, rym: 1 - 0.07 * k, bigm: 1 - 0.15 * k } : { bigm: 1.32, pym: 1.04, rym: 1.05 };
  }
  function onCallClick(ev) {
    if (PASS.on) { PASS.on = false; return; }
    const b = ev.target.closest && ev.target.closest('#calls [data-o], #calls [data-d], #calls [data-asnap], #calls [data-dgo], #calls [data-adsnap]'); if (!b) return;
    const g = curG(), me = curMe(); if (!g || g.over || g.ko || g.pat || !me || me === 'watch' || !readsOn()) return;
    const ds = b.dataset; if (ds.o && !GROUP[ds.o]) return;
    if (Math.random() < 0.35 && (g._lrnN || 0) > 2 && !ds.asnap && !ds.dgo && !ds.adsnap) { g._lrnN = (g._lrnN || 0) + 1; return; } // not every snap: about 2 in 3
    const pend = window.__nniPend, AP = typeof window.__nniAP === 'function' ? window.__nniAP() : null;
    let info = null;
    try {
      if (ds.o && pend && pend.def) info = offenseRead(g, me, ds.o, pend.def, pend.look, null);
      else if (ds.d && pend && pend.play) info = defenseRead(g, me, ds.d, pend.play, pend.look, null);
      else if (ds.asnap && AP && AP.oc && AP.dc && A) info = offenseRead(g, me, null, null, null, { oc: AP.oc, dc: AP.dc });
      else if ((ds.dgo || ds.adsnap) && AP && AP.oc && A) { const dsel = AP.dfull && AP.dsel ? AP.dfull[AP.dsel.i] : null; const dc = dsel ? { pkg: dsel.pkg, front: AP.dsel.fr || dsel.front, cov: dsel.cov, pres: dsel.pres } : { pkg: AP.pkg || 'nickel', front: 'over', cov: 'c3', pres: 'none' }; info = defenseRead(g, me, null, null, null, { oc: AP.oc, dc }); }
    } catch (err) { console.error(err); info = null; }
    if (!info) return;
    if (readMode() === 'staff') { // the staff reads it for you: no prompt, and the call goes through as you made it
      const x = Math.random(), ok = x < 0.55 ? 1 : x < 0.75 ? 0.5 : 0, kind = ds.o || ds.asnap ? 'O' : 'D';
      const wrong = info.opts.map((o) => o[0]).filter((k) => k !== info.truth), wl = wrong.filter((k) => info.score(k) === ok), ans = ok === 1 ? info.truth : pick(wl.length ? wl : wrong);
      g._lrnRead = { kind, ok: info.score(ans), ans, ansL: '🤖 Staff: ' + info.L[ans], truth: info.truth, truthL: info.L[info.truth], why: info.why, q: g.qtr, side: me, used: false, staff: 1 };
      g._lrnN = (g._lrnN || 0) + 1; return;
    }
    ev.stopImmediatePropagation(); ev.preventDefault();
    g._lrnN = (g._lrnN || 0) + 1;
    readModal(info === null ? 'O' : (ds.o || ds.asnap ? 'O' : 'D'), g, me, info, (res, aud) => {
      if (res) { g._lrnRead = Object.assign(res, { used: false }); const st = LS.get('nniReadStats', { O: { n: 0, ok: 0 }, D: { n: 0, ok: 0 } }); st[res.kind].n++; st[res.kind].ok += res.ok; LS.set('nniReadStats', st); }
      let target = b;
      if (aud) { const nb = document.querySelector(`#calls [data-o="${aud}"]`); if (nb) { target = nb; if (g._lrnRead) g._lrnRead.aud = aud; } }
      PASS.on = true; target.click(); PASS.on = false;
    });
  }
  function readBar() {
    const c = $('calls'); if (!c || $('lrnBar')) return;
    const d = document.createElement('div'); d.id = 'lrnBar'; d.className = 'l3-bar';
    const TXT = { me: ['🧠 Reads: you', 'You read the other side before most snaps. Right reads help, wrong ones can bust.'], staff: ['🤖 Reads: staff', 'Your staff makes the reads for you (right a bit over half the time). Tap to turn reads off.'], off: ['🧠 Reads: off', 'No pre-snap reads. Tap to read them yourself.'] };
    const draw = () => { const m = readMode(); d.innerHTML = `<button class="l3-chip${m !== 'off' ? ' on' : ''}" data-reads="1">${TXT[m][0]}</button><span class="hint">${TXT[m][1]}</span>`; };
    draw(); d.addEventListener('click', (ev) => { if (ev.target.closest('[data-reads]')) { const m = readMode(); LS.set('nniReads', m === 'me' ? 'staff' : m === 'staff' ? 0 : 1); draw(); } });
    c.parentNode.insertBefore(d, c);
  }

  // ======================================================================== 🎓 Football IQ (Phase 3)
  const LESSONS = {
    shells: { t: 'Coverage shells', ic: '🛡', perk: ['Shell reader', 'Your QB reads the shell faster: +1% completions.'], fx: { o: { comp: 0.01 } },
      body: ['Before the snap, count the deep safeties. **Two high** (Cover 2, Cover 4, Cover 6) protects deep but leaves more room underneath and fewer players in the box. **One high** (Cover 1, Cover 3) adds a defender to the box or the short zones. **Zero** means everyone is in man or rushing.', '**Cover 3**: three deep (two corners and the free safety), four underneath. Hit the seams and the flats. **Cover 2**: two deep halves, five underneath. The hole is deep down the middle and the sideline between the corner and safety. **Cover 4**: four deep quarters; run and throw underneath. **Cover 1**: man everywhere with one deep helper; win a one-on-one or use crossers.'],
      ex: () => ({ oc: { pers: '11', form: 'doubles', concept: 'fourverts' }, dc: { pkg: 'nickel', front: 'over', cov: 'c3', pres: 'none' } }) },
    fronts: { t: 'Fronts and gaps', ic: '🧱', perk: ['Box counter', 'Your runs find the light box: +2% rushing yards.'], fx: { o: { rym: 1.02 } },
      body: ['Gaps are the spaces between blockers: **A** next to the center, **B** outside the guards, **C** outside the tackles, **D** outside the tight end. Every gap needs a defender.', '**Over** (even) puts the 3-technique to the strong side; **Under** moves him weak and walks a linebacker up strong; **Odd / Tite** has a nose over the center and two 4i ends (built to stop inside runs); **Bear** covers the center and both guards (stops inside runs, weak outside). Count the box: if they have more defenders than you have blockers, throw it or run away from the numbers.'],
      ex: () => ({ oc: { pers: '12', form: 'pro', concept: 'iz' }, dc: { pkg: 'base', front: 'odd', cov: 'c3', pres: 'none' } }) },
    pressure: { t: 'Pressures and protections', ic: '⚡', perk: ['Protection checks', 'Against the blitz your QB checks to a hot throw: −12% interceptions, +3% passing yards.'], fx: { o: { intm: 0.88, pym: 1.03 }, vsBlitz: 1 },
      body: ['A **four-man rush** keeps seven in coverage. A **fire zone** sends five (often a linebacker) and plays three-deep, three-under zone behind it. **All-out** pressure sends six or more with man or Cover 0 behind it: the quickest throw wins.', 'A **simulated pressure** looks like a blitz (a linebacker rushes) but still sends only four: one lineman drops into coverage. It confuses protections without giving up coverage. The answer to pressure: slide the protection to the extra rusher and have a hot route ready.'],
      ex: () => ({ oc: { pers: '11', form: 'trips', concept: 'slant' }, dc: { pkg: 'nickel', front: 'over', cov: 'c1', pres: 'all' } }) },
    routes: { t: 'Route concepts vs coverage', ic: '🎯', perk: ['Option-route tags', 'Your receivers adjust routes to the coverage: +1% completions, +2% passing yards.'], fx: { o: { comp: 0.01, pym: 1.02 } },
      body: ['Pass plays are **concepts**: routes that work together to put a defender in conflict. **Smash** (hitch + corner) beats Cover 2 by putting the cornerback in a bind. **Flood / Sail** puts three receivers at three depths on one side against Cover 3. **Mesh** (two crossing drags) runs defenders into each other: deadly against man. **Four verticals** stretches a single-high safety. **Dagger** (seam + dig) attacks quarters.', 'Pick the concept that beats the shell you expect, and know where to go with the ball if they rotate.'],
      ex: () => ({ oc: { pers: '11', form: 'doubles', concept: 'smash' }, dc: { pkg: 'nickel', front: 'over', cov: 'c2', pres: 'none' } }) },
    runs: { t: 'Run concepts', ic: '🏃', perk: ['Run fits', 'Your defenders fit their gaps: opponents lose 3% rushing yards.'], fx: { d: { rym: 0.97 } },
      body: ['**Inside zone**: the line steps the same way, the back reads the first down lineman and cuts back. **Outside zone**: everyone reaches to the sideline and the back presses the edge before cutting up. **Power**: a pulling guard leads through the C gap with a double team at the point. **Counter**: the back steps one way, then follows two pullers the other way. **Draw**: show pass, then hand it off up the middle.', 'Defenses stop runs by setting the edge, spilling pullers and keeping a linebacker free. Fronts matter: Odd / Tite clogs inside zone, wide fronts open outside runs.'],
      ex: () => ({ oc: { pers: '12', form: 'ace', concept: 'power' }, dc: { pkg: 'base', front: 'over', cov: 'c3', pres: 'none' } }) },
    disguise: { t: 'Disguise and rotation', ic: '🎭', perk: ['Disguised shells', 'Your defense disguises better: opponents complete 1% fewer passes, +8% interceptions.'], fx: { d: { comp: -0.01, intm: 1.08 } },
      body: ['Good defenses show one shell and play another. **Spinning** from two-high to single-high at the snap (one safety drops to the middle, the other comes down into the box) baits a QB into throws he thinks are open. **Rolling** from single-high to two-high takes away the seam.', 'The tells: a safety who is a yard or two shallower than his partner, or who cheats toward the middle, is about to rotate. Late movement right before the snap, and linebackers creeping, are tells too. Snap quickly to take away the disguise, or have a throw that works against both shells.'],
      ex: () => ({ oc: { pers: '11', form: 'doubles', concept: 'dagger' }, dc: { pkg: 'nickel', front: 'over', cov: 'c3', pres: 'none' }, shown: 'c2', tell: true }) },
  };
  const LORDER = ['shells', 'fronts', 'pressure', 'routes', 'runs', 'disguise'];
  const md = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  const iqGet = () => LS.get('nniIQ', {});
  const passed = (k) => (iqGet()[k] || 0) >= 0.8;
  const COVL = { c0: 'Cover 0', c1: 'Cover 1', c2: 'Cover 2', c3: 'Cover 3', c4: 'Cover 4' };
  const FRL = { over: 'Over (even)', under: 'Under', odd: 'Odd / Tite', bear: 'Bear' };
  function boxCount(S) { let n = 0; S.P.forEach((p) => { if (p.side !== 'd') return; const [x, y] = [p.loc[0][1], p.loc[0][2]]; if (y <= 5.6 && Math.abs(x) <= 8.5) n++; }); return n; }
  // question generators: each returns { scene, q, opts:[label], a, why, freeze (sim units), cam, shell, routes }
  const GEN = {
    shells: () => { const cov = pick(['c0', 'c1', 'c2', 'c3', 'c4']), pres = cov === 'c0' ? 'all' : 'none', form = pick(['doubles', 'trips']);
      const S = sceneFrom(stubG(), fakeE({ pers: '11', form, concept: pick(['fourverts', 'curlflat', 'stick']) }, { cov, pres }));
      if (Math.random() < 0.5) { const hi = HI[cov]; return { S, q: 'Pre-snap: how many safeties are deep?', opts: ['Zero', 'One (single-high)', 'Two (two-high)'], a: hi, why: `${COVL[cov]}: ${hi === 2 ? 'two deep safeties' : hi === 1 ? 'one deep safety in the middle' : 'nobody deep, everyone in man or rushing'}.`, freeze: 0.08, cam: 'all22' }; }
      const opts = ['c1', 'c2', 'c3', 'c4', 'c0']; return { S, q: 'Watch the drops after the snap. Which coverage is it?', opts: opts.map((k) => COVL[k]), a: opts.indexOf(cov), why: { c1: 'One deep safety, man everywhere else.', c2: 'Two safeties split the deep halves; corners sink into the flats.', c3: 'Corners and the free safety bail to deep thirds.', c4: 'Four defenders split the deep field in quarters.', c0: 'Nobody deep: all-out pressure with man behind it.' }[cov], freeze: 0.36, cam: 'sky', shell: false }; },
    fronts: () => { const front = pick(['over', 'under', 'odd', 'bear']), pkg = front === 'bear' ? 'base' : pick(['base', 'nickel']);
      const S = sceneFrom(stubG(), fakeE({ pers: '12', form: 'pro', concept: 'iz' }, { pkg, front, cov: pick(['c3', 'c1', 'c4']) }));
      if (Math.random() < 0.55) { const o = ['over', 'under', 'odd', 'bear']; return { S, q: 'Which front is this?', opts: o.map((k) => FRL[k]), a: o.indexOf(front), why: { over: 'Even front: the 3-technique is to the strength.', under: 'The 3-technique is away from the strength and a linebacker walks up strong.', odd: 'A nose on the center with two 4i ends: built to stop inside runs.', bear: 'The center and both guards are covered: nobody can climb to the linebackers.' }[front], freeze: 0.08, cam: 'all22' }; }
      const n = boxCount(S), o = [n - 1, n, n + 1, n + 2].map(String); return { S, q: 'How many defenders are in the box?', opts: o, a: 1, why: `${n} defenders within about 5 yards of the ball, inside the tight ends. Against 12 personnel you have 7 blockers${n > 7 ? ', so they have the numbers: throw it' : n < 7 ? ', so you have the numbers: run it' : ''}.`, freeze: 0.08, cam: 'all22' }; },
    pressure: () => { const pres = pick(['none', 'fire', 'all', 'sim']), cov = pres === 'all' ? 'c1' : pres === 'fire' ? 'c3' : pick(['c3', 'c4']);
      const S = sceneFrom(stubG(), fakeE({ pers: '11', form: 'doubles', concept: 'curlflat' }, { pkg: 'nickel', front: pick(['over', 'under']), cov, pres }));
      const o = ['Four-man rush', 'Five-man fire zone', 'Six or more: all-out', 'Simulated pressure (four, a linebacker swaps in)'], a = { none: 0, fire: 1, all: 2, sim: 3 }[pres];
      return { S, q: 'Watch who rushes. What pressure is it?', opts: o, a, why: `${S.rush.size} rushers. ${{ none: 'Four linemen, seven in coverage.', fire: 'A linebacker joins the four linemen; three deep, three under behind it.', all: 'Six or more come with man behind: hot throws beat it.', sim: 'A linebacker rushes but a lineman drops: still four, coverage intact.' }[pres]}`, freeze: 0.3, cam: 'all22', shell: true }; },
    routes: () => { const C = ['slant', 'stick', 'mesh', 'smash', 'flood', 'curlflat', 'dagger', 'fourverts', 'ycross', 'postwheel'].filter((c) => A && A.CON[c]); const c = pick(C);
      const S = sceneFrom(stubG(), fakeE({ pers: '11', form: c === 'flood' || c === 'ycross' ? 'trips' : 'doubles', concept: c }, { cov: pick(['c1', 'c2', 'c3', 'c4']) }));
      if (Math.random() < 0.55) { const o = shuffle([c, ...shuffle(C.filter((x) => x !== c)).slice(0, 3)]); return { S, q: 'Which pass concept is this?', opts: o.map((x) => A.CON[x].label), a: o.indexOf(c), why: `${A.CON[c].label}: it beats ${A.CON[c].beats}.`, freeze: 0.62, cam: 'sky', routes: true, full: true }; }
      const m = A.CON[c].mat, K = ['c1', 'c2', 'c3', 'c4'], best = K.slice().sort((x, y) => m[y] - m[x]); if (m[best[0]] === m[best[1]]) return GEN.routes();
      return { S, q: `This is ${A.CON[c].label}. Which coverage does it beat best?`, opts: K.map((k) => COVL[k]), a: K.indexOf(best[0]), why: `${A.CON[c].label} beats ${A.CON[c].beats}; it struggles against ${A.CON[c].fails}.`, freeze: 0.62, cam: 'sky', routes: true, full: true }; },
    runs: () => { const C = ['iz', 'oz', 'power', 'draw'], c = pick(C), f = pick(['over', 'under', 'odd']);
      const S = sceneFrom(stubG(), fakeE({ pers: '12', form: pick(['ace', 'pro', 'pistol']), concept: c }, { pkg: 'base', front: f, cov: 'c3' }, { yards: 4 }));
      if (Math.random() < 0.6 || !A.CON[c].front) return { S, q: 'Watch the back and the line. Which run is it?', opts: C.map((x) => A.CON[x].label), a: C.indexOf(c), why: { iz: 'Inside zone: the back presses the A/B gap and cuts off the first down lineman.', oz: 'Outside zone: everyone reaches to the sideline and the back presses the edge.', power: 'Power: a downhill hit off tackle behind a lead blocker.', draw: 'Draw: the QB shows pass, then hands it up the middle late.' }[c], freeze: 0.55, cam: 'all22', routes: true, full: true };
      const fr = A.CON[c].front, o = Object.keys(FRL), worst = o.slice().sort((x, y) => (fr[x] || 0) - (fr[y] || 0)); if ((fr[worst[0]] || 0) === (fr[worst[1]] || 0)) return GEN.runs();
      return { S, q: `${A.CON[c].label}: which front gives it the most trouble?`, opts: o.map((k) => FRL[k]), a: o.indexOf(worst[0]), why: `${A.CON[c].label} beats ${A.CON[c].beats}; it struggles against ${A.CON[c].fails}.`, freeze: 0.55, cam: 'all22', routes: true, full: true }; },
    disguise: () => { const cov = pick(['c3', 'c1', 'c2', 'c4']), disg = Math.random() < 0.6, shown = disg ? (HI[cov] <= 1 ? pick(['c2', 'c4']) : pick(['c3', 'c1'])) : cov;
      const S = sceneFrom(stubG(), fakeE({ pers: '11', form: 'doubles', concept: 'dagger' }, { cov }), { shown, tell: disg });
      const hs = HI[shown]; const o = hs >= 2 ? ['It holds: two-high', 'They spin to single-high'] : ['It holds: single-high', 'They roll to two-high'];
      return { S, q: `They show ${hs >= 2 ? 'two-high' : 'single-high'}. Will it hold or rotate at the snap?`, opts: o, a: disg ? 1 : 0, why: disg ? 'It rotated. Look again at the safety who was shallower and cheating: that was the tell.' : 'It held: both safeties were at matching, honest depths.', freeze: 0.1, cam: 'all22' }; },
  };
  function iqHub() {
    const sc = iqGet(), n = LORDER.filter(passed).length, st = LS.get('nniReadStats', { O: { n: 0, ok: 0 }, D: { n: 0, ok: 0 } });
    const M = modal('🎓 Football IQ', { cam: 'all22' });
    const S0 = (() => { const x = LESSONS.shells.ex(); return sceneFrom(stubG(), fakeE(x.oc, x.dc)); })(); M.V.set(S0); M.V.shell = true; M.toggles(); setTimeout(() => M.V.play(-PRE), 200);
    const rd = (k) => (st[k].n ? `${Math.round(st[k].ok / st[k].n * 100)}% of ${st[k].n}` : '—');
    M.info(`<p>Six short lessons on the tactics coaches teach, each with 3D examples from the sim and a 6-question quiz. Pass a lesson (5 of 6) to unlock a coaching perk in your games${dynS() ? ' and earn Coach XP in your dynasty' : ''}.</p>
      <p class="hint">${n} of 6 passed · Game reads: offense ${rd('O')}, defense ${rd('D')}</p>
      <div class="l3-lessons">${LORDER.map((k, i) => { const L = LESSONS[k], s = sc[k]; return `<button class="l3-les${passed(k) ? ' done' : ''}" data-les="${k}"><span>${L.ic}</span><b>${i + 1}. ${esc(L.t)}</b><i>${passed(k) ? '✅ ' + esc(L.perk[0]) + ' unlocked' : s != null ? `Best ${Math.round(s * 6)}/6` : 'Not started'}</i></button>`; }).join('')}</div>
      ${PRIV() ? '<p class="hint">🎞️ See every lesson on real snaps: <a href="film.html">open the Film Room</a> (Defense mode → 🧠 Read the D).</p>' : ''}`);
    M.foot('');
    M.el.querySelectorAll('[data-les]').forEach((b) => { b.onclick = () => lesson(b.dataset.les); });
  }
  function lesson(k) {
    const L = LESSONS[k], M = modal(`${L.ic} ${L.t}`, { cam: 'all22' }); const x = L.ex();
    const S = sceneFrom(stubG(), fakeE(x.oc, x.dc), { shown: x.shown, tell: x.tell }); M.V.set(S); M.V.shell = true; M.V.routes = k === 'routes' || k === 'runs'; M.V.labels = 2; M.toggles();
    setTimeout(() => M.V.play(-PRE), 200); M.hud(`<span>Example: ${esc(A ? A.CON[x.oc.concept].label : '')} vs ${esc(A ? A.COV[x.dc.cov].long : '')}</span>`);
    M.info(`${L.body.map((p) => `<p>${md(p)}</p>`).join('')}<p class="l3-perk">🔓 Pass to unlock: <b>${esc(L.perk[0])}</b>. ${esc(L.perk[1])}</p>${PRIV() ? '<p class="hint">🎞️ Real snaps: <a href="film.html">Film Room</a>.</p>' : ''}`);
    M.foot(`<div class="l3-nav"><button class="btn" data-back="1">◀ All lessons</button><button class="btn primary" data-quiz="${k}">📝 Take the quiz (6)</button></div>`);
    M.el.querySelector('[data-back]').onclick = iqHub; M.el.querySelector('[data-quiz]').onclick = () => quiz(k);
  }
  function quiz(k) {
    const L = LESSONS[k], Q = { i: 0, s: 0, n: 6 }; const M = modal(`📝 ${L.t} quiz`, { cam: 'all22' });
    const nextQ = () => {
      if (Q.i >= Q.n) return finish();
      let it = null; for (let j = 0; j < 6 && !it; j++) { try { it = GEN[k](); } catch (err) { console.error(err); } if (it && !it.S) it = null; }
      if (!it) return finish();
      M.locked = true; M.V.set(it.S); M.V.mode = it.cam || 'all22'; M.el.querySelectorAll('[data-cam]').forEach((b) => b.classList.toggle('on', b.dataset.cam === M.V.mode)); M.V.shell = !!it.shell; M.V.routes = !!it.routes; M.V.full = !!it.full; M.V.labels = 2; M.V.hide = true; M.toggles();
      M.hud(`<span>Question ${Q.i + 1} of ${Q.n}</span><span class="l3-grade">${Q.s} right</span>`);
      const f = it.freeze * DUR; M.info(''); M.foot('');
      const ask = () => { M.V.hide = true; M.V.draw();
        const q = M.q(`<p><b>${esc(it.q)}</b></p><div class="l3-opts">${it.opts.map((o, i) => `<button class="btn" data-qa="${i}">${esc(o)}</button>`).join('')}</div>`);
        q.querySelectorAll('[data-qa]').forEach((b) => { b.onclick = () => { const ok = +b.dataset.qa === it.a; if (ok) Q.s++; Q.i++;
          q.innerHTML = `<p class="l3-read ${ok ? 'ok' : 'bad'}">${ok ? '✅ Right.' : `❌ It's ${esc(it.opts[it.a])}.`} ${esc(it.why)}</p><div class="l3-opts"><button class="btn primary" data-nq="1">${Q.i >= Q.n ? 'See your score' : 'Next question ▶'}</button></div>`;
          M.locked = false; M.V.hide = false; M.V.shell = true; M.toggles(); M.V.play(); q.querySelector('[data-nq]').onclick = () => { M.V.pause(); M.q(''); nextQ(); }; }; }); };
      if (it.freeze < T0) { M.V.seek(f); ask(); } else { M.V.play(-0.4); M.V.freeze = f; M.V.onFreeze = ask; M.q('<p class="hint">Watch…</p>'); }
    };
    const finish = () => {
      M.locked = false; M.q(''); const sc = Q.s / Q.n, best = iqGet(), was = best[k] || 0, first = sc >= 0.8 && was < 0.8;
      best[k] = Math.max(was, sc); LS.set('nniIQ', best);
      let xp = '';
      const S = dynS(); if (S && sc >= 0.8) { S.iq = S.iq || {}; if (!S.iq[k]) { S.iq[k] = 1; const n = 150; try { window.NNIDynasty.cxAdd(n, `Football IQ: ${L.t}`); xp = ` +${n} Coach XP in your dynasty.`; } catch (e) { } } }
      M.hud(`<span>${L.t}</span><span class="l3-grade">${Q.s}/${Q.n}</span>`);
      M.info(`<p class="l3-res">${Q.s} of ${Q.n} right.</p><p>${sc >= 0.8 ? `✅ Passed. ${first ? `🔓 <b>${esc(L.perk[0])}</b> unlocked: ${esc(L.perk[1])}` : `${esc(L.perk[0])} is unlocked.`}${xp}` : 'You need 5 of 6 to pass. Rewatch the lesson and try again: every quiz is new plays.'}</p>`);
      M.foot(`<div class="l3-nav"><button class="btn" data-back="1">◀ All lessons</button><button class="btn" data-les="${k}">📖 Lesson</button><button class="btn primary" data-quiz="${k}">🔁 New quiz</button></div>`);
      M.el.querySelector('[data-back]').onclick = iqHub; M.el.querySelector('[data-les]').onclick = () => lesson(k); M.el.querySelector('[data-quiz]').onclick = () => quiz(k);
    };
    nextQ();
  }
  const dynS = () => { try { const S = window.NNIDynasty && window.NNIDynasty.state && window.NNIDynasty.state(); return S && S.team ? S : null; } catch (e) { return null; } };
  function coachCard(S) {
    const n = LORDER.filter(passed).length, got = S && S.iq ? Object.keys(S.iq).length : 0;
    return `<div class="bc-card"><div class="bc-cht"><b>🎓 FOOTBALL IQ</b><span>${n} of 6 lessons passed</span></div><p class="hint" style="margin:4px 0">Short lessons on shells, fronts, pressures, route and run concepts, and disguise, with 3D examples and quizzes. Each lesson you pass unlocks a coaching perk in your games and earns 150 Coach XP once per dynasty (${got} of 6 earned here).</p><button class="btn primary" data-iqhub="1" style="width:100%">🎓 Open Football IQ</button></div>`;
  }

  // ======================================================================== 📋 Dynasty game-week plan (Phase 4)
  const BK = [['e', '1st & 10'], ['l', '2nd & long'], ['s', 'Short yardage'], ['m', '3rd & medium'], ['L', '3rd & long'], ['rz', 'Red zone']];
  const RADJ = { e: 0, l: -0.12, s: 0.25, m: -0.14, L: -0.3, rz: 0.08 };
  const PCL = { quick: 'Quick game', mid: 'Intermediate', deep: 'Deep shots', pa: 'Play action', screen: 'Screens', rpo: 'RPOs' };
  const top = (o) => { const e = Object.entries(o || {}).sort((a, b) => b[1] - a[1]); return e.length ? e[0] : null; };
  function tendencies(opp) {
    const T = D.teams[opp]; if (!T || !A) return null;
    const st = E.styleKey(T, D.nat), P = window.__TEND__ && window.__TEND__[opp];
    return BK.map(([b, lab]) => {
      const pr = A.profile({ name: opp, style: st }, b), dp = A.dprofile({ name: opp }, b);
      const run = pr && pr.run != null ? pr.run : clamp((T.run_share || 0.5) + RADJ[b], 0.08, 0.92);
      const rc = top(pr && pr.runc), pc = top(pr && pr.passc), pe = top(pr && pr.pers), cv = top(dp && dp.cov);
      return { b, lab, run, rc: rc && rc[0], pc: pc && pc[0], pers: pe && pe[0], cov: cv && cv[0], covP: cv && cv[1], blitz: dp ? dp.blitz : null, src: P ? 'pff' : 'sim' };
    });
  }
  const covToDef = (cov, bl) => (bl >= 0.4 || cov === 'c0' ? 'blitz' : HI[cov] >= 2 ? 'cover2' : cov === 'c1' ? 'run_stop' : 'base');
  const SLOTS = [['op', 'Openers (1st & 10)', 'e', 'o'], ['o3', '3rd & medium', 'm', 'o'], ['oL', '3rd & long', 'L', 'o'], ['orz', 'Red zone', 'rz', 'o'], ['o2', 'Two-minute', 'L', 'o'], ['d1', 'Defense: 1st & 10', 'e', 'd'], ['d3', 'Defense: 3rd down', 'L', 'd'], ['drz', 'Defense: red zone', 'rz', 'd']];
  function bestFor(slot, tn) {
    const r = tn.find((x) => x.b === slot[2]); if (!r || !E) return null;
    if (slot[3] === 'o') { const dk = covToDef(r.cov, r.blitz); const fake = { togo: slot[2] === 'rz' ? 6 : slot[2] === 'm' ? 5 : 10, ball: slot[2] === 'rz' ? 88 : 40 }; return bestVs(fake, dk, '__') || 'medium_pass'; }
    return r.run >= 0.6 ? 'run_stop' : r.run <= 0.3 ? (slot[2] === 'L' ? 'cover2' : 'blitz') : 'base';
  }
  const gwKey = (S, opp) => `${S.year}|${S.phase}|${S.wi}|${opp}`;
  function gwOf(S, opp) { if (!S || !opp) return null; if (!S.gw || S.gw.k !== gwKey(S, opp)) { const prev = S.gw; S.gw = { k: gwKey(S, opp), sheet: {}, split: prev && prev.split ? prev.split : { film: 34, inst: 33, cond: 33 } }; } return S.gw; }
  const instCap = (G) => 3 + Math.floor((G.split.inst || 0) / 20);
  function sheetScore(G, tn) { let s = 0; for (const sl of SLOTS) { const v = G.sheet[sl[0]]; if (!v) continue; const b = bestFor(sl, tn); s += v === b ? 1 : 0; } return s; }
  // 🤖 staff handles game-week prep: fills the call sheet (they find the best counter about 2 times in 3), keeps a
  // balanced practice split and takes the film quiz (5-6 of 8 most weeks). Doing it yourself can earn more.
  function ensureAuto(S, opp) {
    if (!S || !opp || !S.gwAuto || !A || !E) return;
    const G = gwOf(S, opp); if (G.auto) return; G.auto = 1;
    const tn = tendencies(opp); if (!tn) return;
    const cap = instCap(G); let n = 0;
    for (const sl of SLOTS) { if (n >= cap) break; if (G.sheet[sl[0]]) { n++; continue; }
      const L = sl[3] === 'o' ? Object.keys(GROUP).filter((k) => k !== 'qb_sneak') : Object.keys(BDEF);
      G.sheet[sl[0]] = Math.random() < 0.66 ? bestFor(sl, tn) || pick(L) : pick(L); n++; }
    const pk = `${S.year}|${S.phase}|${S.wi}|${S.post && S.post.rounds ? S.post.rounds.length : 0}|${opp}`;
    if (!(S.prep && S.prep.k === pk)) { const sc = 4 + Math.floor(Math.random() * 3); S.prep = { k: pk, s: sc, n: 8, staff: 1 }; (S.news || []).unshift(`🤖 Your staff prepped for ${opp}: ${sc}/8 on the film quiz and a call sheet with ${sheetScore(G, tn)} counter${sheetScore(G, tn) === 1 ? '' : 's'}.`); }
  }
  // 🎞️ Film Room tendency test on this opponent (private site, same device): 6+/10 in the last 10 days = film study
  function filmAdj(opp) { const T = LS.get('nniFilmTend', {})[opp]; if (!T || T.n < 10 || T.s < 6 || Date.now() - (T.at || 0) > 10 * 864e5) return 0; return Math.min(0.25, (T.s / T.n - 0.4) * 0.5); }
  function dynAdj(S, opp) { try { ensureAuto(S, opp); if (!S || !opp || !S.gw || S.gw.k !== gwKey(S, opp)) return 0; const tn = tendencies(opp); if (!tn) return 0; return Math.min(0.5, 0.1 * sheetScore(S.gw, tn)) + filmAdj(opp); } catch (e) { return 0; } }
  const pct = (x) => Math.round(x * 100) + '%';
  function gwCard(S, opp) {
    if (!S || !opp || !A || !E) return ''; const tn = tendencies(opp); if (!tn) return '';
    ensureAuto(S, opp); const G = gwOf(S, opp), cap = instCap(G), used = SLOTS.filter((s) => G.sheet[s[0]]).length, sc = sheetScore(G, tn), adj = Math.min(0.5, 0.1 * sc);
    const src = tn[0].src === 'pff' ? 'from PFF charting' : 'how their staff calls it in the sim, from their season numbers and style';
    const rows = tn.map((r) => `<tr><td>${esc(r.lab)}</td><td>${pct(r.run)}</td><td>${esc(r.rc && A.CON[r.rc] ? A.CON[r.rc].label : r.rc || '—')}${r.pc ? ' · ' + esc(PCL[r.pc] || r.pc) : ''}</td><td>${esc(r.cov && A.COV[r.cov] ? A.COV[r.cov].label : '—')}${r.covP ? ' ' + pct(r.covP) : ''}</td><td>${r.blitz != null ? pct(r.blitz) : '—'}</td></tr>`).join('');
    const opt = (sl) => { const L = sl[3] === 'o' ? Object.keys(GROUP).filter((k) => k !== 'qb_sneak' || sl[2] === 's') : Object.keys(BDEF); const v = G.sheet[sl[0]] || '', lock = !v && used >= cap;
      return `<label class="gw-sl"><span>${esc(sl[1])}</span><select data-gws="${sl[0]}"${lock ? ' disabled title="Install more in practice to add calls"' : ''}><option value="">—</option>${L.map((k) => `<option value="${k}"${v === k ? ' selected' : ''}>${esc(sl[3] === 'o' ? E.OFF_PLAYS[k].label : E.DEF_CALLS[k].label)}</option>`).join('')}</select>${v ? (v === bestFor(sl, tn) ? ' <i title="Counters their tendency">✅</i>' : ' <i title="Not the best counter to their tendency">·</i>') : ''}</label>`; };
    const sp = G.split, film = sp.film, asg = Math.round(60 + film * 0.4);
    return `<div class="dp-card gw-card"><div class="gw-top"><b>📋 Game plan: ${esc(opp)}</b><button class="l3-chip${S.gwAuto ? ' on' : ''}" data-gwauto="1">🤖 Staff handles prep: ${S.gwAuto ? 'on' : 'off'}</button></div>
      ${S.gwAuto ? `<p class="hint" style="margin:4px 0">Your staff fills the call sheet, sets practice and takes the film quiz every week. They're solid, not perfect: about 2 of 3 calls counter the opponent. Change anything below to override them.</p>` : ''}
      <p class="hint" style="margin:4px 0">Tendencies by situation, ${src}. Build a call sheet that counters them and split practice time. Counters on the sheet add up to <b>+0.5</b> on top of the prep quiz.</p>
      <details class="sec" open><summary>🔎 Scouting report</summary><table class="l3-tbl"><tr><th>Situation</th><th>Run</th><th>Go-to</th><th>Coverage</th><th>Blitz</th></tr>${rows}</table>
      <div class="gw-clips"><button class="btn" data-gwclip="run" data-opp="${esc(opp)}">▶ Their go-to run</button><button class="btn" data-gwclip="pass" data-opp="${esc(opp)}">▶ Their go-to pass</button><button class="btn" data-gwclip="d3" data-opp="${esc(opp)}">▶ Their 3rd-down coverage</button></div>
      ${PRIV() ? `<p class="hint">🎞️ <a href="film.html">Watch their real snaps in the Film Room</a> (🔎 Scout → ${esc(opp)} → 🧠 Tendency test). ${filmAdj(opp) > 0 ? `✅ Your tendency test counts: +${filmAdj(opp).toFixed(2)}.` : '6 of 10 on their tendency test adds up to +0.25.'}</p>` : ''}</details>
      <details class="sec" open><summary>🗒️ Call sheet · ${used}/${cap} installed · ${sc} counter${sc === 1 ? '' : 's'} (+${adj.toFixed(1)})</summary><div class="gw-sheet">${SLOTS.map(opt).join('')}</div><p class="hint">✅ = the call that best counters what they do there. In the game, calling a sheet play in its situation gets the practice reps: +3% yards.</p></details>
      <details class="sec"><summary>🏋️ Practice split</summary>
        ${[['film', '🎞️ Film study', `Assignment ${asg}: fewer busted coverages and blown reads`], ['inst', '🧩 Install', `${cap} calls on the sheet`], ['cond', '🫁 Conditioning', 'Fresher in the 4th quarter']].map(([k, l, d]) => `<label class="gw-rng"><span>${l} <b>${sp[k]}%</b></span><input type="range" min="0" max="100" step="1" value="${sp[k]}" data-gwr="${k}"><i>${d}</i></label>`).join('')}
      </details>
      <p class="hint">${dynAdj(S, opp) > 0 ? `✅ Game plan edge +${dynAdj(S, opp).toFixed(1)} for this game.` : 'No game-plan edge yet: add calls that counter their tendencies.'} <button class="l3-chip" data-iqhub="1">🎓 Football IQ</button></p></div>`;
  }
  function gwClip(kind, opp) {
    const S = dynS(), tn = tendencies(opp); if (!tn) return;
    const r = (b) => tn.find((x) => x.b === b) || tn[0];
    const PFAM = { quick: 'slant', mid: 'curlflat', deep: 'fourverts', pa: 'pa_shot', screen: 'bubble', rpo: 'rpo' };
    const passC = (() => { const pc = r('e').pc; if (pc && PFAM[pc]) return PFAM[pc]; const sk = E.styleKey(D.teams[opp], D.nat); return ({ option: 'pa_boot', power: 'pa_shot', airraid: 'mesh', spread: 'stick', vertical: 'fourverts', balanced: 'curlflat' })[sk] || 'curlflat'; })();
    let oc, dc, oT = opp, dT = S ? S.team : 'You', title, e0 = {};
    if (kind === 'run') { const rc = r('e').rc && A.CON[r('e').rc] ? r('e').rc : 'iz'; oc = { pers: r('e').pers && A.PERS[r('e').pers] ? r('e').pers : '11', form: 'pistol', concept: rc }; dc = { pkg: 'base', front: 'over', cov: 'c3', pres: 'none' }; title = `🔎 ${opp}: ${A.CON[rc].label}`; }
    else if (kind === 'pass') { oc = { pers: '11', form: 'doubles', concept: passC }; dc = { pkg: 'nickel', front: 'over', cov: 'c3', pres: 'none' }; title = `🔎 ${opp}: ${A.CON[passC].label}`; }
    else { const L = r('L'), cov = L.cov || 'c3'; oT = S ? S.team : 'You'; dT = opp; oc = { pers: '11', form: 'trips', concept: 'flood' }; dc = { pkg: 'nickel', front: 'over', cov, pres: L.blitz >= 0.4 ? 'fire' : 'none' }; title = `🔎 ${opp} on 3rd & long: ${A.COV[cov].long}`; e0 = { down: 3, togo: 9 }; }
    const g = stubG(oT, dT), e = fakeE(oc, dc, e0);
    const Sx = sceneFrom(g, e); if (!Sx) return;
    const M = modal(title, { cam: kind === 'd3' ? 'all22' : 'broadcast' }); M.V.set(Sx); M.V.shell = true; M.V.routes = true; M.toggles(); M.hud(hudFor(Sx)); setTimeout(() => M.V.play(-PRE), 200);
    const C = A.CON[oc.concept];
    M.info(`${callsLine(Sx)}<p>${kind === 'd3' ? `On 3rd & long they play ${esc(A.COV[dc.cov].long)} about ${pct(r('L').covP || 0.25)} of the time and blitz ${pct(r('L').blitz || 0.3)}.` : `${esc(C.label)} beats ${esc(C.beats)}; it struggles against ${esc(C.fails)}.`}</p><p class="hint">A sim illustration of their tendency${PRIV() ? '' : ', not real film'}.</p>`);
  }

  // ======================================================================== engine hook: reads, IQ perks and the game plan
  const merge = (a, x) => { if (!x) return a; if (!a) return Object.assign({}, x); const o = Object.assign({}, a); for (const k in x) o[k] = k === 'comp' || k === 'deep' ? (a[k] || 0) + x[k] : (a[k] == null ? 1 : a[k]) * x[k]; return o; };
  const bucketOf = (g) => { const toG = 100 - g.ball; if (toG <= 20) return 'rz'; if (g.togo <= 2 && g.down >= 2) return 's'; if (g.down >= 3) return g.togo >= 7 ? 'L' : 'm'; if (g.down === 2 && g.togo >= 7) return 'l'; return 'e'; };
  const prevBX = globalThis.NNIPRO_BX;
  globalThis.NNIPRO_BX = function (g, play, def) {
    let a = null; if (typeof prevBX === 'function') { try { a = prevBX(g, play, def); } catch (e) { a = null; } }
    try {
      if (!g || g.ko || g.pat || !play || !GROUP[play]) return a;
      const me = g._lrnMe; if (!me || me === 'watch') return a;
      const onO = g.poss === me;
      const R = g._lrnRead; if (R && !R.used && R.side === me && (R.kind === 'O') === onO) { R.used = true; a = merge(a, readFx(R)); }
      for (const k of LORDER) if (passed(k)) { const fx = LESSONS[k].fx; if (fx.vsBlitz && !(onO && def === 'blitz')) continue; const x = onO ? fx.o : fx.d; if (x) a = merge(a, x); }
      const S = dynS(); if (S && g[me] && g[me].name === S.team && S.gw) { const opp = g[other(me)].name; if (S.gw.k === gwKey(S, opp)) {
        const sp = S.gw.split, b = bucketOf(g);
        if (onO) { const sl = SLOTS.find((s) => s[3] === 'o' && s[2] === b && S.gw.sheet[s[0]] === play); if (sl) a = merge(a, { pym: 1.03, rym: 1.03 }); if (g.qtr >= 4) a = merge(a, { pym: 1 + (sp.cond - 33) / 1500, rym: 1 + (sp.cond - 33) / 1500 }); a = merge(a, { intm: 1 - (sp.film - 33) / 600 }); }
        else { a = merge(a, { bigm: 1 - (sp.film - 33) / 450 }); if (g.qtr >= 4) a = merge(a, { pym: 1 - (sp.cond - 33) / 1500, rym: 1 - (sp.cond - 33) / 1500 }); }
      } }
    } catch (e) { console.error(e); }
    return a;
  };

  // ======================================================================== wiring
  document.addEventListener('click', onCallClick, true);
  document.addEventListener('click', (ev) => {
    const t = ev.target; if (!t.closest) return;
    if (t.closest('[data-film]')) { const g = curG(); document.querySelectorAll('.bc-back').forEach((x) => x.remove()); if (g) filmSession(g, curMe()); }
    else if (t.closest('[data-iqhub]') || t.closest('#lrnIQ')) iqHub();
    else if (t.closest('[data-iq]')) lesson(t.closest('[data-iq]').dataset.iq);
    else if (t.closest('[data-gwauto]')) { const S = dynS(); if (S) { S.gwAuto = !S.gwAuto; if (S.gwAuto && S.gw) delete S.gw.auto; persist(); } }
    else if (t.closest('[data-gwclip]')) { const b = t.closest('[data-gwclip]'); gwClip(b.dataset.gwclip, b.dataset.opp); }
  });
  document.addEventListener('change', (ev) => {
    const t = ev.target, S = dynS(); if (!S || !S.gw) return;
    if (t.dataset && t.dataset.gws != null) { S.gw.sheet[t.dataset.gws] = t.value || undefined; if (!t.value) delete S.gw.sheet[t.dataset.gws]; persist(); }
    else if (t.dataset && t.dataset.gwr) { const k = t.dataset.gwr, v = +t.value, sp = S.gw.split; sp[k] = v; const rest = ['film', 'inst', 'cond'].filter((x) => x !== k), left = 100 - v, tot = rest.reduce((s, x) => s + sp[x], 0) || 1; rest.forEach((x, i) => { sp[x] = i ? left - sp[rest[0]] : Math.round(left * sp[x] / tot); }); const cap = instCap(S.gw); const ks = SLOTS.map((s) => s[0]).filter((x) => S.gw.sheet[x]); ks.slice(cap).forEach((x) => delete S.gw.sheet[x]); persist(); }
  });
  function persist() { try { if (window.NNIDynasty.save) window.NNIDynasty.save(); } catch (e) { } try { window.NNIDynasty.render(); } catch (e) { } }
  window.addEventListener('nni:start', (ev) => { const g = ev.detail && ev.detail.g; if (!g) return; ST.g = g; ST.me = (ev.detail && ev.detail.me) || curMe(); g._lrnMe = ST.me; g._reads = []; setTimeout(readBar, 50); const c = $('lrnCard'); if (c) c.remove(); });
  window.addEventListener('nni:after', (ev) => {
    const { g, entry, me } = ev.detail || {}; if (!g) return; ST.g = g; ST.me = me; g._lrnMe = me; readBar();
    const R = g._lrnRead; if (R && R.used && !R.att && entry) { R.att = 1; entry.read = R; (g._reads = g._reads || []).push(R); }
    if (g.over && !g._lrnDone && me && me !== 'watch') { g._lrnDone = 1; setTimeout(() => {
      const fl = $('finalLine'); if (fl && !$('lrnCard')) fl.insertAdjacentHTML('afterend', reportCard(g, me));
      setTimeout(() => { const x = document.querySelector('.bc-back .bc-screen [data-bcx]'); if (x && !document.querySelector('.bc-back [data-film]')) x.insertAdjacentHTML('beforebegin', '<button class="btn" data-film="1" style="width:100%;margin-top:10px">🎬 Film session: the 5 plays that decided it</button>'); }, 400);
      const S = dynS(), G = grade((g._reads || []).filter((r) => !r.staff)); if (S && G && G.n >= 6 && g[me] && g[me].name === S.team && (G.L === 'A' || G.L === 'B')) { try { window.NNIDynasty.cxAdd(G.L === 'A' ? 60 : 30, `Pre-snap reads graded ${G.L} vs ${g[other(me)].name}`); } catch (e) { } }
    }, 700); }
  });
  function boot() { const st = $('start'); if (st && !$('lrnIQ')) st.insertAdjacentHTML('beforebegin', '<button class="btn" id="lrnIQ" style="width:100%;margin-top:6px">🎓 Football IQ: learn to read defenses and offenses</button>'); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  return { open, filmSession, iqHub, lesson, quiz, gwCard, dynAdj, coachCard, sceneFrom, makeViewer, swings, tendencies, LESSONS, GEN, close, readsOn };
})();
window.NNILEARN = NNILEARN;
/*/LEARN*/
