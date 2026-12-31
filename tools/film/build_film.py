"""Film Room data (private; PFF data is licensed and never published unencrypted).
Reads the 2026 PFF play feeds and writes, per game, a compact list of charted plays the Film Room page reconstructs in 3D:
starting spots for all 22 (from alignment labels, WR splits, DL techniques, LB/DB depths), each route (PFF route code),
the throw (depth/width/time), the run (concept, point of attack), ball carrier, tackler, result, EPA and per-play grades.
Also learns a route table (median depth and in/out break for every PFF route code) from all targeted throws.
Usage: python3 build_film.py <outdir>   -> outdir/index.json, outdir/games/<gameid>.json, outdir/routes.json"""
import csv, json, os, re, sys, statistics as st, collections
csv.field_size_limit(10 ** 9)
U = '/mnt/user-data/uploads/'
FEEDS = ['play_feed_3.csv', 'play_feed_Week_11.csv', 'play_feed__1_.csv', '1efcc4fb-play_feed_2.csv', '6aacf63a-play_feed_3.csv',
         '0f91fe36-play_feed_4.csv', '6ce86bff-play_feed_5.csv', '26b12d70-play_feed_6.csv']
OUT = sys.argv[1]
os.makedirs(OUT + '/games', exist_ok=True)
TEAM = {r['code']: r['team'] for r in csv.DictReader(open('/home/claude/val/pff_teams.csv'))}
FCS = json.load(open('/home/claude/val/fcs_codes.json'))
NAMES = {}
for r in csv.DictReader(open('/home/claude/val/player_value.csv')):
    NAMES[(r['team'], r['side'], r['num'].lstrip('0') or '0')] = r['name']
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import names_fill
MKT, ROS = names_fill.build()
FAMO = lambda l: 'QB' if l == 'QB' else 'OL' if l in ('LT', 'LG', 'C', 'RG', 'RT') else 'SK'
FAMP = lambda p: 'QB' if p == 'QB' else 'OL' if p in ('OT', 'OG', 'C', 'OL', 'IOL', 'G', 'T') else 'SK'
def name_of(team, side, n, lab):
    k = (team, side, n.lstrip('D').lstrip('0') or '0')
    if NAMES.get(k) or MKT.get(k): return NAMES.get(k) or MKT[k]
    c = [a for a, p in ROS.get(k, []) if side == 'D' or FAMP(p) == FAMO(lab)]
    return c[0] if len(c) == 1 else ''
FBS = set(TEAM.values())
HASH = {'L': 20.0, 'C': 26.67, 'R': 33.33}

def tname(code): return TEAM.get(code) or FCS.get(code) or code
def absx(fp):
    """'-32' = own 32, '+45' = opponent 45, '0'/'50' = midfield -> yards from the offense's own goal line (0-100)."""
    fp = (fp or '').strip()
    if not fp: return None
    try: v = int(fp)
    except ValueError: return None
    if fp.startswith('+'): return 100 - v
    if fp.startswith('-'): return -v
    return 50 if v in (0, 50) else (100 - v if v > 0 else -v)
def num(s):
    try: return float(s)
    except (TypeError, ValueError): return None
def players(s):
    """'OKTU 02 (SLWR); ...' -> [(id, num, label)]"""
    out = []
    for m in re.finditer(r'(\w+) (D?)(\d+) \(([^)]*)\)', s or ''):
        out.append((f'{m.group(1)} {m.group(2)}{m.group(3)}', m.group(3).lstrip('0') or '0', m.group(4)))
    return out
def kv(s, pat=r'([\w-]+)\^?\s*\(([-+\d.]+)\)'):
    return {a: float(b) for a, b in re.findall(pat, s or '')}
def clamp(v, a, b): return max(a, min(b, v))
def grades(s): return {a: float(b) for a, b in re.findall(r'(\w+ D?\d+) \(([-+\d.]+)\)', s or '')}

# ---------- offense spots (lateral + = offense right, depth = yards behind the LOS) ----------
OL = {'C': 0.0, 'LG': -1.3, 'RG': 1.3, 'LT': -2.6, 'RT': 2.6}
TE = {'TE-L': -3.9, 'TE-R': 3.9, 'TE-iL': -3.9, 'TE-iR': 3.9, 'TE-oL': -5.2, 'TE-oR': 5.2}
def off_spot(lab, wa, shot, rbdepth, ball=26.67, on=None):
    # PFF measures receiver splits from the middle of the field, not from the ball (checked on 45,000 snaps and on film)
    if lab in wa: return clamp(26.67 + wa[lab], 1.2, 52.1) - ball, 0.6 if on is None or lab in on else 1.6
    if lab in OL: return OL[lab], 0.6
    if lab in TE: return TE[lab], 0.7 if on is None or lab in on else 1.6
    if lab == 'QB': return 0.0, 4.6 if shot == 'S' else 4.0 if shot == 'P' else 1.0
    if lab.startswith('HB') or lab == 'RB':
        lat = (-1.4 if lab.endswith('L') else 1.4 if lab.endswith('R') else 0.0) if '-' in lab else 0.0
        d = (rbdepth or {}).get(lab) or (5.0 if shot in ('S',) else 4.5 if shot == 'P' else 7.0)
        if shot == 'S' and lab == 'HB' and not (rbdepth or {}).get(lab): d = 7.0
        return lat, d
    if lab.startswith('FB'): return (-1.4 if lab.endswith('L') else 1.4 if lab.endswith('R') else 0.0), (rbdepth or {}).get(lab) or 4.0
    m = re.match(r'S?([LR])', lab)
    if 'WR' in lab and m: return (-1 if m.group(1) == 'L' else 1) * (12.0 if lab.startswith('S') else 18.0) + (26.67 - ball), 1.0
    return 0.0, 3.0

# ---------- defense spots ----------
LBLAT = {'LLB': 3.6, 'LILB': 1.6, 'MLB': 0.0, 'RILB': -1.6, 'RLB': -3.6, 'LOLB': 5.6, 'ROLB': -5.6, 'WLB': 3.0, 'SLB': -3.0}
SAF = {'FS': 0.0, 'SS': -3.0, 'SSL': 5.0, 'SSR': -5.0, 'FSL': 8.0, 'FSR': -8.0}
def def_spots(D, tech, lbd, dbd, offspots, box=None, ball=26.67):
    box = box or {}; labs = {lab for _, _, lab in D}; mid = (26.67 + ball) / 2 - ball; two = len(labs & {'FSL', 'FSR'}) == 2
    wrs = sorted([v for k, v in offspots.items() if ('WR' in k or k.startswith('TE')) and k != 'QB'])
    right = [x for x in wrs if x > 0]; left = [x for x in wrs if x < 0]
    out = {}
    for pid, n, lab in D:
        if pid in box and not lab.endswith('CB') and not lab.startswith('SCB'):  # everyone in the box has a charted technique: 22 is over the ball
            out[pid] = ((22 - box[pid]) * 0.4, dbd.get(lab, lbd.get(lab, 1.0 if lab not in LBLAT and not lab.endswith('LB') and lab not in SAF else 4.5)))
        elif lab in tech:
            out[pid] = ((22 - tech[lab]) * 0.4, 1.0)
        elif lab in ('LEO', 'LE', 'DLT', 'NT', 'DRT', 'RE', 'REO', 'NLT', 'NRT'):
            out[pid] = ({'LEO': 5, 'LE': 3.5, 'DLT': 1.5, 'NT': 0, 'DRT': -1.5, 'RE': -3.5, 'REO': -5, 'NLT': 0.6, 'NRT': -0.6}[lab], 1.0)
        elif lab in LBLAT or lab.endswith('LB'):
            out[pid] = (LBLAT.get(lab, 0.0), lbd.get(lab, 4.5))
        elif lab in ('LCB', 'RCB'):
            side = right if lab == 'LCB' else left
            lat = (max(side) - 0.6 if lab == 'LCB' else min(side) + 0.6) if side else (14 if lab == 'LCB' else -14) + mid
            out[pid] = (lat, dbd.get(lab, 6.0))
        elif lab.startswith('SCB'):
            L = lab.endswith('L') or 'L' in lab[3:]
            side = sorted(right) if L else sorted(left, reverse=True)
            inner = 'i' in lab[3:]
            if len(side) >= 2: lat = side[0] if inner or len(side) == 2 else side[1]
            elif side: lat = side[0] * 0.6
            else: lat = 9.0 if L else -9.0
            out[pid] = (lat, dbd.get(lab, 4.0))
        elif lab in SAF:
            out[pid] = ((mid + (9.7 if lab == 'FSL' else -9.7)) if two and lab in ('FSL', 'FSR') else mid + SAF[lab], dbd.get(lab, 12.0))
        else:
            out[pid] = (0.0, 6.0)
    return out

# ---------- route table from targeted throws ----------
def base_code(c): return re.sub(r'\(-?\d+\)', '#', c)
ROUTE = collections.defaultdict(list)

games = collections.defaultdict(list); meta = {}
seen = set()
for fn in FEEDS:
    p = U + fn
    if not os.path.exists(p): continue
    for r in csv.DictReader(open(p, newline='')):
        pid = r['pff_PLAYID']
        if pid in seen: continue
        seen.add(pid)
        if r['pff_SPECIALTEAMSTYPE'] or r['pff_RUNPASS'] not in ('P', 'R') or r['pff_NOPLAY'] == '1': continue
        o, d = r['pff_OFFTEAM'], r['pff_DEFTEAM']
        x0 = absx(r['pff_FIELDPOSITION'])
        if x0 is None: continue
        xe = absx(r['pff_PLAYENDFIELDPOSITION'])
        gain = num(r['pff_GAINLOSS'])
        if xe is None: xe = x0 + (gain or 0)
        hash_ = r['pff_HASH'] or 'C'
        O, D = players(r['pff_OFFPLAYERS']), players(r['pff_DEFPLAYERS'])
        if len(O) < 9 or len(D) < 9: continue
        wa = kv(r['pff_WRALIGNMENT'])
        shot = r['pff_SHOTGUN'] or ('P' if r['pff_PISTOL'] == '1' else '')
        rbd = {a: abs(b) for a, b in kv(r['pff_RBDEPTH']).items()}
        offs = {}; ospot = {}; ball = HASH.get(hash_, 26.67); on = {l for o_, n_, l in O if o_ in (r['pff_ONLOS'] or '')} if r['pff_ONLOS'] else None
        for oid, n, lab in O:
            lat, dep = off_spot(lab, wa, shot, rbd, ball, on)
            offs[oid] = (n, lab, lat, dep); ospot[lab] = lat
        tech = {a: float(b) for a, b in re.findall(r'(\w+) \((\d+)\)', r['pff_DLTECHNIQUES'] or '')}
        dsp = def_spots(D, tech, kv(r['pff_LBDEPTH']), kv(r['pff_DBDEPTH']), ospot, {a: int(b) for a, b in re.findall(r'(\w+ D\d+) \((\d\d)\)', r['pff_BOXPLAYERS'] or '')}, ball)
        G = grades(r['pff_OFFPLAYERSRATINGS']); G.update(grades(r['pff_DEFPLAYERSRATINGS']))
        routes = {}
        for part in (r['pff_PASSPATTERNBYPLAYER'] or '').split(';'):
            m = re.match(r'\s*(\w+ \d+)\s+(.+)$', part)
            if m: routes[m.group(1)] = m.group(2).strip()
        def short(id_): return id_.split(' ', 1)[1] if id_ else ''
        tgt = (r['pff_PASSRECEIVERTARGET'] or '').strip()
        pd, pw = num(r['pff_PASSDEPTH']), num(r['pff_PASSWIDTH'])
        if r['pff_PASSROUTETARGET'] and pd is not None and pw is not None and tgt in offs:
            s = offs[tgt][2]; lc = pw - HASH.get(hash_, 26.67)
            side = 1 if s > 0 else -1 if s < 0 else (1 if lc > 0 else -1)
            ROUTE[base_code(r['pff_PASSROUTETARGET'])].append((pd, (lc - s) * side))
        rush = [x.split(' (')[0].strip() for x in (r['pff_PASSRUSHPLAYERS'] or '').split(';')[1:]]
        covp = [x.strip() for x in (r['pff_PASSCOVERAGEPLAYERS'] or '').split(';')[1:]]
        bc = re.sub(r' \(.*', '', (r['pff_BALLCARRIER'] or '').split(';')[0]).strip()
        qb = re.sub(r' \(.*', '', r['pff_PASSER'] or r['pff_QB'] or '').strip()
        tk = (r['pff_TACKLE'] or '').split(';')[0].strip()
        intc = (r['pff_INTERCEPTION'] or '').split(';')[0].strip()
        cov = r['pff_PASS_COVERAGE_BASIC'] or r['pff_PASSCOVERAGE']
        P = dict(
            i=int(pid), q=int(r['pff_QUARTER'] or 0), c=r['pff_CLOCK'], dn=int(r['pff_DOWN'] or 0), ds=int(num(r['pff_DISTANCE']) or 0),
            o=o, x0=x0, xe=xe, h=hash_, rp=r['pff_RUNPASS'], g=gain, epa=num(r['pff_EXPECTED_POINTS_ADDED']),
            sd=int(num(r['pff_SCOREDIFFERENTIAL']) or 0), dr=r['pff_DRIVE'],
            O=[[short(k), v[1], round(v[2], 1), round(v[3], 1), G.get(k, 0)] for k, v in offs.items()],
            D=[[short(pid_), lab, round(dsp[pid_][0], 1), round(dsp[pid_][1], 1), G.get(pid_, 0)] for pid_, n, lab in D],
            rt={short(k): v for k, v in routes.items()},
            f=r['pff_OFFENSIVE_FORMATION_NAME'] or r['pff_OFFFORMATIONGROUP'], fr=r['pff_DEFENSIVE_FRONT_NAME'] or r['pff_DEFFRONT'], cv=cov,
            pa=r['pff_PLAYACTION'] == '1', sh=shot, mo=r['pff_SHIFTMOTION'], bl=r['pff_BLITZDOG'] == '1',
            ru=[short(x) for x in rush if x], cp=[short(x) for x in covp if x],
            ms=r['pff_MOFOCSHOWN'], mp=r['pff_MOFOCPLAYED'], stn=r['pff_STUNT'] == '1', pk=r['pff_DEF_PACKAGE'], mug=r['pff_MUG_LOOK'], pc=r['pff_PASSCOVERAGE'],
            box=int(num((r['pff_BOXPLAYERS'] or '').split(';')[0]) or 0),
            prs=[short(m) for m in re.findall(r'(\w+ D\d+) >', r['pff_PRESS'] or '')],
            pe=(r.get('pff_OFFPERSONNELBASIC') or '').replace(' (*)', '').replace('Unknown', ''), fg=r.get('pff_OFFFORMATIONGROUP') or '',
            scr=r.get('pff_SCREEN') == '1', tmo=int(num(r.get('pff_OFF_TIMEOUTS_REMAINING')) or 0) if r.get('pff_OFF_TIMEOUTS_REMAINING') else None,
            tmd=int(num(r.get('pff_DEF_TIMEOUTS_REMAINING')) or 0) if r.get('pff_DEF_TIMEOUTS_REMAINING') else None,
        )
        if r['pff_RUNPASS'] == 'P':
            P.update(qb=short(qb), tg=short(tgt), pd=pd, pw=pw, pr=r['pff_PASSRESULT'], yac=num(r['pff_YARDSAFTERCATCH']),
                     tt=num(r['pff_TIMETOTHROW']), db=num(r['pff_DROPBACKDEPTH']), sk=r['pff_SACK'] not in ('', None),
                     sc=r['pff_QBSCRAMBLE'] not in ('', None), pres=bool(r['pff_QBPRESSURE']), it=short(intc), rtg=r['pff_PASSROUTETARGET'])
        else:
            P.update(rc=r['pff_RUNCONCEPTPRIMARY'], poa=r['pff_POAACTUAL'], qb=short(qb))
        # detail the animation follows: motion, first contact, help tackles, who won the rush, rollouts, fakes
        LL = lambda c: [short(x.split(' (')[0].strip()) for x in (r[c] or '').split(';') if re.match(r'\s*\w+ D?\d+', x)]
        bcx = lambda s_: s_ if s_ in 'LR' else ''
        P.update(mv=[[short(a), 1 if b else 0, c] for a, b, c in re.findall(r'(\w+ \d+)(\*?) \(([^)]*)\)', r['pff_SHIFTMOTION'] or '')],
                 fc=(LL('pff_FIRSTCONTACT') or [''])[0], yc=num(r['pff_YARDSAFTERCONTACT']), ta=LL('pff_TACKLEASSIST'), mt=LL('pff_MISSEDTACKLE'), nt=(r['pff_NON_TACKLE_TYPE'] or '')[:3])
        if r['pff_RUNPASS'] == 'P':
            P.update(dbt=r['pff_DROPBACKTYPE'] if r['pff_DROPBACKTYPE'] != 'SD' else '', scd=r['pff_QBSCRAMBLE'], pb=LL('pff_PASSBLOCKING'), c1=(LL('pff_PASSCOVERAGE1') or [''])[0], bu=(LL('pff_PASSBREAKUP') or [''])[0],
                     pf=(LL('pff_PLAYACTIONFAKE') or [''])[0], prd=[[short(a), b, short(c)] for a, b, c in re.findall(r'(\w+ D\d+) \((\w+)\) ?(\w+ \d+)?', r['pff_PRESSUREDETAIL'] or '')], tpr=num(r['pff_TIMETOPRESSURE']), ub=[[short(a), b + c, d] for a, b, c, d in re.findall(r'(\w+ D\d+) \((\w)\.(\w)\.(\w)\)', r['pff_UNBLOCKEDPRESSURE'] or '')], ic=r['pff_INCOMPLETIONTYPE'], rpo=r['pff_RUNPASSOPTION'] == '1')
        else:
            P.update(rd=(r['pff_RBDIRECTION'] or '')[:1], pi=r['pff_POAINTENDED'] if r['pff_POAINTENDED'] != r['pff_POAACTUAL'] else '', c2=r['pff_RUNCONCEPTSECONDARY'], rpo=r['pff_RUNPASSOPTION'] == '1')
        P.update(bc=short(bc), tk=short(tk), td=bool(r['pff_TOUCHDOWN']), to=r['pff_TURNOVER'] == '1', pen=r['pff_PENALTY'],
                 fd=r['pff_FIRST_DOWN_GAINED'] == '1')
        P = {k: v for k, v in P.items() if v not in (None, '', [], {}, False) or (k in ('pd', 'yc', 'yac', 'g', 'tmo', 'tmd') and v is not None and v is not False)}  # a real 0 counts (a throw at the line, no gain)
        gid = r['pff_GAMEID']
        games[gid].append((int(r['pff_SORTORDER'] or 0), P))
        if gid not in meta:
            meta[gid] = dict(id=gid, date=r['pff_GAMEDATE'], wk=r['pff_WEEK'], t=sorted({o, d}))
        meta[gid]['t'] = sorted(set(meta[gid]['t']) | {o, d})

routes_tab = {b: [round(st.median([x[0] for x in L]), 1), round(st.median([x[1] for x in L]), 1), len(L)] for b, L in ROUTE.items() if len(L) >= 8}
json.dump(routes_tab, open(OUT + '/routes.json', 'w'), separators=(',', ':'))

# names per game (only players who appear), final scores from our schedule
sched = list(csv.DictReader(open('/home/claude/wk16/schedule.csv')))
def final(a, b, date):
    for s in sched:
        if {s['away'], s['home']} == {a, b} and s['away_pts'] != '':
            return {s['away']: int(s['away_pts']), s['home']: int(s['home_pts'])}
    return None
idx = []
for gid, L in games.items():
    L.sort(key=lambda t: t[0]); plays = [p for _, p in L]
    m = meta[gid]
    if len(m['t']) != 2 or len(plays) < 20: continue
    codes = m['t']; names = [tname(c) for c in codes]
    roster = {}
    for p in plays:
        for side, key in (('O', 'O'), ('D', 'D')):
            team = tname(p['o']) if side == 'O' else tname(codes[1] if p['o'] == codes[0] else codes[0])
            for pl in p[key]:
                k = pl[0]; nm = name_of(team, side, k, pl[1])
                if nm: roster[f"{'O' if side == 'O' else 'D'}|{team}|{k}"] = nm
    fs = final(names[0], names[1], m['date'])
    json.dump(dict(id=gid, date=m['date'], wk=m['wk'], codes=codes, teams=names, final=fs, names=roster, plays=plays),
              open(f'{OUT}/games/{gid}.json', 'w'), separators=(',', ':'))
    idx.append(dict(id=gid, date=m['date'], wk=m['wk'], teams=names, codes=codes, fbs=[n in FBS for n in names], n=len(plays), final=fs))
idx.sort(key=lambda g: g['date'])
json.dump(idx, open(OUT + '/index.json', 'w'), separators=(',', ':'))
print(len(idx), 'games', sum(g['n'] for g in idx), 'plays', len(routes_tab), 'route codes')
