/*FMUI*/
// 📊 The No Name Index: Match centre for the Game Sim (Dynasty games too). Football Manager-style data while you coach:
// live win probability, player-vs-player matchups with ratings, both squads, discipline (every flag), a 4th-down
// analytics bot that grades the calls, and a highlight reel. Penalties you're owed are yours to accept or decline.
const NNIFM = (() => {
  const E = SimEngine, $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const other = (s) => (s === 'home' ? 'away' : 'home');
  const POS = { QB: 'QB', RB: 'RB', WR1: 'WR', WR2: 'WR', SLOT: 'WR', TE: 'TE', EDGE: 'EDGE', EDGE2: 'EDGE', DT: 'DT', DT2: 'DT', LB: 'LB', LB2: 'LB', CB1: 'CB', CB2: 'CB', NB: 'NB', S: 'S', S2: 'S', K: 'K', P: 'P' };
  const OFFK = ['QB', 'RB', 'WR1', 'WR2', 'SLOT', 'TE'], DEFK = ['EDGE', 'EDGE2', 'DT', 'DT2', 'LB', 'LB2', 'CB1', 'CB2', 'NB', 'S', 'S2'], STK = ['K', 'P'];
  const TABS = [['wp', '📈 Win %'], ['mu', '⚔️ Matchups'], ['sq', '📋 Squads'], ['pen', '🚩 Discipline'], ['fd', '🧮 4th downs'], ['hl', '🎬 Highlights']];
  let cur = null;
  const vis = (c) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '')); if (!m) return c || '#8e9ab8'; const n = parseInt(m[1], 16), r = n >> 16, g2 = (n >> 8) & 255, b = n & 255;
    const L = (0.2126 * r + 0.7152 * g2 + 0.0722 * b) / 255; if (L >= 0.28) return c; const k = 0.5, mx = (v) => Math.round(v + (255 - v) * k); return `rgb(${mx(r)},${mx(g2)},${mx(b)})`; }; // dark school colors stay readable on the dark theme
  const pct = (x) => `${Math.round(x * 100)}%`;
  const abbr = (n) => (typeof NNIBC !== 'undefined' && NNIBC.abbr ? NNIBC.abbr(n) : String(n).slice(0, 4).toUpperCase());
  const pl = (T, roleF) => { const [k, b] = String(roleF || '').split('~'), p = T.roster && T.roster[k]; return p ? (b === 'b' ? p.b || p : b === 'c' ? p.t3 || p.b || p : p) : null; };
  const nmOf = (T, roleF) => { const p = pl(T, roleF); return p && p.n ? p.n : 'Reserve ' + (POS[String(roleF).split('~')[0]] || roleF); };
  const rt = (g, side, roleF) => { try { return E.prt(g, side, roleF); } catch (e) { return null; } };
  const rCls = (v) => (v >= 88 ? 'fm-r5' : v >= 80 ? 'fm-r4' : v >= 72 ? 'fm-r3' : v >= 64 ? 'fm-r2' : 'fm-r1');
  const chip = (v) => (v == null ? '' : `<span class="fm-rt ${rCls(v)}">${v}</span>`);

  function ensure() {
    if (!$('fmFlag')) { const c = $('calls'); if (c) { const d = document.createElement('div'); d.id = 'fmFlag'; c.parentNode.insertBefore(d, c); } }
    if (!$('fmCard')) {
      const a = $('callCard'); if (!a) return;
      const d = document.createElement('div'); d.className = 'card'; d.id = 'fmCard';
      d.innerHTML = `<details class="sec" open><summary class="h2">📊 Match centre</summary><div class="fm-tabs" id="fmTabs">${TABS.map(([k, l]) => `<button class="fm-tab" data-fmt="${k}">${l}</button>`).join('')}</div><div id="fmBody"></div></details>`;
      a.parentNode.insertBefore(d, a.nextSibling);
      d.addEventListener('click', (ev) => {
        const t = ev.target.closest('[data-fmt]'); if (t) { cur.tab = t.dataset.fmt; try { localStorage.setItem('nniFmTab', cur.tab); } catch (e) {} body(); return; }
        const h = ev.target.closest('[data-fmh]'); if (h) { playHl(+h.dataset.fmh); return; }
      });
    }
  }

  // ---------- 📈 win probability ----------
  function wpChart(g) {
    const H = g.wph || [[0, E.wp(g)]], ot = g.qtr >= 5 || H.some((x) => x[0] > 3600), maxX = ot ? 4200 : 3600;
    const W = 360, Ht = 150, L = 34, R = 8, T0 = 10, B = 22, iw = W - L - R, ih = Ht - T0 - B;
    const X = (t) => L + Math.min(t, maxX) / maxX * iw, Y = (p) => T0 + (1 - p) * ih;
    const pts = H.map(([t, p]) => `${X(t).toFixed(1)},${Y(p).toFixed(1)}`).join(' ');
    const area = `${X(H[0][0])},${Y(0.5)} ${pts} ${X(H[H.length - 1][0])},${Y(0.5)}`;
    let grid = ''; for (let q = 1; q <= (ot ? 4 : 3); q++) grid += `<line x1="${X(q * 900)}" x2="${X(q * 900)}" y1="${T0}" y2="${T0 + ih}" stroke="var(--line,#2a3550)" stroke-dasharray="2 3"/>`;
    const qlab = ['Q1', 'Q2', 'Q3', 'Q4', 'OT'].slice(0, ot ? 5 : 4).map((q, i) => `<text x="${X(i * 900 + 450)}" y="${Ht - 6}" font-size="9" text-anchor="middle" fill="var(--muted,#8e9ab8)">${q}</text>`).join('');
    const big = (g.log || []).map((e, i) => [e, i]).filter(([e]) => e.wpa != null && e._t != null).sort((a, b) => Math.abs(b[0].wpa) - Math.abs(a[0].wpa)).slice(0, 4);
    const dots = big.map(([e]) => `<circle cx="${X(e._t)}" cy="${Y(e._w)}" r="3.4" fill="#ffd400" stroke="#111"><title>${esc(e.text)}</title></circle>`).join('');
    const now = E.wp(g), hc = vis(g.home.color || '#3b82f6'), ac = vis(g.away.color || '#ef4444');
    return `<div class="fm-wpnow"><span style="color:${esc(ac)}">● ${esc(g.away.name)} <b>${pct(1 - now)}</b></span><span style="color:${esc(hc)}">● ${esc(g.home.name)} <b>${pct(now)}</b></span></div>
      <svg viewBox="0 0 ${W} ${Ht}" class="fm-wp" role="img" aria-label="Win probability chart">
        <defs><clipPath id="fmTop"><rect x="0" y="0" width="${W}" height="${Y(0.5)}"/></clipPath><clipPath id="fmBot"><rect x="0" y="${Y(0.5)}" width="${W}" height="${Ht}"/></clipPath></defs>
        <rect x="${L}" y="${T0}" width="${iw}" height="${ih}" fill="var(--panel2,#0f1729)" rx="4"/>
        ${grid}<line x1="${L}" x2="${L + iw}" y1="${Y(0.5)}" y2="${Y(0.5)}" stroke="var(--muted,#8e9ab8)" stroke-opacity=".5"/>
        <polygon points="${area}" fill="${esc(hc)}" fill-opacity=".35" clip-path="url(#fmTop)"/><polygon points="${area}" fill="${esc(ac)}" fill-opacity=".35" clip-path="url(#fmBot)"/>
        <polyline points="${pts}" fill="none" stroke="var(--fg,#e8eefc)" stroke-width="1.6" stroke-linejoin="round"/>${dots}
        <text x="${L - 4}" y="${T0 + 8}" font-size="9" text-anchor="end" fill="${esc(hc)}" font-weight="700">${esc(abbr(g.home.name))}</text><text x="${L - 4}" y="${T0 + ih}" font-size="9" text-anchor="end" fill="${esc(ac)}" font-weight="700">${esc(abbr(g.away.name))}</text>
        <text x="${L - 4}" y="${Y(0.5) + 3}" font-size="8" text-anchor="end" fill="var(--muted,#8e9ab8)">50%</text>${qlab}
      </svg>
      ${big.length ? `<div class="fm-h3">Biggest swings</div>${big.map(([e]) => `<div class="fm-row"><span class="fm-sw ${e.wpa > 0 ? 'up' : 'dn'}">${e.wpa > 0 ? '▲' : '▼'} ${Math.abs(Math.round(e.wpa * 100))}%</span> <span class="fm-mut">${esc(qn(e.q))}</span> ${big0(e)}</div>`).join('')}<p class="fm-note">▲ swings toward ${esc(g.home.name)}, ▼ toward ${esc(g.away.name)}. Yellow dots mark them on the chart.</p>` : '<p class="fm-note">The line moves with every snap: score, time left, field position, down and distance, and how the two teams match up.</p>'}`;
  }
  const big0 = (e) => { const g = cur.g; return `${e.offRole ? `<b>${esc(nmOf(g[e.side], e.offRole))}</b>: ` : ''}${esc(short(e.text))}`; };
  const qn = (q) => (q <= 4 ? 'Q' + q : 'OT');
  const short = (t) => { t = String(t || '').replace(/\s+/g, ' '); return t.length > 110 ? t.slice(0, 108) + '…' : t; };

  // ---------- ⚔️ matchups ----------
  function matchups(g) {
    const M = {}, rush = {};
    for (const e of g.log) {
      if (!e.offRole || !e.defRole || !e.offKey) continue;
      const K0 = E.OFF_PLAYS[e.offKey]; if (!K0) continue;
      const res = e.res === 'penalty' ? null : e.res; if (!res) continue;
      const ds = other(e.side);
      if (res === 'sack') { const k = ds + '|' + nmOf(g[ds], e.defRole); (rush[k] = rush[k] || { side: ds, n: nmOf(g[ds], e.defRole), role: e.defRole, sk: 0 }).sk++; continue; }
      if (K0.kind !== 'pass') continue;
      const key = e.side + '|' + nmOf(g[e.side], e.offRole) + '|' + nmOf(g[ds], e.defRole);
      const m = (M[key] = M[key] || { side: e.side, o: e.offRole, d: e.defRole, on: nmOf(g[e.side], e.offRole), dn: nmOf(g[ds], e.defRole), t: 0, c: 0, y: 0, td: 0, int: 0 });
      m.t++; if (res === 'comp' || (res === 'fumble' && /Complete/.test(e.text))) { m.c++; m.y += e.yards || 0; } if (res === 'int') m.int++; if (/TOUCHDOWN/.test(e.text || '') && res !== 'int') m.td++;
    }
    const L = Object.values(M).sort((a, b) => b.t - a.t || b.y - a.y).slice(0, 10);
    const row = (m) => { const ds = other(m.side), ro = rt(g, m.side, m.o), rd = rt(g, ds, m.d), win = m.t ? (m.y / m.t) : 0;
      const tag = m.int ? '🔒' : win >= 10 ? '🔥' : m.t >= 3 && win < 4 ? '🔒' : '';
      return `<div class="fm-mu"><div class="fm-mu-n"><span class="fm-dot" style="background:${esc(vis(g[m.side].color))}"></span>${esc(POS[m.o.split('~')[0]])} <b>${esc(m.on)}</b> ${chip(ro)} <span class="fm-mut">vs</span> ${esc(POS[m.d.split('~')[0]])} ${esc(m.dn)} ${chip(rd)}</div><div class="fm-mu-s">${m.t} tgt · ${m.c} rec · ${m.y} yds${m.td ? ` · ${m.td} TD` : ''}${m.int ? ` · ${m.int} INT` : ''} ${tag}</div></div>`; };
    const R = Object.values(rush).sort((a, b) => b.sk - a.sk).slice(0, 4);
    if (!L.length) return preview(g);
    return `<p class="fm-note">Who's beating whom: every pass is a receiver against the man in coverage. The QB looks for the matchups he's winning, so stars get fed. 🔥 winning big · 🔒 locked down.</p>${L.map(row).join('')}${R.length ? `<div class="fm-h3">💥 Pass rush</div>${R.map((x) => `<div class="fm-row"><span class="fm-dot" style="background:${esc(vis(g[x.side].color))}"></span>${esc(POS[x.role.split('~')[0]])} <b>${esc(x.n)}</b> ${chip(rt(g, x.side, x.role))}: ${x.sk} sack${x.sk === 1 ? '' : 's'}</div>`).join('')}` : ''}`;
  }
  function preview(g) { // before anyone has thrown: the matchups to watch
    const pairs = [['WR1', 'CB1'], ['WR2', 'CB2'], ['SLOT', 'NB'], ['TE', 'S']];
    const side = (o) => { const d = other(o); return pairs.filter(([a, b]) => pl(g[o], a) && pl(g[d], b)).map(([a, b]) => { const ra = rt(g, o, a), rb = rt(g, d, b), ed = ra - rb;
      return `<div class="fm-mu"><div class="fm-mu-n"><span class="fm-dot" style="background:${esc(vis(g[o].color))}"></span>${POS[a]} <b>${esc(nmOf(g[o], a))}</b> ${chip(ra)} <span class="fm-mut">vs</span> ${POS[b]} ${esc(nmOf(g[d], b))} ${chip(rb)}</div><div class="fm-mu-s">${ed >= 8 ? `🔥 Edge ${esc(g[o].name)} (+${ed})` : ed <= -8 ? `🔒 Edge ${esc(g[d].name)} (${ed})` : 'Even'}</div></div>`; }).join(''); };
    return `<p class="fm-note">Matchups to watch. Ratings: 🟩 88+ elite · 🟦 80+ starter · ⬜ 72+ solid · below that, a weakness to attack.</p><div class="fm-h3">${esc(g.away.name)} passing game</div>${side('away')}<div class="fm-h3">${esc(g.home.name)} passing game</div>${side('home')}`;
  }

  // ---------- 📋 squads ----------
  function squads(g) {
    const one = (side) => { const T = g[side];
      const row = (k) => { const p = pl(T, k); if (!p) return ''; const v = rt(g, side, k); const inj = p._orig ? (p._ej ? ' 🟥' : ' 🚑 in for ' + esc(p._orig.n)) : '';
        return `<div class="fm-sq"><span class="fm-pos">${POS[k]}</span><span class="fm-sqn">${p.num ? '#' + esc(p.num) + ' ' : ''}${esc(p.n)}${p.bb ? ` <span class="fm-mut">⭐${p.bb <= 50 ? '⭐' : ''}</span>` : ''}${inj}</span><span class="fm-bar"><i class="${rCls(v)}" style="width:${Math.max(4, (v - 40) / 59 * 100)}%"></i></span>${chip(v)}</div>`; };
      const avg = (L) => { const v = L.filter((k) => pl(T, k)).map((k) => rt(g, side, k)); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : '–'; };
      return `<div class="fm-sqcol"><div class="fm-h3"><span class="fm-dot" style="background:${esc(vis(T.color))}"></span>${esc(T.name)} <span class="fm-mut">OFF ${avg(OFFK)} · DEF ${avg(DEFK)}</span></div>${OFFK.map(row).join('')}<div class="fm-gap"></div>${DEFK.map(row).join('')}<div class="fm-gap"></div>${STK.map(row).join('')}</div>`; };
    return `<p class="fm-note">Starters as rated by the sim. Dynasty players use their real overall; everyone else is rated from his unit, his NFL draft stock and his own edge. 🚑 = in for an injured starter, 🟥 = ejected.</p><div class="fm-sqgrid">${one('away')}${one('home')}</div>`;
  }

  // ---------- 🚩 discipline ----------
  function discipline(g) {
    const P = g.pens || { home: { n: 0, y: 0 }, away: { n: 0, y: 0 } };
    const L = g.log.filter((e) => e.pen);
    const tag = (T) => { const d = E.disc ? E.disc(T) : 1; return d <= 0.9 ? '🧘 Disciplined program' : d >= 1.15 ? '🙈 Sloppy program' : 'Average discipline'; };
    const team = (s) => `<div class="fm-pen"><span class="fm-dot" style="background:${esc(vis(g[s].color))}"></span><b>${esc(g[s].name)}</b>: ${P[s].n} for ${P[s].y} yds <span class="fm-mut">· ${tag(g[s])}${!g.neutral && s === 'away' ? ' · road crowd: more false starts' : ''}</span></div>`;
    return `${team('away')}${team('home')}${L.length ? `<div class="fm-h3">Every flag</div>${L.slice().reverse().map((e) => { const p = e.pen; return `<div class="fm-row"><span class="fm-mut">${esc(qn(e.q))}</span> 🚩 <b>${esc(p.n)}</b>, ${esc(g[p.foul].name)} <span class="fm-mut">(${esc(p.by && p.by.ol ? 'the ' + p.by.n : (p.by && p.by.n) || '')})</span> ${p.dec ? '<i>declined</i>' : p.after ? `+${p.yds} after the play` : `${p.yds} yds`}</div>`; }).join('')}` : '<p class="fm-note">No flags yet. When the other team fouls you, you choose: take the penalty or keep the play.</p>'}`;
  }

  // ---------- 🧮 4th downs ----------
  function fourths(g) {
    const L = g.log.filter((e) => e.fd4);
    const lab = { go: 'Go for it', punt: 'Punt', fg: 'Field goal' };
    const grade = (f) => { const ch = f[f.chose], b = f[f.best]; const lost = b - ch; if (b < 0.02 || Math.min(...['go', 'punt', 'fg'].map((k) => f[k]).filter((x) => x != null)) > 0.98) return ['➖', 'Game already decided', 0, 1]; return lost < 0.01 ? ['✅', 'Right call', lost] : lost < 0.03 ? ['🤔', 'Close call', lost] : ['❌', `Bot: ${lab[f.best]}`, lost]; };
    const sum = (s) => { const M = L.filter((e) => e.side === s); if (!M.length) return ''; const gs = M.map((e) => grade(e.fd4)).filter((x) => !x[3]); if (!gs.length) return ''; const ok = gs.filter((x) => x[0] === '✅').length, lost = gs.reduce((a, x) => a + x[2], 0);
      return `<div class="fm-pen"><span class="fm-dot" style="background:${esc(vis(g[s].color))}"></span><b>${esc(g[s].name)}</b>: ${ok} of ${gs.length} by the book${lost >= 0.005 ? ` · ${(lost * 100).toFixed(1)}% win probability left on the table` : ''}</div>`; };
    if (!L.length) return '<p class="fm-note">Every 4th down gets graded here: the bot works out your chance to win if you go for it, punt or kick, from the score, the clock, field position and the matchup.</p>';
    return `${sum('away')}${sum('home')}<div class="fm-h3">Every decision</div>${L.slice().reverse().map((e) => { const f = e.fd4, gr = grade(f), o = (k) => (f[k] == null ? '–' : pct(f[k]));
      return `<div class="fm-fd"><div><span class="fm-mut">${esc(qn(e.q))}</span> <b>${esc(g[e.side].name)}</b> · ${esc(e.dd)}: <b>${lab[f.chose]}</b> ${gr[0]} <span class="fm-mut">${esc(gr[1])}</span></div><div class="fm-mut">Win % if: go ${o('go')} (${pct(f.pGo)} to convert) · punt ${o('punt')} · FG ${o('fg')}${f.fg != null ? ` (${pct(f.pFG)} to make)` : ''}</div></div>`; }).join('')}`;
  }

  // ---------- 🎬 highlights ----------
  function hlList(g) {
    const L = g.log.map((e, i) => [e, i]).filter(([e]) => e.dd && (e.wpa != null) && (Math.abs(e.wpa) >= 0.04 || /TOUCHDOWN|INTERCEPTED|FUMBLE|BLOCKED|MUFFED/.test(e.text || '') || (e.yards || 0) >= 25));
    return L.sort((a, b) => Math.abs(b[0].wpa) - Math.abs(a[0].wpa)).slice(0, 8).sort((a, b) => a[1] - b[1]);
  }
  function highlights(g) {
    const L = hlList(g);
    if (!L.length) return '<p class="fm-note">The plays that swing the game collect here, ready to replay.</p>';
    return `<p class="fm-note">${g.over ? 'The game in 8 plays' : 'So far'}: the biggest swings and the big plays. Tap ▶️ to watch.</p><div id="fmHlBox"></div>${L.map(([e, i]) => { const can = e.offRole && typeof NNIBC !== 'undefined' && NNIBC.mount;
      return `<div class="fm-hl"><button class="btn fm-hlb" data-fmh="${i}" ${can ? '' : 'disabled'}>${can ? '▶️' : '📝'}</button><div><span class="fm-mut">${esc(qn(e.q))} · ${esc(g[e.side].name)}${e.wpa != null ? ` · ${e.wpa > 0 ? '▲' : '▼'}${Math.abs(Math.round(e.wpa * 100))}%` : ''}</span><br>${e.offRole ? `<b>${esc(nmOf(g[e.side], e.offRole))}</b>: ` : ''}${esc(short(e.text))}</div></div>`; }).join('')}`;
  }
  function playHl(i) {
    const g = cur && cur.g, e = g && g.log[i], box = $('fmHlBox'); if (!e || !box || typeof NNIBC === 'undefined') return;
    box.innerHTML = '';
    try { NNIBC.mount(box, g, e.res === 'penalty' && e.pres ? Object.assign({}, e, { res: e.pres }) : e, cur.me, e._sc); box.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (err) { console.error(err); box.innerHTML = `<p class="fm-note">${esc(e.text)}</p>`; }
  }

  function body() {
    if (!cur) return; const b = $('fmBody'); if (!b) return;
    document.querySelectorAll('#fmTabs .fm-tab').forEach((t) => t.classList.toggle('on', t.dataset.fmt === cur.tab));
    const g = cur.g;
    try { b.innerHTML = { wp: wpChart, mu: matchups, sq: squads, pen: discipline, fd: fourths, hl: highlights }[cur.tab](g); } catch (err) { console.error(err); b.innerHTML = '<p class="fm-note">—</p>'; }
  }

  // ---------- 🚩 your call on a flag + the 4th-down bot, right above the play calls ----------
  function flag() {
    const box = $('fmFlag'); if (!box || !cur) return; const g = cur.g, me = cur.me;
    const X = g._pen, out = [];
    if (X && X.at === g.log.length && X.chooser === me && !g.over) {
      const acc = X.chosen === 'acc';
      out.push(`<div class="fm-flag">🚩 <b>${esc(X.n)}</b> on ${esc(g[X.foul].name)} (${esc(X.by && X.by.ol ? 'the ' + X.by.n : (X.by && X.by.n) || '')}). ${acc ? `You took the penalty: ${esc(X.accTxt)}.` : `You declined it and kept the play: ${esc(short(X.decTxt))}`}<br><button class="btn" data-fmflip="1">${acc ? '↩️ Decline it, keep the play' : '✅ Accept the penalty instead'}</button></div>`);
    }
    if (!g.over && !g.ko && !g.pat && g.down === 4 && g.poss === me) {
      try { const f = E.fourth(g), lab = { go: 'go for it', punt: 'punt', fg: 'kick the field goal' };
        out.push(`<div class="fm-bot">🧮 <b>Analytics:</b> ${lab[f.best]}. Win % if you go ${pct(f.go)} (${pct(f.pGo)} to convert)${f.punt != null ? ` · punt ${pct(f.punt)}` : ''}${f.fg != null ? ` · FG ${pct(f.fg)}` : ''}</div>`); } catch (err) {}
    }
    const last = g.log[g.log.length - 1];
    if (last && last.fd4 && last.side === me && !(g.down === 4 && g.poss === me)) { const f = last.fd4, lost = f[f.best] - f[f.chose]; const lab = { go: 'going for it', punt: 'punting', fg: 'the field goal' };
      out.push(`<div class="fm-bot">🧮 ${lost < 0.01 ? '✅ Right call' : lost < 0.03 ? '🤔 Close call' : `❌ The numbers liked ${lab[f.best]} (${(lost * 100).toFixed(1)}% more likely to win)`} on that 4th down.</div>`); }
    box.innerHTML = out.join('');
    const b = box.querySelector('[data-fmflip]');
    if (b) b.onclick = () => { const to = E.flipPen(g); if (!to) return; const L = $('last'); if (L) L.textContent = g.log[g.log.length - 1].text; if (window.__nniRefresh) window.__nniRefresh(); flag(); body(); };
  }

  window.addEventListener('nni:start', (ev) => { const { g, me } = ev.detail || {}; if (!g) return; let tab = 'wp'; try { tab = localStorage.getItem('nniFmTab') || 'mu'; } catch (e) {} cur = { g, me, tab: TABS.some((t) => t[0] === tab) ? tab : 'mu' }; ensure(); body(); flag(); });
  window.addEventListener('nni:after', (ev) => { const { g, me } = ev.detail || {}; if (!g) return; if (!cur || cur.g !== g) { cur = { g, me, tab: (cur && cur.tab) || 'wp' }; ensure(); } cur.me = me; body(); flag(); });
  return { body, flag, get game() { return cur && cur.g; }, get me() { return cur && cur.me; } };
})();
