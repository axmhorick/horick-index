# 🏈 Season record without the non-playoff bowls, which get their own tiles. usage: bowl_record.py page.html ... (template, public or private page; safe to re-run)
# The page counts from the picks themselves. Before saving, this checks that every pick counted together still equals picks_summary,
# so if the engine's tier cutoffs ever change it stops here instead of showing wrong numbers. Run it AFTER the data is in the page.
import json, re, sys
CUT = {'result': (4.2, 8.3), 'total_result': (4.2, 8.3), 'tt': (2, 4)}
JS_AT = "dash.draw('atsTiles', (el) => {"
JS_END = "\nconst WKNAME = "
JS = r"""// ---- 🏈 season record leaves out the non-playoff bowls (tools/site/bowl_record.py) ----
function bowlOnly(all) { // week 16+ except Army-Navy and every playoff game; a playoff team never plays a non-playoff bowl
  const isCfp = (r) => /CFP|Playoff|National Championship/i.test((bowlFor(r) || '') + ' ' + (r.source || '')), T = new Set();
  for (const r of all) if (+r.week >= 16 && isCfp(r)) { T.add(r.away); T.add(r.home); }
  return (r) => +r.week >= 16 && !isCfp(r) && !(T.has(r.away) && T.has(r.home)) && [r.away, r.home].sort().join('|') !== 'Army|Navy';
}
function pickRec(R, kind, tier) { // same tiers as the season summary: 4.2 and 8.3 points for spreads and totals, 2 and 4 for team totals
  const cut = kind === 'tt' ? [2, 4] : [4.2, 8.3], o = { w: 0, l: 0, p: 0 };
  const add = (z, e) => { if (!z || (tier && tier !== (e >= cut[1] ? 'strong' : e >= cut[0] ? 'medium' : 'lean'))) return; o[z === 'win' ? 'w' : z === 'loss' ? 'l' : 'p']++; };
  for (const r of R) { if (kind === 'tt') for (const s of ['away', 'home']) add(r['tt_' + s + '_result'], r['tt_' + s + '_conf'] === 'strong' ? 9 : r['tt_' + s + '_conf'] === 'medium' ? 3 : 0); else if (kind === 'tot') add(r.total_result, Math.abs(+r.total_edge)); else add(r.result, Math.abs(+r.edge)); }
  o.u = Math.round((o.w - 1.1 * o.l) * 10) / 10; o.pct = o.w + o.l ? (100 * o.w / (o.w + o.l)).toFixed(1) : ''; return o;
}
dash.draw('atsTiles', (el) => {
  const all = ok('picks');
  el.replaceChildren();
  if (!all) { el.textContent = '—'; return; }
  const isB = bowlOnly(all), season = all.filter((r) => !isB(r)), bowls = all.filter(isB);
  const tile = (R, kind, tier, label) => {
    const x = pickRec(R, kind, tier), box = document.createElement('div'), l = document.createElement('div'), v = document.createElement('div'), sub = document.createElement('div');
    l.className = 'pr-stat-l'; l.textContent = label; v.className = 'pr-stat-v'; v.textContent = x.w + '-' + x.l; sub.className = 'pr-stat-r';
    sub.textContent = x.pct ? `${x.pct}% · ${(x.u > 0 ? '+' : '') + x.u.toFixed(1)} units` : 'No graded games yet'; box.append(l, v, sub); el.append(box);
  };
  for (const [k, names] of [['ats', ['Season ATS', 'ATS strong', 'ATS medium', 'ATS lean']], ['tot', ['Season O/U', 'O/U strong', 'O/U medium', 'O/U lean']], ['tt', ['Season team totals', 'Team totals edge 4+', 'Team totals edge 2-4', 'Team totals edge under 2']]]) names.forEach((n, i) => tile(season, k, ['', 'strong', 'medium', 'lean'][i], n));
  if (bowls.length) {
    const n = document.createElement('p'); n.className = 'pr-muted'; n.style.cssText = 'grid-column:1/-1;flex-basis:100%;font-size:13px;margin:6px 0 0';
    n.textContent = 'Bowl games outside the playoff are kept out of the season record. Opt-outs, transfers and coaching changes make them harder to read. Playoff games count toward the season.'; el.append(n);
    tile(bowls, 'ats', '', 'Bowls ATS'); tile(bowls, 'tot', '', 'Bowls O/U'); tile(bowls, 'tt', '', 'Bowls team totals');
  }
});
"""
REC_A = "    const tally = (k) => { let w = 0, l = 0, p = 0; for (const r of rows) {"
REC_B = "    recEl.textContent = n ? "
REC_MARK = "/*BOWLREC*/"
REC_ADD = r"""    /*BOWLREC*/ { const isB = bowlOnly(all), D = rows.filter((r) => r.result), B = D.filter(isB), C = D.filter((r) => !isB(r));
      if (rows.some(isB)) { const f = (R) => ['ats', 'tot', 'tt'].map((k, i) => { const x = pickRec(R, k, ''); return `${x.w}-${x.l}${x.p ? '-' + x.p : ''} (${x.u > 0 ? '+' : ''}${x.u}u) ${['ATS', 'O/U', 'team totals'][i]}`; }).join(' · ');
        recEl.replaceChildren(...[['Playoff and Army–Navy', C], ['Other bowls', B]].map(([t, R]) => { const d = document.createElement('span'); d.style.display = 'block'; d.textContent = `${t}: ${R.length ? f(R) : 'no graded games yet'}`; return d; })); } }
"""
def data(s, k, first):
    i = re.search(r'"%s":(?=\[\{"%s":)' % (k, first), s); return json.JSONDecoder().raw_decode(s[i.end():])[0]
def check(s, f):
    P, S = data(s, 'picks', 'week'), {x['bucket']: x for x in data(s, 'picks_summary', 'group')}; bad = []
    def T(k, tier):
        w = l = 0
        for r in P:
            for z, e, c in ([(r[f'tt_{h}_result'], 0, r[f'tt_{h}_conf']) for h in ('away', 'home')] if k == 'tt' else [(r[k], abs(float(r['edge' if k == 'result' else 'total_edge'] or 0)), None)]):
                if not z: continue
                t = c or ('strong' if e >= CUT[k][1] else 'medium' if e >= CUT[k][0] else 'lean')
                if tier in ('all', t): w += z == 'win'; l += z == 'loss'
        return w, l
    for k, pre in (('result', ''), ('total_result', 'tot_'), ('tt', 'tt_')):
        for t in ('all', 'strong', 'medium', 'lean'):
            a, b = T(k, t), (int(S[pre + t]['wins']), int(S[pre + t]['losses']))
            if a != b: bad.append(f'{pre + t}: picks {a}, summary {b}')
    if bad: sys.exit(f'{f}: not saved. ' + '; '.join(bad))
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    if REC_MARK in s: s = s[:s.index('// ---- 🏈 season record leaves out')] + JS_AT + s[s.index(JS_END):]; s = s.replace(REC_ADD, ''); s = s.replace(JS_AT, JS, 1)
    else:
        assert s.count(JS_AT) == 1 and s.count(REC_B) == 1, f
        i = s.index(JS_AT); s = s[:i] + JS + s[s.index(JS_END, i):]
    j = s.index(REC_B); e = s.index('\n', j) + 1; s = s[:e] + REC_ADD + s[e:]
    if '"picks_summary":[{' in s: check(s, f)
    open(f, 'w', encoding='utf-8').write(s); print(f, 'ok')
