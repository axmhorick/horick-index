/*FX*/
// 🌦️ The No Name Index: game-day conditions and broadcast polish for the Game Sim.
// Weather (rain, snow, wind) and kickoff time change how the game plays and how it looks; the crowd fills the
// stands by how big the game is and jumps on the big plays; refs signal, flags fly, the chain gang moves;
// and every replay has an end-zone camera.
const NNIFX = (() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const COLD = new Set(['Wisconsin', 'Minnesota', 'Iowa', 'Iowa St.', 'Michigan', 'Michigan St.', 'Ohio St.', 'Penn St.', 'Nebraska', 'Northwestern', 'Illinois', 'Indiana', 'Purdue', 'Rutgers', 'Boston Coll.', 'Pittsburgh', 'Buffalo', 'Army', 'UConn', 'UMass', 'Kent St.', 'Akron', 'Bowling Green', 'Toledo', 'N. Illinois', 'C. Michigan', 'W. Michigan', 'E. Michigan', 'Ball St.', 'Miami (OH)', 'Ohio', 'Colorado', 'Colorado St.', 'Utah', 'Utah St.', 'Wyoming', 'Air Force', 'Boise St.', 'Washington', 'Washington St.', 'Notre Dame', 'Cincinnati', 'Kansas', 'Kansas St.', 'Navy', 'Maryland', 'West Virginia', 'Temple', 'Louisville', 'Missouri', 'Oregon', 'Oregon St.', 'BYU', 'New Mexico', 'Nevada']);
  const DOME = new Set(['Syracuse', 'UNLV']);
  const WX = {
    clear: { ic: '☀️', n: 'Clear', fx: null },
    rain: { ic: '🌧️', n: 'Rain', fx: { comp: -0.04, deep: -0.03, pym: 0.95, bigm: 0.85, intm: 1.1, fum: 1.6, fg: 0.94, fgLong: 0.96 } },
    snow: { ic: '🌨️', n: 'Snow', fx: { comp: -0.05, deep: -0.04, pym: 0.92, rym: 0.97, bigm: 0.8, intm: 1.1, fum: 1.45, fg: 0.9, fgLong: 0.93 } },
    wind: { ic: '💨', n: 'Wind', fx: { comp: -0.015, deep: -0.07, pym: 0.97, bigm: 0.82, intm: 1.12, fg: 0.95, fgLong: 0.85 } },
  };
  const R = (n) => Math.floor(Math.random() * n);
  function month(g) { try { const D = window.NNIDynasty && window.NNIDynasty.state && window.NNIDynasty.state(); const wk = D && (D.wi != null ? D.wi + 1 : D.week); if (D && wk != null && D.team && (g.home.name === D.team || g.away.name === D.team) && ['regular', 'ccg', 'playoff', 'bowls'].includes(D.phase)) return D.phase !== 'regular' ? 12 : wk <= 4 ? 9 : wk <= 8 ? 10 : wk <= 12 ? 11 : 12; } catch (e) {} return new Date().getMonth() + 1; }
  function pick(g) {
    const selW = ($('fxWx') || {}).value || 'auto', selT = ($('fxTime') || {}).value || 'auto';
    const home = g.home.name, mo = month(g), cold = COLD.has(home), dome = DOME.has(home) && !g.neutral;
    let wx = selW;
    if (wx === 'auto') { const x = Math.random(); wx = dome ? 'clear' : cold && mo >= 11 && x < 0.2 ? 'snow' : x < 0.12 ? 'rain' : x < 0.22 ? 'wind' : 'clear'; }
    if (dome) wx = 'clear';
    const night = selT === 'night' || (selT === 'auto' && Math.random() < (Math.abs(g.home.rating - g.away.rating) < 8 && g.home.rating + g.away.rating > 30 ? 0.65 : 0.35));
    const base = { 9: 78, 10: 64, 11: 52, 12: 44 }[mo] ?? 60, temp = Math.round((cold ? base - 12 : base + 6) - (night ? 7 : 0) + (wx === 'snow' ? -14 : 0) + R(9) - 4);
    const temp2 = wx === 'rain' && temp < 35 ? 35 + R(8) : temp;
    const wind = wx === 'wind' ? 18 + R(12) : 3 + R(9);
    const hype = Math.max(0, Math.min(1, (g.home.rating + g.away.rating + 30) / 75));
    const crowd = dome ? 0.95 : Math.max(0.45, Math.min(1, 0.55 + (g.home.rating + 12) / 50 + (night ? 0.08 : 0) - (wx === 'clear' ? 0 : 0.08)));
    return { wx, night, temp: temp2, wind, crowd, dome, loud: 1 + (night ? 0.12 : 0) + hype * 0.15, hype };
  }
  function cond(g) {
    const F = g._fx; if (!F) return '';
    const W = WX[F.wx];
    return `${F.dome ? '🏟️ Indoors' : `${W.ic} ${W.n}`} · ${F.temp}°F${F.dome ? '' : ` · wind ${F.wind} mph`} · ${F.night ? '🌙 Night game' : '🌤️ Day game'} · ${F.crowd >= 0.92 ? '🔊 Packed house' : F.crowd >= 0.75 ? '👥 Good crowd' : '🪑 Empty seats'}${W.fx ? ` <span class="fx-eff">${F.wx === 'wind' ? 'Deep balls and long kicks suffer' : 'Wet ball: more fumbles, tougher throws and kicks'}</span>` : ''}`;
  }
  function show(g) {
    let d = $('fxCond'); if (!d) { const f = $('field'); if (!f) return; d = document.createElement('div'); d.id = 'fxCond'; f.parentNode.insertBefore(d, f); }
    d.innerHTML = cond(g);
  }
  window.addEventListener('nni:start', (ev) => { const g = ev.detail && ev.detail.g; if (!g) return; g._fx = pick(g); g._wx = WX[g._fx.wx].fx; show(g); });

  // ---------- 📺 broadcast hooks (called from inside the replay's draw) ----------
  const lerp = (a, b, f) => a + (b - a) * f;
  function crowdY(g, S, t, dpr) { // the student section jumps on the big plays
    const txt = (S.e && S.e.text) || '';
    if (t < 0.8 || !/TOUCHDOWN|INTERCEPT|FUMBLE|SAFETY|BLOCKED/.test(txt)) return 0;
    return -Math.abs(Math.sin((t - 0.8) * 28)) * 3 * dpr;
  }
  function referee(ctx, x, y, s, pose, dpr, t) {
    const h = 15 * s * dpr, w = 6 * s * dpr;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(2 * dpr, 0, w, w * 0.35, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111'; ctx.fillRect(-w * 0.45, -h * 0.45, w * 0.35, h * 0.45); ctx.fillRect(w * 0.1, -h * 0.45, w * 0.35, h * 0.45); // legs
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#111' : '#f4f4f4'; ctx.fillRect(-w / 2 + i * w / 6, -h, w / 6 + 0.5, h * 0.55); } // stripes
    ctx.fillStyle = '#e8c19a'; ctx.beginPath(); ctx.arc(0, -h * 1.12, w * 0.32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(-w * 0.34, -h * 1.32, w * 0.68, w * 0.18); // cap
    ctx.strokeStyle = '#f4f4f4'; ctx.lineWidth = 2.2 * s * dpr; ctx.lineCap = 'round';
    const sh = [-w / 2, -h * 0.92], sr = [w / 2, -h * 0.92], arm = (a, b) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
    const wv = Math.sin(t * 40) * w * 0.4;
    if (pose === 'td') { arm(sh, [-w * 0.75, -h * 1.75]); arm(sr, [w * 0.75, -h * 1.75]); }
    else if (pose === 'fd') { arm(sh, [-w * 0.6, -h * 0.5]); arm(sr, [w * 1.9, -h * 0.98]); }
    else if (pose === 'inc') { arm(sh, [w * 0.9 + wv, -h * 0.7]); arm(sr, [-w * 0.9 - wv, -h * 0.7]); }
    else if (pose === 'pen') { arm(sh, [-w * 0.2, -h * 0.62]); arm(sr, [w * 0.2, -h * 0.62]); } // hands on hips while he announces it
    else { arm(sh, [-w * 0.6, -h * 0.45]); arm(sr, [w * 0.6, -h * 0.45]); }
    ctx.restore();
  }
  function after(o) { // o: { ctx, g, S, t, st, P, SC, W, H, dpr, ppy, endW }
    const { ctx, g, S, t, P, W, H, dpr, ppy } = o, F = g._fx || {}, e = S.e || {};
    // 🔗 chain gang on the near sideline
    if (S.fdX != null) {
      for (const [x, c] of [[S.los, '#ff8a1e'], [S.fdX, '#ff8a1e']]) { const [px, py] = P(x, -2.2), [, ty] = P(x, -2.2); if (px < -10 || px > W + 10) continue; ctx.fillStyle = '#333'; ctx.fillRect(px - 1 * dpr, ty - 16 * dpr, 2 * dpr, 16 * dpr); ctx.fillStyle = c; ctx.fillRect(px - 3.5 * dpr, ty - 20 * dpr, 7 * dpr, 6 * dpr); }
      const a = P(S.los, -2.2), b = P(S.fdX, -2.2); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1 * dpr; ctx.setLineDash([2 * dpr, 2 * dpr]); ctx.beginPath(); ctx.moveTo(a[0], a[1] - 12 * dpr); ctx.lineTo(b[0], b[1] - 12 * dpr); ctx.stroke(); ctx.setLineDash([]);
      const [dx, dy] = P(S.los, -3.6); if (dx > -10 && dx < W + 10 && e.down) { ctx.fillStyle = '#ff8a1e'; ctx.fillRect(dx - 6 * dpr, dy - 30 * dpr, 12 * dpr, 11 * dpr); ctx.fillStyle = '#111'; ctx.font = `800 ${9 * dpr}px Oswald, Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(e.down), dx, dy - 24.5 * dpr); ctx.fillStyle = '#333'; ctx.fillRect(dx - 1 * dpr, dy - 19 * dpr, 2 * dpr, 19 * dpr); }
    }
    // 🚩 a flag flies
    if (e.pen && !e.pen.pre && t > 0.3) {
      const f = Math.min(1, (t - 0.3) / 0.25), x0 = S.los - S.dir * 7, y0 = 38, x1 = S.los + S.dir * (2 + (e.pen.after ? 4 : 0)), y1 = 24;
      const [ax, ay] = P(lerp(x0, x1, f), lerp(y0, y1, f)), lift = Math.sin(Math.PI * f) * 26 * dpr;
      ctx.fillStyle = '#ffd400'; ctx.strokeStyle = '#7a6400'; ctx.lineWidth = 1 * dpr; ctx.beginPath(); ctx.ellipse(ax, ay - lift, 4.5 * dpr, 3 * dpr, f * 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (t > 0.88) { const msg = `🚩 FLAG · ${String(e.pen.n).toUpperCase()} · ${String(g[e.pen.foul].name).toUpperCase()}`, h = Math.round(H * 0.075);
        ctx.font = `800 ${Math.round(h * 0.55)}px Oswald, Impact, sans-serif`; const tw = ctx.measureText(msg).width + 20 * dpr, bx = (W - tw) / 2, by = H * 0.05 + h + 8 * dpr;
        ctx.globalAlpha = Math.min(1, (t - 0.88) / 0.06); ctx.fillStyle = '#ffd400'; ctx.fillRect(bx, by, tw, h); ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(msg, W / 2, by + h / 2 + 1); ctx.globalAlpha = 1; }
    }
    // 🦓 the nearest official signals at the whistle
    if (t > 0.84 && o.endW) {
      const txt = e.text || '', res = e.res === 'penalty' ? 'pen' : /TOUCHDOWN/.test(txt) && !/would have been/.test(txt) ? 'td' : e.res === 'inc' ? 'inc' : e.pen ? 'pen' : (e.yards || 0) >= (e.togo || 99) ? 'fd' : '';
      if (res) { const X = o.endW[0] + (res === 'td' ? 0 : -S.dir * 3), Y = res === 'td' ? 46 : 51; const [rx, ry] = P(X, Y); if (rx > -20 && rx < W + 20) referee(ctx, rx, ry, (o.SC ? o.SC(Y) : 0.8) * Math.max(0.7, ppy / (W / 32)) * 0.95, res, dpr, t); }
    }
    // 🌧️ weather and 🌙 lights
    if (F.night) {
      const gr = ctx.createRadialGradient(W / 2, H * 0.55, H * 0.25, W / 2, H * 0.55, W * 0.75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,10,.45)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      for (const lx of [W * 0.12, W * 0.88]) { const lg = ctx.createRadialGradient(lx, H * 0.02, 0, lx, H * 0.02, H * 0.35); lg.addColorStop(0, 'rgba(255,255,235,.55)'); lg.addColorStop(1, 'rgba(255,255,235,0)'); ctx.fillStyle = lg; ctx.fillRect(lx - H * 0.4, 0, H * 0.8, H * 0.4); ctx.fillStyle = '#fffbe6'; ctx.fillRect(lx - 9 * dpr, H * 0.015, 18 * dpr, 4 * dpr); }
    } else if (!F.dome) { ctx.fillStyle = F.wx === 'clear' ? 'rgba(255,236,190,.06)' : 'rgba(160,170,190,.08)'; ctx.fillRect(0, 0, W, H); }
    if (F.wx === 'rain' && !F.dome) {
      ctx.fillStyle = 'rgba(40,50,70,.18)'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(200,215,240,.45)'; ctx.lineWidth = 1 * dpr; ctx.beginPath();
      for (let i = 0; i < 140; i++) { const sx = ((i * 97.3) % W + t * 260 * dpr * ((i % 3) + 1)) % W, sy = ((i * 53.7) % H + t * 900 * dpr * (1 + (i % 4) * 0.2)) % H; ctx.moveTo(sx, sy); ctx.lineTo(sx - 3 * dpr, sy + 11 * dpr); }
      ctx.stroke();
    }
    if (F.wx === 'snow' && !F.dome) {
      ctx.fillStyle = 'rgba(235,240,250,.16)'; ctx.fillRect(0, H * 0.15, W, H); ctx.fillStyle = 'rgba(255,255,255,.85)';
      for (let i = 0; i < 160; i++) { const sx = ((i * 71.9) % W + Math.sin(t * 6 + i) * 8 * dpr + t * 40 * dpr) % W, sy = ((i * 37.1) % H + t * 120 * dpr * (1 + (i % 5) * 0.15)) % H, r = (1 + (i % 3) * 0.6) * dpr; ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill(); }
    }
    if (F.wx === 'wind' && !F.dome) { ctx.strokeStyle = 'rgba(230,240,255,.35)'; ctx.lineWidth = 1.2 * dpr; for (let i = 0; i < 9; i++) { const y = H * (0.2 + i * 0.08), x = ((i * 131 + t * 520 * dpr) % (W + 120 * dpr)) - 60 * dpr; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 20 * dpr, y - 4 * dpr, x + 40 * dpr, y + 4 * dpr, x + 60 * dpr, y); ctx.stroke(); } }
    if (!F.dome && F.wx && F.wx !== 'clear') { const msg = `${WX[F.wx].ic} ${F.temp}°F · ${F.wind} MPH`; ctx.font = `700 ${Math.round(H * 0.045)}px Oswald, Impact, sans-serif`; const tw = ctx.measureText(msg).width + 12 * dpr; ctx.fillStyle = 'rgba(10,18,32,.75)'; ctx.fillRect(W - tw - 6 * dpr, 6 * dpr, tw, H * 0.07); ctx.fillStyle = '#e8eefc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(msg, W - tw / 2 - 6 * dpr, 6 * dpr + H * 0.035); }
  }
  // stands: density from the crowd; night games sit under the lights
  function standsBg(g) { const F = g._fx || {}; return F.night ? ['#04060c', '#121a2a'] : F.dome ? ['#20242e', '#2b303c'] : ['#5b7ea8', '#26364f']; }
  return { pick, cond, crowdY, after, standsBg, density: (g) => (g._fx && g._fx.crowd) || 1, WX };
})();
