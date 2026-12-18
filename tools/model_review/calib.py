"""Lineup-based position values: how much does a better player at each position move his team's EPA per play?
Player quality = his per-snap PFF grade from his OTHER games (leave-one-game-out), shrunk to the position mean, so a
game's lineup strength is not tied to how that game went."""
import pickle, collections, numpy as np, json, sys
P = pickle.load(open('plays.pkl', 'rb')); D = pickle.load(open('players.pkl', 'rb'))
pg, tot, main = D['pg'], D['tot'], D['main']
from lineup import grp  # noqa
OG, DG = ['QB', 'RB', 'WR', 'TE', 'OT', 'IOL'], ['EDGE', 'DI', 'LB', 'CB', 'S']
K = 200
pm = collections.defaultdict(list)
for pid, (n, s) in tot.items():
    if n >= 300: pm[main[pid]].append(s / n)
pmean = {g: float(np.mean(v)) for g, v in pm.items()}
GW = {p['g']: p['wk'] for p in P}
par = collections.defaultdict(lambda: [[0, 0.0], [0, 0.0]])   # player -> [even weeks, odd weeks]
for (pid, g), (n, s) in pg.items(): x = par[pid][GW[g] % 2]; x[0] += n; x[1] += s
QC = {}
def q(pid, g):
    k = (pid, GW[g] % 2)
    if k not in QC:
        n2, s2 = par[pid][1 - GW[g] % 2]; m = pmean[main[pid]]
        QC[k] = (s2 - n2 * m) / (n2 + K)     # quality from the OTHER half of the season (opposite week parity)
    return QC[k]
# per team-game offense: avg (over plays) of sum of on-field q by group; same for the opposing defense
acc = collections.defaultdict(lambda: dict(n=0, epa=0.0, succ=0, qo=collections.Counter(), qd=collections.Counter()))
for p in P:
    if p['gt'] or not (p['ofbs'] and p['dfbs']): continue
    a = acc[(p['g'], p['o'], p['d'])]; a['n'] += 1; a['epa'] += p['epa']; a['succ'] += p['succ']
    for pid, lbl, _ in p['opl']:
        gg = grp(lbl, 'o')
        if gg and pid in main: a['qo'][gg] += q(pid, p['g'])
    for pid, lbl, _ in p['dpl']:
        gg = grp(lbl, 'd')
        if gg and pid in main: a['qd'][gg] += q(pid, p['g'])
rows = [(k, a) for k, a in acc.items() if a['n'] >= 30]
X = np.array([[a['qo'][g] / a['n'] for g in OG] + [a['qd'][g] / a['n'] for g in DG] for k, a in rows])
y = np.array([a['epa'] / a['n'] for k, a in rows]); w = np.array([a['n'] for k, a in rows], float)
print('team-games', len(rows))
def fit(X, y, w, lam=0.0, fe=None):
    Xs = np.column_stack([np.ones(len(y)), X] + ([fe] if fe is not None else []))
    W = np.sqrt(w)[:, None]; A = Xs * W; b = y * W[:, 0]
    R = lam * np.eye(Xs.shape[1]); R[0, 0] = 0
    if fe is not None: R[1 + X.shape[1]:, 1 + X.shape[1]:] *= 0.1
    beta = np.linalg.solve(A.T @ A + R, A.T @ b); return beta
names = [f'off_{g}' for g in OG] + [f'def_{g}' for g in DG]
b0 = fit(X, y, w)
# bootstrap by game for standard errors
games = sorted({k[0] for k, a in rows}); gi = collections.defaultdict(list)
for i, (k, a) in enumerate(rows): gi[k[0]].append(i)
rng = np.random.default_rng(1); B = []
for _ in range(200):
    idx = [i for g in rng.choice(games, len(games)) for i in gi[g]]
    B.append(fit(X[idx], y[idx], w[idx]))
se = np.std(B, axis=0)
sd = X.std(axis=0)
print('%-10s %9s %8s %8s %12s' % ('unit', 'beta', 'se', 'sd(X)', 'EPA/play per 1sd'))
for i, n in enumerate(names): print('%-10s %9.3f %8.3f %8.4f %12.4f' % (n, b0[i + 1], se[i + 1], sd[i], b0[i + 1] * sd[i]))
# team fixed effects version (offense team + defense team dummies): only lineup changes identify
teams = sorted({k[1] for k, a in rows} | {k[2] for k, a in rows}); ti = {t: i for i, t in enumerate(teams)}
FE = np.zeros((len(rows), 2 * len(teams)))
for r, (k, a) in enumerate(rows): FE[r, ti[k[1]]] = 1; FE[r, len(teams) + ti[k[2]]] = 1
b1 = fit(X, y, w, lam=0.0, fe=FE)
print('with team effects (within-team lineup changes):'); print({n: round(float(b1[i + 1]), 3) for i, n in enumerate(names)})
json.dump(dict(names=names, beta=b0[1:].tolist(), se=se[1:].tolist(), beta_fe=b1[1:1 + len(names)].tolist(), sdX=sd.tolist(), pmean=pmean, K=K), open('calib.json', 'w'), indent=1)
