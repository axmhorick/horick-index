# 🎥 Real-snap mode (Dec 24): the private sim's 3D broadcast replay draws real charted snaps from the Film Room.
# PRIVATE ONLY (licensed PFF data): the patch does nothing to the public sim. Safe to re-run.
# Needs PASS in the environment (to read the Film Room's game index and route table from private/film.html).
# usage (via ship.sh, which runs every patch on both pages): PASS=... python3 sim_patch_realsnap.py <page>
import json, os, re, subprocess, sys, tempfile
p = sys.argv[1]
if not os.path.basename(p).startswith('priv'):
    print('realsnap: public page, skipped (private sim only)', p); sys.exit(0)
R = '/home/claude/horick-index'; H = os.path.dirname(os.path.abspath(__file__))
s = open(p, encoding='utf-8').read()
salt = re.search(r'const S="([^"]*)"', open(f'{R}/private/index.html').read()).group(1)
# Film Room page (encrypted) -> game index + route table
dec = next(x for x in ('/home/claude/work/engine/decrypt_page.js', f'{R}/tools/decrypt_page.js', '/home/claude/work/decrypt_page.js') if os.path.exists(x))
with tempfile.TemporaryDirectory() as td:
    out = os.path.join(td, 'film.html')
    subprocess.run(['node', dec, f'{R}/private/film.html', out], check=True, env=dict(os.environ, SALT=salt), stdout=subprocess.DEVNULL)
    f = open(out, encoding='utf-8').read()
idx = json.loads(re.search(r'const INDEX = (.*?);\n', f).group(1)); routes = re.search(r'const ROUTES = (.*?);\n', f).group(1)
index = json.dumps([[g['id'], g['teams'][0], g['teams'][1], g['date']] for g in idx], separators=(',', ':'), ensure_ascii=False)
# Film Room core: helpers + buildPlay, straight from the template
t = open(f'{R}/tools/film/film_tpl.html', encoding='utf-8').read().split('\n')
a = next(i for i, l in enumerate(t) if l.startswith('// ======================================================================== helpers'))
b = next(i for i, l in enumerate(t) if '3D renderer (canvas' in l)
core = '\n'.join(t[a:b])
js = open(f'{H}/realsnap/realsnap.js', encoding='utf-8').read()
js = js.replace('__RS_INDEX__', index).replace('__RS_ROUTES__', routes).replace('__RS_SALT__', salt).replace('/*CORE*/', core)
blk = '<script>' + js + '</script>'
if '/*REALSNAP*/' in s:
    s = re.sub(r'<script>/\*REALSNAP\*/.*?/\*/REALSNAP\*/\s*</script>', lambda m: blk, s, flags=re.S)
else:
    i = s.rindex('</body>'); s = s[:i] + blk + '\n' + s[i:]
# the 3D replay shows the real jersey numbers when the real snap is from these same teams
for side, ns in (("'o'", 'oSide'), ("'d'", 'dSide')):
    old = f"players.push({{ side: {side}, kf: p.kf, num: numFor(g, {ns}, p.id, i, {'false' if side == chr(39)+'o'+chr(39) else 'true'})"
    new = f"players.push({{ side: {side}, kf: p.kf, num: p.num || numFor(g, {ns}, p.id, i, {'false' if side == chr(39)+'o'+chr(39) else 'true'})"
    if old in s: s = s.replace(old, new)
    elif new not in s: print('realsnap: jersey hook not found for', side)
open(p, 'w', encoding='utf-8').write(s); print('realsnap ok', p, f'{len(idx)} games')
