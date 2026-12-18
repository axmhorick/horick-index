# Dynasty home as a coach's office (Dec 18). The Home tab becomes: a wall board with tabs (This week, Schedule,
# Standings, Top 25, News), desk objects that open the other tabs, a to-do strip (decisions, press, inbox, prep
# quiz, job offers), folded drawers for everything else (game week & practice, job & program, front office,
# profile), and a dock pinned to the bottom of every Dynasty tab with Coach / Sim / Next week.
# Code: office2/office2.js and office2/office2.css (next to this script).
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*OFFICE2*/' in s: print('office2 already in', p); sys.exit(0)
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'office2')
JS = open(os.path.join(d, 'office2.js'), encoding='utf-8').read(); CSS = open(os.path.join(d, 'office2.css'), encoding='utf-8').read()
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)
rep("  function officeCard() { // 🏢 the coach's office", "  function officeCardOld() { // 🏢 the coach's office (before Dec 18)")
rep("  function homeTab() {\n", JS + "\n  function homeTabOld() {\n")
rep("    let h = hubHeader() + tabBar(careerTabs(), view != null ? '' : tab, 'tab');",
    "    let h = (tab === 'home' && view == null && !cview) ? '' : hubHeader() + tabBar(careerTabs(), view != null ? '' : tab, 'tab');")
rep("    h += `<button class=\"btn\" id=\"dynBack\">⬅️ Back to single games</button>`;\n    box.innerHTML = h; wire();",
    "    h += `<button class=\"btn\" id=\"dynBack\">⬅️ Back to single games</button>` + ofDock();\n    box.innerHTML = h; wire();")
rep("<style>/*OFFICE*/", "<style>" + CSS + "</style>\n<style>/*OFFICE*/")
open(p, 'w', encoding='utf-8').write(s); print('office2 patched', p)
