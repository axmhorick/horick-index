# The real college football year in Dynasty (Dec 21): College GameDay, Heisman watch and the committee's Tuesday reveal
# on Home; spring game and draft season (combine, pro day, draft night) in spring; media days and the 105-man fall-camp
# count in summer. Needs bcast first. Code: life/life.js, life/life.css.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*LIFE*/' in s: print('life already in', p); sys.exit(0)
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'life')
JS = open(os.path.join(d, 'life.js'), encoding='utf-8').read(); CSS = open(os.path.join(d, 'life.css'), encoding='utf-8').read()
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:100])
    s = s.replace(old, new)
rep("    let h = officeCard() + ofTodo();\n", "    let h = officeCard() + ofTodo() + ofSafe(lfHome);\n")
rep("try { cxGame(gm); } catch (e) { console.error(e); }", "try { cxGame(gm); } catch (e) { console.error(e); } try { lfGame(gm); } catch (e) { console.error(e); }")
rep("function startOffseason0() { try { cxSeason(); } catch (e) { console.error(e); }", "function startOffseason0() { try { cxSeason(); } catch (e) { console.error(e); } try { lfSeasonEnd(); } catch (e) { console.error(e); }")
rep("else if (st === 'facilities') O.step = 'summer';", "else if (st === 'facilities') { try { lfSpringApply(); } catch (e) { console.error(e); } O.step = 'summer'; }")
rep("else { const c = S.prog.camp; if (c && CAMPS[c][1])", "else { try { lfSummerApply(); } catch (e) { console.error(e); } const c = S.prog.camp; if (c && CAMPS[c][1])")
rep("h += springCard() + ", "h += ofSafe(lfSpring) + springCard() + ")
rep("h += `<div class=\"gm\"><b>☀️ Summer camps and official visits</b>", "h += ofSafe(lfSummer) + `<div class=\"gm\"><b>☀️ Summer camps and official visits</b>")
rep("  function homeTab() {\n    const mg = ofMyGame();", JS + "\n  function homeTab() {\n    const mg = ofMyGame();")
s = s.replace("<style>/*OFFICE3*/", "<style>" + CSS + "</style>\n<style>/*OFFICE3*/", 1)
open(p, 'w', encoding='utf-8').write(s); print('life patched', p)
