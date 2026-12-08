# Builds program_art.js for the site: cover art, titles, fonts and palettes for each bowl and playoff site,
# plus full team names/nicknames. Usage: python3 build_art.py <site index.html> <out program_art.js>
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen
from motifs import M
s = open(sys.argv[1], encoding='utf-8').read()
BOWLS = json.loads(re.search(r'const BOWLS = (\{.*?\});', s).group(1))
games = {}
for g in gen.G:
    key, A, H, lines, eyebrow, motif, pal, font, city, venue, tag = g
    lab = BOWLS.get('|'.join(sorted([A, H])), '')
    k = f'CFP@{H}' if 'CFP' in lab else lab
    if not k: print('no label for', key); continue
    games[k] = {'lines': lines, 'eyebrow': eyebrow, 'font': font, 'pal': list(pal), 'tag': tag, 'city': city, 'venue': venue, 'svg': M[motif](pal[1], pal[0], pal[2], pal[3], pal[4])}
# playoff bowls whose matchups aren't set yet: matched by name in the bowl label
EXTRA = [
 ('Rose Bowl', ['ROSE BOWL', 'GAME'], 'rose', ('#F5EDE2', '#3C5A7A', '#161A20', '#C8102E', '#E8879B'), 'Abril Fatface', 'Pasadena, Calif.', 'The Granddaddy of Them All'),
 ('Sugar Bowl', ['SUGAR', 'BOWL'], 'sugar', ('#F3ECDD', '#2B3F5C', '#121822', '#C9A227', '#E8E1D0'), 'Alfa Slab One', 'New Orleans, La.', 'Sweet as it gets in the Superdome'),
 ('Orange Bowl', ['ORANGE', 'BOWL'], 'orangebowl', ('#F7EEDC', '#1E6E86', '#0F2A33', '#F77F00', '#F6C177'), 'Shrikhand', 'Miami Gardens, Fla.', 'Sunshine and citrus'),
 ('Cotton Bowl', ['COTTON BOWL', 'CLASSIC'], 'cotton', ('#F4ECDD', '#8C3B2A', '#1E120E', '#1F3A5F', '#E3C16F'), 'Rye', 'Arlington, Texas', 'A Texas tradition since 1937'),
 ('Fiesta Bowl', ['FIESTA', 'BOWL'], 'fiesta', ('#F6ECDA', '#E07A5F', '#2A1A14', '#3D405B', '#F2CC8F'), 'Bungee', 'Glendale, Ariz.', 'Papel picado over the desert'),
 ('Peach Bowl', ['PEACH', 'BOWL'], 'peach', ('#F8EEE2', '#E9A178', '#22150F', '#F28C6B', '#F6D2B0'), 'Shrikhand', 'Atlanta, Ga.', 'Georgia peaches, playoff football'),
 ('National Championship', ['NATIONAL', 'CHAMPIONSHIP'], 'title', ('#F2EBDC', '#14213D', '#0B1020', '#D4AF37', '#E63946'), 'Holtwood One SC', '', 'One game for everything'),
]
match = []
for name, lines, motif, pal, font, city, tag in EXTRA:
    k = 'MATCH:' + name
    games[k] = {'lines': lines, 'eyebrow': 'College Football Playoff', 'font': font, 'pal': list(pal), 'tag': tag, 'city': city, 'venue': '', 'svg': M[motif](pal[1], pal[0], pal[2], pal[3], pal[4])}
    match.append([name, k])
names = {t: list(v) for t, v in gen.NAMES.items()}
out = 'window.PROGRAM_ART=' + json.dumps({'games': games, 'match': match, 'names': names}, separators=(',', ':'), ensure_ascii=False) + ';\n'
open(sys.argv[2], 'w', encoding='utf-8').write(out); print(len(games), 'covers', len(out), 'bytes')
