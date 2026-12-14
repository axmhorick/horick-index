# Dynasty front office: projections, roster planner, hit rates, analytics coordinator & GM, locker room, redshirt
# tracker, weekly install, bowl season.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*DYNPROCSS*/' in s: print('dynpro already in', p); sys.exit(0)
here = os.path.dirname(os.path.abspath(__file__))
js = open(os.path.join(here, 'dynpro.js'), encoding='utf-8').read(); css = open(os.path.join(here, 'dynpro.css'), encoding='utf-8').read()
a = s.index('/*DY*/'); b = s.index('/*/DY*/', a)
D = s[a:b]
def rep(old, new):
    global D
    assert D.count(old) == 1, ('anchor', old[:80], D.count(old))
    D = D.replace(old, new)
rep("ST: 'Special teams coordinator' };", "ST: 'Special teams coordinator', AN: 'Analytics coordinator', GM: 'General manager' };")
rep("  function selectField() {", "  function selectField0() {")
rep("  function startOffseason() {", "  function startOffseason0() {")
rep("  function resolvePortal() {", "  function resolvePortal0() {")
rep("  function planUI() {", "  function planUI0() {")
rep("  const portalChance = (p) =>", "  const portalChance0 = (p) =>")
rep("function progAdj() { const a = progAdj0(), w = wkAdj();", "function progAdj() { const a = progAdj0(), w = wkAdj() + chemAdj();")
rep("    try { lifeWeek(mg, res); legacyWeek(); } catch (e) { console.error(e); }", "    try { lifeWeek(mg, res); legacyWeek(); } catch (e) { console.error(e); }\n    dynProWeek(mg);")
rep("filter((p) => p && !p.inj && !p.susp && !p.inel && !p.oo);", "filter((p) => p && !p.inj && !p.susp && !p.inel && !p.oo && !(p.rsHold && p.cls === 1 && !p.rs && (p.gp || 0) >= 4));")
rep("coachLifeCard() + staffRelUI() +", "coachLifeCard() + staffRelUI() + dynProCards() +")
rep("  function homeTab() {", js + "\n  function homeTab() {")
s = s[:a] + D + s[b:]
assert s.count('/*/THEME*/') == 1
s = s.replace('/*/THEME*/', '/*/THEME*/\n' + css, 1)
open(p, 'w', encoding='utf-8').write(s); print('dynpro patched', p)
