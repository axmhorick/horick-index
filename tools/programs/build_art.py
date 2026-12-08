# Builds program_art.js for the site: per-game cover art, punny headline, eyebrow (real bowl name), caption, font,
# palette and mascot scene; plus team names/nicknames/mascot glyphs. Usage: python3 build_art.py <index.html> <out.js>
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen
from motifs import M, waves
from mascots import G as GLYPHS, NAMES2, glyph_for
from fun import FUN, FUN_MATCH
s = open(sys.argv[1], encoding='utf-8').read()
BOWLS = json.loads(re.search(r'const BOWLS = (\{.*?\});', s).group(1))
M['swamp'] = lambda bg, p, k, a, c: (f'<circle cx="460" cy="60" r="34" fill="{p}" opacity=".85"></circle><rect x="0" y="190" width="560" height="60" fill="{k}" opacity=".35"></rect>' + waves(196, p, n=8, amp=5, sw=2)
    + ''.join(f'<path d="M{x} 250 V{y}" stroke="{c}" stroke-width="5"></path><ellipse cx="{x}" cy="{y}" rx="6" ry="16" fill="{c}"></ellipse>' for x, y in [(20, 120), (40, 140), (520, 130), (540, 110), (300, 150)]))
games = {}
for g in gen.G:
    key, A, H, lines, eyebrow, motif, pal, font, city, venue, tag = g
    lab = BOWLS.get('|'.join(sorted([A, H])), '')
    k = f'CFP@{H}' if 'CFP' in lab else lab
    head, quip, scene = FUN.get(key, (lines, tag, 'face'))
    if 'CFP' in lab: eb = f'{eyebrow} · {city.split(",")[0]}'
    elif key == 'armynavy': eb = 'The 127th Army–Navy Game'
    else: eb = f'{eyebrow} {lab}'
    mot = 'swamp' if scene.startswith('chase') else motif
    games[k] = {'lines': head, 'eyebrow': eb, 'font': font, 'pal': list(pal), 'tag': quip, 'city': city, 'venue': venue, 'scene': scene, 'svg': M[mot](pal[1], pal[0], pal[2], pal[3], pal[4])}
EXTRA = [
 ('Rose Bowl', 'rose', ('#F5EDE2', '#3C5A7A', '#161A20', '#C8102E', '#E8879B'), 'Abril Fatface', 'Pasadena, Calif.'),
 ('Sugar Bowl', 'sugar', ('#F3ECDD', '#2B3F5C', '#121822', '#C9A227', '#E8E1D0'), 'Alfa Slab One', 'New Orleans, La.'),
 ('Orange Bowl', 'orangebowl', ('#F7EEDC', '#1E6E86', '#0F2A33', '#F77F00', '#F6C177'), 'Shrikhand', 'Miami Gardens, Fla.'),
 ('Cotton Bowl', 'cotton', ('#F4ECDD', '#8C3B2A', '#1E120E', '#1F3A5F', '#E3C16F'), 'Rye', 'Arlington, Texas'),
 ('Fiesta Bowl', 'fiesta', ('#F6ECDA', '#E07A5F', '#2A1A14', '#3D405B', '#F2CC8F'), 'Bungee', 'Glendale, Ariz.'),
 ('Peach Bowl', 'peach', ('#F8EEE2', '#E9A178', '#22150F', '#F28C6B', '#F6D2B0'), 'Shrikhand', 'Atlanta, Ga.'),
 ('National Championship', 'title', ('#F2EBDC', '#14213D', '#0B1020', '#D4AF37', '#E63946'), 'Holtwood One SC', ''),
]
match = []
for name, motif, pal, font, city in EXTRA:
    k = 'MATCH:' + name; head, quip = FUN_MATCH[name]
    games[k] = {'lines': head, 'eyebrow': 'College Football Playoff · ' + name, 'font': font, 'pal': list(pal), 'tag': quip, 'city': city, 'venue': '', 'scene': 'face', 'svg': M[motif](pal[1], pal[0], pal[2], pal[3], pal[4])}
    match.append([name, k])
allnames = dict(NAMES2); allnames.update(gen.NAMES)
names = {t: [v[0], v[1], glyph_for(t, v[1])] for t, v in allnames.items()}
out = 'window.PROGRAM_ART=' + json.dumps({'games': games, 'match': match, 'names': names, 'glyphs': GLYPHS}, separators=(',', ':'), ensure_ascii=False) + ';\n'
open(sys.argv[2], 'w', encoding='utf-8').write(out); print(len(games), 'covers', len(names), 'teams', len(out), 'bytes')
from collections import Counter; print(Counter(v[2] for v in names.values()))
