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
Dec 22 rebuild ("mix in more than PFF", like the draft board): the ranking score is now a blend, each part a z-score
within the position (players with 100+ snaps):
   62% PFF value (PAR per game, as before)   26% box-score production (position formula, season totals)
   12% late-season trend (grade per snap over his last 4 games vs his season, capped at 1.5 SD)
   G5 players lose 0.3 of a standard deviation (level of competition). Then the price gets four adjustments:
   - Eligibility left (estimated from class year): 3 more years x1.12, 2 x1.07, 1 x1.0, none x0.90 (hypothetical).
   - Durability: starters lose 3% per game missed beyond one (team games minus games played), floor x0.82.
   - Pedigree: recruiting stars where we have them (portal tracker): 5-star x1.10, 4-star x1.04, 2-star x0.97.
   - Scarcity: positions with fewer portal entrants than usual (per P4 starting spot) cost up to 8% more, crowded ones 5% less.
Writes player_market.csv and prints a check against reported deals.
"""
import csv, json, math, re, collections, os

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
    r['pffm'] = r['par'] * math.sqrt(min(r['games'], 12) / 12)

# ---------- Dec 22: production, trend, durability (PFF play feeds: prodstats.py, players.pkl) ----------
import pickle
CODE = {r['team']: r['code'] for r in csv.DictReader(open('pff_teams.csv'))}
PS = {r['pid']: {k: float(v) for k, v in r.items() if k != 'pid'} for r in csv.DictReader(open('prodstats.csv'))}
PK = pickle.load(open('players.pkl', 'rb')); GD = json.load(open('game_dates.json'))
PG = collections.defaultdict(list); TG = collections.defaultdict(set)
for (pid, gid), (sn, gr) in PK['pg'].items():
    if sn > 0: PG[pid].append((GD.get(gid, gid), sn, gr)); TG[pid.split()[0]].add(gid)
def prod(pos, c):
    g = lambda k: c.get(k, 0.0)
    if pos == 'QB': return g('pyds') + 20 * g('ptd') - 45 * g('int') + g('ruyds') + 20 * g('rutd')
    if pos == 'RB': return g('ruyds') + g('ryds') + 20 * (g('rutd') + g('rtd')) + 2 * g('rec')
    if pos in ('WR', 'TE'): return g('ryds') + 20 * g('rtd') + 5 * g('rec')
    if pos in ('OT', 'IOL'): return -g('pa')
    if pos in ('EDGE', 'DI'): return 4 * g('sack') + g('pr') + 1.5 * g('stop') + 3 * g('ff') + 0.5 * g('tkl')
    if pos == 'LB': return g('tkl') + 0.5 * g('ast') + 1.5 * g('stop') + 4 * g('sack') + 5 * g('dint') + 2.5 * g('pbu') + 3 * g('ff') - 0.7 * g('mt')
    return 6 * g('dint') + 3 * g('pbu') + 0.6 * g('tkl') + g('stop') + 3 * g('ff') - 0.7 * g('mt')   # CB, S
for r in rows:
    code = CODE.get(r['team'], '?'); r['pid'] = f"{code} {'D' if r['side'] == 'D' else ''}{r['num']}"
    c = PS.get(r['pid'], {}); r['prod'] = prod(r['pos'], c); r['stat'] = c
    L = sorted(PG.get(r['pid'], [])); r['trend'] = 0.0
    if len(L) >= 6:
        last = L[-4:]; s4 = sum(x[1] for x in last)
        if s4 >= 80:
            tot_s = sum(x[1] for x in L); r['trend'] = (sum(x[2] for x in last) / s4 - sum(x[2] for x in L) / tot_s) * 100
    tg = len(TG.get(code, ())); played = len(L)
    r['missed'] = max(0, tg - played) if played and sum(x[1] for x in L) / played >= 35 else 0
def zs(L, k):
    v = [r[k] for r in L]; m = sum(v) / len(v); sd = (sum((x - m) ** 2 for x in v) / len(v)) ** 0.5 or 1
    for r in L: r['z_' + k] = (r[k] - m) / sd
for pos in SLOTS:
    L = [r for r in rows if r['pos'] == pos and r['snaps'] >= 100]
    if not L: continue
    for k in ('pffm', 'prod', 'trend'): zs(L, k)
    for r in L:
        r['comp'] = 0.62 * r['z_pffm'] + 0.26 * r['z_prod'] + 0.12 * max(-1.5, min(1.5, r['z_trend'])) - (0 if r['team'] in P4 else 0.30)
for r in rows: r['metric'] = r['comp'] if r['snaps'] >= 100 and 'comp' in r else -9
# percentiles within position (shown on the value page)
for pos in SLOTS:
    L = [r for r in rows if r['pos'] == pos and r['snaps'] >= 100]
    for k in ('pffm', 'prod', 'trend'):
        srt = sorted(L, key=lambda r: r[k])
        for i, r in enumerate(srt): r['pct_' + k] = round(100 * (i + 0.5) / len(srt))

# eligibility left (2027 on) from class year; pedigree from the portal tracker; scarcity from portal supply
def years_left(c):
    """Seasons of eligibility left after 2026, estimated from class year: FR 3, SO 2, JR 1, SR/GR 0, plus one for a
    non-redshirt (unused redshirt year), capped at 3."""
    c = (c or '').upper()
    if not c: return None
    if 'GR' in c: return 0
    for k, n in (('FR', 3), ('SO', 2), ('JR', 1), ('SR', 0)):
        if k in c: return min(3, n + (0 if 'RS' in c else 1))
    return None
ELIG = {3: 1.12, 2: 1.07, 1: 1.0, 0: 0.90}
STARS = {}
for p in csv.DictReader(open('portal.csv')) if os.path.exists('portal.csv') else []:
    if p.get('stars'): STARS[norm(p['name'])] = int(p['stars'])
PED = {5: 1.10, 4: 1.04, 3: 1.0, 2: 0.97}
PMAP = {'QB': ['QB'], 'RB': ['RB'], 'WR': ['WR'], 'TE': ['TE'], 'OT': ['OT'], 'OL': ['OT', 'IOL'], 'IOL': ['IOL'], 'EDGE': ['EDGE'], 'DL': ['DI', 'EDGE'], 'DI': ['DI'], 'LB': ['LB'], 'CB': ['CB'], 'DB': ['CB', 'S'], 'S': ['S']}
sup = collections.Counter()
for p in csv.DictReader(open('portal.csv')) if os.path.exists('portal.csv') else []:
    t = PMAP.get((p.get('pos') or '').upper(), []);
    for x in t: sup[x] += 1 / len(t)
tot_sup = sum(sup.values()) or 1; tot_slots = sum(SLOTS.values())
SCAR = {}
for pos in SLOTS:
    if tot_sup < 30: SCAR[pos] = 1.0; continue
    ratio = (sup[pos] / tot_sup) / (SLOTS[pos] / tot_slots)   # portal share vs share of starting spots
    SCAR[pos] = max(0.95, min(1.08, ratio ** -0.12))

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
        r['cls'] = cls.get((r['team'], r['side'], r['num'].lstrip('0') or '0'), '')
        yl = years_left(r['cls']); r['yrs_left'] = '' if yl is None else yl
        mult = (ELIG[yl] if yl is not None else 1.0) * max(0.82, 1 - 0.03 * max(0, r.get('missed', 0) - 1))
        st = STARS.get(norm(r['name'])) if r['name'] else None; r['stars'] = st or ''
        mult *= PED.get(st, 1.0) * SCAR.get(pos, 1.0)
        if r['snaps'] >= 100: usd *= mult
        r['adj'] = round(mult, 3)
        usd = min(usd, ANCH[pos][0] * 1.3e6)
        r['market_usd'] = int(round(usd / 1e4) * 1e4)
        r['cls'] = cls.get((r['team'], r['side'], r['num'].lstrip('0') or '0'), '')
        r['academy'] = 1 if r['team'] in ACADEMY else 0

cols = ['team', 'name', 'num', 'side', 'pos', 'cls', 'snaps', 'games', 'share', 'grade', 'z', 'par', 'war',
        'pos_rank', 'board', 'market_usd', 'value_usd', 'next_up_gap', 'academy',
        'pct_pffm', 'pct_prod', 'pct_trend', 'trend', 'missed', 'yrs_left', 'stars', 'adj']
for r in rows:
    r['trend'] = round(r.get('trend', 0), 2)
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
print('scarcity', {k: round(v, 3) for k, v in SCAR.items()})
print('team market payroll: top', [(t, round(v / 1e6, 1)) for t, v in tot.most_common(8)])
print('median team', round(sorted(tot.values())[len(tot) // 2] / 1e6, 1))
print('P4 median', round(sorted(v for t, v in tot.items() if t in P4)[34] / 1e6, 1))
top = sorted(rows, key=lambda r: -r['market_usd'])[:15]
for r in top: print('  %-14s %-22s %-4s $%.2fM  win $%.2fM' % (r['team'], r['name'], r['pos'], r['market_usd'] / 1e6, r['value_usd'] / 1e6))
