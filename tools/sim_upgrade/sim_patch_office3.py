# Dynasty office, drawn (Dec 18): replaces office v2's card with an illustrated office: paneled wall with spotlights,
# framed jersey (your QB's number), brass name plate, wall clock, whiteboard with your best players, a title pennant
# listing national-title years, a wall-mounted TV with a team-color glow holding the live board, and a walnut desk
# with drawn objects (phone with a blinking light, laptop, clipboard, playbook, map, cash, medal, newspaper, trophy)
# that open the other tabs. Needs sim_patch_office2.py first. Code: office3/office3.js, office3/office3.css.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*OFFICE3*/' in s: print('office3 already in', p); sys.exit(0)
assert '/*OFFICE2*/' in s, 'office2 first'
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'office3')
JS = open(os.path.join(d, 'office3.js'), encoding='utf-8').read(); CSS = open(os.path.join(d, 'office3.css'), encoding='utf-8').read()
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)
rep("  function officeCard() {\n    try {\n      const col = (D.teams[S.team] && D.teams[S.team].color) || '#1e407c', mg = ofMyGame();",
    "  function officeCardV2() {\n    try {\n      const col = (D.teams[S.team] && D.teams[S.team].color) || '#1e407c', mg = ofMyGame();")
rep("  function homeTab() {\n    const mg = ofMyGame();", JS + "\n  function homeTab() {\n    const mg = ofMyGame();")
rep("const w = v.closest('.of2');", "const w = v.closest('.of2, .o3');")
rep("<style>/*OFFICE2*/", "<style>/*OFFICE2*/")  # sanity
s = s.replace("<style>/*OFFICE2*/", "<style>" + CSS + "</style>\n<style>/*OFFICE2*/", 1)
open(p, 'w', encoding='utf-8').write(s); print('office3 patched', p)
