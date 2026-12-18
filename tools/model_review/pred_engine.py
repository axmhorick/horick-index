#!/usr/bin/env python3
"""Prediction engine for picks (added Dec 18). PRIVATE inputs (PFF play-by-play); outputs are team-level points only.

The rankings answer "who's best" with my values (résumé, who you lost to, talent...). The picks need a different
question answered: "who wins this game by how much". Tested on the 204 games we picked in weeks 12-15 against
the market (claude/MODEL_REVIEW_2026-12-18.md): the full ranking rating went 94-106 ATS (MAE 12.30, slope vs market
-0.02); this engine went 104-99 (MAE 12.09). Neither beats the market's MAE (11.76) yet, so treat edges with humility.

pred (points vs an average FBS team) = 32.8 x opponent-adjusted net EPA/play (offense + defense, ridge, no garbage time)
                                     + 110.1 x line play (OL + DL per-snap PFF grade, shrunk with 400 phantom snaps)
Coefficients fit on weeks 5-10 game margins (344 FBS games) with features from earlier weeks only. Line play was the only
team trait that added real out-of-sample value beyond efficiency (t = 3.9); see the review doc.
picks.py: model margin = pred(home) - pred(away) + stadium HFA + weather + bowl factors - injuries (when this file is
next to teams.csv as pred_ratings.csv). It also writes pff_lines.csv (team, ol, dl, line_z) for toughness.py.

Usage: python3 pred_engine.py --feeds play_feed_a.csv [play_feed_b.csv ...] --map pff_teams.csv --out pred_ratings.csv --lines pff_lines.csv
"""
import argparse, csv, re, statistics as st
import numpy as np
csv.field_size_limit(10 ** 9)
K_EPA, K_LINE, RIDGE, LINE_N0 = 32.8, 110.1, 40.0, 400
PL = re.compile(r'(\S+) (D?\d+) \(([^)]*)\)')
OL = {'LT', 'RT', 'LG', 'RG', 'C'}
DL = {'LE', 'RE', 'LEO', 'REO', 'LOLB', 'ROLB', 'LED', 'RED', 'NT', 'DLT', 'DRT', 'LDT', 'RDT', 'NTL', 'NTR', 'DT', 'NLT', 'NRT'}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--feeds', nargs='+', required=True); ap.add_argument('--map', required=True)
    ap.add_argument('--out', required=True); ap.add_argument('--lines', required=True); a = ap.parse_args()
    M = {r['code']: r['team'] for r in csv.DictReader(open(a.map))}
    seen, plays, lg = set(), [], {}
    for fn in a.feeds:
        for r in csv.DictReader(open(fn, newline='')):
            if r['pff_PLAYID'] in seen: continue
            seen.add(r['pff_PLAYID'])
            if r['pff_RUNPASS'] not in ('P', 'R') or r['pff_NOPLAY'] == '1' or r['pff_SPECIALTEAMSTYPE'] or r['pff_GARBAGETIME'] == '1': continue
            o, d = M.get(r['pff_OFFTEAM']), M.get(r['pff_DEFTEAM'])
            if not o or not d: continue
            try: epa = float(r['pff_EXPECTED_POINTS_ADDED'])
            except ValueError: continue
            plays.append((o, d, epa))
            for side, t, key in (('o', o, 'pff_OFFPLAYERSRATINGS'), ('d', d, 'pff_DEFPLAYERSRATINGS')):
                lab = {m.group(1) + m.group(2): m.group(3) for m in PL.finditer(r['pff_OFFPLAYERS' if side == 'o' else 'pff_DEFPLAYERS'] or '')}
                for m in PL.finditer(r[key] or ''):
                    pos = lab.get(m.group(1) + m.group(2), '').upper()
                    if (side == 'o' and pos in OL) or (side == 'd' and pos in DL):
                        try: g = float(m.group(3).replace('+', ''))
                        except ValueError: continue
                        x = lg.setdefault((t, side), [0.0, 0]); x[0] += g; x[1] += 1
    T = sorted({p[0] for p in plays} | {p[1] for p in plays}); ti = {t: i for i, t in enumerate(T)}; n = len(T)
    A = np.zeros((2 * n, 2 * n)); b = np.zeros(2 * n); mu = float(np.mean([p[2] for p in plays]))
    for o, d, e in plays:
        i, j = ti[o], n + ti[d]; A[i, i] += 1; A[j, j] += 1; A[i, j] -= 1; A[j, i] -= 1; b[i] += e - mu; b[j] -= e - mu
    x = np.linalg.solve(A + np.eye(2 * n) * RIDGE, b)
    line = {t: lg.get((t, 'o'), [0, 0])[0] / (lg.get((t, 'o'), [0, 0])[1] + LINE_N0) + lg.get((t, 'd'), [0, 0])[0] / (lg.get((t, 'd'), [0, 0])[1] + LINE_N0) for t in T}
    rows = [dict(team=t, eff_pts=K_EPA * (x[ti[t]] + x[n + ti[t]]), line_pts=K_LINE * line[t]) for t in T]
    m0 = st.mean(r['eff_pts'] + r['line_pts'] for r in rows)
    lm, ls = st.mean(line.values()), st.pstdev(line.values())
    with open(a.out, 'w', newline='') as f:
        w = csv.writer(f); w.writerow(['team', 'pred', 'eff_pts', 'line_pts'])
        for r in sorted(rows, key=lambda r: -(r['eff_pts'] + r['line_pts'])): w.writerow([r['team'], round(r['eff_pts'] + r['line_pts'] - m0, 2), round(r['eff_pts'], 2), round(r['line_pts'], 2)])
    with open(a.lines, 'w', newline='') as f:
        w = csv.writer(f); w.writerow(['team', 'ol', 'dl', 'line_z'])
        for t in T: w.writerow([t, round(lg.get((t, 'o'), [0, 0])[0] / (lg.get((t, 'o'), [0, 0])[1] + LINE_N0), 5), round(lg.get((t, 'd'), [0, 0])[0] / (lg.get((t, 'd'), [0, 0])[1] + LINE_N0), 5), round((line[t] - lm) / ls, 3)])
    print(f'{len(plays)} plays, {len(T)} teams -> {a.out}, {a.lines}')

if __name__ == '__main__':
    main()
