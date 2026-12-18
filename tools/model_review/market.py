"""Open-market price for every player (Dec 18, 2026).

The win value in player_value.csv is what a player's winning is worth if a school split the
rev-share cap purely by wins. The market doesn't price that way: quarterbacks cost far more per
win, linebackers and interior linemen far less, and rich programs spend past the cap through
outside NIL. This script turns each player's season into the yearly all-in price (rev share +
NIL) he would draw if he were on the open market (the transfer portal) today.

Method
1. Performance metric = PAR per game x sqrt(games/12, capped at 1), so a short season costs a
   little but rate matters most. Players at G5 schools are discounted 15% (level of competition).
2. Rank every player nationally at his position. p = rank / (68 Power-4 programs x starters
   at the position). p <= .02 is the top of the market, p = .5 the median P4 starter,
   p = .10 an elite starter, p = 1 the last P4 starter (rotation money), p = 2 depth money.
3. Price = log-linear interpolation between position anchors from the 2026 market:
   ESPN's Aug 11, 2026 GM/agent survey (typical P4 ranges), a survey-based rate card
   (starter/rotation/depth midpoints) and reported portal deals (Sorsby ~$5M, Leavitt ~$6M,
   Chambliss ~$5M, Seaton OT ~$4M, Coleman WR ~$2.9M, Umanmielen EDGE ~$1M).
4. NFL draft standing from our 2027 big board (overall rank) sets a reputation floor:
   top 10 = 80% of the top of the market, 11-32 = the larger of 1.5x the median starter and 55%
   of the top, 33-100 = the median starter. Top-32 players then get +10% (a school has to outbid
   the draft). No player goes above 1.3x the position's top of market.
5. Service academy players can't be bought; their price is shown as hypothetical.
Writes player_market.csv and prints a check against reported deals.
"""
import csv, json, math, re, collections

P4 = set('''Alabama|Arkansas|Auburn|Florida|Georgia|Kentucky|LSU|Miss. St.|Missouri|Oklahoma|Ole Miss|S. Carolina|Tennessee|Texas|Texas A&M|Vanderbilt|Illinois|Indiana|Iowa|Maryland|Michigan|Michigan St.|Minnesota|Nebraska|Northwestern|Ohio St.|Oregon|Penn St.|Purdue|Rutgers|UCLA|USC|Washington|Wisconsin|Boston Coll.|California|Clemson|Duke|Florida St.|Ga. Tech|Louisville|Miami|N. Carolina|NC St.|Pittsburgh|SMU|Stanford|Syracuse|Virginia|Va. Tech|Wake Forest|Arizona|Arizona St.|BYU|Baylor|Cincinnati|Colorado|Houston|Iowa St.|Kansas|Kansas St.|Oklahoma St.|TCU|Texas Tech|UCF|Utah|W. Virginia|Notre Dame'''.split('|'))
ACADEMY = {'Army', 'Navy', 'Air Force'}
SLOTS = dict(QB=1, RB=1, WR=3, TE=1, OT=2, IOL=3, EDGE=2, DI=2, LB=2, CB=2, S=2)
N_P4 = 68
# (top of market, median P4 starter, rotation, depth) in $M per year, all-in
ANCH = dict(QB=(5.0, 2.0, 0.875, 0.16), WR=(2.5, 0.7, 0.40, 0.05), OT=(2.0, 0.85, 0.40, 0.06),
            IOL=(1.0, 0.60, 0.21, 0.08), EDGE=(2.0, 0.85, 0.40, 0.06), DI=(1.5, 0.75, 0.375, 0.08),
            LB=(1.0, 0.50, 0.30, 0.06), CB=(1.2, 0.65, 0.25, 0.06), S=(1.0, 0.60, 0.25, 0.06),
            RB=(1.2, 0.55, 0.275, 0.06), TE=(0.8, 0.45, 0.21, 0.06))
# "elite starter" price at p = .10: the top of ESPN's typical P4 range / portal-target price
ELITE = dict(QB=3.5, WR=1.1, OT=1.3, IOL=0.8, EDGE=1.3, DI=1.0, LB=0.75, CB=0.9, S=0.85, RB=0.9, TE=0.6)
G5_DISC = 0.85


def price(pos, p):
    top, med, rot, dep = ANCH[pos]
    pts = [(0.0, top * 1.1), (0.02, top), (0.10, ELITE[pos]), (0.5, med), (1.0, rot), (2.0, dep)]
    if p >= 2.0: return dep
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if p <= x1:
            t = (p - x0) / (x1 - x0)
            return math.exp(math.log(y0) + t * (math.log(y1) - math.log(y0)))
    return dep


def norm(s): return re.sub(r'[^a-z]', '', (s or '').lower().replace(' jr', '').replace(' iii', '').replace(' ii', ''))


rows = list(csv.DictReader(open('player_value.csv')))
for r in rows:
    for k in ('snaps', 'games'): r[k] = int(r[k])
    for k in ('share', 'grade', 'z', 'par', 'war', 'next_up_gap'): r[k] = float(r[k])
    r['value_usd'] = int(r['value_usd'])
    lvl = 1.0 if r['team'] in P4 else G5_DISC
    r['metric'] = r['par'] * math.sqrt(min(r['games'], 12) / 12) * lvl if r['snaps'] >= 100 else -9

# class year and draft board
s = open('/home/claude/horick-index/index.html', encoding='utf-8').read()
DD = json.loads(re.search(r'window\.__DATA__ = (\{.*?\});\n', s, re.S).group(1).replace('<\\/', '</'))
cls = {}
for d in DD['depth']:
    for nm, num, c in ((d.get('starter'), d.get('s_num'), d.get('s_class')), (d.get('backup'), d.get('b_num'), d.get('b_class'))):
        if num: cls[(d['team'], d['side'], num.lstrip('0') or '0')] = c or ''
board = {}
for pl in json.load(open('/home/claude/horick-index/draft_2027.json'))['players']:
    board[(norm(pl['n']), pl['s'])] = pl.get('b') or 999

bypos = collections.defaultdict(list)
for r in rows: bypos[r['pos']].append(r)
for pos, L in bypos.items():
    L.sort(key=lambda r: -r['metric'])
    n = N_P4 * SLOTS[pos]
    for i, r in enumerate(L):
        r['pos_rank'] = i + 1
        p = (i + 0.5) / n if r['metric'] > -9 else 9
        usd = price(pos, p) * 1e6
        if r['snaps'] < 100: usd = ANCH[pos][3] * 1e6
        br = board.get((norm(r['name']), r['team'])) if r['name'] else None
        r['board'] = br or ''
        if br:  # NFL draft standing: a floor (reputation) plus a premium to outbid the draft
            top, med = ANCH[pos][0], ANCH[pos][1]
            floor = (0.8 * top if br <= 10 else max(1.5 * med, 0.55 * top) if br <= 32 else med if br <= 100 else 0) * 1e6
            usd = max(usd, floor) * (1.10 if br <= 32 else 1.0)
        usd = min(usd, ANCH[pos][0] * 1.3e6)
        r['market_usd'] = int(round(usd / 1e4) * 1e4)
        r['cls'] = cls.get((r['team'], r['side'], r['num'].lstrip('0') or '0'), '')
        r['academy'] = 1 if r['team'] in ACADEMY else 0

cols = ['team', 'name', 'num', 'side', 'pos', 'cls', 'snaps', 'games', 'share', 'grade', 'z', 'par', 'war',
        'pos_rank', 'board', 'market_usd', 'value_usd', 'next_up_gap', 'academy']
with open('player_market.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=cols, extrasaction='ignore'); w.writeheader(); w.writerows(rows)

# sanity: reported 2026 deals (set before the season, so they price 2025 form)
REP = [('LSU', 'Sam Leavitt', 6.0), ('Texas Tech', 'Brendan Sorsby', 5.0), ('Ole Miss', 'Trinidad Chambliss', 5.0),
       ('Washington', 'Demond Williams', 4.0), ('Oklahoma St.', 'Drew Mestemaker', 3.5), ('LSU', 'Jordan Seaton', 4.0),
       ('Texas', 'Cam Coleman', 2.9), ('LSU', 'Princewill Umanmielen', 1.0), ('Ohio St.', 'Jeremiah Smith', 4.0)]
print('reported vs ours')
for t, nm, amt in REP:
    m = [r for r in rows if r['team'] == t and norm(nm)[:10] in norm(r['name'])]
    for r in m: print('  %-24s %-5s reported $%.1fM  market $%.2fM  win value $%.2fM  (pos rank %d)' % (nm, r['pos'], amt, r['market_usd'] / 1e6, r['value_usd'] / 1e6, r['pos_rank']))
    if not m: print('  %-24s not found' % nm)
tot = collections.Counter();
for r in rows: tot[r['team']] += r['market_usd']
print('team market payroll: top', [(t, round(v / 1e6, 1)) for t, v in tot.most_common(8)])
print('median team', round(sorted(tot.values())[len(tot) // 2] / 1e6, 1))
print('P4 median', round(sorted(v for t, v in tot.items() if t in P4)[34] / 1e6, 1))
top = sorted(rows, key=lambda r: -r['market_usd'])[:15]
for r in top: print('  %-14s %-22s %-4s $%.2fM  win $%.2fM' % (r['team'], r['name'], r['pos'], r['market_usd'] / 1e6, r['value_usd'] / 1e6))
