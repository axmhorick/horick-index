import csv, json, re, sys
out, plain = sys.argv[1], sys.argv[2] == '1'
idx = json.load(open('out/index.json')); routes = json.load(open('out/routes.json'))
s = open('/home/claude/horick-index/index.html', encoding='utf-8').read()
D = json.loads(re.search(r'window\.__DATA__ = (\{.*?\});\n', s, re.S).group(1).replace('<\\/', '</'))
colors = {r['team']: r['color'] for r in D['colors'] if r.get('color')}
salt = re.search(r'const S="([^"]*)"', open('/home/claude/horick-index/private/index.html').read()).group(1)
t = open('film_tpl.html', encoding='utf-8').read()
t = t.replace('__INDEX__', json.dumps(idx, separators=(',', ':'), ensure_ascii=False)).replace('__ROUTES__', json.dumps(routes, separators=(',', ':')))
import subprocess; subprocess.run(['node', 'natl.js'], check=True, stdout=subprocess.DEVNULL); t = t.replace('__NATL__', open('out/natl.json').read())
nxt = {}
try:
    rows = sorted([r for r in csv.DictReader(open('/home/claude/inj22/picks.csv')) if not (r.get('result') or '').strip()], key=lambda r: (r.get('date') or '', r.get('kickoff') or ''))
    for r in rows:
        nxt.setdefault(r['away'], r['home']); nxt.setdefault(r['home'], r['away'])
except Exception as e: print('next opponents unavailable', e)
t = t.replace('__NEXT__', json.dumps(nxt))
t = t.replace('__COLORS__', json.dumps(colors, separators=(',', ':'))).replace('__SALT__', salt).replace('__PLAIN__', 'true' if plain else 'false')
open(out, 'w', encoding='utf-8').write(t); print(out, len(t))
