"""Natural experiment: regulars who missed a whole game. Team and opponent effects absorb team strength;
the drop in that game's EPA/play vs. how good the missing player was (his grade from his other games)."""
import pickle, collections, numpy as np, json
from lineup import grp
P = pickle.load(open('plays.pkl', 'rb')); D = pickle.load(open('players.pkl', 'rb'))
pg, tot, main, team = D['pg'], D['tot'], D['main'], D['team']
C = json.load(open('calib.json')); pmean, K = C['pmean'], C['K']
# team games (non-garbage, FBS vs FBS)
acc = collections.defaultdict(lambda: [0, 0.0]); tg = collections.defaultdict(set); gw = {}
for p in P:
    if p['gt'] or not (p['ofbs'] and p['dfbs']): continue
    a = acc[(p['g'], p['o'], p['d'])]; a[0] += 1; a[1] += p['epa']; tg[p['o']].add(p['g']); tg[p['d']].add(p['g']); gw[p['g']] = p['wk']
# regulars: >= 45% of team snaps in games played, >= 4 games
gsn = collections.Counter(); played = collections.defaultdict(set)
for (pid, g), (n, s) in pg.items(): played[pid].add(g)
team_snaps = collections.Counter()
for p in P:
    if p['gt']: continue
    team_snaps[(p['o'], p['g'])] += 1; team_snaps[(p['d'], p['g'])] += 1
reg = {}
for pid, gs in played.items():
    t = team.get(pid); share = [pg[(pid, g)][0] / max(1, team_snaps[(t, g)]) for g in gs]
    if len(gs) >= 4 and np.mean(share) >= 0.45 and main.get(pid): reg[pid] = (t, np.mean(share))
OG, DG = ['QB', 'RB', 'WR', 'TE', 'OT', 'IOL'], ['EDGE', 'DI', 'LB', 'CB', 'S']
def qual(pid):  # season per-snap grade vs position mean, shrunk
    n, s = tot[pid]; m = pmean[main[pid]]; return (s - n * m) / (n + K)
by_team = collections.defaultdict(list)
for pid, (t, sh) in reg.items(): by_team[t].append(pid)
rows = []; nmiss = collections.Counter()
for (g, o, d), (n, e) in acc.items():
    if n < 30: continue
    x = collections.Counter()
    for pid in by_team[o]:
        if g not in played[pid] and main[pid] in OG: x['off_' + main[pid]] += reg[pid][1] * (1 + qual(pid) / 0.03); nmiss['off_' + main[pid]] += 1
    for pid in by_team[d]:
        if g not in played[pid] and main[pid] in DG: x['def_' + main[pid]] += reg[pid][1] * (1 + qual(pid) / 0.03); nmiss['def_' + main[pid]] += 1
    rows.append(((g, o, d), n, e / n, x))
names = [f'off_{g}' for g in OG] + [f'def_{g}' for g in DG]
teams = sorted({r[0][1] for r in rows} | {r[0][2] for r in rows}); ti = {t: i for i, t in enumerate(teams)}
X = np.array([[r[3][k] for k in names] for r in rows]); y = np.array([r[2] for r in rows]); w = np.array([r[1] for r in rows], float)
FE = np.zeros((len(rows), 2 * len(teams)))
for i, r in enumerate(rows): FE[i, ti[r[0][1]]] = 1; FE[i, len(teams) + ti[r[0][2]]] = 1
A = np.column_stack([X, FE]) * np.sqrt(w)[:, None]; b = y * np.sqrt(w)
R = np.eye(A.shape[1]) * 1e-3
beta = np.linalg.solve(A.T @ A + R, A.T @ b)
games = sorted({r[0][0] for r in rows}); gi = collections.defaultdict(list)
for i, r in enumerate(rows): gi[r[0][0]].append(i)
rng = np.random.default_rng(2); B = []
for _ in range(150):
    idx = [i for g in rng.choice(games, len(games)) for i in gi[g]]
    Ai = A[idx]; bi = b[idx]; B.append(np.linalg.solve(Ai.T @ Ai + R, Ai.T @ bi)[:len(names)])
se = np.std(B, axis=0)
print('missed starter-games by unit:', dict(nmiss))
print('EPA/play change when a typical regular at this spot misses the game (positive = helps offense):')
for i, n in enumerate(names): print('  %-9s %+7.3f  se %.3f  (~%+.1f pts/game)' % (n, beta[i], se[i], beta[i] * 65))
json.dump(dict(names=names, beta=beta[:len(names)].tolist(), se=se.tolist(), n=dict(nmiss)), open('absences.json', 'w'), indent=1)
