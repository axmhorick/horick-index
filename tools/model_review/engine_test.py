"""A separate prediction engine for picks, tested against the market on the games we actually picked (weeks 12-15).

Candidates (all from information before each game):
  published  = model_line logged with the pick (the full ranking rating + HFA + weather + injuries)
  quality    = quality(home) - quality(away) from the previous week's history + the pick's HFA
  pff        = opponent-adjusted net EPA/play from earlier weeks, scaled to points (fit on weeks 5-10 margins) + HFA
  pff+line   = pff plus the line-play trait (fit on weeks 5-10)
Scored by ATS record, units, and the slope of (result - market) on (model - market): 1 = model fully right, 0 = no info.
"""
import pickle, json, re, collections, numpy as np, csv, sys
sys.argv = ['x']; import importlib
T = importlib.import_module('traits')   # reuses play data, adj_eff, unit_grades, games
s = open('/home/claude/horick-index/index.html', encoding='utf-8').read()
DD = json.loads(re.search(r'window\.__DATA__ = (\{.*?\});\n', s, re.S).group(1).replace('<\\/', '</'))
H = {(int(r['week']), r['team']): r for r in DD['history']}
def line_trait(U, t): return U[(t, 'ol')][0] / (U[(t, 'ol')][1] + 400) + U[(t, 'dl')][0] / (U[(t, 'dl')][1] + 400)
# 1) fit points-per-EPA and line weight on weeks 5-10 (PFF weeks), margins from the schedule
tr = [r for r in T.feat if r['wk'] <= 10]
X = np.array([[r['base'], r['line play (OL + DL PFF grades per snap)'], r['hfa']] for r in tr]); y = np.array([r['margin'] for r in tr])
bA = np.linalg.lstsq(np.column_stack([X[:, 0], X[:, 2]]), y, rcond=None)[0]
bB = np.linalg.lstsq(X, y, rcond=None)[0]
print('fit on weeks 5-10 (%d games): pts per net EPA %.1f (hfa coef %.2f); with line: EPA %.1f, line %.1f' % (len(tr), bA[0], bA[1], bB[0], bB[1]))
# 2) evaluate on the picked games, weeks 12-15 (our week W = PFF week W-1; use PFF weeks < W-1)
P = [p for p in DD['picks'] if p.get('result') in ('win', 'loss', 'push') and str(p['week']) in ('12', '13', '14', '15')]
cache = {}
def feats(w):
    if w not in cache:
        prior = [p for p in T.P if p['wk'] < w]
        cache[w] = (T.adj_eff(prior), T.unit_grades(prior))
    return cache[w]
rows = []
for p in P:
    W = int(p['week']); E, U = feats(W - 1); h, a = p['home'], p['away']
    if h not in E or a not in E: continue
    hfa = float(p['hfa']); mk = -float(p['home_spread']); res = int(p['home_pts']) - int(p['away_pts'])
    ne = (E[h][0] + E[h][1]) - (E[a][0] + E[a][1]); ln = line_trait(U, h) - line_trait(U, a)
    qh, qa = H.get((W - 1, h)), H.get((W - 1, a))
    m = dict(published=float(p['model_line']), pff=bA[0] * ne + hfa, pff_line=bB[0] * ne + bB[1] * ln + hfa)
    if qh and qa: m['quality'] = float(qh['quality']) - float(qa['quality']) + hfa
    if qh and qa: m['blend'] = 0.5 * m['quality'] + 0.5 * m['pff_line']
    rows.append(dict(mk=mk, res=res, **m))
print('picked games matched:', len(rows))
def score(key, k=1.0, bar=0.0):
    R = [r for r in rows if key in r]; w = l = 0; xs = []; ys = []
    for r in R:
        mod = r['mk'] + k * (r[key] - r['mk']); e = mod - r['mk']; c = r['res'] - r['mk']
        xs.append(r[key] - r['mk']); ys.append(c)
        if abs(e) < bar or e == 0 or c == 0: continue
        if (e > 0) == (c > 0): w += 1
        else: l += 1
    slope = np.polyfit(xs, ys, 1)[0] if len(xs) > 5 else float('nan')
    mae = np.mean([abs(r['res'] - r[key]) for r in R])
    return len(R), w, l, w * 1.0 - l * 1.1, slope, mae
print('%-10s %4s %9s %7s %7s %7s | edge>=3' % ('engine', 'n', 'ATS', 'units', 'slope', 'MAE'))
out = {}
for key in ('published', 'quality', 'pff', 'pff_line', 'blend'):
    n, w, l, u, sl, mae = score(key); n3, w3, l3, u3, _, _ = score(key, bar=3)
    out[key] = dict(n=n, w=w, l=l, units=round(u, 1), slope=round(float(sl), 2), mae=round(float(mae), 2), w3=w3, l3=l3, u3=round(u3, 1))
    print('%-10s %4d %4d-%-4d %+7.1f %7.2f %7.2f | %d-%d %+.1f' % (key, n, w, l, u, sl, mae, w3, l3, u3))
print('market MAE %.2f' % np.mean([abs(r['res'] - r['mk']) for r in rows]))
json.dump(dict(fit=dict(epa=bA.tolist(), epa_line=bB.tolist()), out=out), open('engine_test.json', 'w'), indent=1)
print('\nshrink pff_line toward the market (k = weight on model):')
for k in (1.0, 0.75, 0.5, 0.35):
    for bar in (0, 2, 3):
        n, w, l, u, sl, mae = score('pff_line', k=k, bar=bar); print('  k=%.2f edge>=%d  %d-%d  %+.1f units' % (k, bar, w, l, u))
