# ✨ Cleaner Live scout and toolbar (Dec 22): look, answer, field and ranked clips on one screen with nothing to scroll for; ten toolbar buttons become four
import sys, re
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'id="strip"' in s: sys.exit('already')
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
# ---- toolbar: Show ▾ · Quiz ▾ · Save · Draw
def btn(i):
    m = re.search(r'      <button class="btn[^"]*" id="%s"[^\n]*</button>\n' % i, s); assert m, i; return m.group(0)
B = {i: btn(i) for i in ('rushb', 'trails', 'shellb', 'labels', 'spoilb', 'saveb', 'inkb', 'inkx', 'quizb', 'whob')}
for v in B.values(): s = s.replace(v, '')
B['labels'] = B['labels'].replace('>#</button>', '># Labels: numbers</button>')
rep('      <div class="tools">\n', '      <div class="tools">\n      <div class="menu"><button class="btn" data-menu="mshow" aria-haspopup="true">👁 Show ▾</button><div class="pop" id="mshow">\n' + B['rushb'] + B['trails'] + B['shellb'] + B['labels'] + B['spoilb'] + '      <p>Spots, routes, throws and tackles are charted by PFF. The steps in between are our best estimate.</p></div></div>\n      <div class="menu"><button class="btn" data-menu="mquiz" aria-haspopup="true">🧠 Quiz ▾</button><div class="pop" id="mquiz">\n' + B['quizb'] + B['whob'] + '      </div></div>\n' + B['saveb'] + B['inkb'] + B['inkx'])
rep("['Off', '#', 'Pos', 'Names'][LABELS]", "'# Labels: ' + ['off', 'numbers', 'positions', 'names'][LABELS]"); rep("e.target.classList.toggle('on', LABELS > 1);", "e.target.classList.toggle('on', LABELS > 0);"); rep("$('labels').textContent = 'Pos';", "$('labels').textContent = '# Labels: positions';")
s = re.sub(r'<div class="note">Rebuilt from PFF\'s charting[^<]*</div>', '', s)
rep("<p>Every charted snap of 2026, rebuilt in 3D from PFF charting. Private. <a href=\"./\">← Private site</a>", "<p><a href=\"./\">← Private site</a>")
# ---- the result shows only once the play has got there (a replay starts clean)
rep("ST.bannered = 1; showBanner(); }", "ST.bannered = 1; showBanner(); }\n  if (ST.bannered && T < (ST.tEnd || ST.T) - 0.1) { ST.bannered = 0; document.getElementById('rban').classList.remove('on'); }")
rep("${late && P.tmo != null ? `<i style=\"font-style:normal;opacity:.8\">${P.tmo || 0} TO</i>` : ''}", "")
# ---- clip strip under the field, in Live
m = re.search(r'    <div class="info" id="info"></div>\n', s); assert m; s = s.replace(m.group(0), m.group(0) + '    <div class="strip" id="strip"></div>\n')
rep("  if (ROOM === 'live') html = liveHead() + html; else if (ROOM !== 'game')", "  if (ROOM === 'live') { drawStrip(); html = ''; } else if (ROOM !== 'game')")
rep("  const el = $('plays').querySelector('.pl.on');", "  if (ROOM === 'live') stripOn();\n  const el = $('plays').querySelector('.pl.on');")
i = s.index("function liveHead() {"); j = s.index("\n", i); s = s[:i] + r"""function liveShort(P) { const g = Math.round(P.g || 0); return P.td ? 'Touchdown' : P.it ? 'Intercepted' : P.sk ? `Sack, ${g}` : P.to ? 'Turnover' : P.rp === 'P' && !P.sc && P.pr && P.pr !== 'COMPLETE' ? 'Incomplete' : g > 0 ? `+${g} yards` : g < 0 ? `${g} yards` : 'No gain'; }
function drawStrip() { // the matching clips, ranked, right under the field
  const n = LIST.length, z = $('strip'), O = MODE === 'O', x0 = z.querySelector('.cards'), keep = x0 && z.dataset.k === LIVE.k + LIVE.sort + (LIVE.fx ? LIVE.fx.label : '') ? x0.scrollLeft : 0; z.dataset.k = LIVE.k + LIVE.sort + (LIVE.fx ? LIVE.fx.label : '');
  z.innerHTML = `<div class="sh"><b>${LIVE.fx ? esc(LIVE.fx.label) : 'Clips like this'} <span>${n}</span></b>${LIVE.fx ? '<button data-lfx="">✕ Show all</button>' : ''}<div class="seg">${[['best', O ? 'Best for the D' : 'Best for the O'], ['worst', 'Worst'], ['new', 'Newest']].map(([k, l]) => `<button data-ls="${k}" class="${(LIVE.sort || 'best') === k ? 'on' : ''}">${l}</button>`).join('')}</div><button class="up" data-up="1">↑ Change the look</button></div>
    <div class="cards">${LIST.slice(0, 40).map(([P, r, G], i) => { const off = G.teams[G.codes.indexOf(P.o)], def = G.teams[G.codes.indexOf(P.o) ^ 1], d = new Date(G.date + 'T12:00:00'); return `<button class="cc${r === CUR ? ' on' : ''}" data-cr="${r}"><span class="c1"><i>${i + 1}</i><b>${liveShort(P)}</b><em class="${P.pen ? '' : liveGood(P) >= 0 ? 'pos' : 'neg'}">${P.pen ? 'penalty' : P.epa != null ? sgn(P.epa, 2) : ''}</em></span><span class="c2">${esc(callO(P) || (P.rp === 'R' ? 'Run' : 'Pass'))}</span><span class="c3">vs ${esc([P.rp === 'P' ? covX(P) : cap1((P.fr || '').toLowerCase()) + ' front', P.rp === 'P' && P.bl ? 'blitz' : ''].filter((x) => x && x !== ' front').join(', ') || '—')}</span><small>${esc(O ? def : off)} · ${d.getMonth() + 1}/${d.getDate()}</small></button>`; }).join('') || '<p>No clips match. Clear a choice.</p>'}</div>`;
  if (keep) z.querySelector('.cards').scrollLeft = keep; else stripOn();
}
function stripOn() { const z = $('strip'), c = z.querySelector('.cards'); if (!c) return; let on = null; for (const b of c.querySelectorAll('.cc')) { const o = b.dataset.cr === CUR; b.classList.toggle('on', o); if (o) on = b; } if (on) c.scrollTo({ left: Math.max(0, on.offsetLeft - c.offsetLeft - 60), behavior: 'smooth' }); }""" + s[j:]
rep("$('plays').addEventListener('click', (e) => { const b = e.target.closest('[data-ls],[data-lfx]'); if (!b) return; e.stopPropagation();", "$('strip').addEventListener('click', (e) => { const c = e.target.closest('[data-cr]'); if (c) { selectPlay(c.dataset.cr, true); return; } if (e.target.closest('[data-up]')) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; } const b = e.target.closest('[data-ls],[data-lfx]'); if (!b) return;")
rep("if (b.dataset.ls) LIVE.sort = b.dataset.ls; else LIVE.fx = null; renderList(); });", "if (b.dataset.ls) LIVE.sort = b.dataset.ls; else LIVE.fx = null; renderList(); if (LIST[0]) selectPlay(LIST[0][1], false); });")
# ---- the look and the answer, together
i = s.index("function liveHtml(SRC) {"); j = s.index("\n}\n", i) + 3
s = s[:i] + r"""function liveHtml(SRC) {
  const t = $('team').value, off = MODE === 'O', cnt = (L, f) => { const C = {}; for (const [P] of L) { const v = f(P); if (v) C[v] = (C[v] || 0) + 1; } return Object.entries(C).sort((a, b) => b[1] - a[1]); };
  const grp = (key, label, opts) => `<div class="lr"><span>${label}</span><div>${opts.map(([v, l]) => `<button data-lv="${key}" data-v="${esc(v)}" class="${LIVE[key] === v ? 'on' : ''}" aria-pressed="${LIVE[key] === v}">${esc(l)}</button>`).join('')}</div></div>`;
  const PE = cnt(SRC, (P) => P.pe).slice(0, 5).map((x) => x[0]).sort().map((x) => [x, x]), set = ['pe', 'fm', 'qb', 'dn', 'ds', 'fz'].some((k) => LIVE[k]), M = LIVE.M, n = M.length;
  let h = `<div class="lv"><div class="lh"><b>${set ? 'The look' : off ? 'Tap what you see' : 'Tap what the offense shows'}</b>${set ? '<button data-lvreset="1">↺ Next snap</button>' : ''}</div>
    ${grp('dn', 'Down', [['1', '1st'], ['2', '2nd'], ['3', '3rd'], ['4', '4th']])}${grp('ds', 'To go', [['S', '1-3'], ['M', '4-6'], ['L', '7+']])}${grp('pe', 'Personnel', PE)}
    ${grp('fm', 'Formation', [['2x2', '2x2'], ['Trips', 'Trips'], ['Bunch', 'Bunch'], ['Empty', 'Empty'], ['2x1', '2x1'], ['Heavy', 'Heavy']])}${grp('qb', 'QB', [['Gun', 'Gun'], ['Under center', 'Under center']])}${grp('fz', 'Field', [['OWN', 'Own'], ['MID', 'Mid'], ['RZ', 'Red zone'], ['GL', 'Goal']])}`;
  if (!n) return h + '<div class="la"><b>Nothing matches yet.</b><p>Clear a choice above.</p></div></div>';
  const bar = (k, v, d) => `<div class="lb"><span>${esc(k)}</span><u><i style="width:${Math.round(100 * v / d)}%"></i></u><b>${pct(v / d)}</b></div>`, runs = M.filter(([P]) => P.rp === 'R'), ps = M.filter(([P]) => P.rp === 'P'), more = [];
  let head, bars;
  if (off) {
    head = runs.length >= ps.length ? `Run ${pct(runs.length / n)}, pass ${pct(ps.length / n)}` : `Pass ${pct(ps.length / n)}, run ${pct(runs.length / n)}`; const C = cnt(M, (P) => callO(P)).filter((x) => x[0] !== 'Other routes'); bars = C.slice(0, LIVE.more ? 8 : 3).map(([k, v]) => bar(k, v, n)).join('');
    const D = cnt(runs, (P) => runDir(P.poa).replace('Their ', '').toLowerCase()), R = cnt(ps, (P) => (P.rtg ? routeLabel(P.rtg) : '')), nr = R.reduce((a, x) => a + x[1], 0), tt = ps.map(([P]) => P.tt).filter((x) => x != null);
    if (runs.length >= 3) more.push(`Runs hit: ${D.slice(0, 3).map(([k, v]) => `${k} ${pct(v / runs.length)}`).join(', ')}`); if (nr >= 3) more.push(`Routes thrown: ${R.slice(0, 3).map(([k, v]) => `${k} ${pct(v / nr)}`).join(', ')}`); if (tt.length >= 3) more.push(`Ball out in ${(tt.reduce((a, b) => a + b, 0) / tt.length).toFixed(1)} seconds`);
  } else {
    const bl = ps.filter(([P]) => P.bl).length, C = cnt(ps, covX), nc = C.reduce((a, x) => a + x[1], 0), rot = ps.filter(([P]) => P.ms && P.mp), st = ps.filter(([P]) => P.stn).length; head = ps.length ? `Blitz ${pct(bl / ps.length)} of passes` : 'Runs only'; bars = C.slice(0, LIVE.more ? 8 : 3).map(([k, v]) => bar(k, v, nc)).join('');
    if (ps.length >= 3) more.push(`Stunts ${pct(st / ps.length)}`); if (rot.length >= 3) more.push(`Shell rotates after the snap ${pct(rot.filter(([P]) => P.ms !== P.mp).length / rot.length)}`); more.push(`Offenses ran it ${pct(runs.length / n)} of the time`);
  }
  h += `<div class="la"><div class="lt"><b>${off ? 'Expect' : 'They’ll likely play'}</b><span>${head}</span></div>${bars}<div class="ln">${n} snaps${n < 8 ? ', small sample' : ''}${LIVE.dropped.length ? `. Too few exact matches, so ignoring ${LIVE.dropped.join(' and ')}` : ''}</div>${LIVE.more && more.length ? more.map((x) => `<p>${x}</p>`).join('') : ''}</div>${liveBest()}
    <div class="lgo"><button class="go" data-lvgo="1">▶ Watch the best plays</button><button data-lmore="1">${LIVE.more ? 'Less' : 'More'}</button></div></div>`;
  return h;
}
""" + s[j:]
i = s.index("  LIVE.B = R.flatMap("); j = s.index("\n}\n", i) + 3
s = s[:i] + r"""  LIVE.B = R.flatMap((r) => r[1]); if (!LIVE.B.length) return ''; let i = 0;
  return `<div class="la best"><div class="lt"><b>${MODE === 'O' ? 'Best answers' : 'Best calls'}</b><span>tap to watch</span></div>${R.map(([l, L]) => L.map((x, q) => { const k = i++; return q && !LIVE.more ? '' : `<button class="lk${LIVE.fx && LIVE.fx.label === x.k ? ' on' : ''}" data-lb="${k}"><small>${l}</small><span>${esc(x.k)}</span><b class="pos">${sgn(x.a, 2)}</b><em>${avgOf(x.z, (y) => y[0].g).toFixed(1)} yds, ${x.z.length} plays</em></button>`; }).join('')).join('')}</div>`;
}
""" + s[j:]
rep("[['Coverage vs their passes',", "[['Coverage',"); rep("['Rush vs their passes',", "['Rush',"); rep("['Front vs their runs',", "['Run front',"); rep("[['Runs', g(rn, playO)], ['Passes',", "[['Run', g(rn, playO)], ['Pass',")
rep("LIVE[k] = LIVE[k] === b.dataset.v ? '' : b.dataset.v; renderList(); }", "LIVE[k] = LIVE[k] === b.dataset.v ? '' : b.dataset.v; renderList(); if (LIST[0]) selectPlay(LIST[0][1], false); }")
rep("[data-lv],[data-lvgo],[data-lvreset]');", "[data-lv],[data-lvgo],[data-lvreset],[data-lmore]');"); rep("  else if (b.dataset.lvreset) {", "  else if (b.dataset.lmore) { LIVE.more = !LIVE.more; renderList(); }\n  else if (b.dataset.lvreset) {")
rep("\nwindow.FILM = { ", """
document.addEventListener('click', (e) => { const b = e.target.closest('[data-menu]'), q = e.target.closest('.pop'); for (const z of document.querySelectorAll('.pop')) { const mine = b && b.dataset.menu === z.id; if (mine) z.classList.toggle('open'); else if (z !== q || z.id === 'mquiz') z.classList.remove('open'); } });
window.FILM = { """)
rep("\n.tl { border:", """
@media (min-width: 821px) { html, body { overflow:hidden; } .app { overflow:hidden; } .side { overflow-y:auto; -webkit-overflow-scrolling:touch; } .plays { min-height:240px; } .main { overflow:hidden; } }
.brand p { margin:2px 0 0; }
.menu { position:relative; } .pop { position:absolute; left:0; bottom:calc(100% + 8px); z-index:30; display:none; flex-direction:column; gap:4px; width:250px; padding:8px; border:1px solid var(--line); border-radius:12px; background:#101a30; box-shadow:0 14px 40px rgba(0,0,0,.6); } .pop.open { display:flex; } .pop .btn { width:100%; text-align:left; display:flex; justify-content:space-between; align-items:center; padding:11px 12px !important; font-size:13.5px; } #mshow .btn::after { content:'Off'; color:#8493b3; font-size:12px; } #mshow .btn.on::after { content:'On'; color:var(--gold); } #labels::after { content:'' !important; } .pop p { margin:4px 4px 0; font-size:11.5px; line-height:1.4; color:#8e9ab8; }
.bar .tools { flex-wrap:wrap !important; overflow:visible !important; }
.strip { display:none; } body.live .strip { display:block; flex:none; border-top:1px solid var(--line); background:#0a0f1c; } body.live .info, body.live .plays { display:none; }
.sh { display:flex; align-items:center; gap:10px; padding:7px 12px 5px; font-size:13px; } .sh b { font-weight:700; color:#fff; } .sh b span { color:#8e9ab8; font-weight:500; margin-left:4px; } .sh .seg { margin-left:auto; } .sh .seg button { white-space:nowrap; padding:7px 10px; } .sh > button { font:600 12px/1 Inter, sans-serif; padding:8px 10px; border-radius:8px; border:1px solid var(--line); background:transparent; color:#cfe0ff; cursor:pointer; } .sh .up { display:none; }
.cards { display:flex; gap:8px; overflow-x:auto; padding:3px 12px 11px; -webkit-overflow-scrolling:touch; scrollbar-width:none; } .cards::-webkit-scrollbar { display:none; } .cards p { color:#8e9ab8; margin:14px 0; }
.cc { flex:none; width:178px; display:grid; gap:2px; text-align:left; padding:9px 10px; border-radius:10px; border:1px solid rgba(130,160,230,.22); background:#0f182c; color:#e8edf8; font:400 12px/1.3 Inter, sans-serif; cursor:pointer; } .cc.on { border-color:var(--neon); background:#122442; } .cc span, .cc small { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .cc .c1 { display:flex; align-items:center; gap:6px; } .cc i { flex:none; min-width:19px; height:19px; padding:0 3px; box-sizing:border-box; border-radius:6px; background:#ffd76a; color:#1a1200; font:700 11px/19px Inter, sans-serif; text-align:center; } .cc .c1 b { font-size:13px; overflow:hidden; text-overflow:ellipsis; } .cc em { margin-left:auto; font-style:normal; font-weight:700; } .cc .c2 { font-weight:600; } .cc .c3 { color:#b6c1d9; } .cc small { color:#8493b3; font-size:11px; }
body.live .lv { border:0; background:none; margin:0; padding:2px 12px 12px; } .lh { display:flex; justify-content:space-between; align-items:center; min-height:34px; } .lh b { font-size:14px; color:#fff; } .lh button { font:600 12.5px/1 Inter, sans-serif; padding:9px 11px; border-radius:9px; border:1px solid var(--gold); color:var(--gold); background:transparent; cursor:pointer; }
.lr { display:grid; grid-template-columns:66px 1fr; align-items:start; padding:3px 0; } .lr > span { color:#93a0bd; font-size:12px; line-height:33px; } .lr > div { display:flex; flex-wrap:wrap; gap:5px; } .lr button { min-height:33px; min-width:36px; padding:0 9px; font:600 12.5px/1 Inter, sans-serif; border-radius:8px; border:1px solid rgba(130,160,230,.25); background:#0f182c; color:#cfe0ff; cursor:pointer; } .lr button.on { background:#ffd76a; border-color:#ffd76a; color:#1a1200; }
.la { margin-top:9px; padding:9px 11px; border-radius:10px; background:#0f182c; border:1px solid rgba(130,160,230,.2); } .la p { margin:5px 0 0; font-size:12.5px; color:#c5cee0; } .lt { display:flex; justify-content:space-between; align-items:baseline; gap:8px; margin-bottom:4px; } .lt b { font-size:14px; color:#fff; } .lt span { font-size:12.5px; font-weight:600; color:#ffd76a; } .best .lt span { color:#8493b3; font-weight:400; } .ln { font-size:11.5px; color:#8e9ab8; margin-top:4px; line-height:1.35; }
.lb { display:grid; grid-template-columns:1fr 70px 34px; gap:8px; align-items:center; font-size:12.5px; line-height:21px; } .lb span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .lb u { height:7px; border-radius:5px; background:rgba(130,160,230,.15); overflow:hidden; } .lb u i { display:block; height:100%; background:#ffb347; } .lb b { text-align:right; font-variant-numeric:tabular-nums; }
.lk { display:grid; grid-template-columns:58px 1fr auto; gap:0 8px; width:100%; text-align:left; padding:6px 0; border:0; border-top:1px solid rgba(130,160,230,.14); background:none; color:#e8edf8; font:600 13px/1.3 Inter, sans-serif; cursor:pointer; } .lk small { grid-row:1 / 3; color:#93a0bd; font-size:11.5px; font-weight:400; line-height:18px; } .lk em { grid-column:2 / -1; font:400 11.5px/1.3 Inter, sans-serif; color:#8493b3; } .lk.on span { color:#ffd76a; }
.lgo { display:flex; gap:8px; margin-top:10px; } .lgo button { font:600 13px/1 Inter, sans-serif; padding:12px 13px; border-radius:10px; border:1px solid var(--line); background:transparent; color:#cfe0ff; cursor:pointer; } .lgo .go { flex:1; border:0; background:linear-gradient(180deg,#ff9a3d,#e24c00); color:#fff; font-size:14px; }
@media (max-width: 820px) { .sh { flex-wrap:wrap; } .sh .up { display:block; } .sh .seg { margin-left:0; order:5; width:100%; } .cc { width:160px; } .lr button { min-height:38px; min-width:42px; } .lr > span { line-height:38px; } .pop { width:240px; } }
.tl { border:""")
open(p, 'w', encoding='utf-8').write(s); print('clean ok')
# tighter on an iPad: nothing to scroll for, and Watch is always in reach
s = open(p, encoding='utf-8').read()
rep("${grp('dn', 'Down', [['1', '1st'], ['2', '2nd'], ['3', '3rd'], ['4', '4th']])}${grp('ds', 'To go', [['S', '1-3'], ['M', '4-6'], ['L', '7+']])}", "<div class=\"l2\">${grp('dn', 'Down', [['1', '1st'], ['2', '2nd'], ['3', '3rd'], ['4', '4th']])}${grp('ds', 'To go', [['S', '1-3'], ['M', '4-6'], ['L', '7+']])}</div>")
rep("['Under center', 'Under center']])}${grp('fz'", "['Under center', 'Under']])}${grp('fz'")
rep("['RZ', 'Red zone'], ['GL', 'Goal']])}`;", "['RZ', 'Red'], ['GL', 'Goal']])}`;")
rep("if (innerWidth <= 820) $('fdet').open = false;", "if (innerWidth <= 820 || innerHeight < 860) $('fdet').open = false;")
rep('      <div class="tools">\n', '      <i class="brk"></i>\n      <div class="tools">\n')
rep("\n.lgo { display:flex; gap:8px; margin-top:10px; }", "\n.lgo { display:flex; gap:8px; margin-top:8px; position:sticky; bottom:0; padding:8px 0 10px; background:linear-gradient(180deg, rgba(8,13,24,0), #080d18 26%); }")
rep("\n@media (max-width: 820px) { .sh { flex-wrap:wrap; }", """
.brk { display:none; } @media (min-width: 821px) { .brk { display:block; flex-basis:100%; height:0; order:4; } .bar .tools { order:5; margin-left:0 !important; padding-left:0 !important; border-left:0 !important; } #speed { order:6; margin-left:auto; } #atend { order:7; } }
@media (min-width: 821px) { body.live .brand { display:none; } body.live .pick { padding-top:10px; } .l2 { display:flex; gap:12px; padding:2px 0; } .l2 .lr { display:block; padding:0; } .l2 .lr > span { display:block; line-height:18px; } .l2 .lr > div { flex-wrap:nowrap; gap:4px; } .l2 .lr button { min-width:0; padding:0 8px; } .lr { padding:2px 0; } .lr button { min-height:32px; padding:0 8px; } .la { margin-top:7px; padding:7px 10px; } }
@media (max-width: 820px) { .sh { flex-wrap:wrap; }""")
open(p, 'w', encoding='utf-8').write(s); print('clean 2 ok')
s = open(p, encoding='utf-8').read()
rep("${LIVE.fx ? esc(LIVE.fx.label) : 'Clips like this'} <span>", "${LIVE.fx ? esc(LIVE.fx.label) : ['pe', 'fm', 'qb', 'dn', 'ds', 'fz'].some((k) => LIVE[k]) ? 'Clips like this' : 'All clips'} <span>")
rep("\n.brk { display:none; }", "\n.pl { scroll-margin-top:36px; }\n.brk { display:none; }")
open(p, 'w', encoding='utf-8').write(s); print('clean 3 ok')
