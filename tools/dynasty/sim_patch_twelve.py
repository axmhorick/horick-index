# Dynasty (Dec 10): every FBS team plays 12 regular-season games (Army and Navy 11 plus the Army–Navy Game).
# Idempotent. Run on sim.html and on the DECRYPTED private sim (then re-encrypt with the same salt).
#  - The 2026 schedule the dynasty starts from (and every later season, which copies 2026's game counts) left 15
#    teams with 11 games and Missouri St. with 10: SMU, Florida St., Boise St., Fresno St., San Diego St., Utah St.,
#    Colorado St., Oregon St., Wash. St., Texas St., Delaware, N. Dakota St, Sac State, plus Army and Navy (now 11+1).
#  - fill12() tops up any team that's short: it pairs two short teams from different conferences in a week both are
#    open (never the first or last week, never a rematch), and otherwise brings in an FCS opponent at home.
#  - Runs for new dynasties, every new season, and once on load for a season in progress (future weeks only).
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function fill12(' in s: print('already', p); sys.exit()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)
rep("  function buildSeason(flip) {", r"""  function fill12(W, fromW) { // every FBS team plays 12 regular-season games (Army and Navy 11 + Army–Navy)
    if (!W || !W.length) return W; const FB = new Set(Object.values(CONF).flat()), n = {}, busy = {}, cfx = (t) => confOf(t);
    W.forEach((wk, w) => wk.forEach((g) => { for (const t of [g.a, g.h]) { n[t] = (n[t] || 0) + 1; (busy[t] = busy[t] || new Set()).add(w); } }));
    const target = (t) => (t === 'Army' || t === 'Navy' ? 11 : 12), short = [...FB].filter((t) => (n[t] || 0) < target(t));
    if (!short.length) return W;
    const fcs = [...new Set(Y.weeks.flat().flatMap(([a, h]) => [a, h]).filter((t) => !FB.has(t)))];
    const free = (t, w) => !(busy[t] && busy[t].has(w)), met = (a, b) => W.some((wk) => wk.some((g) => (g.a === a && g.h === b) || (g.a === b && g.h === a)));
    const add = (g, w) => { W[w].push(g); for (const t of [g.a, g.h]) { n[t] = (n[t] || 0) + 1; (busy[t] = busy[t] || new Set()).add(w); } };
    const P4x = (t) => P4.has(cfx(t)) || t === 'Notre Dame';
    for (const t of short) {
      while ((n[t] || 0) < target(t)) {
        const weeks = [...Array(W.length).keys()].filter((w) => w >= Math.max(1, fromW || 0) && w < W.length - 1 && free(t, w)); if (!weeks.length) break;
        let done = false;
        for (const w of weeks) { const o = short.find((x) => x !== t && (n[x] || 0) < target(x) && free(x, w) && cfx(x) !== cfx(t) && !met(t, x)); if (!o) continue;
          const home = P4x(t) && !P4x(o) ? t : P4x(o) && !P4x(t) ? o : ((n[t] || 0) % 2 ? t : o); add({ a: home === t ? o : t, h: home, n: false, res: null, fill: 1 }, w); done = true; break; }
        if (!done) add({ a: fcs.length ? fcs[Math.floor(R() * fcs.length)] : 'FCS opponent', h: t, n: false, res: null, fill: 1 }, weeks[Math.floor(weeks.length / 2)]);
      }
    }
    return W;
  }
  function buildSeason(flip) {""")
rep("sched: buildSeason(false),", "sched: fill12(buildSeason(false), 0),")
s = s.replace("S.schedV = 2; markConf();", "fill12(S.sched, 0); S.fill12 = S.year; S.schedV = 2; markConf();")
assert s.count("fill12(S.sched, 0); S.fill12 = S.year; S.schedV = 2; markConf();") == 2
rep("curId = id; nextId = Math.max(1, S.nextId || 0, ...S.roster.map((p) => p.id + 1)); tab = 'home';",
    "if (S.phase === 'regular' && S.fill12 !== S.year) { try { fill12(S.sched, S.wi + 1); markConf(); } catch (e) { console.error(e); } S.fill12 = S.year; } // a season in progress: top up future weeks\n"
    "    curId = id; nextId = Math.max(1, S.nextId || 0, ...S.roster.map((p) => p.id + 1)); tab = 'home';")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
