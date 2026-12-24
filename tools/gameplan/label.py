"""Film-school labels for one charted snap: strength, field/boundary, formation family, backfield set, letters, motion.
Vocabulary follows From the Rumble Seat's film-school guide (personnel, field/boundary, strength, displacement, gun
strong/weak, X-Z-Y-U-H-F-S-W, ZIN/YAC). Labels come from charted alignment, so odd sets can be mislabeled.
Field notes (see tools/film/build_film.py): prs = PRESS corners (not pressure); pres = QB pressured; bl = blitz;
rpo is only charted on handoffs; pw = throw width from the offense's left sideline; ms/mp = middle of field shown/played."""
import re
HASH = {'L': 20.0, 'C': 26.67, 'R': 33.33}
BACK = re.compile(r'^(HB|FB|WB|BB|MFB|RB)')
UP = re.compile(r'^(LEO|LE|DLT|NT|DRT|RE|REO|NLT|NRT|LOLB|ROLB)$')
GAPS = ['LE', 'LT', 'LG', 'ML', 'MR', 'RG', 'RT', 'RE']

def label(P, tes):
    """tes: jersey numbers that are really tight ends (attached often enough this season)."""
    L = {}; h = P.get('h', 'C'); field = {'L': 1, 'R': -1}.get(h, 0)      # +1 = offense's right is the wide side
    rec = [o for o in P['O'] if 'WR' in o[1] or o[1].startswith('TE')]
    att = [o for o in rec if o[1].startswith('TE')]; backs = [o for o in P['O'] if BACK.match(o[1])]
    side = lambda A: sum(1 if o[2] > 0 else -1 for o in A)
    s = side(att) or side(rec) or field or 1; st = 1 if s > 0 else -1
    right, left = sum(o[2] > 0 for o in rec), sum(o[2] <= 0 for o in rec)
    strong, weak = (right, left) if st > 0 else (left, right)
    L.update(field=field, st=st)
    L['fam'] = 'Two-back' if len(backs) >= 2 else 'Empty' if not backs else f'{max(strong, weak)}x{min(strong, weak)}'
    if L['fam'] not in ('Two-back', 'Empty', '2x2', '3x1'): L['fam'] = 'Other'
    gun = P.get('sh') in ('S', 'P')
    if not backs: b = 'Empty'
    elif not gun: b = 'Under center'
    elif len(backs) >= 2: b = 'Gun split' if backs[0][2] * backs[1][2] < 0 else 'Gun two-back'
    elif abs(backs[0][2]) < 0.5: b = 'Pistol'
    else: b = 'Gun strong' if backs[0][2] * st > 0 else 'Gun weak'
    L['bk'] = b; L['bside'] = (1 if backs[0][2] > 0 else -1) if b in ('Gun strong', 'Gun weak') else 0
    # letters
    let = {}; te = sorted([o for o in rec if o[1].startswith('TE') or o[0] in tes], key=lambda o: (o[2] * st <= 0, not o[1].startswith('TE'), abs(o[2])))
    for o, k in zip(te, ('Y', 'U', 'U2')): let[o[0]] = k
    wr = [o for o in rec if o[0] not in let]
    S = sorted([o for o in wr if o[2] * st > 0], key=lambda o: -abs(o[2])); W = sorted([o for o in wr if o[2] * st <= 0], key=lambda o: -abs(o[2]))
    if W: let[W.pop(0)[0]] = 'X'
    if S: let[S.pop(0)[0]] = 'Z'
    pool = ['S', 'W', 'S2', 'W2', 'S3', 'W3', 'S4'] if 'X' in let.values() else ['X', 'S', 'W', 'S2', 'W2', 'S3', 'W3', 'S4']
    for o in S + W: let[o[0]] = pool.pop(0)
    for o, k in zip(sorted(backs, key=lambda o: o[1].startswith('FB')), ('H', 'F', 'F2')): let[o[0]] = k
    L['let'] = let
    mot = ''
    for num, live, code in P.get('mv') or []:
        k = let.get(num, '')[:1]; m = re.match(r'([LRB]):([LRB])(x|\{([LR])\})?', str(code).split('>')[-1])
        if not k or not m: continue
        a, d, x, stay = m.groups()
        how = ('OUT' if d != 'B' else 'SHIFT') if a == 'B' else 'BACK' if d == 'B' else 'AC' if x == 'x' or (stay and stay != a) else 'IN' if d != a else 'OUT'
        mot = k + how
        if live: break
    L['mot'] = mot
    dn, ds = P.get('dn') or 1, P.get('ds') or 10
    L['dd'] = '1st' if dn == 1 else ('2nd' if dn == 2 else '3rd/4th') + (' & long' if ds >= 7 else ' & med' if ds >= 3 else ' & short')
    x = P.get('x0') or 0
    L['zone'] = 'Backed up (own 1-10)' if x <= 10 else 'Own 11-39' if x < 40 else 'Midfield (40-40)' if x <= 60 else 'Opp 39-21' if x < 80 else 'Red zone (20-6)' if x < 95 else 'Goal line (5-1)'
    L['pers'] = re.sub(r' .*', '', P.get('pe') or '') or '?'
    if P['rp'] == 'R':
        d = {'R': 1, 'L': -1}.get(P.get('rd'), 0) or (1 if str(P.get('poa', ''))[-1:] == 'R' or re.match('R[EGT]$', str(P.get('poa'))) else -1 if re.match(r'(L[EGT]|ML)$', str(P.get('poa'))) else 0)
        L['dir'] = d
    y = P.get('g') or 0.0; need = ds * (0.5 if dn == 1 else 0.7 if dn == 2 else 1.0)
    L['y'] = y; L['ok'] = y >= need or bool(P.get('td') and P['rp'] == 'R') or bool(P.get('td') and P.get('pr') == 'COMPLETE')
    L['exp'] = y >= (12 if P['rp'] == 'R' else 16)
    return L

def run_name(P):
    rc = (P.get('rc') or '').title(); poa = str(P.get('poa', ''))
    if 'SNEAK' in poa: return 'QB sneak'
    if 'SWEEP' in poa or 'AROUND' in poa: return 'Jet / end around'
    return {'Man': 'Man / duo', 'Pull Lead': 'Pin-pull lead', 'Undefined': 'Other run', 'Trick': 'Other run', 'No Video': 'Other run', '': 'Other run', 'Sneak': 'QB sneak'}.get(rc, rc)

def pass_name(P):
    if P.get('scr'): return 'Screen'
    d = P.get('pd'); pa = 'Play-action ' if P.get('pa') else ''
    if P.get('pr') == 'RUN': return 'Scramble'
    if P.get('sk') or d is None: return 'Sack / no throw'
    t = 'quick (under 10)' if d < 10 else 'intermediate (10-19)' if d < 20 else 'deep (20+)'
    return (pa + t) if pa else t[0].upper() + t[1:]

def cover(P):
    c = (P.get('cv') or '').upper()
    if not c or c in ('RED ZONE', 'GOAL LINE'): return ''
    if c.startswith('COVER 2 MAN'): return '2-Man'
    m = re.match(r'COVER (\d)', c)
    return f'Cover {m.group(1)}' if m else ''
MAN = {'Cover 0', 'Cover 1', '2-Man'}
