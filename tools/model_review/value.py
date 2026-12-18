"""Player value in points, wins and dollars (private: built on PFF grades).

1. Quality: per-snap PFF grade vs. the position average, shrunk with 150 phantom snaps (same as pff_players.py),
   as z within the position (z = 1 is one standard deviation, = 10 points on our 0-100 grade scale).
2. Position weight: points per game for a full-time player 1 SD better. A blend (geometric mean) of
   (a) the lineup estimate from this season's PFF data (calib.py -> posval.py: team EPA/play vs. on-field grades,
       grades taken from the other half of the season), and (b) our old injury weights, scaled to the same total.
   The data alone undervalues QBs (half of a QB's snaps are handoffs graded 0) and overvalues RBs (their grades
   ride on the blocking); the blend keeps the data's message (trenches and front seven were undervalued) without
   trusting a one-season estimate blindly.
3. Points above replacement per game = weight x (z - z_repl) x snap share, z_repl = -0.8 (62 on the grade scale,
   the level of a backup or an available transfer).
4. Wins above replacement = PAR x games played x 0.025 (win probability per point of margin; margins have an SD of
   about 16 points, so one point is worth about 2.5% of a win at an even spread).
5. Dollars: $ per win from the rev-share cap ($21.3M for 2026-27): the cap divided by the average total WAR of the top-30
   rosters (the programs that spend to the cap). Value at rev-share prices, not a market quote.
Also "next man up": the gap to the player who'd replace him on his own team (his team's next-best regular at the
position), which is what losing him costs that team.
"""
import pickle, json, collections, numpy as np, csv, re
from lineup import grp
D = pickle.load(open('plays.pkl', 'rb')); PL = pickle.load(open('players.pkl', 'rb')); C = json.load(open('calib.json')); PV = json.load(open('posval.json'))
pg, tot, main, team = PL['pg'], PL['tot'], PL['main'], PL['team']
pmean = C['pmean']; sdp = PV['sd_player']
DATA = PV['pts_per_sd']
OLD = {'QB': 2.2, 'RB': 0.3, 'WR': 0.5, 'TE': 0.3, 'OT': 0.6, 'IOL': 0.35, 'EDGE': 0.6, 'DI': 0.45, 'LB': 0.3, 'CB': 0.5, 'S': 0.35}
LINEUP = {'QB': 1, 'RB': 1, 'WR': 3, 'TE': 1, 'OT': 2, 'IOL': 3, 'EDGE': 2, 'DI': 2, 'LB': 2, 'CB': 3, 'S': 2}
k = sum(DATA[g] * n for g, n in LINEUP.items()) / sum(OLD[g] * n for g, n in LINEUP.items())
# team check (value_check): summed player PAR vs team ratings has slope 1.56 (offense) and 2.66 (defense); part is value
# the grades miss, part is good programs having both good players and good coaching. Take the geometric middle.
SIDE_K = {'O': 1.25, 'D': 1.63}
OFFG = {'QB', 'RB', 'WR', 'TE', 'OT', 'IOL'}
W = {g: round(float(np.sqrt(DATA[g] * OLD[g] * k)) * SIDE_K['O' if g in OFFG else 'D'], 2) for g in OLD}
Z_REPL, WIN_PER_PT, CAP = -0.8, 0.025, 21.3e6
# team snaps per game and games
tsn = collections.Counter(); tgames = collections.defaultdict(set)
for p in D:
    if p['gt']: continue
    tsn[(p['o'], p['g'])] += 1; tsn[(p['d'], p['g'])] += 1; tgames[p['o']].add(p['g']); tgames[p['d']].add(p['g'])
FBS = {r['team'] for r in csv.DictReader(open('pff_teams.csv'))}
games = collections.defaultdict(set)
for (pid, g), (n, s) in pg.items(): games[pid].add(g)
rows = []
for pid, (n, s) in tot.items():
    t = team.get(pid); g = main.get(pid)
    if t not in FBS or not g or n < 40: continue
    q = (s - n * pmean[g]) / (n + 150); z = min(2.5, q / sdp[g])
    gp = len(games[pid]); share = n / max(1, sum(tsn[(t, x)] for x in games[pid]))
    par = W[g] * (z - Z_REPL) * share
    rows.append(dict(pid=pid, team=t, num=pid.split()[1].lstrip('D'), side='D' if ' D' in pid else 'O', pos=g, snaps=n, games=gp, share=round(share, 3),
                     grade=round(min(95, max(40, 70 + 10 * z)), 1), z=round(z, 2), par=round(par, 2), war=round(par * gp * WIN_PER_PT, 3)))
# next man up on his own team: best other regular at the position (or replacement)
byp = collections.defaultdict(list)
for r in rows: byp[(r['team'], r['pos'])].append(r)
for r in rows:
    others = sorted([x for x in byp[(r['team'], r['pos'])] if x is not r and x['snaps'] >= 100], key=lambda x: -x['z'])
    # the next man up is the best teammate at the spot who isn't already a starter ahead of him
    starters = sorted(byp[(r['team'], r['pos'])], key=lambda x: -x['snaps'])[:LINEUP[r['pos']]]
    pool = [x for x in others if x not in starters] or others[LINEUP[r['pos']] - 1:]
    nz = max(Z_REPL, pool[0]['z']) if pool else Z_REPL
    r['next_up_gap'] = round(W[r['pos']] * max(0.0, r['z'] - nz) * r['share'], 2)
# $ per WAR from the top-30 teams by rating
ratings = {}
try:
    s = open('/home/claude/horick-index/index.html', encoding='utf-8').read()
    DD = json.loads(re.search(r'window\.__DATA__ = (\{.*?\});\n', s, re.S).group(1).replace('<\\/', '</'))
    ratings = {r['team']: float(r['rating']) for r in DD['rankings']}
    names = {}
    for r in DD['depth']:
        side = r['side']
        for nm, num in ((r.get('starter'), r.get('s_num')), (r.get('backup'), r.get('b_num'))):
            if nm and num: names[(r['team'], side, num.lstrip('0') or '0')] = nm
except Exception as e: print('no site data', e); names = {}
teamwar = collections.Counter()
for r in rows: teamwar[r['team']] += max(0, r['war'])
top30 = sorted(ratings, key=lambda t: -ratings[t])[:30]
per_war = CAP / np.mean([teamwar[t] for t in top30])
for r in rows:
    r['value_usd'] = int(round(max(0, r['war']) * per_war / 1000) * 1000)
    r['name'] = names.get((r['team'], r['side'], r['num'].lstrip('0') or '0'), '')
rows.sort(key=lambda r: -r['war'])
with open('player_value.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=['team', 'name', 'num', 'side', 'pos', 'snaps', 'games', 'share', 'grade', 'z', 'par', 'war', 'value_usd', 'next_up_gap']); w.writeheader()
    for r in rows: w.writerow({k: r[k] for k in w.fieldnames})
json.dump(dict(weights=W, data=DATA, old=OLD, k=k, per_war=per_war, z_repl=Z_REPL, win_per_pt=WIN_PER_PT,
               team_war={t: round(v, 2) for t, v in teamwar.items()}), open('value_meta.json', 'w'), indent=1)
print('weights (pts/game per 1 SD, full-time):', W)
print('$ per win: %.0f   avg top-30 roster WAR %.1f' % (per_war, CAP / per_war))
print('top 15:'); [print('  %-12s %-22s %-4s %5.1f grade  PAR %+.2f  WAR %.2f  $%s' % (r['team'], r['name'] or '#' + r['num'], r['pos'], r['grade'], r['par'], r['war'], f"{r['value_usd']:,}")) for r in rows[:15]]
print('by position, top-10 avg $:', {g: int(np.mean([r['value_usd'] for r in rows if r['pos'] == g][:10])) for g in OLD})
