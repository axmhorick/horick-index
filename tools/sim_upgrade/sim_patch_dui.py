# Dynasty visuals (Dec 21): news ticker under the header, the depth chart as formations on a field (tap to swap),
# a recruiting heat map, a player card on every profile, a program-arc graph on History, and one color language.
# Needs bcast first. Code: dui/dui.js, dui/dui.css.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*DUI*/' in s: print('dui already in', p); sys.exit(0)
assert '/*BCAST*/' in s or 'function bcLineup' in s, 'bcast first'
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dui')
JS = open(os.path.join(d, 'dui.js'), encoding='utf-8').read(); CSS = open(os.path.join(d, 'dui.css'), encoding='utf-8').read()
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:100])
    s = s.replace(old, new)
rep("let h = '<div class=\"bc-shell\">' + hubHeader() + tabBar(careerTabs(), view != null ? '' : tab, 'tab') + '</div>';",
    "try { duTrendSnap(); } catch (e) { console.error(e); } let h = '<div class=\"bc-shell\">' + hubHeader() + ofSafe(duTicker) + tabBar(careerTabs(), view != null ? '' : tab, 'tab') + '</div>';")
rep("if (view != null) h += profileUI(findAny(view));", "if (view != null) h += ofSafe(() => duCard(findAny(view))) + profileUI(findAny(view));")
rep("squad: () => ofSafe(bcLineup) + squadTab()", "squad: () => ofSafe(duForm) + ofSafe(bcLineup) + squadTab()")
rep("recruit: recTab,", "recruit: () => ofSafe(duMap) + recTab(),")
rep("hist: histTab })[tab]();", "hist: () => ofSafe(duHist) + histTab() })[tab]();")
rep("  function homeTab() {\n    const mg = ofMyGame();", JS + "\n  function homeTab() {\n    const mg = ofMyGame();")
assert s.count("<style>/*OFFICE3*/") == 1
s = s.replace("<style>/*OFFICE3*/", "<style>" + CSS + "</style>\n<style>/*OFFICE3*/", 1)
open(p, 'w', encoding='utf-8').write(s); print('dui patched', p)
