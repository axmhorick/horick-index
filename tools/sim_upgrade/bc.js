/*BC*/
// 📺 The No Name Index: broadcast presentation for the Game Sim (Dynasty games use it too).
// • Broadcast replay: every snap on a real field (yard lines, numbers, hashes, team-color end zones, blue line of
//   scrimmage, yellow first-down line), seen from a TV camera that follows the ball, with all 22 players in their
//   team's jersey colors and numbers, the ball in flight, a score bug and the result banner. Tracks come from the
//   chalkboard replay (SimReplay.build), so formation, routes, coverage and the tackle are the same.
// • Drive chart: every possession as a bar on the field, colored by team, with how it ended.
// • Halftime and final broadcast screens: score, team-stat bars, leaders and the drive chart.
const NNIBC = (() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const other = (s) => (s === 'home' ? 'away' : 'home');
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, f) => a + (b - a) * f;
  function at(kf, t) { if (!kf.length) return [0, 0]; if (t <= kf[0][0]) return [kf[0][1], kf[0][2]]; for (let i = 1; i < kf.length; i++) { const [t1, x1, y1] = kf[i], [t0, x0, y0] = kf[i - 1]; if (t <= t1) { const f = t1 > t0 ? (t - t0) / (t1 - t0) : 1; return [lerp(x0, x1, f), lerp(y0, y1, f)]; } } const L = kf[kf.length - 1]; return [L[1], L[2]]; }
  function hex(c) { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return [90, 90, 90]; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  const lum = (c) => { const [r, g, b] = hex(c); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  const dist = (a, b) => { const A = hex(a), B = hex(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
  const abbr = (t) => { const s = String(t || '').replace(/\./g, '').trim(); const SP = { 'Ohio St': 'OSU', 'Penn St': 'PSU', 'Texas Tech': 'TTU', 'Boise St': 'BSU', 'N Carolina': 'UNC', 'S Carolina': 'SC', 'Ole Miss': 'MISS', 'Notre Dame': 'ND', 'Oklahoma St': 'OKST', 'Iowa St': 'ISU', 'Kansas St': 'KSU', 'Michigan St': 'MSU', 'Florida St': 'FSU', 'Miss St': 'MSST', 'Arizona St': 'ASU', 'Oregon St': 'ORST', 'Wash St': 'WSU', 'Ga Tech': 'GT', 'Va Tech': 'VT', 'Texas A&M': 'TAMU', 'San Diego St': 'SDSU', 'App St': 'APP', 'Boston Coll': 'BC', 'Wake Forest': 'WAKE', 'West Virginia': 'WVU', 'W Virginia': 'WVU' }; if (SP[s]) return SP[s]; const w = s.split(/\s+/); return (w.length > 1 ? w.map((x) => x[0]).join('') : s.slice(0, 4)).toUpperCase().slice(0, 4); };
  // jerseys: offense wears its color; the defense wears its color unless the two clash, then the road team wears white
  function kits(g, oSide) {
    const dSide = other(oSide), co = g[oSide].color || '#555', cd = g[dSide].color || '#777';
    const clash = dist(co, cd) < 90;
    const road = g.neutral ? 'away' : 'away';
    const kit = (side, c) => (clash && side === road) || lum(c) > 0.86 ? { fill: '#f4f4f0', num: c && lum(c) < 0.86 ? c : '#222', trim: c } : { fill: c, num: lum(c) > 0.55 ? '#111' : '#fff', trim: '#fff' };
    return { o: kit(oSide, co), d: kit(dSide, cd) };
  }
  // jersey numbers from the depth chart for skill players; linemen get plausible numbers
  const OROLE = { Q: 'QB', R: 'RB', F: 'RB', X: 'WR1', Z: 'WR2', H: 'SLOT', Y: 'TE', T: 'TE' };
  function numFor(g, side, id, i, def) {
    const R = (g[side] && g[side].roster) || {};
    const base = id.replace(/b+$/, '');
    let role = def ? null : OROLE[base];
    if (def) { const m = /^(LB2|LB\d?|CB\w*|S2|S|NB|FS|SS|DL\d?|DT\d?|EDGE\d?|DE\d?|N|D\d)$/.exec(base); role = m ? ({ FS: 'S', SS: 'S2', N: 'DT', DE: 'EDGE' }[base] || (R[base] ? base : null)) : null; }
    const p = role && R[role];
    if (p && p.num !== '' && p.num != null) return String(p.num);
    const seed = (id.charCodeAt(0) * 7 + i * 13 + (side === 'home' ? 5 : 11)) % 30;
    return String(def ? [90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 44, 45, 55, 52, 33, 21, 24, 28, 3, 7][seed % 20] : [50, 52, 55, 60, 62, 64, 66, 68, 70, 72, 74, 75, 76, 77, 78, 79][seed % 16]);
  }

  // ---------- 📺 broadcast replay ----------
  const VIEW = 32; // yards across the screen
  function makeScene(g, e, me) {
    if (typeof SimReplay === 'undefined' || !SimReplay.build) return null;
    const B = SimReplay.build(e); if (!B) return null;
    const oSide = e.side, dSide = other(oSide);
    // the viewer's team always attacks left → right; watching, the home team does
    const fav = me === 'home' || me === 'away' ? me : 'home';
    const dir = oSide === fav ? 1 : -1;
    const los = dir === 1 ? 10 + e.ball0 : 110 - e.ball0; // absolute field X (0..120 with end zones)
    const toW = (x, y) => [los + dir * y, 26.65 - dir * x];
    const K = kits(g, oSide);
    const players = [];
    B.O.forEach((p, i) => players.push({ side: 'o', kf: p.kf, num: numFor(g, oSide, p.id, i, false), hot: p === B.carrier || p === B.target, k: K.o, lab: p.lab }));
    B.X.forEach((p, i) => players.push({ side: 'd', kf: p.kf, num: numFor(g, dSide, p.id, i, true), hot: p === B.tk, k: K.d }));
    // ball flight: segments where the ball covers ground fast (a throw, a pitch, a kick) get height
    const ball = B.ball.slice().sort((a, b) => a[0] - b[0]);
    const air = [];
    for (let i = 1; i < ball.length; i++) { const [t0, x0, y0] = ball[i - 1], [t1, x1, y1] = ball[i], d = Math.hypot(x1 - x0, y1 - y0); if (t1 > t0 && d > 5 && d / (t1 - t0) > 45) air.push([t0, t1, d]); }
    const togo = e.togo || 10, fd = e.ball0 + togo;
    return { B, dir, los, toW, players, ball, air, fdX: fd < 100 ? (dir === 1 ? 10 + fd : 110 - fd) : null, oSide, dSide, e, K };
  }
  function crowdTex(g, W, H, dpr) { // the stands behind the far sideline: a crowd in the home colors
    const c = document.createElement('canvas'); c.width = W; c.height = Math.ceil(H); const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a0f1a'); gr.addColorStop(1, '#1b2232'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    const cols = [g.home.color || '#888', '#f2f2f2', g.home.color || '#888', '#3a3f4f', g.away.color || '#777', '#c9b48a'];
    let seed = 7; const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const n = Math.floor(W * H / (14 * dpr * dpr));
    for (let i = 0; i < n; i++) { const y = r() * H, s = (1.2 + 1.6 * (y / H)) * dpr; x.fillStyle = cols[(r() * cols.length) | 0]; x.globalAlpha = 0.35 + 0.5 * (y / H); x.fillRect(r() * W, y, s, s * 1.3); }
    x.globalAlpha = 1; return c;
  }
  function ballAt(S, t) {
    const [x, y] = at(S.ball, t); let h = 0;
    for (const [t0, t1, d] of S.air) if (t >= t0 && t <= t1) { const f = (t - t0) / (t1 - t0); h = Math.sin(Math.PI * f) * Math.min(9, 1.2 + d * 0.22); }
    return [x, y, h];
  }
  function draw(cv, g, S, t, st) {
    const ctx = cv.getContext('2d'), W = cv.width, H = cv.height, dpr = cv._dpr || 1;
    const ppy = W / VIEW;
    const bt = ballAt(S, t), bw = S.toW(bt[0], bt[1]);
    // camera follows the ball, smoothly, kept on the field
    const want = clamp(bw[0] + S.dir * 4, VIEW / 2 - 2, 120 - VIEW / 2 + 2);
    st.cam = st.cam == null ? want : lerp(st.cam, want, 0.12);
    const cam = st.cam;
    // perspective: far sideline at the top, a little narrower
    const top = H * 0.15, bot = H * 0.885;
    const PY = (Y) => { const f = Y / 53.3; return bot - (bot - top) * (f * (1 - 0.1 * f) / 0.9); };
    const SC = (Y) => 1 - 0.24 * (Y / 53.3);
    const P = (X, Y) => [W / 2 + (X - cam) * ppy * SC(Y), PY(Y)];
    // sky/stands strip, turf
    const grd = ctx.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#0b1424'); grd.addColorStop(1, '#05080f'); ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
    const quad = (x0, x1, y0, y1, fill) => { const a = P(x0, y0), b = P(x1, y0), c = P(x1, y1), d = P(x0, y1); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    { const yS = P(cam, 57.3)[1]; if (!st.crowd) st.crowd = crowdTex(g, W, Math.max(8, yS), dpr); const off = ((cam * ppy * 0.76) % W + W) % W; ctx.drawImage(st.crowd, -off, 0); ctx.drawImage(st.crowd, W - off, 0); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, yS - 4 * dpr, W, 4 * dpr); }
    quad(cam - VIEW, cam + VIEW, -4, 57.3, '#2b6b33');
    for (let x = 10; x < 110; x += 5) quad(x, x + 5, 0, 53.3, (x / 5) % 2 ? '#2f7a39' : '#2a6c33');
    // end zones in team colors
    const leftTeam = S.dir === 1 ? S.dSide : S.oSide, rightTeam = other(leftTeam);
    quad(0, 10, 0, 53.3, g[leftTeam].color || '#444'); quad(110, 120, 0, 53.3, g[rightTeam].color || '#444');
    // end-zone names
    for (const [x0, side] of [[5, leftTeam], [115, rightTeam]]) {
      const [cx, cy] = P(x0, 26.65); if (cx < -60 || cx > W + 60) continue;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(x0 < 60 ? -Math.PI / 2 : Math.PI / 2); ctx.fillStyle = lum(g[side].color) > 0.6 ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.85)';
      ctx.font = `800 ${Math.round(ppy * 3.2)}px Oswald, Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(g[side].name).toUpperCase().slice(0, 14), 0, 0); ctx.restore();
    }
    // lines, hashes, numbers
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    const line = (x0, y0, x1, y1, w) => { const a = P(x0, y0), b = P(x1, y1); ctx.lineWidth = w * dpr; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
    line(0, 0, 120, 0, 2); line(0, 53.3, 120, 53.3, 2);
    for (let x = 10; x <= 110; x += 5) line(x, 0, x, 53.3, x === 10 || x === 110 ? 2.2 : 1.2);
    for (let x = 11; x < 110; x++) { if (x % 5 === 0) continue; for (const y of [0.4, 20, 33.3, 52.9]) line(x, y - 0.35, x, y + 0.35, 0.9); }
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let x = 20; x <= 100; x += 10) { const n = x <= 60 ? x - 10 : 110 - x; for (const y of [9, 44.3]) { const [px, py] = P(x, y); if (px < -30 || px > W + 30) continue; ctx.font = `700 ${Math.round(ppy * 1.9 * SC(y))}px Oswald, Impact, sans-serif`; ctx.save(); ctx.translate(px, py); if (y > 26) ctx.rotate(Math.PI); ctx.fillText(String(n), 0, 0); ctx.restore(); } }
    // line of scrimmage (blue) and line to gain (yellow)
    ctx.strokeStyle = 'rgba(80,150,255,.95)'; line(S.los, 0, S.los, 53.3, 2.4);
    if (S.fdX != null) { ctx.strokeStyle = 'rgba(255,214,0,.95)'; line(S.fdX, 0, S.fdX, 53.3, 2.4); }
    // players: shadow, body in jersey color, number; the ball carrier / target and the tackler get a ring
    const R = ppy * 0.78;
    const order = S.players.map((p) => { const [x, y] = at(p.kf, t); const w = S.toW(x, y); return { p, w }; }).sort((a, b) => b.w[1] - a.w[1]);
    for (const { p, w } of order) {
      const [px, py] = P(w[0], w[1]), s = SC(w[1]), r = R * s;
      if (px < -20 || px > W + 20) continue;
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(px + r * 0.35, py + r * 0.55, r * 1.05, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.k.fill; ctx.strokeStyle = p.k.trim; ctx.lineWidth = 1.4 * dpr; ctx.beginPath(); ctx.arc(px, py - r * 0.2, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (p.hot && t > 0.12) { ctx.strokeStyle = p.side === 'o' ? '#ffe066' : '#ff6b6b'; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.arc(px, py - r * 0.2, r + 3 * dpr, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = p.k.num; ctx.font = `800 ${Math.max(7, Math.round(r * 1.05))}px Oswald, Impact, sans-serif`; ctx.fillText(p.num, px, py - r * 0.18);
    }
    // the ball (and its shadow when it's in the air)
    { const [bx, by] = P(bw[0], bw[1]), s = SC(bw[1]), h = bt[2] * ppy * 0.55;
      if (h > 1) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(bx, by, 4 * dpr * s, 2 * dpr * s, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#8a4b1c'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1 * dpr; ctx.beginPath(); ctx.ellipse(bx, by - h - R * 0.2, 4.6 * dpr * s, 2.9 * dpr * s, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    bug(ctx, g, S, W, H, dpr, t);
  }
  // TV score bug + down & distance + result banner after the whistle
  function bug(ctx, g, S, W, H, dpr, t) {
    const e = S.e, h = Math.round(H * 0.09), y = H - h - 5 * dpr, f = Math.round(h * 0.6);
    let x = 6 * dpr;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const box = (txt, bg, col, bold, pad) => { ctx.font = `${bold ? 800 : 600} ${f}px Oswald, Impact, sans-serif`; const w = ctx.measureText(txt).width + (pad || 12) * dpr; ctx.fillStyle = bg; ctx.fillRect(x, y, w, h); ctx.fillStyle = col; ctx.fillText(txt, x + w / 2, y + h / 2 + 1); x += w; return w; };
    const sc = S.score || g.score;
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x - 2 * dpr, y - 2 * dpr, W, h + 4 * dpr);
    for (const side of ['away', 'home']) {
      const c = g[side].color || '#444';
      const x0 = x; box(abbr(g[side].name), c, lum(c) > 0.6 ? '#111' : '#fff', true, 14);
      if (e.side === side) { ctx.fillStyle = '#ffd400'; ctx.fillRect(x0, y + h - 3 * dpr, x - x0, 3 * dpr); } // possession
      box(String(sc[side]), '#0d1626', '#fff', true, 16);
    }
    const q = e.q || g.qtr, clk = Math.max(0, e.clock != null ? e.clock : g.clock);
    box(q > 4 ? 'OT' : `Q${q}  ${Math.floor(clk / 60)}:${String(clk % 60).padStart(2, '0')}`, '#16233b', '#dfe8ff', false, 14);
    const dd = String(e.dd || '').replace(/ at .*/, '').replace('&', '&').toUpperCase();
    if (dd && x < W * 0.8) box(dd, '#ffd400', '#111', true, 14);
    if (t > 0.88 && e.text) { // the result, like the lower third after the whistle
      const msg = String(e.text).replace(/\s+·.*$/, '');
      ctx.font = `700 ${Math.round(f * 0.92)}px Inter, Arial, sans-serif`; const short = msg.length > 64 ? msg.slice(0, 62) + '…' : msg;
      const tw = Math.min(W - 16 * dpr, ctx.measureText(short).width + 24 * dpr), bx = (W - tw) / 2, by = H * 0.05;
      const big = /TOUCHDOWN|INTERCEPT|FUMBLE|SAFETY|BLOCKED|GOOD/.test(msg);
      ctx.globalAlpha = Math.min(1, (t - 0.88) / 0.06);
      ctx.fillStyle = big ? 'rgba(255,212,0,.96)' : 'rgba(10,18,32,.9)'; ctx.fillRect(bx, by, tw, h);
      ctx.fillStyle = big ? '#111' : '#fff'; ctx.fillText(short, W / 2, by + h / 2 + 1); ctx.globalAlpha = 1;
    }
  }
  let RUN = 0;
  function mount(box, g, e, me) {
    const S = makeScene(g, e, me); if (!S) return false;
    S.score = { home: g.score.home, away: g.score.away };
    const wrap = document.createElement('div'); wrap.className = 'bc-wrap';
    wrap.innerHTML = `<canvas class="bc-cv" aria-label="Broadcast replay of the last play"></canvas><div class="bc-ctl"><button class="btn" data-bc="play">▶️ Replay</button><button class="btn" data-bc="slow">🐢 Slow-mo</button><button class="btn" data-bc="board">📋 Chalkboard</button></div>`;
    box.prepend(wrap);
    const cv = wrap.querySelector('canvas');
    const size = () => { const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(280, Math.min(760, wrap.clientWidth || 360)); cv._dpr = dpr; cv.width = Math.round(w * dpr); cv.height = Math.round(w * 0.56 * dpr); cv.style.width = w + 'px'; cv.style.height = Math.round(w * 0.56) + 'px'; };
    size();
    const st = { cam: null };
    const run = (slow) => { const id = ++RUN, dur = (slow ? 7.5 : 3.6) * 1000, t0 = performance.now(); st.cam = null;
      const step = (now) => { if (id !== RUN || !cv.isConnected) return; const t = Math.min(1.02, (now - t0) / dur); draw(cv, g, S, t, st); if (t < 1.02) requestAnimationFrame(step); };
      requestAnimationFrame(step); };
    wrap.addEventListener('click', (ev) => { const b = ev.target.closest('[data-bc]'); if (!b) return; const k = b.dataset.bc;
      if (k === 'play') run(false); else if (k === 'slow') run(true);
      else { const old = box.querySelector('.bc-old'); if (old) { old.classList.toggle('hidden'); b.textContent = old.classList.contains('hidden') ? '📋 Chalkboard' : '📺 Hide chalkboard'; if (!old.classList.contains('hidden')) { const sv = old.querySelector('svg'); if (sv && typeof SimReplay !== 'undefined') try { SimReplay.play(sv.id); } catch (er) {} } } } });
    run(false);
    return true;
  }
  // after each snap: put the broadcast replay above the chalkboard (which stays one tap away)
  function onSnap(g, e, me) {
    const box = $('replay'); if (!box || !e || !e.offKey || !e.side) return;
    if (/^ko_|^pat_|^two_|punt|field_goal/.test(e.offKey) || !($('bcOn') ? $('bcOn').checked : true)) return;
    if (!($('replayOn') && $('replayOn').checked)) return;
    const kids = Array.from(box.children);
    const old = document.createElement('div'); old.className = 'bc-old hidden'; kids.forEach((k) => old.appendChild(k)); box.appendChild(old);
    try { if (!mount(box, g, e, me)) old.classList.remove('hidden'); } catch (err) { console.error(err); old.classList.remove('hidden'); }
  }

  // ---------- 🗺️ drive chart ----------
  function drives(g) {
    const out = []; let cur = null;
    for (const e of g.log) {
      if (!e.offKey || !e.side || /^ko_|^pat_|^two_/.test(e.offKey)) continue;
      if (!cur || cur.side !== e.side || cur.q !== (e.q <= 2 ? 1 : 2) || cur.done) { cur = { side: e.side, start: e.ball0, plays: 0, yards: 0, q: e.q <= 2 ? 1 : 2, res: '', end: e.ball0, qq: e.q }; out.push(cur); }
      cur.plays++; if (!/punt|field_goal/.test(e.offKey)) cur.yards += e.yards || 0; cur.end = clamp(e.ball0 + (/punt|field_goal/.test(e.offKey) ? 0 : (e.yards || 0)), 0, 100);
      const t = e.text || '';
      const r = /TOUCHDOWN/.test(t) && !/return|Returned|returned/.test(t) ? 'TD' : /field goal is GOOD/.test(t) ? 'FG' : /field goal is NO GOOD/.test(t) ? 'Missed FG' : /punt/i.test(e.offKey) || /punts/.test(t) ? 'Punt' : /INTERCEPTED/.test(t) ? 'INT' : /FUMBLE/.test(t) ? 'Fumble' : /Turnover on downs/.test(t) ? 'Downs' : /SAFETY/.test(t) ? 'Safety' : '';
      if (r) { cur.res = r; cur.done = true; if (r === 'TD') cur.end = 100; }
    }
    out.forEach((d, i) => { if (!d.res) d.res = i === out.length - 1 && !g.over ? '…' : d.q === 1 && out[i + 1] && out[i + 1].q === 2 ? 'Half' : 'End'; });
    return out;
  }
  function driveChart(g, max) {
    const D = drives(g); if (!D.length) return '<p class="hint">Drives show up here as the game goes.</p>';
    const L = max ? D.slice(-max) : D, X0 = 44, FW = 250, Wd = X0 + FW + 108, rowH = 18, ez = 12;
    const col = { TD: '#35d07f', FG: '#7fdcff', 'Missed FG': '#ffb347', Punt: '#8e9ab8', INT: '#ff5468', Fumble: '#ff5468', Downs: '#ff9a3d', Safety: '#ff5468' };
    const X = (side, yd) => X0 + ez + (side === 'away' ? yd : 100 - yd) * (FW - 2 * ez) / 100;
    const rows = L.map((d, i) => {
      const c = g[d.side].color || '#666', x0 = X(d.side, d.start), x1 = X(d.side, d.end), y = 6 + i * rowH;
      return `<g><rect x="${Math.min(x0, x1).toFixed(1)}" y="${y}" width="${Math.max(3, Math.abs(x1 - x0)).toFixed(1)}" height="11" rx="3" fill="${c}" stroke="#fff" stroke-opacity=".4"/>
        <text x="4" y="${y + 9}" font-size="9" fill="#cfd8ee" font-weight="700">${esc(abbr(g[d.side].name))}</text>
        <text x="${X0 + FW + 6}" y="${y + 9}" font-size="9" fill="${col[d.res] || '#cfd8ee'}" font-weight="700">${esc(d.res)}</text>
        <text x="${Wd - 2}" y="${y + 9}" font-size="8.5" text-anchor="end" fill="#8e9ab8">${d.plays}p ${d.yards}y</text></g>`;
    }).join('');
    const H = 10 + L.length * rowH;
    let lines = ''; for (let yd = 0; yd <= 100; yd += 10) { const x = X('away', yd); lines += `<line x1="${x}" x2="${x}" y1="0" y2="${H}" stroke="#fff" stroke-opacity="${yd === 0 || yd === 100 ? 0.55 : yd === 50 ? 0.32 : 0.1}"/>`; }
    return `<svg class="bc-dc" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="Drive chart"><rect x="${X0}" y="0" width="${FW}" height="${H}" fill="#1d5a2c"/><rect x="${X0}" y="0" width="${ez}" height="${H}" fill="${g.home.color}" opacity=".55"/><rect x="${X0 + FW - ez}" y="0" width="${ez}" height="${H}" fill="${g.away.color}" opacity=".55"/>${lines}${rows}</svg><p class="hint" style="margin:4px 0 0">${esc(g.away.name)} drives go left → right, ${esc(g.home.name)} right → left. Bars run from where the drive started to where it ended.</p>`;
  }
  function renderChart(g) {
    let card = $('bcDrive');
    if (!card) { const anchor = $('callCard'); if (!anchor) return; card = document.createElement('div'); card.className = 'card'; card.id = 'bcDrive'; card.innerHTML = '<details class="sec"><summary class="h2">🗺️ Drive chart</summary><div id="bcDriveBody"></div></details>'; anchor.parentNode.insertBefore(card, anchor.nextSibling); }
    const b = $('bcDriveBody'); if (b) b.innerHTML = driveChart(g);
  }

  // ---------- halftime & final broadcast screens ----------
  function leaders(g) {
    const P = {};
    for (const e of g.log) {
      if (!e.offRole || !e.side || e.res === 'inc' && !e.qbRole) continue;
      const T = g[e.side], role = e.offRole.split('~')[0], pl = T.roster && T.roster[role];
      const nm = pl ? (e.offRole.endsWith('~b') && pl.b ? pl.b.n : pl.n) : role;
      const k = e.side + '|' + nm, o = (P[k] = P[k] || { side: e.side, n: nm, role, rush: 0, ra: 0, rec: 0, ry: 0, td: 0 });
      if (e.res === 'run' || (e.res === 'fumble' && /Run/.test(e.text))) { o.rush += e.yards || 0; o.ra++; }
      if (e.res === 'comp' || (e.res === 'fumble' && /Complete/.test(e.text))) { o.rec++; o.ry += e.yards || 0; }
      if (/TOUCHDOWN/.test(e.text || '')) o.td++;
    }
    const L = Object.values(P);
    const best = (side, f) => L.filter((x) => x.side === side).sort((a, b) => f(b) - f(a))[0];
    return ['away', 'home'].map((s) => ({ s, rush: best(s, (x) => x.rush), rec: best(s, (x) => x.ry) }));
  }
  function screen(g, kind) {
    const S = g.stats, A = S.away, Hh = S.home;
    const bars = [['Total yards', A.yards, Hh.yards], ['Rushing', A.rushYds, Hh.rushYds], ['Passing', A.passYds, Hh.passYds], ['First downs', A.fd, Hh.fd], ['Comp-Att', A.comp + '-' + A.att, Hh.comp + '-' + Hh.att], ['Turnovers', A.to, Hh.to], ['Sacks taken', A.sacks, Hh.sacks]];
    const row = ([lab, a, h]) => { const na = parseFloat(a), nh = parseFloat(h), tot = (isNaN(na) ? 0 : Math.abs(na)) + (isNaN(nh) ? 0 : Math.abs(nh)) || 1;
      const wa = isNaN(na) ? 50 : (Math.abs(na) / tot) * 100;
      return `<div class="bc-sr"><b>${esc(a)}</b><div class="bc-bar"><i style="width:${wa.toFixed(0)}%;background:${g.away.color}"></i><i style="width:${(100 - wa).toFixed(0)}%;background:${g.home.color}"></i></div><b>${esc(h)}</b><span>${lab}</span></div>`; };
    const LD = leaders(g).map((x) => { const T = g[x.s], parts = []; if (x.rush && x.rush.ra) parts.push(`🏃 ${esc(x.rush.n)} ${x.rush.ra}-${x.rush.rush}`); if (x.rec && x.rec.rec) parts.push(`🙌 ${esc(x.rec.n)} ${x.rec.rec}-${x.rec.ry}`); return `<div class="bc-ld"><span class="bc-tag" style="background:${T.color}">${esc(abbr(T.name))}</span> ${parts.join(' · ') || 'No leaders yet'}</div>`; }).join('');
    const title = kind === 'half' ? 'HALFTIME' : g.ot ? 'FINAL / OT' : 'FINAL';
    const win = g.score.home === g.score.away ? null : g.score.home > g.score.away ? 'home' : 'away';
    return `<div class="bc-screen"><div class="bc-head">${title}</div>
      <div class="bc-score"><div style="--c:${g.away.color}"><span>${esc(g.away.name)}</span><b>${g.score.away}</b></div><div style="--c:${g.home.color}"><span>${esc(g.home.name)}</span><b>${g.score.home}</b></div></div>
      ${kind === 'final' && win ? `<p class="bc-cap">🏆 ${esc(g[win].name)} win${g[win].name.endsWith('s') ? '' : 's'} ${Math.max(g.score.home, g.score.away)}-${Math.min(g.score.home, g.score.away)}.</p>` : ''}
      <div class="bc-stats">${bars.map(row).join('')}</div>
      <div class="bc-h3">Leaders</div>${LD}
      <div class="bc-h3">Drive chart</div>${driveChart(g)}
      <button class="btn primary" data-bcx="1" style="width:100%;margin-top:10px">${kind === 'half' ? '▶️ Start the second half' : '✅ Close'}</button></div>`;
  }
  function overlay(g, kind) {
    const back = document.createElement('div'); back.className = 'bc-back'; back.innerHTML = screen(g, kind);
    back.addEventListener('click', (ev) => { if (ev.target === back || ev.target.closest('[data-bcx]')) back.remove(); });
    document.body.append(back);
  }
  function checkBreaks(g) {
    if (!g._bc) g._bc = {};
    if (!g._bc.half && g.log.some((x) => x.type === 'info' && /^Halftime/.test(x.text || ''))) { g._bc.half = 1; if (!g._bc.quiet && !g.over && g.qtr === 3 && g.clock > 780) overlay(g, 'half'); }
    if (!g._bc.fin && g.over) { g._bc.fin = 1; if (!g._bc.quiet) setTimeout(() => overlay(g, 'final'), 600); }
  }

  window.addEventListener('nni:after', (ev) => { const { g, entry, me } = ev.detail || {}; if (!g) return; try { onSnap(g, entry, me); } catch (e) { console.error(e); } try { renderChart(g); } catch (e) { console.error(e); } try { checkBreaks(g); } catch (e) { console.error(e); } });
  window.addEventListener('nni:start', (ev) => { const g = ev.detail && ev.detail.g; const c = $('bcDriveBody'); if (c) c.innerHTML = ''; if (g) g._bc = {}; });
  return { makeScene, draw, driveChart, drives, screen, overlay, abbr, kits };
})();
/*/BC*/
