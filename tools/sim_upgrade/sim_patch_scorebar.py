"""📺 Modern TV score bar for the PRIVATE Game Sim only (Dec 26, 2026). Replaces the pixel-art retro view (removes its block).

Adds scorebar/scorebar.js under the regular full field: rank, team, record, team-color panel with a logo slot, timeouts,
score, quarter, clock, down & distance, possession arrow and the bowl's name; QB line, your call, scoring flashes and a
Game over panel on the field. The logo slot shows the school's abbreviation in its colors unless the owner adds his own
image in the page (🖼️ Logos: saved in his browser only). No logos are bundled. Skips the public sim. Safe to re-run.

usage: python3 sim_patch_scorebar.py <decrypted private sim.html>
"""
import json, os, re, sys

p = sys.argv[1]
s = open(p, encoding='utf-8').read()
if not re.search(r'<title>[^<]*\(private[^<]*</title>', s):
    print('not the private sim: skipped'); sys.exit(0)
js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scorebar', 'scorebar.js'), encoding='utf-8').read()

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
js = js.replace('__SB_BOWLS__', json.dumps(bowls, separators=(',', ':')))

s, n = re.subn(r'<script>/\*RETRO\*/.*?</script>\n?', '', s, flags=re.S)
block = '<script>' + js + '</script>'
s = re.sub(r'<script>/\*SCOREBAR\*/.*?</script>', lambda m: block, s, flags=re.S) if '/*SCOREBAR*/' in s else (lambda k: s[:k] + block + '\n' + s[k:])(s.rindex('</body>'))
open(p, 'w', encoding='utf-8').write(s)
print(f'score bar added ({len(bowls)} bowls); retro view removed: {n}')
