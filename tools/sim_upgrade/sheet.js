/*CALLSHEET*/
// 📋 The No Name Index: the call sheet and the full field for the Game Sim.
// • Full field: all 100 yards with both end zones in team colors, yard numbers and hashes, the line of scrimmage,
//   the line to gain, the drive so far, and both teams lined up (O's and X's) in a formation that fits the down.
// • Call sheet: your calls grouped the way coaches carry them (runs, quick game, shots, specials / front, pressure,
//   coverage), each with how it has worked this game, and the situation across the top.
const NNISHEET = (() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const other = (s) => (s === 'home' ? 'away' : 'home');
  let cur = null;
  const lum = (c) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '')); if (!m) return 0.5; const n = parseInt(m[1], 16); return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; };

  // ---------- 🏟️ full field ----------
  const U = 10; // svg units per yard
  function forms(g) { // [offense spots, defense spots] in yards: x = depth from the ball (+ = downfield), y = across (0 = middle)
    const goal = g.togo >= 100 - g.ball && 100 - g.ball <= 3, long = g.down >= 3 && g.togo >= 7, short = g.togo <= 2;
    const ol = [[-0.6, 0], [-0.8, -1.6], [-0.8, 1.6], [-0.9, -3.2], [-0.9, 3.2]];
    let O, D;
    if (goal || (short && g.down >= 3)) { // heavy: two tight ends, fullback, under center
      O = ol.concat([[-1, 4.9], [-1, -4.9], [-1.4, 0], [-4.2, 0], [-6.6, 0], [-1, 9]]);
      D = [[1, -4], [1, -1.3], [1, 1.3], [1, 4], [1, 6.2], [1, -6.2], [3.2, -2.2], [3.2, 2.2], [2.5, 9], [2.5, -9], [6, 0]];
    } else if (long) { // empty-ish: shotgun, four wide
      O = ol.concat([[-5, 0], [-5.2, 1.9], [-0.8, -21], [-1.5, -14.5], [-1.5, 14.5], [-0.8, 21]]);
      D = [[1, -4.2], [1, -1.4], [1, 1.4], [1, 4.2], [5.5, 0], [7, -21], [7, 21], [6, -14], [6, 14], [14, -9], [14, 9]];
    } else { // 11 personnel, shotgun
      O = ol.concat([[-1, 4.9], [-5, 0], [-5.2, 1.9], [-0.8, -20], [-1.5, -13.5], [-0.8, 19]]);
      D = [[1, -4.2], [1, -1.4], [1, 1.4], [1, 4.2], [5, -2.6], [5, 2.6], [6, -20], [6, 19], [5, -13], [12, -8], [12, 8]];
    }
    return [O, D];
  }
  function fieldSVG(g, me, span) {
    const fav = me === 'home' || me === 'away' ? me : 'home', L = fav, Rt = other(fav);
    const W = 120 * U, H = 53.3 * U, cy = H / 2;
    const ko = !!g.ko, poss = ko ? other(g.ko.kicker || g.poss || fav) : g.poss || fav, off = ko ? (g.ko.kicker || other(poss)) : poss;
    const dir = off === fav ? 1 : -1;
    const ballYd = ko ? (g.ko.from || 35) : g.pat ? 97 : g.ball;
    const X = (yd) => (dir === 1 ? 10 + yd : 110 - yd) * U;
    const los = X(ballYd), toGo = !ko && !g.pat && g.togo < 100 - g.ball ? X(g.ball + g.togo) : null;
    let vx = 0, vw = W; if (span && span < 120) { vw = span * U; const mid = toGo != null ? (los + toGo) / 2 : los; vx = Math.max(0, Math.min(W - vw, mid - vw / 2)); }
    let s = `<svg viewBox="${vx} 0 ${vw} ${H}" class="ff-svg" role="img" aria-label="Field: ${esc(g[off].name)} ball at the ${ballYd < 50 ? 'own ' + ballYd : 'opponent ' + (100 - ballYd)}">`;
    s += `<defs><linearGradient id="ffTurf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f7d3a"/><stop offset="1" stop-color="#245f2d"/></linearGradient></defs>`;
    s += `<rect width="${W}" height="${H}" fill="url(#ffTurf)"/>`;
    for (let y = 10; y < 110; y += 10) s += `<rect x="${y * U}" y="0" width="${5 * U}" height="${H}" fill="#fff" fill-opacity=".035"/>`;
    for (const [side, x0] of [[L, 0], [Rt, 110 * U]]) { const c = g[side].color || '#444'; s += `<rect x="${x0}" y="0" width="${10 * U}" height="${H}" fill="${esc(c)}"/><text x="${x0 + 5 * U}" y="${cy}" transform="rotate(${x0 ? 90 : -90} ${x0 + 5 * U} ${cy})" text-anchor="middle" dominant-baseline="central" font-size="46" font-weight="800" letter-spacing="4" fill="${lum(c) > 0.6 ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.85)'}" font-family="Oswald,Impact,sans-serif">${esc(String(g[side].name).toUpperCase().slice(0, 14))}</text>`; }
    // drive so far
    if (!ko && g.drive && g.drive.side === off && g.drive.start != null) { const a = X(g.drive.start), b = los; s += `<rect class="ff-mv" x="${Math.min(a, b)}" y="0" width="${Math.abs(b - a)}" height="${H}" fill="${esc(g[off].color)}" fill-opacity=".22"/>`; }
    for (let y = 10; y <= 110; y += 5) s += `<line x1="${y * U}" x2="${y * U}" y1="0" y2="${H}" stroke="#fff" stroke-opacity="${y === 10 || y === 110 ? 0.9 : y === 60 ? 0.6 : 0.4}" stroke-width="${y === 10 || y === 110 ? 4 : 2}"/>`;
    for (let y = 11; y < 110; y++) { if (y % 5 === 0) continue; for (const hy of [6, 213, 320, H - 6]) s += `<line x1="${y * U}" x2="${y * U}" y1="${hy - 5}" y2="${hy + 5}" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>`; }
    for (let y = 20; y <= 100; y += 10) { const n = y <= 60 ? y - 10 : 110 - y; s += `<text x="${y * U}" y="${H * 0.13}" text-anchor="middle" dominant-baseline="central" font-size="34" font-weight="700" fill="#fff" fill-opacity=".7" font-family="Oswald,Impact,sans-serif">${n}</text><text x="${y * U}" y="${H * 0.87}" text-anchor="middle" dominant-baseline="central" font-size="34" font-weight="700" fill="#fff" fill-opacity=".7" font-family="Oswald,Impact,sans-serif" transform="rotate(180 ${y * U} ${H * 0.87})">${n}</text>`; }
    // lines: scrimmage (blue), to gain (yellow)
    s += `<line class="ff-mv" x1="${los}" x2="${los}" y1="0" y2="${H}" stroke="#5aa0ff" stroke-width="5"/>`;
    if (toGo != null) s += `<line class="ff-mv" x1="${toGo}" x2="${toGo}" y1="0" y2="${H}" stroke="#ffd400" stroke-width="5"/>`;
    // the two teams, lined up
    const oc = g[off].color || '#ddd', dc = g[other(off)].color || '#888';
    const ring = (c) => (lum(c) > 0.6 ? '#111' : '#fff');
    let pl = '';
    if (ko) {
      for (let i = 0; i < 11; i++) { const y = (i - 5) * 4.6; pl += `<circle cx="${-1 * U}" cy="${y * U}" r="11" fill="${esc(oc)}" stroke="${ring(oc)}" stroke-width="3"/>`; }
      const R = [[10, -18], [10, -9], [10, 0], [10, 9], [10, 18], [16, -12], [16, 0], [16, 12], [24, -6], [24, 6], [40, 0]];
      for (const [x, y] of R) pl += xMark(x, y, dc);
    } else {
      const [O, D] = forms(g);
      for (const [x, y] of D) pl += xMark(x, y, dc);
      for (const [x, y] of O) pl += `<circle cx="${x * U}" cy="${y * U}" r="11.5" fill="${esc(oc)}" stroke="${ring(oc)}" stroke-width="3"/>`;
    }
    pl += `<ellipse cx="${(ko ? -1.6 : 0.4) * U}" cy="0" rx="8" ry="5" fill="#8a4b1c" stroke="#fff" stroke-width="2"/>`;
    s += `<g class="ff-mv ff-team" style="transform:translate(${los}px,${cy}px) scale(${dir},1)">${pl}</g>`;
    // down & distance tag at the line
    const tag = ko ? 'KICKOFF' : g.pat ? 'TRY' : `${['', '1ST', '2ND', '3RD', '4TH'][g.down]} & ${g.togo >= 100 - g.ball ? 'GOAL' : g.togo}`;
    const tx = Math.max(70, Math.min(W - 70, los));
    s += `<g class="ff-mv" style="transform:translate(${tx}px,${H * 0.045}px)"><rect x="-62" y="-2" width="124" height="34" rx="6" fill="#0b1220" fill-opacity=".86"/><text x="0" y="15" text-anchor="middle" dominant-baseline="central" font-size="22" font-weight="800" fill="#ffd400" font-family="Oswald,Impact,sans-serif">${tag}</text></g>`;
    return s + '</svg>';
  }
  function xMark(x, y, c) { const cx = x * U, cy = y * U, d = 8; return `<g stroke="${esc(c)}" stroke-width="5" stroke-linecap="round"><line x1="${cx - d}" y1="${cy - d}" x2="${cx + d}" y2="${cy + d}"/><line x1="${cx - d}" y1="${cy + d}" x2="${cx + d}" y2="${cy - d}"/></g><g stroke="#fff" stroke-opacity=".55" stroke-width="1.5"><line x1="${cx - d}" y1="${cy - d}" x2="${cx + d}" y2="${cy + d}"/><line x1="${cx - d}" y1="${cy + d}" x2="${cx + d}" y2="${cy - d}"/></g>`; }
  function field() {
    if (!cur) return; const f = $('field'); if (!f) return;
    let box = $('ffBox'); if (!box) { box = document.createElement('div'); box.id = 'ffBox'; f.after(box); f.classList.add('hub-gone'); }
    let full = false; try { full = localStorage.getItem('nniFieldFull') === '1'; } catch (e) {}
    const narrow = (box.clientWidth || 400) < 620;
    box.innerHTML = fieldSVG(cur.g, cur.me, narrow && !full ? 62 : 120) + (narrow ? `<button class="ff-zoom" type="button">${full ? '🔍 Zoom in' : '⤢ Full field'}</button>` : '');
    const z = box.querySelector('.ff-zoom'); if (z) z.onclick = () => { try { localStorage.setItem('nniFieldFull', full ? '0' : '1'); } catch (e) {} field(); };
  }

  // ---------- 📋 call sheet ----------
  const GROUPS = {
    o: [['🏃 Runs', '#35d07f', ['inside_run', 'outside_run', 'qb_sneak']], ['⚡ Quick game', '#3ee0ff', ['screen', 'short_pass']], ['🎯 Shots', '#ff6b6b', ['medium_pass', 'deep_pass', 'play_action']], ['🦶 Specials', '#c9b48a', ['punt', 'field_goal', 'pat_kick', 'two_run', 'two_pass']]],
    d: [['🧱 Fronts', '#35d07f', ['base', 'run_stop']], ['🔥 Pressure', '#ff6b6b', ['blitz']], ['🛡️ Coverage', '#3ee0ff', ['cover2', 'prevent']]],
  };
  const succ = (e) => { const y = e.yards || 0; if (/TOUCHDOWN/.test(e.text || '') && e.res !== 'int') return true; if (['int', 'fumble'].includes(e.res)) return false; return e.down === 1 ? y >= 0.4 * e.togo : e.down === 2 ? y >= 0.6 * e.togo : y >= e.togo; };
  function callStats(g, me, attr, key) {
    const L = g.log.filter((e) => e.dd && e.offKey && (attr === 'o' ? e.side === me && e.offKey === key : e.side !== me && e.defKey === key) && e.res && !/^ko_|^pat|^two_|punt|field_goal/.test(e.offKey));
    if (!L.length) return '';
    const n = L.length, ok = L.filter((e) => (attr === 'o' ? succ(e) : !succ(e))).length, y = L.reduce((a, e) => a + (e.res === 'penalty' ? 0 : e.yards || 0), 0);
    const pct = Math.round(100 * ok / n);
    return `<span class="cs-st ${pct >= 55 ? 'good' : pct < 35 ? 'bad' : ''}">${n}× · ${pct}% ${attr === 'o' ? 'success' : 'stops'} · ${(y / n).toFixed(1)} yds</span>`;
  }
  function sheet() {
    if (!cur) return; const box = $('calls'); if (!box || box.querySelector('.cs-grp')) return;
    const btns = [...box.children].filter((b) => b.matches('button, [role=button]'));
    const attr = btns.some((b) => b.dataset.o) ? 'o' : btns.some((b) => b.dataset.d) ? 'd' : null;
    const card = $('callCard'); if (card) card.classList.add('cs-on');
    head();
    if (!attr || btns.length < 3) return;
    const g = cur.g, me = cur.me, used = new Set(), frag = [];
    for (const [lab, col, keys] of GROUPS[attr]) {
      const B = btns.filter((b) => keys.includes(b.dataset[attr]) && !used.has(b)); if (!B.length) continue;
      B.forEach((b) => used.add(b));
      const grp = document.createElement('div'); grp.className = 'cs-grp'; grp.style.setProperty('--cs', col);
      grp.innerHTML = `<div class="cs-gh">${lab}</div><div class="cs-gb"></div>`;
      B.forEach((b) => { if (!b.querySelector('.cs-st')) b.insertAdjacentHTML('beforeend', callStats(g, me, attr, b.dataset[attr])); grp.lastChild.appendChild(b); });
      frag.push(grp);
    }
    const rest = btns.filter((b) => !used.has(b));
    if (rest.length) { const grp = document.createElement('div'); grp.className = 'cs-grp'; grp.style.setProperty('--cs', '#8e9ab8'); grp.innerHTML = '<div class="cs-gh">More</div><div class="cs-gb"></div>'; rest.forEach((b) => grp.lastChild.appendChild(b)); frag.push(grp); }
    box.classList.add('cs-box'); frag.forEach((x) => box.appendChild(x));
  }
  function head() {
    const card = $('callCard'); if (!card || !cur) return; const g = cur.g, me = cur.me;
    let h = $('csHead'); if (!h) { h = document.createElement('div'); h.id = 'csHead'; const sm = card.querySelector('summary'); if (sm) sm.after(h); else card.prepend(h); }
    if (g.over || g.ko) { h.innerHTML = ''; return; }
    const lead = me === 'home' || me === 'away' ? g.score[me] - g.score[other(me)] : null, left = g.qtr <= 4 ? (4 - g.qtr) * 900 + g.clock : 0;
    const chips = [];
    if (g.pat) chips.push('Try');
    else { chips.push(`${['', '1st', '2nd', '3rd', '4th'][g.down]} & ${g.togo >= 100 - g.ball ? 'goal' : g.togo}`); chips.push(g.ball < 50 ? `Own ${g.ball}` : g.ball === 50 ? 'Midfield' : `Opp ${100 - g.ball}`);
      if (g.ball >= 80) chips.push('<b class="rz">🔴 Red zone</b>'); else if (g.ball <= 10) chips.push('<b class="rz">⚠️ Backed up</b>');
      if (g.down >= 3 && g.togo <= 2) chips.push('Short yardage'); else if (g.down >= 3 && g.togo >= 8) chips.push('Long yardage'); }
    chips.push(`${g.qtr <= 4 ? 'Q' + g.qtr : 'OT'} ${Math.floor(g.clock / 60)}:${String(g.clock % 60).padStart(2, '0')}`);
    if (lead != null) chips.push(lead === 0 ? 'Tied' : lead > 0 ? `Up ${lead}` : `Down ${-lead}`);
    if (left <= 120 && g.qtr % 2 === 0 && g.qtr <= 4) chips.push('<b class="rz">⏱️ Two-minute</b>');
    h.innerHTML = '<span class="cs-badge">CALL SHEET</span>' + chips.map((c) => `<span>${c}</span>`).join('');
  }
  function scouting() { // the pre-snap read and the tip fold under the calls
    const card = $('callCard'), rd = $('read'), tp = $('tip'), row = $('auto') && $('auto').closest('.row'); if (!card || !rd || rd.closest('.cs-scout') || !row) return;
    const d = document.createElement('details'); d.className = 'cs-scout'; let open = true; try { open = localStorage.getItem('nniScout') !== '0'; } catch (e) {}
    d.open = open; d.innerHTML = '<summary>👀 Scouting: pre-snap read & coaching point</summary>'; row.after(d); d.appendChild(rd); if (tp) d.appendChild(tp);
    d.addEventListener('toggle', () => { try { localStorage.setItem('nniScout', d.open ? '1' : '0'); } catch (e) {} });
  }
  let mo = null;
  function watch() {
    const box = $('calls'); if (!box || mo) return;
    mo = new MutationObserver(() => { if (!box.querySelector('.cs-grp')) { try { sheet(); } catch (e) { console.error(e); } } });
    mo.observe(box, { childList: true });
  }
  const all = () => { try { scouting(); watch(); sheet(); head(); field(); } catch (e) { console.error(e); } };
  window.addEventListener('nni:start', (ev) => { const d = ev.detail || {}; if (!d.g) return; cur = { g: d.g, me: d.me }; requestAnimationFrame(all); });
  window.addEventListener('nni:after', (ev) => { const d = ev.detail || {}; if (!d.g) return; cur = { g: d.g, me: d.me }; requestAnimationFrame(all); });
  document.addEventListener('click', (ev) => { if (ev.target.closest('[data-fmflip]')) setTimeout(all, 80); });
  return { field, sheet, fieldSVG };
})();
