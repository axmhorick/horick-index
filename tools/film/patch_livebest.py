# 🎯 Live scout (Dec 22): clips ranked by EPA from your side of the ball, and the calls that worked best against the look
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function liveBest(' in s: sys.exit('already')
def rep(a, b, n=1):
    global s; assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)
rep("const sp = NOSPOIL && !WATCHED.has(wkey(i)),", "const lv = ROOM === 'live', sp = !lv && NOSPOIL && !WATCHED.has(wkey(i)),")
rep("function spoilHidden() { return NOSPOIL", "function spoilHidden() { return ROOM !== 'live' && NOSPOIL")
rep("${((P.epa || 0) >= 0) === (MODE === 'O') ? 'pos' : 'neg'}\">${sp", "${((P.epa || 0) >= 0) === (MODE === 'O') !== lv ? 'pos' : 'neg'}\">${sp")
rep("  const nt = clip && clip.n ? `<span class=\"nt\">📝 ${esc(clip.n)}</span>` : '';", """  const nt = lv ? `<span class="nt" style="color:#9fb0d0">${liveNote(G, P)}</span>` : clip && clip.n ? `<span class="nt">📝 ${esc(clip.n)}</span>` : '';""")
rep("map(([P, r, G]) => [P, r, G]);\n", """map(([P, r, G]) => [P, r, G]);
  if (ROOM === 'live') { LIST = LIST.filter(([P]) => !/KNEEL/.test(P.poa || '')); LIVE.M = LIST; const k = [$('team').value, MODE, LIVE.pe, LIVE.fm, LIVE.qb, LIVE.dn, LIVE.ds, LIVE.fz].join('|'); if (LIVE.k !== k) { LIVE.k = k; LIVE.fx = null; } if (LIVE.fx) LIST = LIST.filter((x) => LIVE.fx.refs.has(x[1])); LIST = liveSort(LIST); }
""")
rep("const key = ROOM === 'game' ? off + '|' + P.dr : G.id;", "const key = ROOM === 'game' ? off + '|' + P.dr : ROOM === 'live' && LIVE.sort !== 'new' ? null : G.id;")
rep("  if (ROOM !== 'game') html = `<div class=\"dh\" style=\"position:static\">", "  if (ROOM === 'live') html = liveHead() + html; else if (ROOM !== 'game') html = `<div class=\"dh\" style=\"position:static\">")
rep("const LIVE = { pe: '',", """// ranked for whoever is scouting them: against an offense the best play is the one that cost them the most EPA, against a defense the one that gained the most
const liveGood = (P) => (P.epa == null ? null : MODE === 'O' ? -P.epa : P.epa);
function liveSort(L) { const v = LIVE.sort === 'worst' ? -1 : 1; if (LIVE.sort === 'new') return L.slice().sort((a, b) => (a[2].date < b[2].date ? 1 : a[2].date > b[2].date ? -1 : 0)); return L.slice().sort((a, b) => { const x = liveGood(a[0]), y = liveGood(b[0]); return x == null ? (y == null ? 0 : 1) : y == null ? -1 : (y - x) * v; }); }
function liveHead() { const n = LIST.length; return `<div class="lsort"><span>${n} play${n === 1 ? '' : 's'}${LIVE.fx ? ` · ${esc(LIVE.fx.label)} <button data-lfx="">✕</button>` : ''}</span><div class="seg">${[['best', MODE === 'O' ? 'Best for the D' : 'Best for the O'], ['worst', 'Worst'], ['new', 'Newest']].map(([k, l]) => `<button data-ls="${k}" class="${(LIVE.sort || 'best') === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>`; }
function liveNote(G, P) { const off = G.teams[G.codes.indexOf(P.o)], def = G.teams[G.codes.indexOf(P.o) ^ 1], d = new Date(G.date + 'T12:00:00'), dt = `${d.getMonth() + 1}/${d.getDate()}`; return MODE === 'O' ? `${esc(def)} called: ${esc([P.rp === 'P' ? covX(P) : (P.fr || '').toLowerCase() + ' front', P.rp === 'P' && P.ru ? `${P.ru.length}-man ${pressOf(P).sim ? 'sim pressure' : P.bl ? 'blitz' : 'rush'}` : P.bl ? 'run blitz' : '', P.stn && P.rp === 'P' ? 'stunt' : ''].filter((x) => x && x !== ' front').join(', '))} · ${dt}` : `${esc(off)} called: ${esc(callO(P) || (P.rp === 'R' ? 'Run' : 'Pass'))} · ${dt}`; }
function liveBest() { // calls that have worked against this look; small samples are pulled toward zero
  const M = LIVE.M || [], g = (Z, f) => { const m = {}; for (const x of Z) { const k = f(x[0]); if (k && x[0].epa != null) (m[k] = m[k] || []).push(x); } return Object.entries(m).filter(([, z]) => z.length >= 3).map(([k, z]) => ({ k, z, a: avgOf(z, (x) => x[0].epa), s: z.reduce((q, x) => q + liveGood(x[0]), 0) / (z.length + 5) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 3); };
  const ps = M.filter(([P]) => P.rp === 'P'), rn = M.filter(([P]) => P.rp === 'R' && playO(P)), R = MODE === 'O' ? [['Coverage vs their passes', g(ps, covX)], ['Rush vs their passes', g(ps, (P) => (P.ru ? (pressOf(P).sim ? 'Simulated pressure' : P.bl ? `${P.ru.length}-man blitz` : `${P.ru.length}-man rush`) + (P.stn ? ' + stunt' : '') : ''))], ['Front vs their runs', g(rn, (P) => (P.fr ? cap1(P.fr.toLowerCase()) : ''))]] : [['Runs', g(rn, playO)], ['Passes', g(ps, (P) => { const c = callO(P); return /^(Other|Isolated|Deep shot|Play-action deep)/.test(c) ? '' : c; })]];
  LIVE.B = R.flatMap((r) => r[1]); if (!LIVE.B.length) return M.length ? '<div class="note2">No call has beaten this look at least 3 times yet. The clips below are still ranked.</div>' : ''; let i = 0;
  return `<div class="lbest"><b>🏆 What has worked best against ${MODE === 'O' ? 'it' : 'them'}</b>${R.filter((r) => r[1].length).map(([l, L]) => `<div class="note2" style="margin-top:5px">${l}</div>${L.map((x) => `<button class="tb" data-lb="${i++}" title="Watch these ${x.z.length}"><span>${esc(x.k)}</span><b class="pos">${sgn(x.a, 2)}</b><small>EPA a play · ${x.z.length} plays · ${avgOf(x.z, (y) => y[0].g).toFixed(1)} yds</small></button>`).join('')}`).join('')}</div>`;
}
const LIVE = { sort: 'best', fx: null, M: [], pe: '',""")
rep("const M = LIST.map((x) => x[0]), n = M.length;", "const M = LIVE.M.map((x) => x[0]), n = M.length;")
rep("    h += n < 8 ? '<div class=\"note2\">⚠️ Small sample: treat it as a hint.</div>' : '';", "    h += n < 8 ? '<div class=\"note2\">⚠️ Small sample: treat it as a hint.</div>' : ''; h += liveBest();")
rep("▶ Watch these ${n}</button>", "▶ Watch, best first</button>")
rep("  else if (b.dataset.lvgo && LIST[0]) {", "  else if (b.dataset.lvgo && LIVE.M.length) { LIVE.fx = null; LIVE.sort = 'best'; renderList();")
rep("$('report').addEventListener('click', (e) => {\n  const b = e.target.closest('[data-lv],", """$('report').addEventListener('click', (e) => { const b = e.target.closest('[data-lb]'); if (!b || ROOM !== 'live') return; const x = LIVE.B[+b.dataset.lb]; if (!x) return; LIVE.fx = { label: x.k, refs: new Set(x.z.map((y) => y[1])) }; renderList(); if (LIST[0]) selectPlay(LIST[0][1], true); if (innerWidth <= 820) $('stage').scrollIntoView({ behavior: 'smooth' }); });
$('plays').addEventListener('click', (e) => { const b = e.target.closest('[data-ls],[data-lfx]'); if (!b) return; e.stopPropagation(); if (b.dataset.ls) LIVE.sort = b.dataset.ls; else LIVE.fx = null; renderList(); });
$('report').addEventListener('click', (e) => {
  const b = e.target.closest('[data-lv],""")
rep("\n.tl { border:", "\n.lsort { display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; padding:7px 10px; font-size:12px; color:#b6c1d9; } .lsort .seg button { padding:7px 9px; font-size:11.5px; white-space:nowrap; } .lsort span button { background:none; border:1px solid var(--line); border-radius:6px; color:#fff; padding:3px 7px; cursor:pointer; } .lbest { margin-top:9px; padding-top:8px; border-top:1px solid rgba(130,160,230,.2); } .lbest > b { color:#ffd76a; }\n.tl { border:")
open(p, 'w', encoding='utf-8').write(s); print('livebest ok')
# penalties decide these plays, not the call: they stay in the list but aren't ranked
s = open(p, encoding='utf-8').read()
rep("const liveGood = (P) => (P.epa == null ? null :", "const liveGood = (P) => (P.epa == null || P.pen ? null :")
rep("if (k && x[0].epa != null) (m[k]", "if (k && liveGood(x[0]) != null) (m[k]")
rep("? 'stunt' : ''].filter((x) => x && x !== ' front').join(', '))} · ${dt}`", "? 'stunt' : ''].filter((x) => x && x !== ' front').join(', '))} · ${dt}${pn}`")
rep("(P.rp === 'R' ? 'Run' : 'Pass'))} · ${dt}`; }", "(P.rp === 'R' ? 'Run' : 'Pass'))} · ${dt}${pn}`; }")
rep("dt = `${d.getMonth() + 1}/${d.getDate()}`; return MODE", "dt = `${d.getMonth() + 1}/${d.getDate()}`, pn = P.pen ? ' · penalty, not ranked' : ''; return MODE")
rep("${g === 0 ? 'no gain' : 'gain of ' + gt}`", "${g > 0 ? 'gain of ' + gt : gt}`")
# the breakdown's class name clashed with the TD tag
for a, b in (('<div class="td">', '<div class="tdb">'), (".td { padding:0 9px 9px; }", ".tdb { padding:0 9px 9px; }"), (".td h5", ".tdb h5"), (".td p ", ".tdb p "), (".td p b", ".tdb p b"), (".td em,", ".tdb em,"), (".td em.up,", ".tdb em.up,"), (".td em.dn,", ".tdb em.dn,")): s = s.replace(a, b)
open(p, 'w', encoding='utf-8').write(s); print('livebest 2 ok')
