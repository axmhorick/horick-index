"""What wins? Test toughness pieces and other team traits, using only information available before each game.

For every FBS-vs-FBS game from week 5 on:
  baseline  = opponent-adjusted net EPA/play from all earlier weeks (ridge, like pff_eff.py) + home field
  candidate = one team trait from earlier weeks (team minus opponent), shrunk by its own sample size
Score each trait by
  stickiness  = correlation of the trait between odd and even weeks (all season), and
  added value = out-of-sample improvement in predicting the game (margin and net EPA/play) when the trait is
                added to the baseline, leave-one-week-out; plus its coefficient and bootstrap t.
"""
import pickle, collections, numpy as np, json, re, csv, sys
P = pickle.load(open('plays.pkl', 'rb'))
FBS = {r['team'] for r in csv.DictReader(open('pff_teams.csv'))}
P = [p for p in P if p['ofbs'] and p['dfbs']]
s = open('/home/claude/horick-index/index.html', encoding='utf-8').read()
DD = json.loads(re.search(r'window\.__DATA__ = (\{.*?\});\n', s, re.S).group(1).replace('<\\/', '</'))
HFA = 2.0
# final scores from the schedule: (away, home) -> list of (espn_week, margin_home, neutral)
SC = collections.defaultdict(list)
for r in DD['schedule']:
    try: SC[frozenset((r['away'], r['home']))].append((int(r['espn_week']), r['home'], int(r['home_pts']) - int(r['away_pts']), str(r.get('neutral', '0')) in ('1', 'True', 'true')))
    except (ValueError, TypeError, KeyError): pass
# games: teams and the home team (from the schedule)
G = {}
for p in P:
    g = G.setdefault(p['g'], dict(wk=p['wk'], teams=set()))
    g['teams'].update((p['o'], p['d']))
games = []
for gid, g in G.items():
    if len(g['teams']) != 2: continue
    a, b = sorted(g['teams']); c = SC.get(frozenset((a, b)), [])
    c = sorted(c, key=lambda x: abs(x[0] - g['wk']))
    if not c or abs(c[0][0] - g['wk']) > 1: continue
    wk, home, mh, neu = c[0]; away = a if home == b else b
    games.append(dict(g=gid, wk=g['wk'], home=home, away=away, margin=mh, neutral=neu))
print('games with scores', len(games), file=sys.stderr)
bywk = collections.defaultdict(list)
for p in P: bywk[p['wk']].append(p)
WEEKS = sorted(bywk)

def adj_eff(plays):
    """ridge opponent-adjusted EPA/play: epa = mu + off[o] - def[d] (def positive = good defense)"""
    T = sorted(FBS); ti = {t: i for i, t in enumerate(T)}; n = len(T)
    rows = [(ti[p['o']], ti[p['d']], p['epa']) for p in plays if not p['gt']]
    A = np.zeros((2 * n, 2 * n)); b = np.zeros(2 * n); mu = np.mean([r[2] for r in rows])
    for o, d, e in rows:
        A[o, o] += 1; A[n + d, n + d] += 1; A[o, n + d] -= 1; A[n + d, o] -= 1; b[o] += e - mu; b[n + d] -= e - mu
    A += np.eye(2 * n) * 40
    x = np.linalg.solve(A, b); return {t: (x[ti[t]], x[n + ti[t]]) for t in T}

def stats(plays):
    """raw team traits, offense and defense, from a list of plays"""
    S = collections.defaultdict(lambda: collections.defaultdict(float))
    def add(t, k, v, w=1.0): S[t][k] += v; S[t][k + '#'] += w
    halves = collections.defaultdict(lambda: collections.defaultdict(float))
    for p in plays:
        if p['gt']: continue
        o, d = p['o'], p['d']; run = p['rp'] == 'R'; early = p['down'] in (1, 2)
        for t, sgn, pre in ((o, 1, 'o_'), (d, -1, 'd_')):
            if run: add(t, pre + 'ypc', p['gain'])
            if early: add(t, pre + 'early_sr', p['succ'])
            add(t, pre + 'expl', (p['gain'] >= 20) if not run else (p['gain'] >= 12))
            if p['rp'] == 'P': add(t, pre + 'press', p['press'])
            if p['rp'] == 'P' and p['press']: add(t, pre + 'qb_press_epa', p['epa'])
            if p['ytg'] <= 20: add(t, pre + 'rz_epa', p['epa'])
            if p['down'] in (3, 4) and 2 <= p['dist'] <= 5: add(t, pre + 'cf', p['succ'])
            if p['down'] in (3, 4) and p['dist'] >= 6: add(t, pre + 'longd', p['succ'])
            add(t, pre + 'havoc', p['sack'] or p['to'] or (p['gain'] < 0 and run))
            add(t, pre + 'to', p['to'])
            if run:
                h = 'h2' if p['q'] >= 3 else 'h1'; add(t, pre + 'run_' + h, p['succ'])
            add(t, pre + 'epa', p['epa'])
    return S
# per-player grades by unit for line play (OL and front seven per-snap grade)
def unit_grades(plays):
    U = collections.defaultdict(lambda: [0.0, 0])
    from lineup import grp
    for p in plays:
        if p['gt']: continue
        for pid, lbl, gr in p['opl']:
            g = grp(lbl, 'o')
            if g in ('OT', 'IOL'): x = U[(p['o'], 'ol')]; x[0] += gr; x[1] += 1
        for pid, lbl, gr in p['dpl']:
            g = grp(lbl, 'd')
            if g in ('EDGE', 'DI'): x = U[(p['d'], 'dl')]; x[0] += gr; x[1] += 1
    return U

def rate(S, t, k, prior=None, n0=0):
    s, w = S[t].get(k, 0.0), S[t].get(k + '#', 0.0)
    return (s + (prior or 0) * n0) / (w + n0) if (w + n0) else (prior or 0)

TRAITS = {  # name: (function of stats -> team value, offense minus defense; higher = better)
    'physicality (rush YPC, off - def)': lambda S, U, t, L: rate(S, t, 'o_ypc', L['ypc'], 150) - rate(S, t, 'd_ypc', L['ypc'], 150),
    'wear-down (2nd-half run success gain)': lambda S, U, t, L: (rate(S, t, 'o_run_h2', L['rs'], 60) - rate(S, t, 'o_run_h1', L['rs'], 60)) - (rate(S, t, 'd_run_h2', L['rs'], 60) - rate(S, t, 'd_run_h1', L['rs'], 60)),
    'red zone EPA (off - def)': lambda S, U, t, L: rate(S, t, 'o_rz_epa', 0, 60) - rate(S, t, 'd_rz_epa', 0, 60),
    'coin-flip downs (3rd/4th & 2-5)': lambda S, U, t, L: rate(S, t, 'o_cf', L['cf'], 30) - rate(S, t, 'd_cf', L['cf'], 30),
    '3rd/4th & long success': lambda S, U, t, L: rate(S, t, 'o_longd', L['ld'], 40) - rate(S, t, 'd_longd', L['ld'], 40),
    'early-down success rate': lambda S, U, t, L: rate(S, t, 'o_early_sr', L['es'], 200) - rate(S, t, 'd_early_sr', L['es'], 200),
    'explosive play rate': lambda S, U, t, L: rate(S, t, 'o_expl', L['ex'], 200) - rate(S, t, 'd_expl', L['ex'], 200),
    'pressure rate (made - allowed)': lambda S, U, t, L: rate(S, t, 'd_press', L['pr'], 150) - rate(S, t, 'o_press', L['pr'], 150),
    'QB EPA under pressure (off - def)': lambda S, U, t, L: rate(S, t, 'o_qb_press_epa', L['qp'], 60) - rate(S, t, 'd_qb_press_epa', L['qp'], 60),
    'havoc (made - allowed)': lambda S, U, t, L: rate(S, t, 'd_havoc', L['hv'], 200) - rate(S, t, 'o_havoc', L['hv'], 200),
    'turnovers (forced - lost)': lambda S, U, t, L: rate(S, t, 'd_to', L['to'], 300) - rate(S, t, 'o_to', L['to'], 300),
    'line play (OL + DL PFF grades per snap)': lambda S, U, t, L: (U[(t, 'ol')][0] / (U[(t, 'ol')][1] + 400)) + (U[(t, 'dl')][0] / (U[(t, 'dl')][1] + 400)),
}
def league(S):
    tot = collections.defaultdict(float)
    for t in S:
        for k, v in S[t].items(): tot[k] += v
    r = lambda k: tot['o_' + k] / max(1, tot['o_' + k + '#'])
    return dict(ypc=r('ypc'), rs=(r('run_h1') + r('run_h2')) / 2, cf=r('cf'), ld=r('longd'), es=r('early_sr'), ex=r('expl'), pr=r('press'), qp=r('qb_press_epa'), hv=r('havoc'), to=r('to'))

# 1) stickiness: odd vs even weeks
So, Se = stats([p for p in P if p['wk'] % 2]), stats([p for p in P if not p['wk'] % 2])
Uo, Ue = unit_grades([p for p in P if p['wk'] % 2]), unit_grades([p for p in P if not p['wk'] % 2])
Lo, Le = league(So), league(Se)
stick = {}
for nm, fn in TRAITS.items():
    T = [t for t in FBS if t in So and t in Se]
    a = np.array([fn(So, Uo, t, Lo) for t in T]); b = np.array([fn(Se, Ue, t, Le) for t in T]); stick[nm] = float(np.corrcoef(a, b)[0, 1])
# 2) out-of-sample value, game by game, features from earlier weeks only
feat = []
for w in WEEKS:
    if w < 5: continue
    prior = [p for p in P if p['wk'] < w]
    E = adj_eff(prior); S = stats(prior); U = unit_grades(prior); L = league(S)
    for g in [x for x in games if x['wk'] == w]:
        h, a = g['home'], g['away']
        if h not in E or a not in E: continue
        hfa = 0 if g['neutral'] else HFA
        base = (E[h][0] + E[h][1]) - (E[a][0] + E[a][1])
        nep = None
        gp = [p for p in bywk[w] if p['g'] == g['g'] and not p['gt']]
        ho = [p['epa'] for p in gp if p['o'] == h]; ao = [p['epa'] for p in gp if p['o'] == a]
        if ho and ao: nep = np.mean(ho) - np.mean(ao)
        f = {nm: fn(S, U, h, L) - fn(S, U, a, L) for nm, fn in TRAITS.items()}
        feat.append(dict(wk=w, base=base, hfa=hfa, margin=g['margin'], nep=nep, **f))
print('test games (week 5+):', len(feat), file=sys.stderr)
def cv(cols, target):
    rows = [r for r in feat if r[target] is not None]
    X = np.array([[1, r['base'], r['hfa']] + [r[c] for c in cols] for r in rows]); y = np.array([r[target] for r in rows])
    sd = X[:, 3:].std(axis=0) if cols else None
    if cols: X[:, 3:] = (X[:, 3:] - X[:, 3:].mean(axis=0)) / sd
    wk = np.array([r['wk'] for r in rows]); err = []
    for w in sorted(set(wk)):
        tr, te = wk != w, wk == w
        b = np.linalg.lstsq(X[tr], y[tr], rcond=None)[0]; err += list(y[te] - X[te] @ b)
    b = np.linalg.lstsq(X, y, rcond=None)[0]
    rng = np.random.default_rng(3); B = []
    for _ in range(200):
        i = rng.integers(0, len(y), len(y)); B.append(np.linalg.lstsq(X[i], y[i], rcond=None)[0])
    return float(np.sqrt(np.mean(np.square(err)))), b, np.std(B, axis=0)
res = {}
for target in ('margin', 'nep'):
    r0, b0, _ = cv([], target); res[target] = {'baseline_rmse': r0}
    for nm in TRAITS:
        r1, b1, se1 = cv([nm], target); res[target][nm] = dict(rmse_gain=r0 - r1, coef_per_sd=float(b1[3]), t=float(b1[3] / se1[3]))
print('\n%-42s %6s | %-27s | %-27s' % ('trait', 'sticky', 'margin: RMSE gain  coef/sd  t', 'net EPA: RMSE gain  t'))
for nm in TRAITS:
    m, e = res['margin'][nm], res['nep'][nm]
    print('%-42s %6.2f | %+8.3f  %+7.2f  %5.1f | %+9.4f  %5.1f' % (nm, stick[nm], m['rmse_gain'], m['coef_per_sd'], m['t'], e['rmse_gain'], e['t']))
print('baseline RMSE: margin %.2f, net EPA %.4f' % (res['margin']['baseline_rmse'], res['nep']['baseline_rmse']))
json.dump(dict(stick=stick, res=res, n=len(feat)), open('traits.json', 'w'), indent=1)

# combinations
COMBOS = {
  'current toughness pieces (phys, wear, RZ, coin-flip)': ['physicality (rush YPC, off - def)', 'wear-down (2nd-half run success gain)', 'red zone EPA (off - def)', 'coin-flip downs (3rd/4th & 2-5)'],
  'line play only': ['line play (OL + DL PFF grades per snap)'],
  'line play + explosives + pressure': ['line play (OL + DL PFF grades per snap)', 'explosive play rate', 'pressure rate (made - allowed)'],
  'line play + explosives + pressure + physicality': ['line play (OL + DL PFF grades per snap)', 'explosive play rate', 'pressure rate (made - allowed)', 'physicality (rush YPC, off - def)'],
}
print()
out = {}
for nm, cols in COMBOS.items():
    r1, b1, se1 = cv(cols, 'margin'); r2, b2, se2 = cv(cols, 'nep')
    out[nm] = dict(margin_gain=res['margin']['baseline_rmse'] - r1, coefs={c: [round(float(b1[3 + i]), 2), round(float(b1[3 + i] / se1[3 + i]), 1)] for i, c in enumerate(cols)})
    print('%-52s margin RMSE gain %+.3f  nep gain %+.4f  coefs/sd %s' % (nm, out[nm]['margin_gain'], res['nep']['baseline_rmse'] - r2, out[nm]['coefs']))
json.dump(out, open('combos.json', 'w'), indent=1)
