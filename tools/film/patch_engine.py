# 🎯 Accuracy pass on the 3D rebuild (Dec 22): swaps in play_engine.js (re-runnable).
import sys, re
p = sys.argv[1]; s = open(p, encoding='utf-8').read(); e = open('play_engine.js', encoding='utf-8').read().rstrip() + '\n\n'
i = s.index('// ======================================================================== play reconstruction'); j = s.index('// ======================================================================== 3D renderer'); s = s[:i] + e + s[j:]
a = "gain of ${gt}`"
if s.count(a) == 1: s = s.replace(a, "${g === 0 ? 'no gain' : 'gain of ' + gt}`")
s = s.replace('QUIZ, SNAP,', 'QUIZ, get SNAP() { return SNAP; },')
a = "setCam([fx - 22, 27, 26.67], [fx + 14, 0, 26.67]); cam.focal = Math.min(W * 0.95, H * 1.6);"
if s.count(a) == 1: s = s.replace(a, "setCam([fx - 33, 27, 26.67], [fx + 7, 0, 26.67]); cam.focal = PHONE ? Math.min(W * 0.98, H * 1.5) : Math.min(W * 0.78, H * 1.5);")  # backfield and both sidelines in view
open(p, 'w', encoding='utf-8').write(s); print('engine ok')
