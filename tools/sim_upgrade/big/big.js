/*BIG*/
// 🎆 The No Name Index: big-moment scenes for the Game Sim and Dynasty games (Dec 22, 2026).
// Touchdowns, turnovers, safeties and blocked kicks (and your wins) take over the screen for a few seconds: a team-color
// title, the play again in slow motion from field level, the crowd, camera flashes and confetti. Tap to skip.
// Uses the 3D renderer from the learning module (NNILEARN.makeViewer). Turn it off under 🎬 Visuals.
window.NNIBIG = (() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const other = (s) => (s === 'home' ? 'away' : 'home'), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const rgb = (c) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '')); const n = parseInt(m ? m[1] : '334466', 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const lum = (c) => { const [r, g, b] = rgb(c); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const on = () => { try { return localStorage.getItem('nniGv_scene') !== '0'; } catch (e) { return true; } };
  const ab = (t) => (window.NNIBC && NNIBC.abbr ? NNIBC.abbr(t.name) : typeof NNIBC !== 'undefined' ? NNIBC.abbr(t.name) : t.name);
  const strip = (t) => { const d = document.createElement('div'); d.innerHTML = String(t || ''); return d.textContent.replace(/\s+·\s.*$/, '').replace(/\s*(TOUCHDOWN|SAFETY)!?\s*$/, '').trim(); };
  let CUR = null;
  function stop() { const C = CUR; if (!C) return; CUR = null; clearTimeout(C.t1); clearTimeout(C.t2); if (C.V) C.V.pause(); C.el.classList.add('out'); removeEventListener('keydown', C.key, true); setTimeout(() => C.el.remove(), 350); }

  // the crowd (rows of fans, arms up when it's their play), camera flashes and confetti, on one canvas over the replay
  function fx(cv, o) {
    const dpr = Math.min(1.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight, x = cv.getContext('2d'); cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    let seed = 5; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const fans = [], sz = clamp(W / 24, 15, 34), top = H - clamp(H * 0.15, 80, 150);
    for (let row = 0; row < 4; row++) { const s = sz * (0.62 + row * 0.17), y = top + row * (H - top) / 3.4; for (let i = -1; i < W / (s * 1.12) + 1; i++) fans.push({ x: i * s * 1.12 + r() * s * 0.5, y, s, p: r() * 6.28, up: r() < (o.happy ? 0.72 : 0.08), v: 0.8 + r() * 0.5, c: r() < 0.72 ? o.fan : r() < 0.5 ? '#e9ecf4' : mix(o.fan, '#000000', 0.45), row, skin: ['#c98f66', '#8a5a3c', '#e8bd98', '#5f3d28'][Math.floor(r() * 4)] }); }
    const conf = o.confetti ? Array.from({ length: Math.round(clamp(W / 4, 90, 220)) }, () => ({ x: r() * W, y: -r() * H * 1.1 - 20, vx: (r() - 0.5) * 60, vy: 130 + r() * 170, a: r() * 6.28, w: 5 + r() * 6, h: 8 + r() * 8, c: [o.col, o.col, '#ffffff', '#ffd34d', mix(o.col, '#ffffff', 0.4)][Math.floor(r() * 5)], s: 2 + r() * 6 })) : [];
    let t0 = 0, last = 0;
    return function step(ts) {
      if (!CUR || CUR.cv !== cv) return; if (!t0) t0 = last = ts; const t = (ts - t0) / 1000, dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      x.clearRect(0, 0, W, H);
      const sh = x.createLinearGradient(0, top - 90, 0, H); sh.addColorStop(0, 'rgba(3,6,12,0)'); sh.addColorStop(0.55, 'rgba(3,6,12,.75)'); sh.addColorStop(1, 'rgba(3,6,12,.96)'); x.fillStyle = sh; x.fillRect(0, top - 90, W, H - top + 90);
      if (o.happy) for (let i = 0; i < 3; i++) if (Math.random() < 0.16) { const fxx = Math.random() * W, fy = top - 20 + Math.random() * 60, g = x.createRadialGradient(fxx, fy, 0, fxx, fy, 46); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.2, 'rgba(230,240,255,.45)'); g.addColorStop(1, 'rgba(230,240,255,0)'); x.fillStyle = g; x.fillRect(fxx - 46, fy - 46, 92, 92); }
      for (const f of fans) { const j = o.happy ? Math.abs(Math.sin(t * 6.2 * f.v + f.p)) * f.s * 0.42 : Math.sin(t * 1.2 + f.p) * f.s * 0.03, y = f.y - j, s = f.s;
        x.globalAlpha = 0.62 + f.row * 0.12; x.lineCap = 'round';
        if (f.up) { const w = Math.sin(t * 9 * f.v + f.p) * s * 0.12; x.strokeStyle = f.c; x.lineWidth = s * 0.24; x.beginPath(); x.moveTo(f.x - s * 0.36, y + s * 0.62); x.lineTo(f.x - s * 0.5 + w, y - s * 0.12); x.moveTo(f.x + s * 0.36, y + s * 0.62); x.lineTo(f.x + s * 0.5 + w, y - s * 0.12); x.stroke(); x.fillStyle = f.skin; x.beginPath(); x.arc(f.x - s * 0.52 + w, y - s * 0.24, s * 0.12, 0, 7); x.arc(f.x + s * 0.52 + w, y - s * 0.24, s * 0.12, 0, 7); x.fill(); }
        x.fillStyle = f.c; x.beginPath(); x.moveTo(f.x - s * 0.52, y + s * 2.6); x.lineTo(f.x - s * 0.5, y + s * 0.75); x.quadraticCurveTo(f.x - s * 0.46, y + s * 0.42, f.x, y + s * 0.42); x.quadraticCurveTo(f.x + s * 0.46, y + s * 0.42, f.x + s * 0.5, y + s * 0.75); x.lineTo(f.x + s * 0.52, y + s * 2.6); x.fill();
        x.fillStyle = f.skin; x.beginPath(); x.arc(f.x, y + s * 0.16, s * 0.27, 0, 7); x.fill(); x.fillStyle = mix(f.c, '#000000', 0.25); x.beginPath(); x.arc(f.x, y + s * 0.1, s * 0.28, Math.PI, 0); x.fill(); }
      x.globalAlpha = 1;
      if (t > 0.35) for (const c of conf) { c.x += (c.vx + Math.sin(t * 2 + c.a) * 40) * dt; c.y += c.vy * dt; c.a += c.s * dt; if (c.y > H + 20 && t < 4.5) { c.y = -20; c.x = Math.random() * W; } x.save(); x.translate(c.x, c.y); x.rotate(c.a); x.scale(1, Math.cos(c.a * 1.7)); x.fillStyle = c.c; x.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); x.restore(); }
      requestAnimationFrame(step);
    };
  }

  // o: { g, e (the play to show), who, big, line, sub, win }
  function show(o) {
    stop(); const { g, who } = o, T = g[who], col = T.color || '#1e407c', still = calm();
    const paint = lum(col) < 0.1 ? mix(col, '#3a5f9e', 0.28) : col, ink = lum(col) > 0.62 ? '#10131a' : '#fff';
    const el = document.createElement('div'); el.className = 'big' + (still ? ' still' : '') + (o.win ? ' win' : ''); el.setAttribute('role', 'status');
    el.style.setProperty('--c', paint); el.style.setProperty('--d', mix(paint, '#000000', 0.45)); el.style.setProperty('--ink', ink);
    el.innerHTML = `<canvas class="big-3d" aria-hidden="true"></canvas><div class="big-shade"></div><canvas class="big-fx" aria-hidden="true"></canvas><div class="big-wipe"></div>
      <div class="big-ttl"><span>${esc(T.name)}</span><b>${esc(o.big)}</b></div>
      <div class="big-low"><p>${esc(o.line)}</p><div class="big-sc">${['away', 'home'].map((s) => `<span style="--t:${esc(g[s].color || '#345')};--i:${lum(g[s].color) > 0.62 ? '#111' : '#fff'}" class="${s === who && ['td', 'safety', 'win'].includes(o.k) ? 'w' : ''}"><i>${esc(ab(g[s]))}</i><b>${g.score[s]}</b></span>`).join('')}</div></div><button class="big-x" type="button">Tap to skip</button>`;
    document.body.appendChild(el);
    { const b = el.querySelector('.big-ttl b'), w = b.offsetWidth; if (w > innerWidth - 28) el.style.setProperty('--k', ((innerWidth - 28) / w).toFixed(3)); }
    const C = CUR = { el, cv: el.querySelector('.big-fx') }; C.key = (ev) => { if (['Escape', 'Enter', ' '].includes(ev.key)) { ev.preventDefault(); ev.stopPropagation(); stop(); } }; addEventListener('keydown', C.key, true);
    el.addEventListener('click', (ev) => { ev.stopPropagation(); stop(); });
    // the home stands are home fans: they go wild for the home team and sit quietly when the visitors do it
    const happy = o.win ? true : who === 'home' || !!g.neutral;
    let S = null, dur = 2500; const L = window.NNILEARN;
    if (o.e && L && L.makeViewer) try { const e = o.e.res === 'penalty' && o.e.pres ? Object.assign({}, o.e, { res: o.e.pres }) : o.e; S = e.offKey && !/^ko_|^pat_|^two_|punt|field_goal/.test(e.offKey) ? L.sceneFrom(g, e) : null; } catch (err) { S = null; }
    if (S) {
      const V = C.V = L.makeViewer(el.querySelector('.big-3d')), DUR = 4.4, from = DUR * 0.24, rate = 0.8, run = S.tEnd * DUR + 0.5 - from, flip = o.k === 'int' || o.k === 'fum';
      const por = innerWidth < 620; V.orbit.dx = 0; V.orbit.h = 1; V.mode = 'orbit'; V.labels = 1; V.rate = rate; V.resize(); V.set(S);
      // field level: start beside the pocket, swing around to meet the ball carrier (or look over the defense on a takeaway)
      const cam = (c) => { const f = clamp((c - from) / run, 0, 1), q = f * f * (3 - 2 * f); V.orbit.yaw = flip ? 2.5 - q * 1.35 : 1.15 - q * 0.85; V.orbit.pitch = 0.3 - q * 0.13; V.orbit.dist = por ? 17 - q * 9 : 22 - q * 10; };
      cam(from); V.onTick = cam; V.seek(from); C.t1 = setTimeout(() => { if (CUR === C) V.play(from); }, still ? 100 : 950); dur = (still ? 0 : 950) + run / rate * 1000 + 900;
    } else el.classList.add('flat');
    if (!still) requestAnimationFrame(fx(C.cv, { col, fan: happy && !o.win ? g[g.neutral ? who : 'home'].color || '#445' : o.win ? col : g.home.color || '#445', happy, confetti: o.win || o.k === 'td' }));
    requestAnimationFrame(() => el.classList.add('in')); setTimeout(() => el.classList.add('go'), still ? 0 : 950);
    C.t2 = setTimeout(() => { if (CUR === C) stop(); }, dur + (o.win ? 1200 : 0)); return true;
  }
  // the play-by-play line with the players' names (what the page shows under the field), else the plain result
  function told(e) {
    const d = document.getElementById('last'), t = d ? d.textContent.replace(/\s+/g, ' ') : '', i = t.indexOf('#'); let x = i >= 0 ? t.slice(i) : strip(e.text);
    x = x.replace(/\s*(TOUCHDOWN|SAFETY)!*.*$/, '').replace(/\s+·\s.*$/, '').trim(); if (x.length > 120) x = x.slice(0, 117).replace(/\s\S*$/, '') + '…'; return x || strip(e.text);
  }
  function star(g, e) { try { const R = e.offRole.split('~'), q = g[e.side].roster[R[0]], pl = R[1] === 'b' && q.b ? q.b : q; return pl && pl.n ? pl.n + ', ' : ''; } catch (err) { return ''; } }
  const NAME = { td: 'Touchdown', int: 'Intercepted', fum: 'Takeaway', safety: 'Safety' };
  // called by the banner code with what kind of play it was; false = let the small banner handle it
  function moment(g, e, c) {
    if (!on() || !c || g.over || !['td', 'int', 'fum', 'saf', 'safety', 'blk', 'block'].includes(c.k)) return false;
    return show({ g, e, who: c.who, k: c.k, big: String(c.big || NAME[c.k] || '').replace(/!+$/, ''), line: c.k === 'td' ? told(e).replace(/,?\s*(and is |is )?(brought down|tackled|stopped|dragged down|wrapped up)\b.*$/i, '') : told(e) });
  }
  addEventListener('nni:after', (ev) => { const { g, entry, me } = ev.detail || {}; if (!g || !g.over || g._bigWin || !on()) return; g._bigWin = 1; if (g.score.home === g.score.away) return;
    const who = g.score.home > g.score.away ? 'home' : 'away'; if ((me === 'home' || me === 'away') && me !== who) return;   // no party for the other team
    let e = null; try { const L = window.NNILEARN.swings(g, who).filter((x) => x.sw > 0).sort((a, b) => b.sw - a.sw); e = L[0] && L[0].e; } catch (err) {}
    setTimeout(() => { if (!document.getElementById('game').classList.contains('hidden') || window.NNIDynasty) show({ g, e, who, k: 'win', win: true, big: me === who ? 'Victory' : 'Final', line: e ? 'Play of the game: ' + star(g, e) + strip(e.text) : '' }); }, 350); });
  return { moment, show, stop };
})();
/*/BIG*/
