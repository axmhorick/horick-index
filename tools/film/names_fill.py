"""names for the Film Room: PFF value file, then the market file, then the sim's rosters (team + jersey + side of the ball). Two players sharing a number on one side are left blank unless the position settles it."""
import csv, json, re, collections
OFF = {'QB', 'RB', 'FB', 'HB', 'WR', 'TE', 'OT', 'OG', 'C', 'OL', 'IOL', 'G', 'T'}
z = lambda n: str(n).lstrip('0') or '0'
def rosters(path='/home/claude/horick-index/sim_dyn.js'):
    js = open(path, encoding='utf-8', errors='ignore').read(); best = {}
    for m in re.finditer(r'\{"[A-Z][^"]{2,25}":\[\["[^"]+","(?:QB|RB|WR)",\d,"\d+"', js):
        try: o, _ = json.JSONDecoder().raw_decode(js[m.start():])
        except ValueError: continue
        if len(o) > len(best): best = o
    return best
def build():
    N = {}
    for f in ('/home/claude/val/player_market.csv',):
        for r in csv.DictReader(open(f)):
            if r['name']: N.setdefault((r['team'], r['side'], z(r['num'])), r['name'])
    C = collections.defaultdict(list)
    for t, L in rosters().items():
        for p in L:
            if p[1] in ('K', 'P', 'LS', 'PK', 'ATH'): continue
            C[(t, 'O' if p[1] in OFF else 'D', z(p[3]))].append((p[0], p[1]))
    return N, C
