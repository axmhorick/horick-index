# Collapsible Dynasty sections + harder coach XP (Dec 21). Code: cz/cz.js, cz/cz.css.
# 1) Every card header (bc-card and gm boxes) collapses with a tap and remembers it per tab; every <details> remembers
#    open/closed; each tab gets Collapse all / Expand all. 2) Coach XP: levels cost far more (400 x level^1.5 instead of
#    300 + 120 x level) and every source gives less (about 40% of before), so maxing the 18-point skill tree is a career goal.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*CZ*/' in s: print('cz already in', p); sys.exit(0)
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cz')
JS = open(os.path.join(d, 'cz.js'), encoding='utf-8').read(); CSS = open(os.path.join(d, 'cz.css'), encoding='utf-8').read()
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:100])
    s = s.replace(old, new)
rep("window.NNIDynasty = { state: () => S,", "window.NNIDynasty = { curTab: () => (view != null ? 'profile' : tab), state: () => S,")
rep("const cxNeed = (l) => 300 + 120 * l;", "const cxNeed = (l) => Math.round(400 * Math.pow(l, 1.5));   // Dec 21: was 300 + 120 x level; levels are a career grind now")
rep("const w = my > th; let x = w ? 150 : 45, why", "const w = my > th; let x = w ? 60 : 15, why")
rep("if (w && rk <= 10) { x += 200; why += ' (top 10)'; } else if (w && rk <= 25) { x += 100; why += ' (ranked)'; }",
    "if (w && rk <= 10) { x += 90; why += ' (top 10)'; } else if (w && rk <= 25) { x += 45; why += ' (ranked)'; }")
rep("if (w && rivalOf(S.team, opp)) { x += 75; why += ', rivalry'; }", "if (w && rivalOf(S.team, opp)) { x += 35; why += ', rivalry'; }")
rep("if (w && gm.label) { x += 150; why += ', '", "if (w && gm.label) { x += 75; why += ', '")
rep("cxAdd(300, 'AD goal: ' + g.t)", "cxAdd(120, 'AD goal: ' + g.t)")
rep("cxAdd(600, 'conference title')", "cxAdd(250, 'conference title')")
rep("cxAdd(400, 'made the playoff')", "cxAdd(200, 'made the playoff')")
rep("cxAdd(c * 12, `${c} signees`)", "cxAdd(c * 4, `${c} signees`)")
# the script runs after the dynasty bundle (it needs NNIDynasty)
rep("/*/DY*/</script>", "/*/DY*/</script>\n<script>" + JS + "</script>")
s = s.replace("<style>/*GVCSS*/", "<style>" + CSS + "</style>\n<style>/*GVCSS*/", 1)
open(p, 'w', encoding='utf-8').write(s); print('cz patched', p)
