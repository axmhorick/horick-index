#!/usr/bin/env python3
"""Deep call sheets (private): every call in every spot, split into the ways a team runs it. Used by report.py on a full rebuild,
and on its own by publish_deep.js, which adds the sheets to the reports from the charted film alone.
usage: python3 deep.py --games DIR --con con.json --teams teams.json --out DIR   -> DIR/<slug>.json
Counts stay with the family (Inside Zone); under it each version (11 Trips, read) has its own count, so a small sample is never hidden."""
import argparse, collections, json, os, re
import build_gameplan as B
C = collections.Counter
GR = ['Runs', 'Quick game', 'Dropback', 'Play action', 'Screens']
QUICK = {'Slant-Flat', 'Double Slants', 'Stick', 'Snag', 'All Hitches', 'Double Outs', 'Iso Slant', 'Iso Curl', 'Iso Out', 'Iso Flat', 'Iso Slant-Curl', 'Iso Out-Curl', 'Iso Fade'}
def late(P):
    """inside two minutes of either half"""
    m = re.match(r'0*(\d+):(\d+)', str(P.get('c') or '')); return P.get('q') in (2, 4) and bool(m) and int(m[1]) * 60 + int(m[2]) <= 120
ds = lambda x: x['P'].get('ds') or 10
dn = lambda x: x['P'].get('dn') or 1
mid = lambda x: 10 < x['P']['x0'] < 80 and not late(x['P'])
# title, matching row of the league numbers in meta.json (cs), which snaps
SITS = [('1st & 10', 0, lambda x: dn(x) == 1 and mid(x)), ('2nd & 7+', 1, lambda x: dn(x) == 2 and ds(x) >= 7 and mid(x)),
        ('2nd & 3–6', 2, lambda x: dn(x) == 2 and 3 <= ds(x) <= 6 and mid(x)), ('2nd & 1–2', 2, lambda x: dn(x) == 2 and ds(x) <= 2 and mid(x)),
        ('3rd & 1–2', 3, lambda x: dn(x) == 3 and ds(x) <= 2 and mid(x)), ('3rd & 3–6', 4, lambda x: dn(x) == 3 and 3 <= ds(x) <= 6 and mid(x)),
        ('3rd & 7–10', 5, lambda x: dn(x) == 3 and 7 <= ds(x) <= 10 and mid(x)), ('3rd & 11+', 5, lambda x: dn(x) == 3 and ds(x) >= 11 and mid(x)),
        ('4th down', 3, lambda x: dn(x) == 4), ('Two-minute', 9, lambda x: late(x['P'])), ('Backed up, own 10 and in', 6, lambda x: x['P']['x0'] <= 10),
        ('Red zone, 20 to 11', 7, lambda x: 80 <= x['P']['x0'] < 90), ('Red zone, 10 to 4', 7, lambda x: 90 <= x['P']['x0'] < 97), ('Goal line, 3 and in', 7, lambda x: x['P']['x0'] >= 97)]
def mot(k):
    m = re.match(r'(\w)\w?(IN|OUT|AC|BACK|SHIFT)$', k or ''); return f"{m[1]} " + {'IN': 'in', 'OUT': 'out', 'AC': 'across', 'BACK': 'to the backfield', 'SHIFT': 'shifts'}[m[2]] if m else ''
refs = lambda X: [f"{x['G']['id']}:{x['i']}" for x in sorted(X, key=lambda x: (x['date'], x['i']), reverse=True)[:15]]
ok = lambda X: sum(bool(x['ok']) for x in X)
def group(x):
    if x['run']: return 0
    return 4 if x['call'] == 'Screen' else 3 if x['P'].get('pa') else 1 if x['call'] in QUICK else 2
def tag(x, R):
    """what makes this version of the call different, as a coach would say it"""
    P = x['P']; t = []
    if P.get('rpo'): t.append('RPO')
    if x['run']:
        if 'READ' in str(P.get('c2')).upper(): t.append('read')
        if P.get('bc') and P.get('bc') == P.get('qb') and 'Sneak' not in x['call']: t.append('QB keeps')
    elif x['call'] == 'Screen':
        r = (R.get(P.get('rtg')) or [''])[0]; l = x['let'].get(P.get('tg'), '')[:1]
        t.append('bubble' if 'bubble' in r else 'tunnel' if 'tunnel' in r else 'to the back' if l in ('H', 'F') and l else 'to the tight end' if l in ('Y', 'U') and l else 'to a receiver' if l else 'no throw')
    if not x['run'] and re.match(r'R[RL]', str(P.get('dbt') or '')): t.append('rollout')
    return ', '.join(t)
def detail(X, name):
    """the habits inside one version, most common first, always with the count"""
    n = len(X); o = []
    def add(c, f, lo):
        c = [(k, v) for k, v in c.most_common() if k]
        if c and c[0][1] >= max(2, lo * n): o.append(f(c[0][0]) + (f' {c[0][1]}' if c[0][1] < n else ''))
    if n < 2:
        x = X[0]; o = [z for z in (SETS.get(x['bk'], ''), mot(x['mot'])) if z]
        if x['run'] and x['dir']: o.append('strong' if x['dir'] == x['st'] else 'weak')
        if not x['run'] and x['P'].get('tg'): o.append('to ' + name(x['P']['tg']))
        return ', '.join(o)
    add(C(x['bk'] for x in X if x['bk'] != 'Empty'), lambda k: SETS.get(k, k), .5); add(C(mot(x['mot']) for x in X), lambda k: k, .3)
    if X[0]['run']: add(C('strong' if x['dir'] == x['st'] else 'weak' for x in X if x['dir']), lambda k: 'goes ' + k, .6)
    else: add(C(x['P'].get('tg') for x in X), lambda k: 'to ' + name(k), .3)
    return ', '.join(o)
SETS = {'Gun strong': 'Gun Strong', 'Gun weak': 'Gun Weak', 'Gun split': 'Gun Split', 'Gun two-back': 'Gun 2-Back', 'Under center': 'Under', 'Pistol': 'Pistol'}
FN = {'2x2': 'Doubles', '3x1': 'Trips', 'Empty': 'Empty', 'Two-back': '2-Back', 'Other': 'Other'}
SKIP = ('Scramble', 'Sack', 'Other run', 'Other routes', 'Throwaway')
def by(X, f):
    g = collections.defaultdict(list)
    for x in X: g[f(x)].append(x)
    return sorted(g.items(), key=lambda z: (-len(z[1]), str(z[0])))
def offense(L, R, name):
    out = []; look = lambda x: f"{x['pers']} {FN[x['fam']]}" if x['fam'] != 'Other' else f"{x['pers']} other"
    def fam(X): return [[g, c, len(V), ok(V), round(sum(x['y'] for x in V) / len(V), 1), refs(V), [[k[0], k[1], len(Z), ok(Z), detail(Z, name), refs(Z)] for k, Z in by(V, lambda x: (look(x), tag(x, R)))]] for (g, c), V in by(X, lambda x: (group(x), x['call']))]
    for t, b, f in SITS:
        A = [x for x in L if f(x)]
        if not A: continue
        out.append(dict(t=t, b=b, n=len(A), r=sum(x['run'] for x in A), pe=[[k, len(v)] for k, v in by(A, look)[:4]], mv=[[mot(k), len(v)] for k, v in by([x for x in A if mot(x['mot'])], lambda x: x['mot'])[:2]], x=sum(x['call'] in SKIP for x in A), rows=fam([x for x in A if x['call'] not in SKIP])))
    K = [x for x in L if x['call'] not in SKIP]; few = {c for c, V in by(K, lambda x: x['call']) if len(V) <= 3}
    trick = [x for x in L if 'TRICK' in str(x['P'].get('rc')).upper()]
    shots = [x for x in K if (x['P'].get('pd') or 0) >= 20 and not x['run']]
    return dict(sits=out, shots=fam(shots), once=fam([x for x in K if x['call'] in few]), trick=refs(trick), kinds=len({(x['call'], look(x), tag(x, R), x['mot']) for x in K}))
OFFBALL = 1.6
def defense(L, name):
    front = lambda x: ' '.join(z for z in (str(x['P'].get('pk') or '').title(), re.sub(r'\s*family', '', str(x['P'].get('fr') or ''), flags=re.I).title()) if z) or 'Not charted'
    ru = lambda x: len(x['P'].get('ru') or [])
    def ver(x):
        P = x['P']; spin = {'OC': 'two high, spins to one', 'CO': 'one high, drops to two'}.get(str(P.get('ms') or '') + str(P.get('mp') or ''), ''); return front(x), ', '.join(z for z in (f'{ru(x)} rush' if ru(x) else '', spin) if z)
    def det(X):
        n = len(X); o = []; c = C(FN[x['fam']] for x in X if x['fam'] != 'Other').most_common(1)
        if c and c[0][1] >= max(2, .5 * n): o.append(f'vs {c[0][0]}' + (f' {c[0][1]}' if c[0][1] < n else ''))
        for k, w in (('prs', 'press'), ('stn', 'stunt'), ('mug', 'walked-up backers')):
            v = sum(bool(x['P'].get(k)) and str(x['P'].get(k)) != '0' for x in X)
            if v >= max(2 if n > 1 else 1, .3 * n): o.append(w + (f' {v}' if v < n else ''))
        w = C(d[0] for x in X for d in x['P']['D'] if d[0] in set(x['P'].get('ru') or []) and d[3] > OFFBALL).most_common(2)
        w = [f'{name(k)}' + (f' {v}' if v < n else '') for k, v in w if v >= max(2 if n > 1 else 1, .25 * n)]
        return ', '.join(o + ([' and '.join(w) + (' comes' if len(w) == 1 else ' come')] if w else []))
    out = []
    for t, b, f in SITS:
        A = [x for x in L if f(x)]; Q = [x for x in A if not x['run']]; V = [x for x in Q if x['cov']]; Rn = [x for x in A if x['run']]
        if not A: continue
        mk = lambda X, fk: [[k, len(Z), len(Z) - ok(Z), refs(Z), [[v[0], v[1], len(W), len(W) - ok(W), det(W), refs(W)] for v, W in by(Z, fk)]] for k, Z in X]
        fr = [[k, len(Z), len(Z) - ok(Z), round(sum(x['P'].get('box') or 0 for x in Z) / max(1, sum(bool(x['P'].get('box')) for x in Z)), 1), round(sum(x['y'] for x in Z) / len(Z), 1), refs(Z)] for k, Z in by(Rn, front)[:5]]
        out.append(dict(t=t, n=len(A), q=len(Q), bz=sum(bool(x['P'].get('bl')) for x in Q), rows=mk(by(V, lambda x: x['cov']), ver), fr=fr))
    return dict(sits=out, kinds=len({(x['cov'],) + ver(x) for x in L if not x['run'] and x['cov']}))
def build(team, off, de, R):
    names = {}
    for x in off + de:
        for k, v in x['G']['names'].items():
            a, t, n = k.split('|')
            if t == team: names[a, n] = v
    nm = lambda s: lambda n: f'#{B.jn(n)}' + (f" {names[s, n]}" if names.get((s, n)) else '')
    return dict(v=1, o=offense(off, R, nm('O')), d=defense(de, nm('D')))
def main():
    ap = argparse.ArgumentParser(); [ap.add_argument(x, required=True) for x in ('--games', '--con', '--teams', '--out')]; a = ap.parse_args(); from report import callname
    K = json.load(open(a.con)); T = json.load(open(a.teams)); os.makedirs(a.out, exist_ok=True); off, de = collections.defaultdict(list), collections.defaultdict(list)
    for x in B.load(a.games): x['call'] = callname(x, K['C'].get(str(x['G']['id']), [''] * 999)[x['i']]); off[x['off']].append(x); de[x['de']].append(x)
    n = 0
    for t, s in T.items():
        if not off[t]: continue
        json.dump(build(t, off[t], de[t], K['R']), open(os.path.join(a.out, s + '.json'), 'w'), ensure_ascii=False, separators=(',', ':')); n += 1
    print('deep sheets:', n)
if __name__ == '__main__': main()
