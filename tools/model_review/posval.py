import pickle, json, collections, numpy as np
from lineup import grp
P = pickle.load(open('plays.pkl', 'rb')); D = pickle.load(open('players.pkl', 'rb')); C = json.load(open('calib.json'))
tot, main = D['tot'], D['main']; pmean, K = C['pmean'], C['K']
# plays per team-game (non-garbage)
pp = collections.Counter(); gs = set()
for p in P:
    if not p['gt']: pp[(p['g'], p['o'])] += 1
plays = float(np.mean(list(pp.values())))
# player quality spread among regulars, on the same shrinkage as pff_players.py (150 phantom snaps)
q = {pid: (s - n * pmean[main[pid]]) / (n + 150) for pid, (n, s) in tot.items()}
sdp = {g: float(np.std([q[p] for p, (n, s) in tot.items() if main[p] == g and n >= 300])) for g in pmean}
names, beta, se = C['names'], np.array(C['beta']), np.array(C['se'])
# empirical-Bayes shrink each side toward its own mean (tau from the spread of the estimates)
out = {}
for side in ('off', 'def'):
    idx = [i for i, n in enumerate(names) if n.startswith(side)]
    b, s = np.abs(beta[idx]), se[idx]; m = float(np.average(b, weights=1 / s ** 2)); tau2 = max(0.05, float(np.var(b) - np.mean(s ** 2)))
    for j, i in enumerate(idx):
        sh = (b[j] / s[j] ** 2 + m / tau2) / (1 / s[j] ** 2 + 1 / tau2)
        if beta[i] * (1 if side == 'off' else -1) < 0: sh = 0.5 * m   # wrong sign (TE): use half the side average (judgment, noted)
        out[names[i].split('_')[1]] = sh
SHARE = 0.9
OLD = {'QB': 2.2, 'OT': 0.6, 'EDGE': 0.6, 'CB': 0.5, 'WR': 0.5, 'DL': 0.45, 'IOL': 0.35, 'S': 0.35, 'LB': 0.3, 'TE': 0.3, 'RB': 0.3}
print('plays per team-game (non-garbage): %.1f' % plays)
print('%-5s %7s %8s %10s %8s' % ('pos', 'beta', 'sd(q)', 'pts/1sd', 'old wt'))
res = {}
for g in ['QB', 'RB', 'WR', 'TE', 'OT', 'IOL', 'EDGE', 'DI', 'LB', 'CB', 'S']:
    v = out[g] * sdp[g] * SHARE * plays; res[g] = round(v, 2)
    print('%-5s %7.2f %8.4f %10.2f %8s' % (g, out[g], sdp[g], v, OLD.get('DL' if g == 'DI' else g)))
json.dump(dict(beta_shrunk=out, sd_player=sdp, plays=plays, pts_per_sd=res), open('posval.json', 'w'), indent=1)
