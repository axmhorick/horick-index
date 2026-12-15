# Scouting Lab v2 (Dec 14): questions are about scheme, plays and tendencies (and how to beat them), not records or names.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scout', 'scout.js'), encoding='utf-8').read()
a = s.index('/*SCOUT*/'); b = s.index('/*/SCOUT*/', a) + len('/*/SCOUT*/\n')
assert s[a:b].count('const NNISCOUT') == 1
s = s[:a] + js + s[b:]
open(p, 'w', encoding='utf-8').write(s); print('scout v2', p)
