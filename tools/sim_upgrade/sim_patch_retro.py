"""🕹️ Retro broadcast view for the PRIVATE Game Sim only (Dec 26, 2026; owner's request: "only for my eyes").

Adds retro/retro.js: a pixel-art field, players, coverage rings, your call, the QB line and a broadcast score bar, drawn
from plain shapes and a built-in pixel font (no team, bowl, sponsor or network logos). Bowl names come from the page's own
bowl list (plus the four CFP quarterfinals). Skips any page whose <title> isn't the private sim. Safe to re-run.

usage: python3 sim_patch_retro.py <decrypted private sim.html>
"""
import json, os, re, sys

p = sys.argv[1]
s = open(p, encoding='utf-8').read()
if not re.search(r'<title>[^<]*\(private[^<]*</title>', s):
    print('not the private sim: skipped'); sys.exit(0)
js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'retro', 'retro.js'), encoding='utf-8').read()

bowls = []
i = s.find('["Pinstripe Bowl","Bronx, NY"')
if i > 0:
    a = s.rfind('[[', 0, i); d = 0
    for k in range(a, len(s)):
        if s[k] == '[': d += 1
        elif s[k] == ']':
            d -= 1
            if d == 0: break
    bowls = json.loads(s[a:k + 1])
bowls += [['Fiesta Bowl', 'Glendale, AZ', 'Miami', 'Utah'], ['Cotton Bowl', 'Arlington, TX', 'Iowa', 'Notre Dame'],
          ['Peach Bowl', 'Atlanta, GA', 'BYU', 'Georgia'], ['Rose Bowl', 'Pasadena, CA', 'Texas', 'Wake Forest']]
js = js.replace('__RETRO_BOWLS__', json.dumps(bowls, separators=(',', ':')))

block = '<script>' + js + '</script>'
s = re.sub(r'<script>/\*RETRO\*/.*?</script>', lambda m: block, s, flags=re.S) if '/*RETRO*/' in s else (lambda k: s[:k] + block + '\n' + s[k:])(s.rindex('</body>'))
open(p, 'w', encoding='utf-8').write(s)
print(f'retro view added ({len(bowls)} bowls)')
