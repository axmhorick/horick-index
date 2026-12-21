/*GV*/
// 🎬 The No Name Index: game-day visuals for the Game Sim (Dynasty games use it too). Dec 21, 2026.
// • Momentum meter: who has the game's momentum, from the last several snaps (big plays, stops, turnovers, scores),
//   shown as a tug-of-war bar in team colors under the scoreboard.
// • Live win probability: a sparkline of the whole game so far, with timeouts left for both teams.
// • Big moments: touchdowns, turnovers, safeties, blocked kicks and 4th-down stops get a full-width broadcast banner in
//   the scoring team's colors, plus a buzz on phones that support it.
// • Play art: every call button gets a small coach's drawing of the play (runs, screens, routes, pressure, coverage).
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const other = (s) => (s === 'home' ? 'away' : 'home');
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lum = (c) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '')); if (!m) return 0.5; const n = parseInt(m[1], 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  const reduce = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const pref = (k, d) => { try { const v = localStorage.getItem('nniGv_' + k); return v == null ? d : v === '1'; } catch (e) { return d; } };
  const setPref = (k, v) => { try { localStorage.setItem('nniGv_' + k, v ? '1' : '0'); } catch (e) {} };

  // ---------- what happened on a snap ----------
  const TO_RE = /INTERCEPT|FUMBLE|fumble.*recovered by the defense|turnover on downs|Turnover on downs/i;
  function classify(e) {
    if (!e || !e.text) return null;
    const t = e.text, off = e.side;
    if (!off) return null;
    if (/SAFETY/.test(t)) return { k: 'safety', who: other(off), big: 'SAFETY' };
    if (/BLOCKED/.test(t)) return { k: 'block', who: other(off), big: 'BLOCKED!' };
    if (/INTERCEPT/.test(t)) return { k: 'int', who: other(off), big: /TOUCHDOWN/.test(t) ? 'PICK SIX!' : 'INTERCEPTED!' };
    if (/FUMBLE/.test(t) && !/recovered by the offense|offense recovers|recover(s|ed) (his|their) own/i.test(t)) return { k: 'fum', who: other(off), big: /TOUCHDOWN/.test(t) ? 'SCOOP AND SCORE!' : 'FUMBLE!' };
    if (/TOUCHDOWN/.test(t)) return { k: 'td', who: /return|Returned|returned/.test(t) && /^ko_|punt/.test(e.offKey || '') ? other(off) : off, big: 'TOUCHDOWN!' };
    if (/turnover on downs|Turnover on downs/i.test(t) || (e.down === 4 && !/punt|field_goal|^ko_|^pat|^two_/.test(e.offKey || '') && (e.yards || 0) < (e.togo || 0) && e.res !== 'penalty' && !/first down|FIRST DOWN/.test(t))) return { k: 'stop', who: other(off), big: '4TH-DOWN STOP!' };
    if (/field goal is GOOD/.test(t) && (e.q || 0) >= 4) return { k: 'fg', who: off, big: 'IT\'S GOOD!' };
    return null;
  }
  // momentum points for one snap, from the home team's point of view
  function swing(e) {
    if (!e || !e.side || /^pat_|^two_/.test(e.offKey || '')) return 0;
    const s = e.side === 'home' ? 1 : -1, t = e.text || '', y = e.yards || 0;
    const c = classify(e);
    if (c) return (c.who === 'home' ? 1 : -1) * ({ td: 22, int: 26, fum: 24, safety: 24, block: 22, stop: 20, fg: 8 })[c.k];
    if (/sack|SACK/.test(t)) return -s * 9;
    if (/field goal is GOOD/.test(t)) return s * 6;
    if (/field goal is NO GOOD/.test(t)) return -s * 10;
    if (/punt/i.test(e.offKey || '')) return -s * 2;
    if (e.res === 'penalty') return 0;
    if (y >= 25) return s * 14;
    if (y >= 12) return s * 7;
    if (e.togo && y >= e.togo) return s * 4;
    if (y <= -3) return -s * 5;
    if (y <= 1) return -s * 2;
    return s * 1;
  }
  function momentum(g) {
    let m = 0;
    for (const e of g.log || []) { if (!e.offKey) continue; m = m * 0.82 + swing(e); }
    return clamp(Math.round(m * 1.4), -100, 100);
  }

  // ---------- 📶 momentum + live win probability strip ----------
  function strip(g) {
    let el = $('gvStrip');
    if (!el) { const sit = $('sit'); if (!sit) return; el = document.createElement('div'); el.id = 'gvStrip'; el.className = 'gv-strip'; sit.parentNode.insertBefore(el, sit.nextSibling); }
    const hc = g.home.color || '#3b82f6', ac = g.away.color || '#ef4444';
    const m = momentum(g), tilt = m > 12 ? g.home.name : m < -12 ? g.away.name : null;
    const H = g.wph && g.wph.length ? g.wph : [[0, 0.5]], maxX = Math.max(3600, H[H.length - 1][0] || 0), W = 220, Ht = 34;
    let wpNow = 0.5; try { wpNow = SimEngine.wp(g); } catch (e) { wpNow = H[H.length - 1][1]; }
    const pts = H.map(([x, p]) => `${(x / maxX * W).toFixed(1)},${((1 - p) * Ht).toFixed(1)}`).join(' ');
    const lastX = (H[H.length - 1][0] / maxX * W).toFixed(1);
    const q = [900, 1800, 2700].map((x) => `<line x1="${(x / maxX * W).toFixed(1)}" x2="${(x / maxX * W).toFixed(1)}" y1="0" y2="${Ht}" stroke="currentColor" stroke-opacity=".15"/>`).join('');
    const tos = (side) => { const n = g.timeouts ? g.timeouts[side] : 3; return `<span class="gv-to" title="Timeouts left">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`; };
    const pct = Math.round(wpNow * 100), fav = pct >= 50 ? g.home.name : g.away.name, fp = pct >= 50 ? pct : 100 - pct;
    el.innerHTML = `<div class="gv-row"><span class="gv-lbl">${tos('away')}<b>${esc(g.away.name)}</b></span><span class="gv-k">MOMENTUM</span><span class="gv-lbl r"><b>${esc(g.home.name)}</b>${tos('home')}</span></div>
      <div class="gv-mom" style="--ac:${ac};--hc:${hc}"><i class="gv-mid"></i><i class="gv-knob" style="left:${50 + m / 2}%"></i><span class="gv-fill" style="${m >= 0 ? `left:50%;width:${m / 2}%;background:${hc}` : `left:${50 + m / 2}%;width:${-m / 2}%;background:${ac}`}"></span></div>
      <div class="gv-mt">${tilt ? `🌊 ${esc(tilt)} has the momentum` : 'Momentum: even'}</div>
      <div class="gv-wp"><svg viewBox="0 0 ${W} ${Ht}" preserveAspectRatio="none" aria-label="Win probability so far"><rect x="0" y="0" width="${W}" height="${Ht / 2}" fill="${hc}" opacity=".10"/><rect x="0" y="${Ht / 2}" width="${W}" height="${Ht / 2}" fill="${ac}" opacity=".10"/>${q}<line x1="0" x2="${W}" y1="${Ht / 2}" y2="${Ht / 2}" stroke="currentColor" stroke-opacity=".3" stroke-dasharray="3 3"/><polyline points="${pts}" fill="none" stroke="${lum(hc) > 0.8 ? '#888' : hc}" stroke-width="2" vector-effect="non-scaling-stroke"/><circle cx="${lastX}" cy="${((1 - wpNow) * Ht).toFixed(1)}" r="2.6" fill="${pct >= 50 ? hc : ac}"/></svg>
        <span class="gv-wpn"><b>${fp}%</b><em>${esc(fav)} to win</em></span></div>`;
  }

  // ---------- 💥 big-moment banner ----------
  let lastBan = -1;
  function banner(g, e) {
    const c = classify(e); if (!c) return;
    const idx = (g.log || []).indexOf(e); if (idx === lastBan) return; lastBan = idx;
    if (!pref('ban', true)) return;
    const T = g[c.who] || {}, col = T.color || '#1e407c', fg = lum(col) > 0.62 ? '#111' : '#fff';
    const old = document.querySelector('.gv-ban'); if (old) old.remove();
    const b = document.createElement('div'); b.className = 'gv-ban' + (reduce() ? ' still' : ''); b.setAttribute('role', 'status');
    const ab = (t) => (window.NNIBC && NNIBC.abbr ? NNIBC.abbr(t.name) : t.name);
    const sub = c.k === 'td' || c.k === 'fg' ? `${ab(g.away)} ${g.score.away} – ${g.score.home} ${ab(g.home)}` : c.k === 'stop' ? 'Defense holds' : 'Change of possession';
    b.innerHTML = `<div class="gv-bi" style="--c:${col};--f:${fg}"><span class="gv-bt">${esc(T.name || '')}</span><b>${esc(c.big)}</b><span class="gv-bs">${esc(sub)}</span></div>`;
    b.addEventListener('click', () => b.remove());
    document.body.appendChild(b);
    setTimeout(() => { b.classList.add('out'); setTimeout(() => b.remove(), 400); }, reduce() ? 1400 : 1900);
    if (pref('buzz', true) && navigator.vibrate) try { navigator.vibrate(c.k === 'td' || c.k === 'int' || c.k === 'fum' ? [60, 40, 120] : [80]); } catch (err) {}
  }

  // ---------- ✏️ play art on the call buttons ----------
  // tiny 48x30 chalk drawings: O's on the line at y=20, ball carrier/routes drawn up the field (toward y=0)
  const O = (x, y) => `<circle cx="${x}" cy="${y}" r="2.2"/>`, X = (x, y) => `<path d="M${x - 2} ${y - 2}l4 4M${x + 2} ${y - 2}l-4 4"/>`;
  const LINE = [16, 20, 24, 28, 32].map((x) => O(x, 20)).join('');
  const ar = (d) => `<path d="${d}" fill="none" marker-end="url(#gvA)"/>`;
  const ART = {
    inside_run: LINE + O(24, 27) + ar('M24 25 L24 9'),
    outside_run: LINE + O(24, 27) + ar('M24 25 Q36 24 40 10'),
    qb_sneak: LINE + O(24, 23) + ar('M24 22 L24 12'),
    screen: LINE + O(24, 27) + O(33, 26) + ar('M33 25 Q40 25 42 14') + '<path d="M24 26 L33 26" stroke-dasharray="2 2"/>',
    short_pass: LINE + O(6, 20) + O(42, 20) + O(24, 27) + ar('M6 19 L6 13 L14 13') + ar('M42 19 L42 13 L34 13'),
    medium_pass: LINE + O(6, 20) + O(42, 20) + O(24, 27) + ar('M6 19 L6 7 L16 7') + ar('M42 19 L42 9 L32 4'),
    deep_pass: LINE + O(6, 20) + O(42, 20) + O(24, 27) + ar('M6 19 L6 2') + ar('M42 19 L42 6 L36 1'),
    play_action: LINE + O(24, 27) + O(30, 27) + '<path d="M24 26 L29 26" stroke-dasharray="2 2"/>' + O(6, 20) + ar('M6 19 L10 4 L22 2'),
    punt: LINE + O(24, 29) + ar('M24 27 Q30 4 44 2'),
    field_goal: LINE + O(24, 26) + '<path d="M18 2 L18 6 M30 2 L30 6 M18 6 L30 6"/>' + ar('M24 25 L24 7'),
    ko_deep: O(24, 27) + ar('M24 26 Q30 6 40 2'), ko_squib: O(24, 27) + ar('M24 26 L40 16'), ko_onside: O(24, 27) + ar('M24 26 Q26 20 30 18'),
    pat_kick: LINE + O(24, 26) + '<path d="M18 2 L18 6 M30 2 L30 6 M18 6 L30 6"/>', two_run: LINE + O(24, 27) + ar('M24 25 Q34 22 36 8'), two_pass: LINE + O(42, 20) + O(24, 27) + ar('M42 19 L42 10 L32 8'),
    // defense (X's above the line at y=13; arrows show who rushes or where they drop)
    base: [16, 22, 28, 34].map((x) => X(x, 13)).join('') + X(14, 6) + X(25, 6) + X(36, 6) + X(6, 4) + X(44, 4),
    run_stop: [14, 19, 24, 29, 34].map((x) => X(x, 13)).join('') + X(10, 11) + X(38, 11) + X(24, 7) + ar('M24 9 L24 17'),
    blitz: [16, 22, 28, 34].map((x) => X(x, 13)).join('') + X(10, 8) + X(38, 8) + ar('M10 10 L18 18') + ar('M38 10 L30 18') + X(24, 4),
    cover2: [16, 22, 28, 34].map((x) => X(x, 13)).join('') + X(12, 2) + X(36, 2) + '<path d="M2 4 L22 4 M26 4 L46 4" stroke-opacity=".55"/>' + X(6, 9) + X(42, 9),
    prevent: [20, 28].map((x) => X(x, 13)).join('') + X(6, 3) + X(16, 2) + X(24, 2) + X(32, 2) + X(42, 3) + '<path d="M2 1 L46 1" stroke-opacity=".5"/>',
    ko_return: X(24, 4) + ar('M24 6 L24 24'), ko_kneel: X(24, 4), ko_hands: [10, 17, 24, 31, 38].map((x) => X(x, 8)).join(''),
  };
  function artKey(k) { // concept keys in Pro mode don't match the basic keys: match by words
    if (ART[k]) return k; const s = String(k || '').toLowerCase();
    if (/sneak/.test(s)) return 'qb_sneak'; if (/screen|bubble|swing/.test(s)) return 'screen'; if (/pa_|play.?action|boot|naked/.test(s)) return 'play_action';
    if (/deep|post|go|seam|vert|four|shot|bomb|fade/.test(s)) return 'deep_pass'; if (/dig|cross|curl|flood|drive|smash|mesh|y_?cross|medium|levels|dagger/.test(s)) return 'medium_pass';
    if (/slant|quick|stick|hitch|out|short|rpo|spacing|snag|shallow|pass/.test(s)) return 'short_pass';
    if (/outside|toss|sweep|stretch|zone_?out|jet|option|counter|power_?read/.test(s)) return 'outside_run'; if (/run|zone|power|trap|iso|draw|dive|duo|counter/.test(s)) return 'inside_run';
    if (/blitz|pressure|zero|fire|sim|edge/.test(s)) return 'blitz'; if (/load|box|bear|goal|run/.test(s)) return 'run_stop'; if (/prevent|dime|deep/.test(s)) return 'prevent';
    if (/cover|tampa|quarters|man|two|zone/.test(s)) return 'cover2'; return null;
  }
  const DEFS = '<defs><marker id="gvA" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3L0 6z" fill="currentColor"/></marker></defs>';
  function art(k) { const a = ART[artKey(k)]; if (!a) return ''; return `<svg class="gv-art" viewBox="0 0 48 30" aria-hidden="true">${DEFS}<g fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">${a}</g></svg>`; }
  function decorate() {
    const box = $('calls'); if (!box || !pref('art', true)) return;
    box.querySelectorAll('button[data-o], button[data-d]').forEach((b) => { if (b.querySelector('.gv-art')) return; const k = b.dataset.o || b.dataset.d; const a = art(k); if (a) { b.insertAdjacentHTML('afterbegin', a); b.classList.add('gv-hasart'); } });
  }

  // ---------- ⚙️ toggles (in the Game Sim settings line under the score) ----------
  function toggles() {
    if ($('gvOpts')) return; const st = $('gvStrip'); if (!st) return;
    const d = document.createElement('details'); d.id = 'gvOpts'; d.className = 'gv-opts';
    d.innerHTML = `<summary>🎬 Visuals</summary><label><input type="checkbox" data-gvp="ban" ${pref('ban', true) ? 'checked' : ''}> Big-moment banners</label><label><input type="checkbox" data-gvp="buzz" ${pref('buzz', true) ? 'checked' : ''}> Phone buzz on big plays</label><label><input type="checkbox" data-gvp="art" ${pref('art', true) ? 'checked' : ''}> Play drawings on the call buttons</label>`;
    d.addEventListener('change', (ev) => { const i = ev.target.closest('[data-gvp]'); if (!i) return; setPref(i.dataset.gvp, i.checked); if (i.dataset.gvp === 'art') { if (i.checked) decorate(); else document.querySelectorAll('#calls .gv-art').forEach((x) => x.remove()); } });
    st.appendChild(d);
  }

  let G = null;
  function refresh(g) { if (!g) return; G = g; try { strip(g); toggles(); } catch (e) { console.error(e); } try { decorate(); } catch (e) { console.error(e); } }
  window.addEventListener('nni:start', (ev) => { const g = ev.detail && ev.detail.g; lastBan = -1; const s = $('gvStrip'); if (s) s.innerHTML = ''; setTimeout(() => refresh(g), 50); });
  window.addEventListener('nni:after', (ev) => { const { g, entry } = ev.detail || {}; if (!g) return; refresh(g); try { if (!g._gvQuiet) banner(g, entry); } catch (e) { console.error(e); } });
  // sim-to-end / sim-drive shouldn't fire a dozen banners: quiet while those run
  document.addEventListener('click', (ev) => { if (ev.target.closest('#simAll, #simDrive')) { if (G) G._gvQuiet = 1; setTimeout(() => { if (G) { G._gvQuiet = 0; refresh(G); } }, 1500); } }, true);
  // the call buttons are re-rendered every snap: decorate them as they appear
  const watch = () => { const box = $('calls'); if (!box) return setTimeout(watch, 500); new MutationObserver(() => { try { decorate(); } catch (e) {} }).observe(box, { childList: true }); };
  watch();
  window.NNIGV = { momentum, classify, art, refresh };
})();
/*/GV*/
