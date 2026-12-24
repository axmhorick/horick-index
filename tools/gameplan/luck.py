#!/usr/bin/env python3
"""How many 'tells' would pure luck produce? Shuffles outcomes among snaps of the same team (and same down and distance on
offense), then runs the same search. usage: python3 luck.py DIR (decrypted games, temp folder)"""
import collections, random, sys
import build_gameplan as B
S = B.load(sys.argv[1]); random.seed(1); rz = lambda x: 'rz' if x['zone'][:3] in ('Red', 'Goa') else ''
off = {'pers': lambda x: x['pers'], 'fam': lambda x: x['fam'] if x['fam'] not in ('Other', 'Empty') else '', 'bk': lambda x: x['bk'], 'mot': lambda x: x['mot'], 'dd': lambda x: x['dd'], 'zone': rz}
de = {'fam': lambda x: x['fam'], 'dd': lambda x: x['dd'], 'pers': lambda x: x['pers'], 'zone': rz, 'pk': lambda x: x['P'].get('pk') or '', 'mug': lambda x: 'mug' if x['P'].get('mug') else '', 'ms': lambda x: x['P'].get('ms') or ''}
one = lambda x: 1; f = lambda x: x['run'] and x['dir'] and x['field']; g = lambda x: x['run'] and x['dir'] and x['bk'] != 'Empty'; cv = lambda x: x['cov']
O = [('RUN', one, lambda x: x['run']), ('PASS', one, lambda x: not x['run']), ('FIELD', f, lambda x: x['dir'] == x['field']), ('BOUND', f, lambda x: x['dir'] != x['field']), ('STRONG', g, lambda x: x['dir'] == x['st']), ('WEAK', g, lambda x: x['dir'] != x['st'])]
E = [('BLITZ', one, lambda x: bool(x['bz'])), ('NO BLITZ', one, lambda x: not x['bz']), ('MAN', cv, lambda x: x['cov'] in B.MAN), ('ZONE', cv, lambda x: x['cov'] not in B.MAN)] + [(c, cv, (lambda c: lambda x: x['cov'] == c)(c)) for c in ('Cover 1', 'Cover 2', 'Cover 3', 'Cover 4')]
def shuf(L, key, fields):
    M = [dict(x) for x in L]; gr = collections.defaultdict(list)
    for x in M: gr[key(x)].append(x)
    for v in gr.values():
        r = [[x.get(k) for k in fields] for x in v]; random.shuffle(r)
        for x, y in zip(v, r): x.update(zip(fields, y))
    return M
T = collections.Counter(x['off'] for x in S).most_common(52)
for nm, side, dims, outs, base, key, flds in (('offense', 'off', off, O, lambda x: x['dd'], lambda x: (x['dd'], x['run'], bool(x.get('dir'))), None), ('defense', 'de', de, E, one, one, ['cov', 'bz'])):
    real, fake = [], []
    for t, _ in T[::4]:
        L = [dict(x, bz=x['P'].get('bl')) for x in S if x[side] == t and (side == 'off' or not x['run'])]
        real.append(len(B.mine(L, dims, outs, base, set(), keep=12)))
        if side == 'off':
            M = shuf(L, lambda x: x['dd'], ['run', 'dir', 'field', 'st'])      # call and direction move together, detached from the look
        else: M = shuf(L, key, flds)
        fake.append(len(B.mine(M, dims, outs, base, set(), keep=12)))
    print(nm, 'real', real, 'shuffled', fake)
