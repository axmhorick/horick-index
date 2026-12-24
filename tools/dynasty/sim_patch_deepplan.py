# 📋 Dynasty game week: a real call sheet and a deeper scouting report (Dec 24). usage: sim_patch_deepplan.py page.html (public, joined or split, or private; safe to re-run)
# Before: 8 dropdowns (5 offense, 3 defense) of generic calls like "Short pass". Now 8 situations, each with up to 10 named offensive calls and
# 6 coverage + pressure calls, and a scouting report with their top runs, passes, formations, coverages and pressure in every one.
# Balance kept: a full sheet of counters is still worth +0.5. A called sheet play is +2% yards (was +3%, but only 4 spots had one);
# sheet calls on defense now help too, 2% fewer yards. Old saves: last week's 8-slot sheet is dropped, everything else stays.
import sys
f = sys.argv[1]; s = open(f, encoding='utf-8').read()
if '/*DEEPPLAN*/' in s: print('already in', f); sys.exit(0)
def cut(a, b, new):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); i = s.index(a); j = s.index(b, i); s = s[:i] + new + s[j:]
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
CORE = r"""/*DEEPPLAN*/
  const SITQ = [['e', '1st & 10'], ['l', '2nd & long'], ['s', 'Short yardage'], ['m', '3rd & medium'], ['L', '3rd & long'], ['2m', 'Two-minute'], ['rz', 'Red zone'], ['gl', 'Goal line']];
  const OGR = [['run', '🏃 Runs'], ['quick', '⚡ Quick game'], ['mid', '🎯 Dropback'], ['deep', '🚀 Shots'], ['pa', '🎭 Play action'], ['screen', '🪤 Screens & RPOs']];
  const DGR = [['zone', '🧱 Zone'], ['man', '🔒 Man'], ['pres', '🔥 Pressure']];
  const DCALL = [['zone', 'c3', 'none'], ['zone', 'c4', 'none'], ['zone', 'c2', 'none'], ['zone', 'c6', 'none'], ['man', 'c1', 'none'], ['man', 'c2m', 'none'], ['pres', 'c3', 'fire'], ['pres', 'c1', 'fire'], ['pres', 'c3', 'sim'], ['pres', 'c4', 'sim'], ['pres', 'c2', 'sim'], ['pres', 'c1', 'all'], ['pres', 'c0', 'all']].map(([g, c, p]) => ({ id: c + '|' + p, g, c, p }));
  const PSH = { none: '4-man rush', sim: 'sim pressure', fire: '5-man pressure', all: 'all-out blitz' }, dName = (d) => (A.COV[d.c].label + (d.p === 'none' ? '' : ', ' + PSH[d.p]));
  const famOf = (c) => { const x = A.CON[c].fam; return x === 'rpo' ? 'screen' : x; };
  const OMAX = 10, DMAX = 6, ONEED = 5, DNEED = 3, sb = (b) => (b === '2m' ? 'L' : b);
  const mixN = (o) => { const e = Object.entries(o || {}).filter((x) => x[1] > 0), t = e.reduce((a, x) => a + x[1], 0) || 1; return e.map(([k, v]) => [k, v / t]).sort((a, b) => b[1] - a[1]); };
  // Scouting = the opponent's own play-callers, asked what they would call: 300 snaps per situation on each side of the ball,
  // through the same code that calls the game, so the report is what they do.
  const SPOTS = { e: [[1, 10, 35]], l: [[2, 8, 38], [2, 11, 30]], s: [[2, 2, 45], [3, 1, 52], [3, 2, 40]], m: [[3, 4, 45], [3, 6, 40]], L: [[3, 8, 38], [3, 12, 32]], '2m': [[1, 10, 45], [2, 7, 50], [3, 5, 55]], rz: [[1, 10, 84], [2, 6, 88], [3, 5, 87]], gl: [[1, 3, 97], [2, 2, 98], [3, 2, 98]] };
  let SCM = {}, GOOD = {};
  function scoutAt(opp, b) {
    const k = opp + '|' + b; if (SCM[k]) return SCM[k];
    const S = dynS(), me = (S && S.team !== opp && D.teams[S.team] && S.team) || Object.keys(D.teams).find((t) => t !== opp), c = { runs: {}, pass: {}, fam: {}, pers: {}, form: {}, cov: {}, front: {}, pkg: {}, pres: {} }, add = (o, x) => { if (x != null) o[x] = (o[x] || 0) + 1; }; let nr = 0, n = 0, m = 0;
    let seed = 7; for (const ch of k) seed = (seed * 31 + ch.charCodeAt(0)) % 1e9;
    const g = E.init(D, me, opp, { neutral: true, seed: seed + 1 }); g.ko = null; g.pat = null; g.qtr = b === '2m' ? 2 : 1; g.clock = b === '2m' ? 85 : 600;
    for (let i = 0; i < 300; i++) for (const side of ['away', 'home']) {
      const [d, t, y] = SPOTS[b][i % SPOTS[b].length]; g.down = d; g.togo = t; g.ball = y; g.poss = side; g.advHist = { home: [], away: [] };
      const oc = A.aiOff(g); if (!oc || oc.st || !A.CON[oc.concept]) continue;
      if (side === 'away') { n++; const C = A.CON[oc.concept]; if (C.kind === 'run') { nr++; add(c.runs, oc.concept); } else { add(c.pass, oc.concept); add(c.fam, famOf(oc.concept)); } add(c.pers, oc.pers); add(c.form, oc.form); }
      else { const dc = A.aiDef(g, oc); m++; add(c.cov, dc.cov); add(c.front, dc.front); add(c.pkg, dc.pkg); add(c.pres, dc.pres); }
    }
    const pp = (c.pres.fire || 0) + (c.pres.all || 0);
    return (SCM[k] = { run: nr / Math.max(1, n), runs: mixN(c.runs), pass: mixN(c.pass), fam: mixN(c.fam), pers: mixN(c.pers), form: mixN(c.form), cov: mixN(c.cov), front: mixN(c.front), pkg: mixN(c.pkg), pres: mixN(c.pres), blitz: pp / Math.max(1, m), src: PRIV() && window.__TEND__[opp] ? 'pff' : 'sim' });
  }
  const FIT = { L: { mid: 0.35, deep: 0.25, quick: -0.35, screen: 0, pa: -0.3 }, '2m': { mid: 0.35, deep: 0.2, quick: 0.1, screen: -0.1, pa: -0.6 }, s: { quick: 0.25, pa: 0.2, deep: -0.5, mid: -0.2 }, gl: { quick: 0.3, pa: 0.3, mid: -0.3 }, m: { quick: 0.15, mid: 0.2 }, rz: { quick: 0.15, mid: 0.1, deep: -0.3 }, l: { mid: 0.2, screen: 0.1 } };
  const candO = (b) => Object.keys(A.CON).filter((c) => { const C = A.CON[c]; if (c === 'sneak') return b === 's' || b === 'gl'; if (b === 'gl' && (C.fam === 'deep' || C.fam === 'screen')) return false; if (sb(b) === 'L' && C.kind === 'run') return ['draw', 'qb_draw', 'trap', 'iz', 'option'].includes(c); return true; });
  function valO(c, b, sc) {
    const C = A.CON[c], w = (L, o) => L.reduce((a, [k, v]) => a + v * ((o || {})[k] || 0), 0);
    if (C.kind === 'run') return w(sc.front, C.front) + w(sc.cov, C.cov) + w(sc.pkg, C.pkg) + (sc.blitz || 0) * ((C.pres || {}).fire || 0) + ((b === 's' || b === 'gl') && ['power', 'duo', 'qbpower', 'sneak', 'iso'].includes(c) ? 0.4 : 0);
    return (C.mat ? w(sc.cov, C.mat) : 0.2) + ((FIT[b] || {})[C.fam] || 0) + (sc.blitz || 0) * (C.fam === 'screen' ? 0.6 : C.pr === 'hot' ? 0.3 : 0);
  }
  const FMAT = {}; function famCov(f, cov) { const k = f + cov; if (FMAT[k] != null) return FMAT[k]; const L = Object.values(A.CON).filter((C) => C.mat && C.fam === f); return (FMAT[k] = L.length ? L.reduce((a, C) => a + C.mat[cov], 0) / L.length : 0); }
  // what stops their mix here: coverage against the pass families they lean on, rush vs. how fast the ball comes out, bodies vs. the run, big-play risk
  function valD(d, b, sc) {
    const f = Object.fromEntries(sc.fam), quick = (f.quick || 0) + (f.screen || 0), fs = ['quick', 'mid', 'deep', 'pa', 'screen'], base = fs.reduce((a, k) => a + famCov(k, d.c), 0) / fs.length, pass = 0.7 * base - sc.fam.reduce((a, [k, v]) => a + v * famCov(k, d.c), 0) - (A.PRES[d.p].big - 0.95) * (0.5 + (f.deep || 0) + (f.pa || 0)) * (b === 'gl' ? 0.2 : 0.7) - (d.c === 'c0' && b !== 'gl' ? 0.15 : 0);
    const pr = { none: 0, sim: 0.12, fire: 0.3 - 0.6 * quick, all: 0.45 - 1.2 * quick }[d.p] * (sb(b) === 'L' ? 1.3 : 1), hi = A.COV[d.c].high, rn = (hi === 0 ? 0.5 : hi === 1 ? 0.45 : 0) + (d.p === 'fire' || d.p === 'all' ? 0.1 : 0);
    return (1 - sc.run) * (pass + pr) + sc.run * rn;
  }
  function good(opp, b) { // the calls that counter what they do there: best 4 runs and best 7 passes (long yardage: 1 run), best 5 on defense
    const k = opp + '|' + b; if (GOOD[k]) return GOOD[k]; const sc = scoutAt(opp, b), rank = (L, f, n) => L.map((x) => [x, f(x)]).sort((x, y) => y[1] - x[1]).slice(0, n).map((x) => x[0]), O = candO(b);
    const o = rank(O.filter((c) => A.CON[c].kind === 'run'), (c) => valO(c, b, sc), sb(b) === 'L' ? 1 : 4).concat(rank(O.filter((c) => A.CON[c].kind !== 'run'), (c) => valO(c, b, sc), 7));
    return (GOOD[k] = { o, d: rank(DCALL, (d) => valD(d, b, sc), 5).map((d) => d.id) });
  }
  const gwKey = (S, opp) => `${S.year}|${S.phase}|${S.wi}|${opp}`;
  const emptySheet = () => ({ v: 2, o: Object.fromEntries(SITQ.map(([b]) => [b, []])), d: Object.fromEntries(SITQ.map(([b]) => [b, []])) });
  function gwOf(S, opp) {
    if (!S || !opp) return null; if (!S.gw || S.gw.k !== gwKey(S, opp)) { const prev = S.gw; SCM = {}; GOOD = {}; S.gw = { k: gwKey(S, opp), sheet: emptySheet(), split: prev && prev.split ? prev.split : { film: 34, inst: 33, cond: 33 } }; }
    if (!S.gw.sheet || S.gw.sheet.v !== 2) { S.gw.sheet = emptySheet(); delete S.gw.auto; } return S.gw;
  }
  const instCap = (G) => 24 + Math.round(G.split.inst || 0);
  const usedN = (G) => SITQ.reduce((a, [b]) => a + G.sheet.o[b].length + G.sheet.d[b].length, 0);
  const counters = (G, opp) => SITQ.reduce((a, [b]) => { const g = good(opp, b); return a + G.sheet.o[b].filter((c) => g.o.includes(c)).length + G.sheet.d[b].filter((c) => g.d.includes(c)).length; }, 0);
  const sheetScore = (G, opp) => SITQ.reduce((a, [b]) => { const g = good(opp, b); return a + Math.min(1, G.sheet.o[b].filter((c) => g.o.includes(c)).length / ONEED) + Math.min(1, G.sheet.d[b].filter((c) => g.d.includes(c)).length / DNEED); }, 0) / (2 * SITQ.length);
  // 🤖 staff fills whatever is open: solid, not perfect
  function staffFill(G, opp) {
    const cap = instCap(G); let n = usedN(G);
    for (let pass = 0; pass < 5; pass++) for (const [b] of SITQ) { const g = good(opp, b), O = candO(b);
      for (const [L, all, best, max] of [[G.sheet.o[b], O, g.o, 5], [G.sheet.d[b], DCALL.map((d) => d.id), g.d, 3]]) { if (n >= cap || L.length >= max) continue; const pool = (Math.random() < 0.4 ? best : all).filter((x) => !L.includes(x)); if (pool.length) { L.push(pick(pool)); n++; } } }
  }
  function trimSheet(G) { let n = usedN(G) - instCap(G); for (let i = SITQ.length - 1; n > 0 && i >= 0; i = i ? i - 1 : usedN(G) ? SITQ.length - 1 : -1) { const b = SITQ[i][0], L = G.sheet.o[b].length > G.sheet.d[b].length ? G.sheet.o[b] : G.sheet.d[b]; if (L.length) { L.pop(); n--; } } }
  const planB = (g) => ((g.qtr === 2 || g.qtr === 4) && g.clock <= 120 && !(g.ball >= 80) ? '2m' : A.bucket(g));
  function onPlan(g, side, id) { try { const S = dynS(); if (!S || !S.gw || !S.gw.sheet || S.gw.sheet.v !== 2 || !g) return false; const me = g.home && g.home.name === S.team ? 'home' : g.away && g.away.name === S.team ? 'away' : null; if (!me || S.gw.k !== gwKey(S, g[other(me)].name)) return false; return (S.gw.sheet[side][planB(g)] || []).includes(id); } catch (e) { return false; } }
  function ensureAuto(S, opp) {
    if (!S || !opp || !S.gwAuto || !A || !E || !D.teams[opp]) return;
    const G = gwOf(S, opp); if (G.auto) return; G.auto = 1; staffFill(G, opp);
"""
rep_a = "  const covToDef = (cov, bl) =>"
cut("  const SLOTS = [['op',", "    const pk = `${S.year}|${S.phase}", CORE)
rep("and a call sheet with ${sheetScore(G, tn)} counter${sheetScore(G, tn) === 1 ? '' : 's'}.`", "and a ${usedN(G)}-call sheet with ${counters(G, opp)} counters.`")
rep("const tn = tendencies(opp); if (!tn) return 0; return Math.min(0.5, 0.1 * sheetScore(S.gw, tn)) + filmAdj(opp);", "if (!D.teams[opp]) return 0; gwOf(S, opp); return 0.5 * sheetScore(S.gw, opp) + filmAdj(opp);")
CARD = r"""  const gwOpen = new Set(['e']);
  document.addEventListener('toggle', (ev) => { const t = ev.target; if (t && t.dataset && t.dataset.gwo) { if (t.open) gwOpen.add(t.dataset.gwo); else gwOpen.delete(t.dataset.gwo); } }, true);
  function gwCard(S, opp) {
    if (!S || !opp || !A || !E || !D.teams[opp]) return '';
    ensureAuto(S, opp); const G = gwOf(S, opp), cap = instCap(G), used = usedN(G), sc = counters(G, opp), adj = 0.5 * sheetScore(G, opp), full = used >= cap;
    const cn = (c) => esc(A.CON[c].label), pl = (L, f, n) => L.slice(0, n).map(([k, v]) => `${esc(f(k))} ${pct(v)}`).join(' · ') || '—', src = scoutAt(opp, 'e').src === 'pff' ? 'from PFF charting' : 'what their staff calls in the sim, from their season numbers and style';
    const row = (l, v) => `<div class="gp-r"><span>${l}</span><b>${v}</b></div>`;
    const chips = (b, sd, groups, items, label, best) => groups.map(([g, t]) => { const L = items.filter((x) => x.g === g); return L.length ? `<div class="gp-g"><i>${t}</i>${L.map((x) => { const on = G.sheet[sd][b].includes(x.id), mx = G.sheet[sd][b].length >= (sd === 'o' ? OMAX : DMAX); return `<button class="gp-c${on ? ' on' : ''}" data-gpc="${sd}~${b}~${x.id}" aria-pressed="${on}"${!on && (full || mx) ? ' disabled' : ''}>${best.includes(x.id) ? '✅ ' : ''}${esc(label(x))}</button>`; }).join('')}</div>` : ''; }).join('');
    const sits = SITQ.map(([b, lab]) => { const s = scoutAt(opp, b), g = good(opp, b), no = G.sheet.o[b].length, nd = G.sheet.d[b].length;
      return `<details class="gp-s" data-gwo="${b}"${gwOpen.has(b) ? ' open' : ''}><summary><b>${lab}</b><span>${no} offense · ${nd} defense</span></summary>
        <div class="gp-2"><div><h4>🔎 When they have the ball</h4>${row('Run / pass', `${pct(s.run)} / ${pct(1 - s.run)}`)}${row('Runs', pl(s.runs, (c) => A.CON[c].label.replace(/ \(.*/, ''), 5))}${row('Passes', pl(s.pass, (c) => A.CON[c].label.replace(/ \(.*/, ''), 5))}${row('Kind', pl(s.fam, (f) => PCL[f] || f, 3))}${row('Personnel', pl(s.pers, (p) => p, 3))}${row('Lines up in', pl(s.form, (f) => A.FORMS[f].label.replace(/ \(.*/, ''), 3))}</div>
        <div><h4>🔎 When you have the ball</h4>${row('Coverage', pl(s.cov, (c) => A.COV[c].label, 4))}${row('Blitz', pct(s.blitz))}${row('Package', pl(s.pkg, (p) => (A.PKG[p] ? A.PKG[p].label.replace(/ \(.*/, '') : p), 2))}${row('Front', pl(s.front, (f) => (A.FRONT[f] || f).replace(/ \(.*| \/.*/, ''), 3))}</div></div>
        <h4>⚔️ Your offense: ${no} of ${OMAX}</h4>${chips(b, 'o', OGR, candO(b).map((c) => ({ id: c, g: famOf(c) })), (x) => A.CON[x.id].label.replace(/ \(.*/, ''), g.o)}
        <h4>🛡️ Your defense: ${nd} of ${DMAX}</h4>${chips(b, 'd', DGR, DCALL, dName, g.d)}</details>`; }).join('');
    const sp = G.split, film = sp.film, asg = Math.round(60 + film * 0.4);
    return `<div class="dp-card gw-card"><div class="gw-top"><b>📋 Game plan: ${esc(opp)}</b><button class="l3-chip${S.gwAuto ? ' on' : ''}" data-gwauto="1">🤖 Staff handles prep: ${S.gwAuto ? 'on' : 'off'}</button></div>
      ${S.gwAuto ? `<p class="hint" style="margin:4px 0">Your staff fills the call sheet, sets practice and takes the film quiz every week. They're solid, not perfect. Tap any call to change it.</p>` : ''}
      <p class="hint" style="margin:4px 0">Tendencies are ${src}. ✅ = a call that counters what they do there. Get ${ONEED} on offense and ${DNEED} on defense in every situation for the full <b>+0.5</b>, on top of the prep quiz.</p>
      <div class="gp-top"><b>🗒️ Call sheet: ${used} of ${cap} calls</b> <span>${sc} counters (+${adj.toFixed(2)})</span><button class="btn" data-gpfill="1"${full ? ' disabled' : ''}>🤖 Fill the rest</button><button class="btn" data-gpclear="1"${used ? '' : ' disabled'}>Clear</button></div>
      ${sits}
      <p class="hint">In the game, calling something from the sheet in its situation gets the practice reps: 2% more yards on offense, 2% fewer allowed on defense. 📋 marks those calls. More install time in practice makes room for more calls.</p>
      <div class="gw-clips"><button class="btn" data-gwclip="run" data-opp="${esc(opp)}">▶ Their go-to run</button><button class="btn" data-gwclip="pass" data-opp="${esc(opp)}">▶ Their go-to pass</button><button class="btn" data-gwclip="d3" data-opp="${esc(opp)}">▶ Their 3rd-down coverage</button></div>
      ${PRIV() ? `<p class="hint">🎞️ <a href="film.html">Watch their real snaps in the Film Room</a> (🔎 Scout → ${esc(opp)} → 🧠 Tendency test). ${filmAdj(opp) > 0 ? `✅ Your tendency test counts: +${filmAdj(opp).toFixed(2)}.` : '6 of 10 on their tendency test adds up to +0.25.'}</p>` : ''}
"""
cut("  function gwCard(S, opp) {", "      <details class=\"sec\"><summary>🏋️ Practice split</summary>", CARD)
rep("if (onO) { const sl = SLOTS.find((s) => s[3] === 'o' && s[2] === b && S.gw.sheet[s[0]] === play); if (sl) a = merge(a, { pym: 1.03, rym: 1.03 });", "const sh = S.gw.sheet && S.gw.sheet.v === 2 ? S.gw.sheet : null, pb = planB(g), cl = g._advCall;\n        if (onO) { const L = (sh && sh.o[pb]) || []; if (cl ? L.includes(cl.oc.concept) : L.some((c) => A.CON[c] && A.CON[c].key === play)) { const m = cl ? 1.02 : 1.01; a = merge(a, { pym: m, rym: m }); }")
rep("        else { a = merge(a, { bigm: 1 - (sp.film - 33) / 450 });", "        else { const L = (sh && sh.d[pb]) || [], B = BDEF[def], id = cl ? cl.dc.cov + '|' + cl.dc.pres : B ? B[2] + '|' + B[3] : ''; if (L.includes(id)) { const m = cl ? 0.98 : 0.99; a = merge(a, { pym: m, rym: m }); } a = merge(a, { bigm: 1 - (sp.film - 33) / 450 });")
rep("const sp = S.gw.split, b = bucketOf(g);", "const sp = S.gw.split;")
rep("    if (t.dataset && t.dataset.gws != null) { S.gw.sheet[t.dataset.gws] = t.value || undefined; if (!t.value) delete S.gw.sheet[t.dataset.gws]; persist(); }\n    else if (t.dataset && t.dataset.gwr)", "    if (t.dataset && t.dataset.gwr)")
rep("const cap = instCap(S.gw); const ks = SLOTS.map((s) => s[0]).filter((x) => S.gw.sheet[x]); ks.slice(cap).forEach((x) => delete S.gw.sheet[x]); persist(); }", "if (S.gw.sheet && S.gw.sheet.v === 2) trimSheet(S.gw); persist(); }")
rep("    else if (t.closest('[data-gwclip]'))", """    else if (t.closest('[data-gpc]')) { const S = dynS(); if (S && S.gw && S.gw.sheet && S.gw.sheet.v === 2) { const [sd, b, id] = t.closest('[data-gpc]').dataset.gpc.split('~'), L = S.gw.sheet[sd][b], i = L.indexOf(id); if (i >= 0) L.splice(i, 1); else if (usedN(S.gw) < instCap(S.gw) && L.length < (sd === 'o' ? OMAX : DMAX)) L.push(id); persist(); } }
    else if (t.closest('[data-gpfill]')) { const S = dynS(); if (S && S.gw) { staffFill(S.gw, S.gw.k.split('|').slice(3).join('|')); persist(); } }
    else if (t.closest('[data-gpclear]')) { const S = dynS(); if (S && S.gw) { S.gw.sheet = emptySheet(); persist(); } }
    else if (t.closest('[data-gwclip]'))""")
rep("return { open, filmSession, iqHub, lesson, quiz, gwCard,", "return { onPlan, good, scoutAt, open, filmSession, iqHub, lesson, quiz, gwCard,")
rep("g._adv = R.A; const e = E.snap(g, R.key, 'base'); g._adv = null;", "g._adv = R.A; g._advCall = { oc, dc }; let e; try { e = E.snap(g, R.key, 'base'); } finally { g._advCall = null; } g._adv = null;")
rep("${sel ? '✅ ' : r.star ? '⭐ ' : ''}${A.CON[r.concept].label}</span>", "${sel ? '✅ ' : r.star ? '⭐ ' : ''}${typeof NNILEARN === 'object' && NNILEARN.onPlan(g, 'o', r.concept) ? '📋 ' : ''}${A.CON[r.concept].label}</span>")
rep("${sel ? '✅ ' : r.star ? '⭐ ' : ''}${A.COV[r.cov].label}", "${sel ? '✅ ' : r.star ? '⭐ ' : ''}${typeof NNILEARN === 'object' && NNILEARN.onPlan(g, 'd', r.cov + '|' + r.pres) ? '📋 ' : ''}${A.COV[r.cov].label}")
# every team gets its own identity in the public sim: a steady lean on the league mix, set by the team's name, so scouting one team differs from the next.
# The AI calls plays from the same numbers, so what the report says is what they do. Real tendencies (private build) are untouched.
rep("  function dprofile(T, b) {", r"""  function tilt(o, name, amt) {
    if (!o || !name) return o; const h = (x) => { let v = 2166136261; for (let i = 0; i < x.length; i++) v = Math.imul(v ^ x.charCodeAt(i), 16777619); v = Math.imul(v ^ (v >>> 15), 2246822507); v = Math.imul(v ^ (v >>> 13), 3266489909); return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
    const t0 = Object.values(o).reduce((a, v) => a + v, 0), L = Object.entries(o).map(([k, v]) => [k, v * Math.exp(amt * (2 * h(name + '|' + k) - 1))]), t = L.reduce((a, x) => a + x[1], 0) || 1; return Object.fromEntries(L.map(([k, v]) => [k, v * t0 / t]));
  }
  function dprofile(T, b) {""")
rep("cov: (d && d.cov && Object.keys(d.cov).length ? d.cov : D_COV[b]), blitz: d ? d.blitz : D_BLITZ[b], pkg: (P && P.pkg) || null, front: (P && P.front && Object.keys(P.front).length ? P.front : null)", "cov: (d && d.cov && Object.keys(d.cov).length ? d.cov : tilt(D_COV[b], T.name, 0.9)), blitz: d ? d.blitz : D_BLITZ[b] * Object.values(tilt({ blitz: 1, rest: 1 }, T.name, 0.45))[0], pkg: (P && P.pkg) || null, front: (P && P.front && Object.keys(P.front).length ? P.front : tilt({ over: 0.4, under: 0.35, odd: 0.2, bear: 0.05 }, T.name, 0.8))")
rep("return { src: 'public', run: null, pers, form: null, runc, passc: null };", "return { src: 'public', run: null, pers: tilt(pers, T.name, 0.35), form: null, runc: tilt(runc, T.name, 0.7), passc: null };")
rep(".gw-sl{display:flex;", """.gp-top{display:flex;gap:6px 10px;align-items:center;flex-wrap:wrap;margin:8px 0}.gp-top .btn{padding:7px 11px;font-size:13px;width:auto}
.gp-s{border:1px solid rgba(130,160,230,.25);border-radius:10px;margin:6px 0;padding:0 10px}.gp-s summary{cursor:pointer;display:flex;justify-content:space-between;gap:8px;padding:10px 0}.gp-s summary span{color:#9fb0d0;font-size:13px}.gp-s[open]{padding-bottom:10px}.gp-s h4{margin:10px 0 4px;font-size:14px}
.gp-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:0 20px}.gp-r{display:flex;gap:8px;font-size:13px;padding:3px 0;border-bottom:1px solid rgba(130,160,230,.12)}.gp-r span{flex:0 0 84px;color:#9fb0d0}.gp-r b{font-weight:500}
.gp-g{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:5px 0}.gp-g i{font-style:normal;font-size:12px;color:#9fb0d0;flex:0 0 100%}.gp-c{font:inherit;font-size:13px;padding:7px 10px;border-radius:999px;border:1px solid rgba(130,160,230,.35);background:rgba(8,12,22,.6);color:#dfe7fb;cursor:pointer}.gp-c.on{background:#ffcf4a;border-color:#ffcf4a;color:#14181f;font-weight:600}.gp-c:disabled{opacity:.4;cursor:default}
.gw-sl{display:flex;""")
open(f, 'w', encoding='utf-8').write(s); print('deep game plan in', f)
