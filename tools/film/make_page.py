import json, re, sys
out, plain = sys.argv[1], sys.argv[2] == '1'
idx = json.load(open('out/index.json')); routes = json.load(open('out/routes.json'))
s = open('/home/claude/horick-index/index.html', encoding='utf-8').read()
D = json.loads(re.search(r'window\.__DATA__ = (\{.*?\});\n', s, re.S).group(1).replace('<\\/', '</'))
colors = {r['team']: r['color'] for r in D['colors'] if r.get('color')}
salt = re.search(r'const S="([^"]*)"', open('/home/claude/horick-index/private/index.html').read()).group(1)
t = open('film_tpl.html', encoding='utf-8').read()
t = t.replace('__INDEX__', json.dumps(idx, separators=(',', ':'), ensure_ascii=False)).replace('__ROUTES__', json.dumps(routes, separators=(',', ':')))
t = t.replace('__COLORS__', json.dumps(colors, separators=(',', ':'))).replace('__SALT__', salt).replace('__PLAIN__', 'true' if plain else 'false')
open(out, 'w', encoding='utf-8').write(t); print(out, len(t))
