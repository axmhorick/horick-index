# 📊 Exact-play trends (Dec 22): the scouting report, Live scout and tendency test name the play (Inside zone, Counter, PA deep shot, RB screen...),
# every situation opens into a breakdown, each bar plays its own cut-up, and shares are compared with the national average (built in make_page.py).
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function playO(' in s: sys.exit('already')
def rep(a, b):
    global s; assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
rep("['1d', '1st & 10'], ", "['1d', '1st & 10'], ['1l', '1st & long (11+)'], ")
rep("case '1d': return P.dn === 1 && P.ds >= 10;", "case '1d': return P.dn === 1 && P.ds === 10; case '1l': return P.dn === 1 && P.ds > 10;")
rep("""      <select id="fpos" aria-label="Position focus" style="grid-column:1 / -1"></select>""", """      <select id="fplay" aria-label="Play type"></select><select id="fpos" aria-label="Position focus"></select>""")
rep("if (f && P.f !== f) return false;\n", "if (f && P.f !== f) return false; if ($('fplay').value && playO(P) !== $('fplay').value) return false;\n")
rep("if (c && covFam(P) !== c) return false;", "if (c.startsWith('x:')) return P.rp === 'P' && P.cv === c.slice(2); if (c && c !== 'rot' && covFam(P) !== c) return false;")
rep("['bl', 'Blitzes'], ['rot', 'Disguised (rotated)']]", "['x:COVER 3 SEAM', 'Cover 3 Seam'], ['x:COVER 3 CLOUD', 'Cover 3 Cloud'], ['x:COVER 3 DBL CLOUD', 'Cover 3 Double Cloud'], ['x:COVER 1 DOUBLE', 'Cover 1 Double'], ['x:BRACKET', 'Bracket'], ['x:RED ZONE', 'Red zone coverage'], ['x:GOAL LINE', 'Goal line coverage'], ['x:PREVENT', 'Prevent'], ['x:COVER 0', 'Cover 0 (passes only)'], ['x:COVER 1', 'Cover 1 (passes only)'], ['x:COVER 2', 'Cover 2 (passes only)'], ['x:COVER 2 MAN', '2-Man (passes only)'], ['x:COVER 3', 'Cover 3 standard (passes only)'], ['x:COVER 4', 'Cover 4 (passes only)'], ['x:COVER 6', 'Cover 6 (passes only)'], ['x:MISCELLANEOUS', 'Other coverage'], ['bl', 'Blitzes'], ['rot', 'Disguised (rotated)']]")
rep("  opts($('fform'), [['', 'All formations']]", "  { const C = {}; for (const [P] of SRC) { const k = playO(P); if (k) C[k] = (C[k] || 0) + 1; } opts($('fplay'), [['', 'All play types']].concat(Object.entries(C).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, `${k} (${n})`])), true); }\n  opts($('fform'), [['', 'All formations']]")
rep("['fsit', 'fpers', 'fform', 'fcov'].forEach", "['fsit', 'fpers', 'fform', 'fcov', 'fplay'].forEach")
rep("['fsit', 'fpers', 'fform', 'fcov'].filter", "['fsit', 'fpers', 'fform', 'fcov', 'fplay'].filter")
rep("// ---------- scouting report (tendencies) ----------\n", r"""// ---------- scouting report (tendencies) ----------
// the exact play, from the charting: run concept (and who keeps it), or the kind of pass. '' = kneels, fumbled snaps, plays with no concept charted
const RCN = { 'INSIDE ZONE': 'Inside zone', 'OUTSIDE ZONE': 'Outside zone', MAN: 'Man blocking', COUNTER: 'Counter', POWER: 'Power', 'PULL LEAD': 'Pull lead', DRAW: 'Draw', TRAP: 'Trap', 'TRIPLE OPTION': 'Triple option', 'FB RUN': 'Fullback run', TRICK: 'Trick run' };
function playO(P) {
  if (P.rp === 'R') { const a = P.poa || ''; if (/KNEEL|FUMBLE|TRIP/.test(a)) return ''; if (P.rc === 'SNEAK' || /SNEAK/.test(a)) return 'QB sneak'; if (/JET SWEEP/.test(a)) return 'Jet sweep'; if (/END AROUND|REVERSE/.test(a)) return 'End around / reverse';
    const n = RCN[P.rc]; if (!n) return ''; return P.bc && P.bc === P.qb && !/OPTION|TRICK/.test(P.rc) ? 'QB ' + n.toLowerCase() : n; }
  if (P.scr) { const o = P.tg && P.O && P.O.find((x) => x[0] === P.tg), k = o ? o[1] : ''; return /^(HB|FB|TB|RB|WB)/.test(k) ? 'RB screen' : /^TE/.test(k) ? 'TE screen' : /WR/.test(k) ? 'WR screen' : 'Screen'; }
  const deep = P.pd != null && P.pd >= 20; if (P.pa) return deep ? 'Play-action deep shot' : 'Play action'; if (deep) return 'Deep shot'; if (P.tt != null && P.tt < 2.3 && !P.sk) return 'Quick game'; return 'Dropback';
}
const covX = (P) => (P.cv ? (P.cv === 'COVER 2 MAN' ? '2-Man' : P.cv === 'COVER 3 DBL CLOUD' ? 'Cover 3 Double Cloud' : P.cv.charAt(0) + P.cv.slice(1).toLowerCase().replace(/ (\w)/g, (m) => m.toUpperCase())) : '');
const covVal = (P) => 'x:' + P.cv;
const NATL = __NATL__; // { situation: { O: { play: share }, D: { coverage: share } } }, every FBS and FCS snap we have
""")
i = s.index("function tendRows(L) {"); j = s.index("function renderReport(SRC) {")
s = s[:i] + r"""const TR = { open: '', top: 0 };
const tally = (X, f) => { const C = {}; for (const [P] of X) { const k = f(P); if (k) { const o = (C[k] = C[k] || { n: 0, y: 0, P }); o.n++; o.y += P.g || 0; } } return Object.entries(C).sort((a, b) => b[1].n - a[1].n); };
function vsNat(k, side, call, n, N) { const a = ((NATL[k] || {})[side] || {})[call]; if (!a || n < 5 || N < 15) return ''; const r = n / N / a; return r >= 1.5 ? `<em class="up" title="National average ${pct(a)}">${r.toFixed(1)}× avg</em>` : r <= 0.5 ? `<em class="dn" title="National average ${pct(a)}">rare</em>` : ''; }
function tbars(k, side, R, N, val, more) { const mx = R.length ? R[0][1].n : 1, on = side === 'O' ? $('fplay').value : $('fcov').value, here = $('fsit').value === k;
  const main = R.filter(([, o], i) => i < 3 || (o.n >= 3 && o.n / N >= 0.02)), rest = R.filter((x) => !main.includes(x)).slice(0, 6);
  return main.map(([c, o]) => { const v = val ? val(c, o) : c; return `<button class="tb${here && on === v ? ' on' : ''}" data-tk="${k}" data-ts="${side}" data-tv="${esc(v)}" title="Watch these ${o.n}"><span>${esc(c)}${vsNat(k, side, c, o.n, N)}</span><b>${pct(o.n / N)}</b><small>${o.n}${more ? ' · ' + more(o) : ''}</small><u><i style="width:${Math.round(100 * o.n / mx)}%"></i></u></button>`; }).join('') + (rest.length ? `<p>Also: ${rest.map(([c, o]) => `${esc(c)} (${o.n})`).join(', ')}</p>` : ''); }
const topList = (R, n, N, f) => R.slice(0, n).map(([c, o]) => `${f ? f(c) : esc(c)} ${pct(o.n / N)}`).join(' · ');
function tendRows(L) { // one card per situation: the calls by name, and the full breakdown when it's opened
  const out = [];
  for (const [k, lab] of SITS.slice(1, 12)) {
    const X = L.filter(([P]) => sitOk(k, P)), open = TR.open === k; if (X.length < 6) continue; const head = (n, big, sub) => `<div class="tc${open ? ' op' : ''}"><button class="th" data-to="${k}" aria-expanded="${open}"><b>${lab}</b><span>${big}</span><small>${sub}</small></button>`;
    if (MODE === 'O') {
      const Y = X.filter(([P]) => playO(P)), N = Y.length; if (N < 6) continue; const all = tally(Y, playO), R = Y.filter(([P]) => P.rp === 'R'), Q = Y.filter(([P]) => P.rp === 'P');
      let h = head(N, `${pct(R.length / N)} run · ${N} plays`, topList(all, 3, N));
      if (open) { const y = (o) => `${(o.y / o.n).toFixed(1)} yds`, tr = tally(R, playO), tp = tally(Q, playO), dr = tally(R, (P) => runDir(P.poa).replace('Their ', '').toLowerCase()), rt = tally(Q, (P) => (P.rtg ? routeLabel(P.rtg) : '')), nt = rt.reduce((a, x) => a + x[1].n, 0);
        const who = {}; for (const [P, , G] of Q) if (P.tg) { const w = nm(G, 'O', whose(), P.tg) || jn(P.tg); who[w] = (who[w] || 0) + 1; } const tw = Object.entries(who).sort((a, b) => b[1] - a[1]).slice(0, 3), ntg = Object.values(who).reduce((a, b) => a + b, 0);
        const looks = tally(Y, (P) => (P.pe && P.f ? `${P.pe} · ${P.f.toLowerCase()}` : '')).filter((x) => x[1].n >= 8).map(([l, o]) => { const Z = Y.filter(([P]) => `${P.pe} · ${(P.f || '').toLowerCase()}` === l), t = tally(Z, playO)[0], base = (all.find((x) => x[0] === t[0])[1].n) / N; return { l, n: o.n, c: t[0], s: t[1].n / o.n, up: t[1].n / o.n - base, run: Z.filter(([P]) => P.rp === 'R').length / o.n }; }).sort((a, b) => b.up - a.up).slice(0, 3);
        h += `<div class="td">${tr.length ? `<h5>Runs (${R.length})</h5>${tbars(k, 'O', tr, N, null, y)}<p>Hits: ${topList(dr, 5, Math.max(1, dr.reduce((a, x) => a + x[1].n, 0)))}</p>` : ''}${tp.length ? `<h5>Passes (${Q.length})</h5>${tbars(k, 'O', tp, N, null, y)}${nt ? `<p>Routes thrown: ${topList(rt, 4, nt)}</p>` : ''}${ntg ? `<p>Targets: ${tw.map(([w, n]) => `${esc(w)} ${pct(n / ntg)}`).join(' · ')}</p>` : ''}` : ''}
          ${looks.length ? `<h5>When you see this look</h5>${looks.map((q) => `<p><b>${esc(q.l)}</b> (${q.n}): ${esc(q.c)} ${pct(q.s)}, run ${pct(q.run)}</p>`).join('')}` : ''}${N < 15 ? '<p>⚠️ Small sample: treat it as a hint.</p>' : ''}</div>`; }
      out.push(h + '</div>');
    } else {
      const Q = X.filter(([P]) => P.rp === 'P'), C = Q.filter(([P]) => P.cv), N = C.length; if (N < 6) continue; const all = tally(C, covX), bl = Q.filter(([P]) => P.bl).length;
      let h = head(N, `${pct(bl / Q.length)} blitz · ${Q.length} passes`, topList(all, 3, N));
      if (open) { const av = (Z, f) => { const v = Z.map(([P]) => f(P)).filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; }, R = X.filter(([P]) => P.rp === 'R' && playO(P)), rot = Q.filter(([P]) => P.ms && P.mp), ru = av(Q, (P) => (P.ru ? P.ru.length : null)), bx = av(X, (P) => P.box), fr = tally(X, (P) => (P.fr || '').toLowerCase()), nf = fr.reduce((a, x) => a + x[1].n, 0), pk = tally(X, (P) => (P.pk || '').toLowerCase()), np = pk.reduce((a, x) => a + x[1].n, 0), ag = tally(R, playO).filter((x) => x[1].n >= 3).sort((a, b) => b[1].y / b[1].n - a[1].y / a[1].n);
        h += `<div class="td"><h5>Coverages (${N})</h5>${tbars(k, 'D', all, N, (c, o) => covVal(o.P), (o) => { const Z = C.filter(([P]) => P.cv === o.P.cv); return `${(o.y / o.n).toFixed(1)} yds, blitz ${pct(Z.filter(([P]) => P.bl).length / Z.length)}`; })}
          <p>${ru != null ? `${ru.toFixed(1)} rushers on average` : ''}${rot.length ? ` · shell rotates ${pct(rot.filter(([P]) => P.ms !== P.mp).length / rot.length)}` : ''}${bx != null ? ` · ${bx.toFixed(1)} in the box` : ''}</p><h5>Front and package</h5><p>${topList(fr, 3, Math.max(1, nf))}</p><p>${topList(pk, 3, Math.max(1, np))}</p>
          ${ag.length ? `<h5>Runs against them (${R.length})</h5><p>Most yards: ${ag.slice(0, 3).map(([c, o]) => `${esc(c)} ${(o.y / o.n).toFixed(1)} (${o.n})`).join(' · ')}</p>${ag.length > 3 ? `<p>Fewest: ${ag.slice(-2).reverse().map(([c, o]) => `${esc(c)} ${(o.y / o.n).toFixed(1)} (${o.n})`).join(' · ')}</p>` : ''}` : ''}${N < 15 ? '<p>⚠️ Small sample: treat it as a hint.</p>' : ''}</div>`; }
      out.push(h + '</div>');
    }
  }
  return out.join('') || '<p>Not enough plays yet.</p>';
}
$('report').addEventListener('click', (e) => {
  if (ROOM !== 'scout') return; const o = e.target.closest('[data-to]'), b = e.target.closest('[data-tv]');
  if (o) { TR.open = TR.open === o.dataset.to ? '' : o.dataset.to; renderReport(sourcePlays()); const z = $('report').querySelector('.tc.op'), r = $('report').querySelector('.rep'); if (z && r) r.scrollTop += z.getBoundingClientRect().top - r.getBoundingClientRect().top - 6; return; }
  if (!b) return; const f = b.dataset.ts === 'O' ? 'fplay' : 'fcov', same = $('fsit').value === b.dataset.tk && $(f).value === b.dataset.tv; for (const id of ['fpers', 'fform', 'fcov', 'fplay', 'fsit']) $(id).value = '';
  if (!same) { FILTER = 'all'; [...$('chips').children].forEach((c, i) => c.classList.toggle('on', i === 0)); $('fsit').value = b.dataset.tk; $(f).value = b.dataset.tv; } renderList(); if (!same && LIST[0]) selectPlay(LIST[0][1], true);
});
""" + s[j:]
i = s.index("  const head = MODE === 'O' ? '<tr><th>Situation</th>"); j = s.index("\n", i); s = s[:i] + "  const was = R.querySelector('.rep'); if (was) TR.top = was.scrollTop;" + s[j:]
rep("<table>${head}${tendRows(SRC)}</table>", "<div class=\"tn\">Tap a situation to open it. Tap any play to watch every one of them.</div>${tendRows(SRC)}")
rep("  R.querySelector('details').ontoggle = ", "  R.querySelector('.rep').scrollTop = TR.top; R.querySelector('.rep').classList.toggle('sc', ROOM === 'scout');\n  R.querySelector('details').ontoggle = ")
# tendency test: guess the family, then see the exact play and what they call from that look by name
rep("const k = MODE === 'O' ? famO(Q) : covFam(Q) || '?';", "const k = MODE === 'O' ? playO(Q) || famO(Q) : covX(Q) || '?';")
rep("<b>${esc(MODE === 'O' ? truth : COVNAME[truth] || truth)}</b>.", "<b>${esc(MODE === 'O' ? truth + (playO(P) && playO(P) !== truth ? ': ' + playO(P) : '') : COVNAME[truth] ? covX(P) || COVNAME[truth] : truth)}</b>.")
# live scout
rep("const F = {}; M.forEach((P) => { const k = famO(P); F[k] = (F[k] || 0) + 1; });\n      h += bars(F, n);", "const F = {}; M.forEach((P) => { const k = playO(P) || 'Other'; F[k] = (F[k] || 0) + 1; }); const T8 = Object.entries(F).sort((a, b) => b[1] - a[1]);\n      h += `<div class=\"note2\">Run ${pct(M.filter((P) => P.rp === 'R').length / n)} · pass ${pct(M.filter((P) => P.rp === 'P').length / n)}</div>` + bars(Object.fromEntries(T8.slice(0, 8)), n);")
rep("${esc(lab(k))} ${pct(n / td.n)}`).join(', ')", "${esc(k)} ${pct(n / td.n)}`).join(', ')")
i = s.index("<div class=\"note2\" style=\"margin-top:6px\">Runs (${runs.length}): "); j = s.index("</div><div class=\"note2\">Where: ", i); s = s[:i] + "<div class=\"note2\" style=\"margin-top:6px\">Runs hit: " + s[j + len("</div><div class=\"note2\">Where: "):]
rep("ps.forEach((P) => { const k = covFam(P); if (k) C[k] = (C[k] || 0) + 1; });\n      if (ps.length) h += bars(C, ps.length, (k) => COVNAME[k] || k);", "ps.forEach((P) => { const k = covX(P); if (k) C[k] = (C[k] || 0) + 1; });\n      if (ps.length) h += bars(Object.fromEntries(Object.entries(C).sort((a, b) => b[1] - a[1]).slice(0, 8)), ps.length);")
rep(".rep .act { display:flex;", """.rep.sc { max-height:54vh; } .tn { color:#8e9ab8; margin:6px 0; } .tc { border:1px solid rgba(130,160,230,.18); border-radius:9px; margin:5px 0; background:rgba(8,14,28,.5); } .tc.op { border-color:rgba(62,224,255,.45); }
.th { display:grid; grid-template-columns:1fr auto; gap:2px 8px; width:100%; text-align:left; background:none; border:0; color:#dfe6f5; padding:8px 9px; font:400 12px/1.35 Inter, sans-serif; cursor:pointer; } .th b { font-weight:700; font-size:12.5px; color:#fff; } .th span { color:#ffd76a; font-variant-numeric:tabular-nums; } .th small { grid-column:1 / -1; font-size:12px; color:#b6c1d9; }
.td { padding:0 9px 9px; } .td h5 { margin:9px 0 3px; font:600 11.5px/1.2 Oswald, sans-serif; letter-spacing:.06em; text-transform:uppercase; color:#9fe9ff; } .td p { margin:4px 0 0; color:#b6c1d9; line-height:1.4; } .td p b { color:#fff; }
.tb { display:grid; grid-template-columns:1fr auto; gap:1px 8px; width:100%; text-align:left; background:none; border:0; border-radius:7px; color:#e8edf8; padding:6px 5px; font:500 12.5px/1.3 Inter, sans-serif; cursor:pointer; } .tb:hover, .tb.on { background:rgba(255,154,61,.14); } .tb.on { outline:1px solid var(--gold); } .tb b { font-variant-numeric:tabular-nums; } .tb small { grid-column:1 / -1; color:#93a0bd; font-size:11px; }
.tb u { grid-column:1 / -1; display:block; height:5px; border-radius:4px; background:rgba(130,160,230,.15); overflow:hidden; } .tb u i { display:block; height:100%; background:linear-gradient(90deg,#ff9a3d,#ffd76a); } .tb em { font:700 10.5px/1 Inter, sans-serif; margin-left:6px; padding:2px 5px; border-radius:5px; white-space:nowrap; } .tb em.up { background:rgba(53,208,127,.2); color:#7ff0b4; } .tb em.dn { background:rgba(130,160,230,.18); color:#a9b6d3; }
@media (max-width: 820px) { .rep.sc { max-height:none; } .tb { padding:9px 5px; } .th { padding:11px 9px; } }
.rep .act { display:flex;""")
open(p, 'w', encoding='utf-8').write(s); print('trends ok')
