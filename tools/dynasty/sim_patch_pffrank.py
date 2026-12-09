# Dynasty (Dec 8): PFF block on player profile cards (private build only: it needs window.__DYNPFF__, which only the
# private sim carries, so the public sim shows nothing new). Shows the 2026 PFF season grade, snaps, the player's
# national rank at his position among FBS players with 150+ snaps, a tier label and a percentile bar. Idempotent.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function pffRank(' in s: print('already', p); sys.exit()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

rep("  function profileUI(p) {", r"""  let PFFR = null;
  function pffRank(p) { // national rank at his position from the 2026 PFF grades
    if (!window.__DYNPFF__) return null;
    if (!PFFR) { PFFR = {}; for (const [t, L] of Object.entries(RR)) for (const r of L) { const f = pffOf(t, r[1], r[3]); if (f && f[1] >= 150) (PFFR[r[1]] = PFFR[r[1]] || []).push(f[0]); } for (const g in PFFR) PFFR[g].sort((a, b) => b - a); }
    let g0 = p.pff, sn = p.pffSnaps;
    if (g0 == null && p.from && p.num) { const f = pffOf(p.from, p.pos, p.num); if (f) { g0 = f[0]; sn = f[1]; } }
    if (g0 == null) return null;
    const L = PFFR[p.pos] || [], rk = L.filter((x) => x > g0).length + 1, pct = L.length ? Math.round(100 * (1 - (rk - 1) / L.length)) : 0;
    const tier = g0 >= 90 ? 'Elite' : g0 >= 80 ? 'High quality' : g0 >= 70 ? 'Above average' : g0 >= 60 ? 'Average' : g0 >= 50 ? 'Below average' : 'Poor';
    return { g: g0, sn, rk, n: L.length, pct, tier, qual: sn >= 150 };
  }
  function pffBlock(p) {
    const x = pffRank(p); if (!x) return '';
    const col = x.g >= 80 ? '#35d07f' : x.g >= 70 ? '#9be37a' : x.g >= 60 ? '#ffcf4a' : '#ff7a5c';
    return `<div class="h3">🔒 PFF grade (2026 season)</div><div class="attrs"><div class="arow"><span>Season grade</span><span style="color:${col};font-weight:700">${x.g.toFixed(1)} · ${x.tier}</span></div>
      <div class="arow"><span>Snaps</span><span>${x.sn}</span></div>
      <div class="arow"><span>National rank (${esc(p.pos)})</span><span>${x.qual ? `No. ${x.rk} of ${x.n}` : `would rank No. ${x.rk} of ${x.n}`}</span></div></div>
      <div style="height:8px;border-radius:4px;background:rgba(255,255,255,.08);margin:6px 0 2px"><div style="height:100%;width:${Math.max(3, x.pct)}%;border-radius:4px;background:${col}"></div></div>
      <p class="hint">${x.qual ? `Better than ${Math.max(0, x.pct - 1)}% of FBS ${({ QB: 'quarterbacks', RB: 'running backs', WR: 'receivers', TE: 'tight ends', OT: 'offensive tackles', IOL: 'interior offensive linemen', EDGE: 'edge rushers', DT: 'defensive tackles', LB: 'linebackers', CB: 'cornerbacks', S: 'safeties', K: 'kickers', P: 'punters' })[p.pos] || esc(p.pos) + 's'} with 150+ snaps.` : 'Fewer than 150 snaps, so he is not in the official ranking.'} ${p.pff != null ? 'This grade set his starting rating in this private build.' : ''}</p>`;
  }
  function profileUI(p) {""")
rep("      ${p.pff != null ? `<p class=\"hint\">🔒 PFF season grade ${p.pff} on ${p.pffSnaps} snaps (sets his starting rating in this private build).</p>` : ''}<div class=\"h3\">Attributes</div>",
    "      ${pffBlock(p)}<div class=\"h3\">Attributes</div>")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
