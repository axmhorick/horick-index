# 🎯 Live scout (Dec 22): watching a game live, tap what you see (personnel, formation, QB alignment, down,
# distance, field zone) and get the team's tendencies from that look, falling back step by step when the exact look
# is rare; ▶ plays the matching snaps in 3D.
s = open('film_tpl.html', encoding='utf-8').read()
assert '/*LIVE*/' not in s
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
rep("""<button data-r="lists">⭐ Clips</button></div>""", """<button data-r="lists">⭐ Clips</button><button data-r="live">🎯 Live</button></div>""")
rep("""#room button { font-size:11.5px; padding:7px 4px; }""", """#room button { font-size:11px; padding:7px 2px; }
/*LIVE*/
.lv { margin:0 8px 8px; padding:8px 10px; border:1px solid rgba(255,207,74,.35); border-radius:10px; background:rgba(255,207,74,.05); font-size:12.5px; }
.lv h4 { margin:0 0 6px; font:600 13px/1.1 Oswald, sans-serif; letter-spacing:.08em; text-transform:uppercase; color:#ffd76a; }
.lv .grp { margin:5px 0; } .lv .grp > span { display:block; color:var(--mut); font-size:11px; margin-bottom:3px; text-transform:uppercase; letter-spacing:.06em; }
.lv .grp button { font:600 12.5px/1 Inter, sans-serif; padding:8px 10px; margin:0 4px 4px 0; border-radius:9px; border:1px solid var(--line); background:rgba(8,12,22,.9); color:#cfe0ff; cursor:pointer; }
.lv .grp button.on { background:linear-gradient(180deg,#ffd76a,#f0a400); color:#111; border-color:#ffd76a; }
.lv .res { margin-top:8px; padding-top:8px; border-top:1px solid var(--line); }
.lv .bar { display:grid; grid-template-columns:110px 1fr 40px; gap:6px; align-items:center; margin:3px 0; }
.lv .bar u { display:block; height:10px; border-radius:5px; background:rgba(130,160,230,.15); overflow:hidden; } .lv .bar u i { display:block; height:100%; background:linear-gradient(90deg,#ff9a3d,#ffd76a); }
.lv .bar b { text-align:right; font-variant-numeric:tabular-nums; }
.lv .note2 { color:var(--mut); font-size:11.5px; margin:4px 0; }
.lv .act .btn { cursor:pointer; padding:7px 10px; font-size:12.5px; margin:6px 6px 0 0; }""")
# room switching: live hides the filter bar and chips
rep("""  $('team').style.display = r === 'lists' ? 'none' : '';""", """  $('team').style.display = r === 'lists' ? 'none' : '';
  $('fbar').style.display = r === 'live' ? 'none' : ''; $('chips').style.display = r === 'live' ? 'none' : '';""")
# list: live matches only
rep("""  LIST = SRC.filter(([P]) => passes(P) && fbarPass(P)).map(([P, r, G]) => [P, r, G]);""",
    """  if (ROOM === 'live') liveLevel(SRC);
  LIST = SRC.filter(([P]) => ROOM === 'live' ? liveOk(P, LIVE.lvl) : passes(P) && fbarPass(P)).map(([P, r, G]) => [P, r, G]);""")
rep("""function renderReport(SRC) {""", """function renderReport(SRC) {
  if (ROOM === 'live') { $('report').innerHTML = liveHtml(SRC); return; }""")
NEW = r"""
// ======================================================================== 🎯 Live scout
const LIVE = { pe: '', fm: '', qb: '', dn: '', ds: '', fz: '', lvl: 0, dropped: [] };
function fmOf(P) {
  if (P.f && /BUNCH/i.test(P.f)) return 'Bunch';
  const m = /^(\d)x(\d)$/.exec(P.fg || ''); if (!m) return '';
  const a = +m[1], b = +m[2], hi = Math.max(a, b), lo = Math.min(a, b);
  if (a + b >= 5) return 'Empty'; if (hi >= 3) return 'Trips'; if (hi === 2 && lo === 2) return '2x2'; if (hi === 2) return '2x1'; return 'Heavy';
}
const qbOf = (P) => (P.sh ? 'Gun' : 'Under center');
const dsOf = (P) => (P.ds <= 3 ? 'S' : P.ds <= 6 ? 'M' : 'L');
const fzOf = (P) => (P.x0 >= 95 ? 'GL' : P.x0 >= 80 ? 'RZ' : P.x0 < 40 ? 'OWN' : 'MID');
const LKEYS = [['fz', fzOf, 'field zone'], ['qb', qbOf, 'QB alignment'], ['fm', fmOf, 'formation'], ['ds', dsOf, 'distance'], ['pe', (P) => P.pe || '', 'personnel'], ['dn', (P) => String(Math.min(P.dn || 1, 4)), 'down']];
function liveOk(P, lvl) { for (let i = lvl; i < LKEYS.length; i++) { const [k, f] = LKEYS[i]; if (LIVE[k] && f(P) !== LIVE[k]) return false; } return true; }
function liveLevel(SRC) {
  // keep the most specific look with at least 8 matching snaps; drop field zone, then QB alignment, formation, distance
  let best = 0, bestN = -1;
  for (let l = 0; l <= 4; l++) { const n = SRC.filter(([P]) => liveOk(P, l)).length; if (n >= 8) { best = l; bestN = n; break; } if (n > bestN) { best = l; bestN = n; } }
  LIVE.lvl = best; LIVE.dropped = LKEYS.slice(0, best).filter(([k]) => LIVE[k]).map((x) => x[2]);
}
function bars(C, n, lab) { return Object.entries(C).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="bar"><span>${esc(lab ? lab(k) : k)}</span><u><i style="width:${Math.round(100 * v / n)}%"></i></u><b>${pct(v / n)}</b></div>`).join(''); }
function liveHtml(SRC) {
  const t = $('team').value, off = MODE === 'O';
  const cnt = (f) => { const C = {}; for (const [P] of SRC) { const v = f(P); if (v) C[v] = (C[v] || 0) + 1; } return C; };
  const top = (C, k) => Object.entries(C).sort((a, b) => b[1] - a[1]).slice(0, k).map((x) => x[0]);
  const grp = (key, label, opts) => `<div class="grp"><span>${label}</span>${opts.map(([v, l]) => `<button data-lv="${key}" data-v="${esc(v)}" class="${LIVE[key] === v ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>`;
  const PE = top(cnt((P) => P.pe), 6).sort().map((p) => [p, p]);
  let h = `<div class="lv"><h4>🎯 Live scout · ${esc(t)} ${off ? 'offense' : 'defense'}</h4>
    <div class="note2">${off ? 'Tap what their offense shows' : 'Tap what the offense facing them shows'} (tap again to clear). Their tendencies from that look update as you tap.</div>
    ${grp('pe', 'Personnel (backs · tight ends)', PE)}
    ${grp('fm', 'Formation', [['2x2', '2x2'], ['Trips', 'Trips 3x1'], ['Bunch', 'Bunch'], ['Empty', 'Empty'], ['2x1', '2x1 / two-back'], ['Heavy', 'Heavy']])}
    ${grp('qb', 'QB', [['Gun', 'Gun / pistol'], ['Under center', 'Under center']])}
    ${grp('dn', 'Down', [['1', '1st'], ['2', '2nd'], ['3', '3rd'], ['4', '4th']])}
    ${grp('ds', 'Distance', [['S', 'Short 1-3'], ['M', 'Medium 4-6'], ['L', 'Long 7+']])}
    ${grp('fz', 'Field', [['OWN', 'Own territory'], ['MID', 'Midfield to 20'], ['RZ', 'Red zone'], ['GL', 'Goal line']])}`;
  const M = LIST.map((x) => x[0]), n = M.length;
  h += `<div class="res"><b>${n} matching snap${n === 1 ? '' : 's'}</b>${LIVE.dropped.length ? ` <span class="note2">(not enough from the exact look: ignoring ${LIVE.dropped.join(', ')})</span>` : ''}`;
  if (n) {
    if (off) {
      const F = {}; M.forEach((P) => { const k = famO(P); F[k] = (F[k] || 0) + 1; });
      h += bars(F, n);
      const runs = M.filter((P) => P.rp === 'R'), passes_ = M.filter((P) => P.rp === 'P');
      if (runs.length >= 3) { const R = {}; runs.forEach((P) => { const k = P.rc && P.rc !== 'UNDEFINED' ? P.rc.toLowerCase() : ''; if (k) R[k] = (R[k] || 0) + 1; }); const D = {}; runs.forEach((P) => { const k = runDir(P.poa); if (k) D[k] = (D[k] || 0) + 1; });
        h += `<div class="note2" style="margin-top:6px">Runs (${runs.length}): ${top(R, 3).map((k) => `${k} ${pct(R[k] / runs.length)}`).join(' · ') || '—'}</div><div class="note2">Where: ${top(D, 3).map((k) => `${k.toLowerCase()} ${pct(D[k] / runs.length)}`).join(' · ') || '—'}</div>`; }
      if (passes_.length >= 3) { const T = {}; passes_.forEach((P) => { if (P.rtg) { const k = routeLabel(P.rtg); T[k] = (T[k] || 0) + 1; } }); const tt = passes_.filter((P) => P.tt != null).map((P) => P.tt);
        h += `<div class="note2">Passes (${passes_.length}): targeted routes ${top(T, 3).map((k) => `${k} ${pct(T[k] / passes_.length)}`).join(' · ') || '—'}${tt.length ? ` · ball out in ${(tt.reduce((a, b) => a + b, 0) / tt.length).toFixed(1)}s` : ''}</div>`; }
    } else {
      const ps = M.filter((P) => P.rp === 'P'), C = {}; ps.forEach((P) => { const k = covFam(P); if (k) C[k] = (C[k] || 0) + 1; });
      if (ps.length) h += bars(C, ps.length, (k) => COVNAME[k] || k);
      const bl = ps.filter((P) => P.bl).length, ru = ps.filter((P) => P.ru).map((P) => P.ru.length), rot = ps.filter((P) => P.ms && P.mp), rr = rot.filter((P) => P.ms !== P.mp).length, bx = M.filter((P) => P.box).map((P) => P.box);
      h += `<div class="note2" style="margin-top:6px">Blitz ${ps.length ? pct(bl / ps.length) : '—'}${ru.length ? ` · ${(ru.reduce((a, b) => a + b, 0) / ru.length).toFixed(1)} rushers on average` : ''}${rot.length ? ` · shell rotates after the snap ${pct(rr / rot.length)}` : ''}${bx.length ? ` · box ${(bx.reduce((a, b) => a + b, 0) / bx.length).toFixed(1)}` : ''}</div>`;
      const rn = M.filter((P) => P.rp === 'R').length; h += `<div class="note2">Offenses ran on ${pct(rn / n)} of these snaps.</div>`;
    }
    h += n < 8 ? '<div class="note2">⚠️ Small sample: treat it as a hint.</div>' : '';
  } else h += '<div class="note2">Nothing matches yet. Clear a choice.</div>';
  h += `<div class="act"><button class="btn" data-lvgo="1"${n ? '' : ' disabled'}>▶ Watch these ${n}</button><button class="btn" data-lvreset="1">↺ Next snap (clear)</button></div></div></div>`;
  return h;
}
$('report').addEventListener('click', (e) => {
  const b = e.target.closest('[data-lv],[data-lvgo],[data-lvreset]'); if (!b || ROOM !== 'live') return;
  if (b.dataset.lv) { const k = b.dataset.lv; LIVE[k] = LIVE[k] === b.dataset.v ? '' : b.dataset.v; renderList(); }
  else if (b.dataset.lvreset) { for (const k of ['pe', 'fm', 'qb', 'dn', 'ds', 'fz']) LIVE[k] = ''; renderList(); }
  else if (b.dataset.lvgo && LIST[0]) { AUTO = true; selectPlay(LIST[0][1], true); if (innerWidth <= 820) window.scrollTo({ top: 0, behavior: 'smooth' }); }
});
"""
rep("""window.FILM = {""", NEW + """window.FILM = { LIVE, """)
open('film_tpl.html', 'w', encoding='utf-8').write(s); print('live patched')
