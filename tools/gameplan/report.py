#!/usr/bin/env python3
"""Scouting reports, coach edition (private): one report per FBS team, written for a staff. See README.md here.
usage: python3 report.py --games DIR --con con.json --data DATA_DIR --out OUTDIR [--only "Team,Team"]
Writes OUTDIR/<slug>.json (one per team, to be encrypted) and OUTDIR/meta.json (menu, call-sheet numbers)."""
import argparse, collections, hashlib, json, math, os, re, statistics as st, sys
from datetime import datetime
import build_gameplan as B, deep
from build_gameplan import C, rd, ps, pc, jn, eff, DDT, metrics
from label import MAN, UP
from draw import play, look, dpos, esc
FN = {'2x2': 'Doubles', '3x1': 'Trips', 'Empty': 'Empty', 'Two-back': '2-Back', 'Other': 'Other'}
BN = {'Gun strong': 'Gun Strong', 'Gun weak': 'Gun Weak', 'Gun split': 'Gun Split', 'Gun two-back': 'Gun 2-Back', 'Under center': 'Under', 'Pistol': 'Pistol', 'Empty': 'Empty'}
SKIP = ('Scramble', 'Sack', 'Other run', 'Other routes', 'Throwaway')
nth = lambda n: f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"
slug = lambda t: re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')
avg = lambda L: st.mean(L) if L else 0
T = lambda x: f'<span class="t">{esc(x)}</span>'
def mo(k):
    m = re.match(r'(\w)(IN|OUT|AC|BACK|SHIFT)$', k); return f"{m.group(1)} " + {'IN': 'motions in', 'OUT': 'motions out', 'AC': 'motions across', 'BACK': 'motions to the backfield', 'SHIFT': 'changes sides'}[m.group(2)] if m else k
yds = lambda X: f"{avg([s['y'] for s in X]):.1f}"
def callname(s, con):
    P = s['P']
    if s['run']:
        c = s['call']
        if c == 'Inside Zone' and 'SPLIT' in str(P.get('c2')): return 'Split Zone'
        return {'Man / duo': 'Duo / Man', 'Pin-pull lead': 'Pin-Pull', 'QB sneak': 'QB Sneak', 'Jet / end around': 'Jet / End Around', 'Fb Run': 'FB Run'}.get(c, c)
    if P.get('pr') == 'RUN': return 'Scramble'
    if P.get('scr'): return 'Screen'
    if con: return re.sub(r'(^|[ -])([a-z])', lambda m: m.group(1) + m.group(2).upper(), con.replace('Isolated ', 'Iso ')) if con != 'Other routes' else con
    return 'Sack' if P.get('sk') else 'Throwaway'
def looks(s): return f"{s['pers']} {FN[s['fam']]}" + ('' if s['bk'] == 'Empty' else ', ' + BN[s['bk']])
def topn(c, n=2, skip=()):
    c = C({k: v for k, v in c.items() if k and k not in skip}); return c.most_common(n)
def names(c, n=2, skip=SKIP, fmt=T): return ', '.join(f'{fmt(k)} ({v})' for k, v in topn(c, n, skip)) or '–'

# ---- booth snaps (order must match booth.js)
BPE = ['11', '12', '21', '10', '13', '22', '20']; BFA = ['2x2', '3x1', 'Empty', 'Two-back', 'Other']; BBK = ['Gun strong', 'Gun weak', 'Pistol', 'Under center', 'Gun split', 'Gun two-back', 'Empty']; BCV = ['Cover 0', 'Cover 1', '2-Man', 'Cover 2', 'Cover 3', 'Cover 4', 'Cover 6']
ix_ = lambda L, v, o=None: L.index(v) if v in L else (len(L) if o is None else o)
def bkey(x):
    P = x['P']; d = P.get('ds') or 10; z = P['x0']; sd = P.get('sd') or 0
    return [max(1, min(4, P.get('dn') or 1)) - 1, 0 if d <= 2 else 1 if d <= 6 else 2 if d <= 10 else 3, ix_(BPE, x['pers']), ix_(BFA, x['fam']), ix_(BBK, x['bk']), 0 if z <= 10 else 1 if z < 80 else 2 if z < 95 else 3, 0 if sd <= -9 else 2 if sd >= 9 else 1]
def bsnapO(x, ci):
    P = x['P']; c = x['call']; ds = (1 if x['dir'] == x['st'] else 0) if x['run'] and x['dir'] else -1
    return bkey(x) + [int(x['run']), ci.get(c, -1), ds, jn(P.get('bc') if x['run'] else P.get('tg')) if (P.get('bc') if x['run'] else P.get('tg')) else 0, int(bool(x['ok'])), ix_(BCV, x['cov'], -1) if not x['run'] else -1, len(P.get('ru') or []) if not x['run'] else 0, x['G']['id'], x['i']]
def bsnapD(x, ci):
    k = bkey(x); P = x['P']; return k[:4] + [k[5], {'O': 0, 'C': 1}.get(P.get('ms'), -1), int(x['run']), ix_(BCV, x['cov'], -1), int(bool(P.get('bl'))), ci.get(x['call'], -1), int(bool(x['ok'])), x['G']['id'], x['i']]
def bcells(S0):
    O, D = collections.defaultdict(lambda: [0, 0]), collections.defaultdict(lambda: [0] * 9)
    for x in S0:
        k = tuple(bkey(x)); O[k][0] += 1; O[k][1] += int(x['run'])
        if not x['run']:
            s = bsnapD(x, {}); c = D[tuple(s[:6])]; c[0] += 1; c[1] += s[8]
            if s[7] >= 0: c[2 + s[7]] += 1
    return [list(k) + v for k, v in O.items()], [list(k) + v for k, v in D.items()]
class Report:
    def __init__(s, opp, g, S, D):
        s.b = B.Book(s_me(g, opp), opp, g or {}, S, D); s.opp, s.g, s.S, s.D = opp, g, S, D; s.off, s.de = s.b.off, s.b.de; s.pages, s.reels = [], []; s.last = s.b.last
        s.close = [x for x in s.off if abs(x['P'].get('sd') or 0) <= 16]; s.dclose = [x for x in s.de if abs(x['P'].get('sd') or 0) <= 16]
        s.dist = s.b.distinct = {}
        s.inj = {re.sub(r'\W', '', r['player'].lower()): r for r in D['inj'] if r['team'] == opp and r['status'] != 'Probable'}
    def nm(s, side, n):
        v = s.b.names.get((side, n)); r = s.inj.get(re.sub(r'\W', '', str(v).lower())) if v else None
        return f'#{jn(n)}' + (f' {esc(v)}' if v else '') + (f' ({esc(r["status"].lower())})' if r else '')
    def avail(s, c):
        """most common player who is not ruled out"""
        for n, v in c.most_common():
            r = s.inj.get(re.sub(r'\W', '', str(s.b.names.get(('O', n))).lower()))
            if not r or not r['status'].lower().startswith('out'): return [(n, v)]
        return c.most_common(1)
    def film(s, L, title, d=False, n=15, best=None):
        """a cut-up: newest snaps first, played back to back"""
        L = sorted(L, key=lambda x: (x['date'], x['i']), reverse=True)[:n]
        if not L: return ''
        s.reels.append([re.sub('<[^>]+>', '', title), 'D' if d else 'O', [f"{x['G']['id']}:{x['i']}" for x in L]]); return f'<a class="f" data-r="{len(s.reels) - 1}">film ({len(L)})</a>'
    def add(s, pk, key, title, lead, body, notes=3):
        L = ''.join(f'<p class="lead" data-e="{key}-l{i}">{x}</p>' for i, x in enumerate(lead) if x); s.pages.append(dict(pk=pk, k=key, t=title, h=L + body, n=notes))
    def tab(s, key, head, rows, cls=''):
        """rows = (row id, [cells])"""
        h = ''.join(f'<th>{x}</th>' for x in head)
        return f'<div class="tw"><table class="{cls}"><tr>{h}</tr>' + ''.join(f'<tr data-e="{key}-{slug(str(i))}">' + ''.join(x if str(x).startswith('<td') else f'<td>{x}</td>' for x in r) + '</tr>' for i, r in rows) + '</table></div>'
    # ------------------------------------------------ what makes this team different (vs all 138)
    def facts(s, side):
        M = s.S['prof'][side]; me = M[s.opp]; out = []; N = len(M)
        for k, (hi, lo) in (OFF_FACTS if side == 'off' else DEF_FACTS).items():
            v = [m[k] for m in M.values() if m[k] is not None]
            if me[k] is None or len(v) < 60: continue
            z = (me[k] - st.mean(v)) / (st.pstdev(v) or 1); r = 1 + sum(x > me[k] for x in v); q = hi if z > 0 else lo; r = r if z > 0 else N + 1 - r
            if q and abs(z) >= .8: out.append((abs(z), k, q.format(v=f'{me[k]:.0f}', w=f'{me[k]:.1f}', r='most' if r == 1 else f'{nth(r)}-most', h='highest' if r == 1 else f'{nth(r)}-highest', l='lowest' if r == 1 else f'{nth(r)}-lowest', f='fewest' if r == 1 else f'{nth(r)}-fewest', a=f'{st.mean(v):.0f}', b=f'{st.mean(v):.1f}')))
        return [x[2] for x in sorted(out, reverse=True)]
    def build(s):
        s.tells(); s.summary(); s.o_people(); s.o_early(); s.o_plays(); s.o_third(); s.o_red(); s.d_early(); s.d_press(); s.d_red(); s.d_attack(); s.tips(); s.cards(); s.appendix()
        ids = ''.join(sorted(s.last)); return dict(team=s.opp, color=s.D['color'].get(s.opp, '#333'), record=s.D['teams'][s.opp]['record'], coach=s.D['teams'][s.opp]['head_coach'], thru=max(x['date'] for x in s.off), pages=s.pages, reels=s.reels, bo=[bsnapO(x, s.S['ci']) for x in sorted(s.off, key=lambda x: (x['date'], x['i']))], bd=[bsnapD(x, s.S['ci']) for x in sorted(s.de, key=lambda x: (x['date'], x['i']))], nm={jn(n): v for (sd, n), v in s.b.names.items() if sd == 'O' and v}, comes=[s.nm('D', n) for n, _ in s.comers()[:3]], out=[r['player'] for r in s.inj.values() if r['status'].lower().startswith('out')])
    # ------------------------------------------------ tells
    def tells(s):
        b = s.b; H = b.__class__
        b.pages = []; b.keys(); b.tells(); s.apx_tells = b.pages.pop()
        say = {'RUN': 'expect run', 'PASS': 'expect pass', 'RUN TO THE FIELD': 'the run goes to the field', 'RUN TO THE BOUNDARY': 'the run goes to the boundary', 'RUN STRONG': 'the run goes strong', 'RUN WEAK': 'the run goes weak', 'BLITZ': 'they blitz', 'NO BLITZ': 'they do not blitz', 'MAN COVERAGE': 'they play man', 'ZONE COVERAGE': 'they play zone'}
        def lookname(v):
            o = []
            for x in v:
                x = x.replace(' personnel', '').replace('offense in ', '')
                o.append({'gun strong': 'back on the strong side', 'gun weak': 'back on the weak side', 'gun split': 'split backs', 'under center': 'QB under center', 'pistol': 'pistol', 'empty': 'empty', '2x2': 'Doubles', '3x1': 'Trips', 'Two-back': 'two backs', 'gun two-back': 'two backs in gun'}.get(x, mo(x[:-7]) if x.endswith(' motion') else x + ' personnel' if re.match(r'\d\d$', x) else x))
            t = ', '.join(o); return t[:1].upper() + t[1:]
        def pick(T, ov, d):
            o = []
            for c, w in zip(T, ov):
                _, on, v, X, k, e, rk, rn, hit, _k = c; oth = None if w == '–' else int(w.strip('%')) / 100; r = k / len(X)
                if oth is not None and r - oth < .10: continue
                o.append((r - (oth if oth is not None else e), f"<b>{esc(lookname(v))}:</b> {say.get(on, 'they play ' + on.title())}, {k} of {len(X)}" + (f' (everyone else {w})' if oth is not None else '') + f'. {s.film([x for x in X if hit(x)], lookname(v) + ": " + say.get(on, on.title()), d)}', on))
            n, out = C(), []
            for x in sorted(o, key=lambda z: -z[0]):
                n[x[2]] += 1
                if n[x[2]] <= 2: out.append(x[1])      # two of a kind is enough
            return out
        s.ot, s.dt = pick(b.ot, b.ov, False), pick(b.dtl, b.dov, True)
    # ------------------------------------------------ head coach
    def summary(s):
        A, Dd = s.facts('off')[:4], s.facts('de')[:4]; m = s.S['m']; D = s.D
        li = lambda k, L: '<ol>' + ''.join(f'<li data-e="hc-{k}{i}">{x}</li>' for i, x in enumerate(L)) + '</ol>'
        out = sorted(s.inj.values(), key=lambda r: (r['starter'] != '1', r['status'])); st1 = [r for r in out if r['starter'] == '1']
        b = '<div class="two"><div><h3>When they have the ball</h3>' + li('o', A + s.ot[:2]) + '</div><div><h3>When we have the ball</h3>' + li('d', Dd + s.dt[:2]) + '</div></div>'
        b += '<h3>Who might not play</h3><p>' + ('; '.join(f"<b>{esc(r['player'])}</b>, {esc(r['pos'])}, {esc(r['status'].lower())}" for r in st1) or 'No starters listed') + '.' + (f' Also listed: {", ".join(esc(r["player"]) for r in out if r["starter"] != "1")}.' if len(out) > len(st1) else '') + '</p>'
        b += '<h3>Special teams</h3><p class="mut">Kicking-game film is not in our charting. Write it in.</p><div class="lines" data-lines="3"></div>'
        s.add('hc', 'hc1', 'Head coach summary', [], b, 4)
        res = []
        for r in D['sched']:
            if s.opp not in (r['away'], r['home']) or not r['away_pts']: continue
            h = r['home'] == s.opp; o = r['away'] if h else r['home']; x, y = (r['home_pts'], r['away_pts']) if h else (r['away_pts'], r['home_pts']); same = lambda z: {str(v) for v in (z['G']['final'] or {}).values()} == {str(int(x)), str(int(y))}; X = [z for z in s.off if z['de'] == o and same(z)]; Y = [z for z in s.de if z['off'] == o and same(z)]
            res.append((o, [('vs ' if h or r['neutral'] == '1' else 'at ') + esc(o), f"{'W' if int(x) > int(y) else 'L'} {x}-{y}", ps(sum(z['run'] for z in X), len(X)), yds(X) if X else '–', yds(Y) if Y else '–']))
        rk = lambda k, sd, rev: nth(1 + sum((v[k] > m[sd][s.opp][k]) if rev else (v[k] < m[sd][s.opp][k]) for v in m[sd].values()))
        o, d = m['off'][s.opp], m['de'][s.opp]; R = []
        for t, k, f, up in (('Yards per play', 'ypp', '.1f', 1), ('Yards per run', 'ypr', '.1f', 1), ('Yards per dropback', 'ypd', '.1f', 1), ('Explosive plays', 'exp', '.0f', 1), ('3rd and 4th down', 'third', '.0f', 1), ('QB pressured', 'pres', '.0f', 0)):
            p = '%' if f == '.0f' else ''; R.append((k, [f'<b>{t}</b>', f'{o[k]:{f}}{p}', rk(k, 'off', bool(up)), f'{d[k]:{f}}{p}', rk(k, 'de', not up)]))
        s.add('hc', 'hc2', 'Season at a glance', [], '<div class="two"><div><h3>Results</h3>' + s.tab('res', ['Opponent', 'Score', 'Run', 'Yds/play', 'Allowed'], res) + f'</div><div><h3>Numbers and national rank</h3>' + s.tab('num', ['', 'Offense', 'Rank', 'Defense', 'Rank'], R) + '<p class="mut">1st is best for them on both sides. Explosive = 12+ yard run or 16+ yard pass.</p></div></div>', 5)
    # ------------------------------------------------ their offense
    def o_people(s):
        O = s.off; tg = C(x['P']['tg'] for x in O if not x['run'] and x['P'].get('tg')); bc = C(x['P']['bc'] for x in O if x['run'] and x['P'].get('bc')); rows = []; tot = sum(tg.values())
        recent = {o[0] for x in O if x['G']['id'] in s.last for o in x['P']['O']}
        rl = lambda X, n: ', '.join(f'{k}' for k, _ in topn(C((s.S['R'].get(x['P'].get('rtg')) or [''])[0] for x in X if x['P'].get('tg') == n), 3, ('route',)))
        for n, v in tg.most_common(7):
            X = [x for x in O if x['P'].get('tg') == n]; c = [x for x in X if x['P'].get('pr') == 'COMPLETE']; al = C(x['let'].get(n, '')[:1] for x in X)
            rows.append((n, [s.nm('O', n), f'{len(c)}/{v}', f"{sum(x['y'] for x in c):.0f}", ' '.join(k for k, z in al.most_common(3) if z / v >= .15 and k), rl(X, n) or '–', s.film(X, s.nm('O', n) + ' targets')]))
        b = '<h3>Who they throw to</h3>' + s.tab('rec', ['Player', 'Caught', 'Yards', 'Lines up', 'Routes he gets it on', ''], rows)
        rows = []
        for n, v in bc.most_common(4):
            X = [x for x in O if x['run'] and x['P'].get('bc') == n]; rows.append((n, [s.nm('O', n), v, yds(X), names(C(x['call'] for x in X), 3), s.film([x for x in X if x['ok']] or X, s.nm('O', n) + ' runs')]))
        b += '<h3>Who carries it</h3>' + s.tab('car', ['Player', 'Runs', 'Avg', 'On what', ''], rows)
        ln = [r for r in s.D['depth'] if r['team'] == s.opp and r['side'] == 'O' and r['pos'] in ('LT', 'LG', 'C', 'RG', 'RT', 'QB', 'TE')]
        al = C(p[2] for x in O if not x['run'] for p in x['P'].get('prd') or [] if len(p) > 2 and p[2]); snaps = C(o[0] for x in O if not x['run'] for o in x['P']['O'])
        rows = [(r['pos'], [f"<b>{esc(r['pos'])}</b>", f"#{esc(r['s_num'])} {esc(r['starter'])}" + (f" ({esc(s.inj[re.sub(chr(92) + 'W', '', r['starter'].lower())]['status'].lower())})" if re.sub(r'\W', '', r['starter'].lower()) in s.inj else ''), al.get(r['s_num'].zfill(2), 0) if r['pos'] != 'QB' else '', f"#{esc(r['b_num'])} {esc(r['backup'])}" if r['backup'] else '–']) for r in ln if r['starter']]
        s.weakol = sorted([(al.get(r['s_num'].zfill(2), 0), r) for r in ln if r['pos'] in ('LT', 'LG', 'C', 'RG', 'RT') and r['starter'] and snaps.get(r['s_num'].zfill(2), 0) >= 100], key=lambda z: -z[0])
        b += '<h3>Quarterback, tight end and line</h3>' + s.tab('line', ['', 'Starter', 'Pressures allowed', 'Next man'], rows)
        t = s.avail(tg) if tg else []; X = [x for x in O if x['P'].get('tg') == t[0][0]] if t else []; al1 = topn(C({'X': 'the weak-side outside receiver (X)', 'Z': 'the strong-side outside receiver (Z)', 'S': 'the slot (S)', 'W': 'the second slot (W)', 'Y': 'tight end (Y)', 'U': 'the second tight end (U)', 'H': 'the backfield (H)', 'F': 'the backfield (F)'}.get(x['let'].get(t[0][0], '')[:1], '') for x in X), 1) if t else []
        lead = [f"Start with {s.nm('O', t[0][0])}. He gets {ps(t[0][1], tot)} of the targets" + (f', usually from {al1[0][0]}.' if al1 else '.')] if t else []
        s.add('def', 'op', 'Their offense: who to stop', lead, b, 3)
    def runpass(s, X): r = pc(sum(x['run'] for x in X), len(X)); return f'{r}/{100 - r}'
    def big(s, X): r = pc(sum(x['run'] for x in X), len(X)); return r >= 75 or r <= 25
    def o_early(s):
        E = [x for x in s.close if x['dd'] in ('1st', '2nd & med', '2nd & short', '2nd & long') and x['P']['x0'] < 80]; rows = []
        key = lambda x: (x['pers'], x['fam'], x['bk']); c = C(key(x) for x in E if x['fam'] != 'Other' and x['pers'] != '?').most_common(8)
        ex = sorted(c, key=lambda z: -abs(pc(sum(x['run'] for x in E if key(x) == z[0]), z[1]) - 50))[:2]
        for k, v in c:
            X = [x for x in E if key(x) == k]; R = [x for x in X if x['run']]; sd = [x for x in R if x['dir']]; rp = s.runpass(X)
            rows.append(('-'.join(k), [T(looks(X[0])), v, f'<td class="hi">{rp}</td>' if (k, v) in ex and s.big(X) and v >= 12 else rp, f"{sum(x['dir'] == x['st'] for x in sd)} of {len(sd)}" if len(sd) >= 5 else '–', names(C(x['call'] for x in R), 2), names(C(x['call'] for x in X if not x['run']), 2), s.film(X, looks(X[0]) + ', early downs')]))
        b = '<h3>First and second down, by look</h3>' + s.tab('look', ['Look', 'Snaps', 'Run/pass', 'Runs strong', 'Runs', 'Passes', ''], rows)
        rows = []
        for t, f in (('1st & 10', lambda x: x['dd'] == '1st'), ('2nd & 7+', lambda x: x['dd'] == '2nd & long'), ('2nd & 3–6', lambda x: x['dd'] == '2nd & med'), ('2nd & 1–2', lambda x: x['dd'] == '2nd & short')):
            X = [x for x in E if f(x)]
            if len(X) >= 5: rows.append((t, [f'<b>{t}</b>', len(X), s.runpass(X), names(C(x['pers'] for x in X), 2), names(C(x['call'] for x in X if x['run']), 2), names(C(x['call'] for x in X if not x['run']), 3), s.film(X, t)]))
        b += '<h3>By down</h3>' + s.tab('down', ['', 'Snaps', 'Run/pass', 'Personnel', 'Runs', 'Passes', ''], rows)
        mv = C(x['mot'] for x in E if x['mot']); rows = []
        for k, v in mv.most_common(5):
            X = [x for x in E if x['mot'] == k]
            if v >= 10: rows.append((k, [f'<b>{mo(k)}</b>', v, s.runpass(X), names(C(x['call'] for x in X), 3), s.film(X, mo(k))]))
        if rows: b += '<h3>Motion</h3>' + s.tab('mot', ['', 'Snaps', 'Run/pass', 'What follows', ''], rows)
        if s.ot: b += '<h3>Tells</h3><ul>' + ''.join(f'<li data-e="ot{i}">{x}</li>' for i, x in enumerate(s.ot[:4])) + '</ul>'
        R = [x for x in E if x['run'] and x['dir'] and x['bside']]; aw = sum(x['dir'] != x['bside'] for x in R); r1 = pc(sum(x['run'] for x in E if x['dd'] == '1st'), sum(x['dd'] == '1st' for x in E)); c1 = topn(C(x['call'] for x in E if x['run']), 2, SKIP)
        lead = [f"First down is {'a run down' if r1 >= 58 else 'a passing down' if r1 <= 42 else 'close to even'} for them: {r1}% run while the game is close." + (f' {T(c1[0][0])} is the run to fit first' + (f', then {T(c1[1][0])}.' if len(c1) > 1 else '.') if c1 else '')]
        if len(R) >= 25 and (aw / len(R) >= .78 or aw / len(R) <= .6): lead.append(f"Find the back. In gun they run {'away from' if aw / len(R) >= .78 else 'at'} him {max(aw, len(R) - aw)} of {len(R)} times." if aw / len(R) >= .78 else f"The back’s alignment won’t tell you much. They run away from him only {aw} of {len(R)} times.")
        s.add('def', 'oe', 'Their offense: early downs', lead, b, 1)
    def rep(s, X):
        """a recent snap that worked, from the look they use most for this call"""
        k = lambda x: (x['pers'], x['fam'], x['bk'], x['dir'] == x['st'] if x['run'] else 0); t = C(k(x) for x in X).most_common(1)[0][0]; Y = [x for x in X if k(x) == t]
        G = [x for x in Y if x['ok'] and (x['run'] or x['P'].get('tg')) and (not x['run'] or x['P'].get('poa') in B.GAPS)] or [x for x in Y if x['run'] or x['P'].get('tg')] or Y
        if not X[0]['run']: r = C((s.S['R'].get(x['P'].get('rtg')) or [''])[0] for x in G).most_common(1)[0][0]; G = [x for x in G if (s.S['R'].get(x['P'].get('rtg')) or [''])[0] == r]
        else: r = C(x['P'].get('poa') for x in G).most_common(1)[0][0]; G = [x for x in G if x['P'].get('poa') == r]
        gone = lambda x: any(str(s.inj.get(re.sub(r'\W', '', str(s.b.names.get(('O', o[0]))).lower()), {}).get('status', '')).lower().startswith('out') for o in x['P']['O'])
        return max(G, key=lambda x: (not gone(x), x['date'], x['i']))
    def card(s, c, X, i, nums=False):
        r = s.rep(X); R = X[0]['run']; o = f'<div class="pc" data-e="play-{slug(c)}"><h4>{f"{i}. " if i else ""}{T(c)}</h4>{play(r, s.S["R"], nums)}'
        l = C(looks(x) for x in X).most_common(1)[0][0]
        if R: d = [x for x in X if x['dir']]; q = sum('READ' in str(x['P'].get('c2')) for x in X); t = f"{len(X)} times, {yds(X)} a carry. Most from {T(l)}. " + (f"Strong {sum(x['dir'] == x['st'] for x in d)}, weak {sum(x['dir'] != x['st'] for x in d)}." if d else '') + (f' QB read on {q}.' if q >= .25 * len(X) else '')
        else:
            a = [x for x in X if x['P'].get('tg')]; cp = sum(x['P'].get('pr') == 'COMPLETE' for x in a); who = topn(C(x['P'].get('tg') for x in a), 1); pa = sum(bool(x['P'].get('pa')) for x in X)
            t = f"{len(X)} times, {cp} of {len(a)}, {yds(X)} a dropback. Most from {T(l)}." + (f" First look: {s.nm('O', who[0][0])} ({who[0][1]})." if who and who[0][1] >= 3 else '') + (f' Play action on {pa}.' if pa >= .3 * len(X) else '')
        if nums: t = f"{T(looks(r))}. {'Ball goes ' + ('strong' if r['dir'] == r['st'] else 'weak') if R else 'Throw to ' + s.nm('O', r['P'].get('tg')) if r['P'].get('tg') else ''}."
        return o + f'<p>{t} {s.film(X, c)}</p></div>'
    def best(s, run, n=5):
        c = collections.defaultdict(list)
        for x in s.off:
            if x['run'] == run and x['call'] not in SKIP and x['call'] != 'QB Sneak': c[x['call']].append(x)
        return [(k, v) for k, v in sorted(c.items(), key=lambda z: -len(z[1]))[:n] if len(v) >= 4]
    def o_plays(s):
        for run, t in ((True, 'runs'), (False, 'passes')):
            L = s.best(run); cells = ''.join(s.card(c, X, i + 1) for i, (c, X) in enumerate(L)); T0 = sum(x['run'] == run for x in s.off); n = sum(len(X) for _, X in L)
            hot = max((z for z in L if len(z[1]) >= 10), key=lambda z: avg([x['y'] for x in z[1]]), default=None)
            lead = [f"These {len(L)} are {ps(n, T0)} of their {'runs' if run else 'dropbacks'}." + (f" {T(hot[0])} has hurt people the most at {yds(hot[1])} yards a {'carry' if run else 'dropback'}." if hot else '')]
            s.add('def', 'o' + t[0] + 'x', f'Their offense: top {t}', lead, f'<div class="pg2">{cells}<div class="pc nt"><h4>How we fit it</h4><div class="lines" data-lines="7"></div></div></div><p class="mut">Strong side is drawn on the right. Dark line = {"ball carrier. Blocking is the standard rule for the call; it is not charted." if run else "where the ball went. Each drawing is one recent snap that worked."}</p>', 0)
    def o_third(s):
        b, lead = '', []; TH = [x for x in s.off if x['dd'][0] == '3' and x['P'].get('ds')]
        for t, f in (('3rd & 1–2', lambda k: k <= 2), ('3rd & 3–6', lambda k: 3 <= k <= 6), ('3rd & 7+', lambda k: k >= 7)):
            X = [x for x in TH if f(x['P']['ds'])]; Q = [x for x in X if not x['run']]
            if len(X) < 4: continue
            tg = C(x['P']['tg'] for x in Q if x['P'].get('tg')); cv = sum(x['y'] >= x['P']['ds'] for x in X); pst = [x for x in Q if x['P'].get('pd') is not None]
            rows = [('m', ['<b>Made it</b>', f'{cv} of {len(X)}']), ('rp', ['<b>Run/pass</b>', s.runpass(X)]), ('lk', ['<b>Line up in</b>', names(C(f"{x['pers']} {FN[x['fam']]}" for x in X), 3)]), ('ca', ['<b>Call</b>', names(C(x['call'] for x in X), 5)])]
            if tg: rows += [('to', ['<b>Throw to</b>', ', '.join(f"{s.nm('O', n)} ({v})" for n, v in tg.most_common(4))]), ('st', ['<b>Thrown past the sticks</b>', f"{sum(x['P']['pd'] >= x['P']['ds'] for x in pst)} of {len(pst)}"])]
            b += f'<h3>{t} <small>{s.film(X, t)} {s.film([x for x in X if x["y"] >= x["P"]["ds"]], t + ", made it").replace("film", "conversions")}</small></h3>' + s.tab('t' + slug(t), ['', ''], rows, 'kv')
            if t == '3rd & 7+' and tg: q = s.avail(tg)[0]; lead.append(f"On third and long, find {s.nm('O', q[0])} ({q[1]} of {sum(tg.values())} targets).")
            if t == '3rd & 1–2': r = pc(sum(x['run'] for x in X), len(X)); lead.append(f"Third and short is {r}% run." + (' Play the run.' if r >= 75 else ''))
        Q = [x for x in TH if not x['run']]; bz = [x for x in Q if len(x['P'].get('ru') or []) >= 5]; nb = [x for x in Q if 0 < len(x['P'].get('ru') or []) <= 4]; cv = lambda X: f"{sum(x['y'] >= x['P']['ds'] for x in X)} of {len(X)}"
        if len(bz) >= 5: b += f'<h3>What teams have done to them</h3><ul><li data-e="tb1">Rush five or more: they convert {cv(bz)}. {s.film(bz, "3rd down vs pressure")}</li><li data-e="tb2">Rush four or fewer: they convert {cv(nb)}.</li></ul>'
        s.add('def', 'o3', 'Their offense: third and fourth down', lead, b, 4)
    def block(s, key, t, X, d=False):
        Q = [x for x in X if not x['run']]; td = [x for x in X if x['P'].get('td') and not x['P'].get('to') and not x['P'].get('it')]
        rows = [('rp', ['<b>Run/pass</b>' if not d else '<b>Faced run/pass</b>', s.runpass(X)]), ('pe', ['<b>Personnel</b>', names(C(x['pers'] for x in X if x['pers'] != '?'), 3)])]
        if d: V = [x for x in Q if x['P'].get('cv')]; rows += [('cv', ['<b>Coverage</b>', names(C((x['cov'] or 'special red-zone coverage') for x in V), 3)]), ('bz', ['<b>Blitz</b>', f"{sum(bool(x['P'].get('bl')) for x in Q)} of {len(Q)} dropbacks"])]
        else: rows += [('ca', ['<b>Runs</b>', names(C(x['call'] for x in X if x['run']), 4)]), ('pa', ['<b>Passes</b>', names(C(x['call'] for x in Q), 4)]), ('to', ['<b>Ball goes to</b>', ', '.join(f"{s.nm('O', n)} ({v})" for n, v in C(x['P'].get('tg') or x['P'].get('bc') for x in X if x['P'].get('tg') or x['P'].get('bc')).most_common(4)) or '–'])]
        rows.append(('td', ['<b>Touchdowns</b>', f'{len(td)} on {len(X)} snaps {s.film(td, t + " touchdowns", d)}'])); return f'<h3>{t} <small>{s.film(X, t, d)}</small></h3>' + s.tab(key, ['', ''], rows, 'kv')
    def zones(s, L): return [('Red zone, 20 to 11', [x for x in L if 80 <= x['P']['x0'] < 90]), ('Red zone, 10 to 4', [x for x in L if 90 <= x['P']['x0'] < 97]), ('Goal line, 3 and in', [x for x in L if x['P']['x0'] >= 97]), ('Short yardage, 3rd and 4th & 1–2', [x for x in L if x['dd'] == '3rd/4th & short' and x['P']['x0'] < 97])]
    def o_red(s):
        Z = [(t, X) for t, X in s.zones(s.off) if len(X) >= 4]; lead = []; I = [x for x in s.off if x['P']['x0'] >= 90]
        if len(I) >= 12: r = pc(sum(x['run'] for x in I), len(I)); k = C(x['P'].get('tg') or x['P'].get('bc') for x in I if x['P'].get('tg') or x['P'].get('bc')); k = s.avail(k)[0]; lead = [f"Inside the 10 they {'run it' if r >= 60 else 'throw it' if r <= 40 else 'split it'} ({r}% run), and {s.nm('O', k[0])} is the first man to find ({k[1]} of {len(I)} snaps)."]
        s.add('def', 'or', 'Their offense: red zone and short yardage', lead, ''.join(s.block('orz' + str(i), t, X) for i, (t, X) in enumerate(Z)), 3)
    # ------------------------------------------------ their defense
    def cov(s, X, n=3): V = [x for x in X if not x['run'] and x['cov']]; return ', '.join(f'{T(k)} {ps(v, len(V))}' for k, v in C(x['cov'] for x in V).most_common(n)) if len(V) >= 5 else 'too few'
    def bz(s, X): Q = [x for x in X if not x['run']]; return ps(sum(bool(x['P'].get('bl')) for x in Q), len(Q)) if len(Q) >= 5 else '–'
    def boxn(s, X): b = [x['P']['box'] for x in X if x['P'].get('box')]; return f'{avg(b):.1f}' if b else '–'
    def base(s):
        L = [x for x in s.de if x['pers'] == '11' and x['zone'][:3] in ('Own', 'Mid') and len(x['P']['D']) == 11 and x['P']['x0'] > 10 and x['fam'] in ('2x2', '3x1')]; return L
    def d_early(s):
        E = [x for x in s.dclose if x['dd'][:1] in '12' and x['P']['x0'] < 80]; rows = []; k = lambda x: (x['pers'], x['fam'])
        for q, v in C(k(x) for x in E if x['fam'] != 'Other').most_common(7):
            X = [x for x in E if k(x) == q]; rows.append(('-'.join(q), [T(f'{q[0]} {FN[q[1]]}'), v, s.boxn(X), s.cov(X), s.bz(X), yds([x for x in X if x['run']]) if any(x['run'] for x in X) else '–', s.film(X, f'Their defense vs {q[0]} {FN[q[1]]}', True)]))
        fr = C((str(x['P'].get('pk', '')).title(), str(x['P'].get('fr', '')).replace(' FAMILY', '').title()) for x in E if x['P'].get('pk') and x['P'].get('fr')).most_common(5)
        cards = ''
        for f, L in (('2x2', None), ('3x1', None)):
            L = [x for x in s.base() if x['fam'] == f and not x['run'] and x['cov'] and not x['P'].get('bl')]
            if len(L) < 5: continue
            kk = lambda x: (x['cov'], x['P'].get('fr'), x['P'].get('pk')); c0 = C(x['cov'] for x in L).most_common(1)[0][0]; t = C(kk(x) for x in L if x['cov'] == c0).most_common(1)[0][0]; r = max((x for x in L if kk(x) == t), key=lambda x: (x['date'], x['i'])); X = [x for x in L if x['cov'] == t[0]]
            cards += f'<div class="pc" data-e="dl-{f}"><h4>Most common vs 11 {FN[f]}: {T(t[0])}</h4>{look(r, True)}<p>{str(t[2]).title()} package, {str(t[1]).replace(" FAMILY", "").lower()} front. {s.film(X, f"{t[0]} vs 11 {FN[f]}", True)}</p></div>'
        b = f'<div class="pg2">{cards}</div><h3>First and second down, by what we line up in</h3>' + s.tab('dlook', ['We line up in', 'Snaps', 'Box', 'Coverage', 'Blitz', 'Yds/run', ''], rows) + '<h3>Fronts</h3>' + s.tab('front', ['Package', 'Front', 'Snaps', ''], [('-'.join(q), [esc(q[0]), T(q[1]), v, s.film([x for x in E if (str(x['P'].get('pk', '')).title(), str(x['P'].get('fr', '')).replace(' FAMILY', '').title()) == q], f'{q[0]} {q[1]}', True)]) for q, v in fr])
        V = [x for x in s.de if not x['run'] and x['P'].get('ms') and x['P'].get('mp')]; two = [x for x in V if x['P']['ms'] == 'O']; r2 = [x for x in two if x['P']['mp'] == 'C']; lead = []
        cv = C(x['cov'] for x in E if not x['run'] and x['cov']); tt = sum(cv.values())
        if tt: a = cv.most_common(2); lead.append(f"On early downs they are {'a ' + T(a[0][0]) + ' team' if a[0][1] / tt >= .4 else 'mixed'}: {', '.join(f'{T(k)} {ps(v, tt)}' for k, v in a)}.")
        if len(two) >= 30: q = len(r2) / len(two); lead.append(f"{'Don’t trust two high safeties. They spin to one high' if q >= .45 else 'What they show is mostly what they play. From two high they spin to one high only'} {len(r2)} of {len(two)} times. {s.film(r2, 'Two high, spins to one', True)}")
        if s.dt: b += '<h3>Tells</h3><ul>' + ''.join(f'<li data-e="dt{i}">{x}</li>' for i, x in enumerate(s.dt[:4])) + '</ul>'
        s.add('off', 'de', 'Their defense: early downs', lead, b, 2)
    def comers(s):
        w = collections.defaultdict(list)
        for x in s.de:
            if x['run']: continue
            ru = set(x['P'].get('ru') or [])
            for d in x['P']['D']:
                if d[0] in ru and not (UP.match(d[1]) and d[3] <= 1.6): w[d[0]].append((x, d[1]))
        return sorted(w.items(), key=lambda z: -len(z[1]))
    def d_press(s):
        TH = [x for x in s.de if x['dd'][0] == '3' and x['P'].get('ds')]; rows, lead = [], []
        for t, f in (('3rd & 1–2', lambda k: k <= 2), ('3rd & 3–6', lambda k: 3 <= k <= 6), ('3rd & 7–10', lambda k: 7 <= k <= 10), ('3rd & 11+', lambda k: k > 10)):
            X = [x for x in TH if f(x['P']['ds'])]
            if len(X) >= 5: rows.append((t, [f'<b>{t}</b>', f"{sum(x['y'] >= x['P']['ds'] for x in X)} of {len(X)}", s.cov(X), s.bz(X), s.film([x for x in X if not x['run']], 'Their defense, ' + t, True)]))
        b = '<h3>Third and fourth down</h3>' + s.tab('d3', ['', 'Gave it up', 'Coverage', 'Blitz', ''], rows)
        bl = collections.defaultdict(list); w = s.comers()
        for x in s.de:
            if x['run'] or len(x['P'].get('ru') or []) < 5: continue
            ru = set(x['P']['ru']); k = tuple(sorted({'B': 'linebacker', 'N': 'nickel', 'C': 'corner', 'F': 'safety', 'S': 'safety', 'E': 'edge', 'T': 'tackle'}[dpos(d[1])] for d in x['P']['D'] if d[0] in ru and d[3] > 1.6))
            if k: bl[k].append(x)
        cards = ''; NAME = lambda k: ' and '.join(f"{'two ' if v == 2 else 'three ' if v > 2 else ''}{n}{'s' if v > 1 and n != 'safety' else ''}".replace('two safety', 'both safeties') for n, v in C(k).items())
        P4 = sorted(bl.items(), key=lambda z: -len(z[1]))[:4]
        for k, X in P4:
            if len(X) < 3: continue
            r = max(X, key=lambda x: (x['date'], x['i'])); pr = sum(bool(x['P'].get('pres')) for x in X); n = NAME(k); cards += f'<div class="pc" data-e="bz-{slug("-".join(k))}"><h4>{n[:1].upper() + n[1:]} {'comes' if len(k) == 1 else 'come'}</h4>{look(r, True)}<p>{len(X)} times. Got home or close on {pr}. Behind it: {names(C(x["cov"] for x in X), 2)}. {s.film(X, n + " pressure", True)}</p></div>'
        b += f'<h3>Their pressures</h3><div class="pg2">{cards}</div>'
        ps_ = C(d[0] for x in s.de if not x['run'] for d in x['P']['D']); pr = C(p[0] for x in s.de if not x['run'] for p in x['P'].get('prd') or []); ru = C(n for x in s.de if not x['run'] for n in x['P'].get('ru') or [])
        b += '<div class="two"><div><h3>Who gets there</h3>' + s.tab('rush', ['Player', 'Pressures', 'Rushes', ''], [(n, [s.nm('D', n), v, ru[n], s.film([x for x in s.de if any(p[0] == n for p in x['P'].get('prd') or [])], s.nm('D', n) + ' pressures', True)]) for n, v in pr.most_common(5)]) + '</div><div><h3>Who comes from off the ball</h3>' + s.tab('blz', ['Player', 'Times', 'Of his pass snaps', ''], [(n, [s.nm('D', n), len(v), ps(len(v), ps_[n]), s.film([x for x, _ in v], s.nm('D', n) + ' blitzing', True)]) for n, v in w[:5]]) + '</div></div>'
        Q = [x for x in TH if not x['run'] and x['P']['ds'] >= 3]
        if len(Q) >= 15: bzr = pc(sum(bool(x['P'].get('bl')) for x in Q), len(Q)); mn = pc(sum(x['cov'] in MAN for x in Q), sum(bool(x['cov']) for x in Q)); lead.append(f"Third and 3 or more: they blitz {bzr}% and play man {mn}%." + (' Have the hot answer ready.' if bzr >= 45 else ' Expect four rushing and seven in coverage.' if bzr <= 25 else ''))
        if w: lead.append(f"Find {s.nm('D', w[0][0])} before the snap. He has come {len(w[0][1])} times from off the ball.")
        s.add('off', 'dp', 'Their defense: third down and pressure', lead, b, 2)
    def d_red(s):
        Z = [(t, X) for t, X in s.zones(s.de) if len(X) >= 4]; I = [x for x in s.de if x['P']['x0'] >= 90 and not x['run']]; V = [x for x in I if x['cov']]; lead = []
        if len(V) >= 10: m = sum(x['cov'] in MAN for x in V); lead = [f"Inside the 10 they play man on {m} of {len(V)} charted dropbacks" + ('. Bring the rubs and picks.' if m / len(V) >= .6 else '. Find the soft spots in zone.' if m / len(V) <= .35 else '.')]
        s.add('off', 'dr', 'Their defense: red zone and short yardage', lead, ''.join(s.block('drz' + str(i), t, X, True) for i, (t, X) in enumerate(Z)), 3)
    def d_attack(s):
        A = s.S['avg']; c = collections.defaultdict(list)
        for x in s.de:
            if x['call'] not in SKIP and x['call'] != 'QB Sneak': c[x['call']].append(x)
        W = sorted([(sum(x['ok'] for x in X) * 100 + A[k] * 15) / (len(X) + 15) - A[k] for k, X in c.items() if k in A and len(X) >= 12], reverse=True); sc = {k: (sum(x['ok'] for x in X) * 100 + A[k] * 15) / (len(X) + 15) - A[k] for k, X in c.items() if k in A and len(X) >= 12}
        good = [k for k in sorted(sc, key=lambda k: -sc[k]) if sc[k] > 1][:6]; bad = [k for k in sorted(sc, key=lambda k: sc[k]) if sc[k] < -1][:6]
        mk = lambda L, f: [(k, [T(k), f"{sum(x['ok'] for x in c[k])} of {len(c[k])}", f'{A[k]:.0f}%', yds(c[k]), s.film(sorted([x for x in c[k] if x['ok'] == f], key=lambda x: x['date']) or c[k], k + (' that worked' if f else ' they stopped'), True)]) for k in L]
        H = ['Call', 'Worked', 'Normal', 'Yards', '']
        b = '<div class="two"><div><h3>What has worked</h3>' + s.tab('good', H, mk(good, True)) + '</div><div><h3>What they shut down</h3>' + s.tab('bad', H, mk(bad, False)) + '</div></div>'
        Q = [x for x in s.de if not x['run'] and x['P'].get('tg') and x['P'].get('c1')]; cb = C(x['P']['c1'] for x in Q); ps_ = C(n for x in s.de if not x['run'] for n in x['P'].get('cp') or []); rows = []
        s.cbs = []
        for n, v in cb.most_common(9):
            X = [x for x in Q if x['P']['c1'] == n]; cc = [x for x in X if x['P'].get('pr') == 'COMPLETE']; pos = C({'C': 'CB', 'N': 'Slot', 'F': 'S', 'S': 'S', 'B': 'LB', 'E': 'Edge', 'T': 'DL'}[dpos(d[1])] for x in X for d in x['P']['D'] if d[0] == n).most_common(1)[0][0]; y = sum(x['y'] for x in cc) / v; s.cbs.append((n, pos, v, len(cc), sum(x['y'] for x in cc), sum(bool(x['P'].get('it')) for x in X), X))
            rows.append((n, [s.nm('D', n), pos, f'{len(cc)} of {v}', f"{sum(x['y'] for x in cc):.0f}", f'{y:.1f}', sum(bool(x['P'].get('it')) for x in X), s.film(X, 'Throws at ' + s.nm('D', n), True)]))
        b += '<h3>Throwing at people</h3>' + s.tab('cov', ['Defender', '', 'Caught', 'Yards', 'Per throw', 'INT', ''], rows)
        mt = C(n for x in s.de for n in x['P'].get('mt') or []); tk = C(x['P']['tk'] for x in s.de if x['P'].get('tk')); s.mt, s.tk = mt, tk
        b += '<h3>Tackling</h3>' + s.tab('mt', ['Player', 'Missed', 'Made', ''], [(n, [s.nm('D', n), v, tk[n], s.film([x for x in s.de if n in (x['P'].get('mt') or [])], s.nm('D', n) + ' missed tackles', True)]) for n, v in mt.most_common(6)])
        pick = max((z for z in s.cbs if z[2] >= 20), key=lambda z: z[4] / z[2], default=None); lead = []
        if pick: lead.append(f"Throw at {s.nm('D', pick[0])}. He has given up {pick[3]} catches on {pick[2]} throws for {pick[4]:.0f} yards.")
        if good: lead.append(f"{T(good[0])} is the call that has beaten them most often compared with what it does to everyone else.")
        s.good, s.bad = good, bad; s.add('off', 'da', 'Their defense: where to attack', lead, b, 3)
    # ------------------------------------------------ position sheets
    def tips(s):
        O, D = s.off, s.de; R = [x for x in O if x['run']]; Q = [x for x in O if not x['run']]; DQ = [x for x in D if not x['run']]; F = s.film; nm = s.nm
        def sheet(k, t, L, body=''): s.add('tip', 'tip-' + k, t, [], '<ul class="tip">' + ''.join(f'<li data-e="tip-{k}{i}">{x}</li>' for i, x in enumerate(L) if x) + '</ul>' + body, 9)
        cv = lambda X: s.cov(X, 3); early = [x for x in s.dclose if not x['run'] and x['dd'][:1] in '12' and x['P']['x0'] < 80]; t3 = [x for x in DQ if x['dd'] in ('3rd/4th & med', '3rd/4th & long')]; w = s.comers(); prs = lambda n: sum(n in (x['P'].get('prs') or []) for x in DQ)
        V = [x for x in DQ if x['P'].get('ms') == 'O' and x['P'].get('mp')]; sp = [x for x in V if x['P']['mp'] == 'C']; it = [x for x in DQ if x['P'].get('it')]; pr = [x for x in DQ if x['P'].get('pres')]; pn = C(p[0] for x in DQ for p in x['P'].get('prd') or []); ru = C(n for x in DQ for n in x['P'].get('ru') or [])
        zcall = topn(C(x['call'] for x in DQ if x['ok'] and x['cov'] not in MAN and x['cov']), 3, SKIP + ('Screen',)); mcall = topn(C(x['call'] for x in DQ if x['ok'] and x['cov'] in MAN), 3, SKIP + ('Screen',))
        sheet('qb', 'Quarterbacks', [f'First and second down coverage: {cv(early)}.', f'Third and 3 or more: {cv(t3)}. They blitz {s.bz(t3)} of the time.', f'Two high before the snap turned into one high {len(sp)} of {len(V)} times. {F(sp, "Two high, spins to one", True)}' if V else '', f'Beat their zone: {", ".join(T(k) for k, _ in zcall)}. Beat their man: {", ".join(T(k) for k, _ in mcall)}.' if zcall and mcall else '', f'Blitzers to find: {", ".join(nm("D", n) + f" ({len(v)})" for n, v in w[:3])}.', f'{len(it)} interceptions. See what fooled people. {F(it, "Interceptions", True)}' if it else '', f'They got pressure on {ps(len(pr), len(DQ))} of dropbacks. {F(pr, "Pressures", True)}'])
        cbs = [z for z in s.cbs if z[1] in ('CB', 'Slot')]; side = lambda n: C('left' if d[2] < 0 else 'right' for x in DQ for d in x['P']['D'] if d[0] == n and dpos(d[1]) == 'C').most_common(1)
        def cbline(z):
            n = z[0]; sd = side(n); sn = sum(d[0] == n for x in DQ for d in x['P']['D']); tot = sum(d[0] == n and dpos(d[1]) == 'C' for x in DQ for d in x['P']['D']); al = '' if not sd else f" Plays our {sd[0][0]}{' most of the time' if sd[0][1] / tot < .85 else ''}." if z[1] == 'CB' and sd[0][1] / tot >= .6 else ' Plays both sides.' if z[1] == 'CB' else ' Plays inside.'
            return f'{nm("D", n)}: {z[3]} of {z[2]} caught, {z[4]:.0f} yards, {z[5]} picked.{al} Presses on {ps(prs(n), sn)} of pass snaps. {F(z[6], "Throws at " + nm("D", n), True)}'
        sheet('wr', 'Receivers and tight ends', [cbline(z) for z in cbs[:4]] + [f'Coverage to expect: {cv(DQ)}.', f'Run through these tacklers: {", ".join(nm("D", n) + f" ({v} missed)" for n, v in s.mt.most_common(3))}.', 'Block somebody. ' + (f'{T(s.good[0])} is one of our best calls against them.' if s.good and s.good[0] in RUNS + ('Screen',) else 'The runs and screens need you.')])
        lb = [(n, v) for n, v in w if C(l for _, l in v).most_common(1)[0][0] not in ('FS', 'SS')][:3]; rg = [k for k in s.good if k in RUNS]; rb = [k for k in s.bad if k in RUNS]
        sheet('rb', 'Running backs', [f'Protection first. Off-ball blitzers: {", ".join(nm("D", n) + f" ({len(v)})" for n, v in lb)}. {F([x for _, v in lb for x, _ in v], "Off-ball blitzers", True)}' if lb else '', f'Runs that have worked on them: {", ".join(T(k) for k in rg)}.' if rg else '', f'Runs they have stopped: {", ".join(T(k) for k in rb)}.' if rb else '', f'Box count: {s.boxn([x for x in D if x["pers"] == "11"])} against 11 personnel, {s.boxn([x for x in D if x["pers"] == "12"])} against 12.', f'They have missed {sum(s.mt.values())} tackles. Most: {", ".join(nm("D", n) + f" ({v})" for n, v in s.mt.most_common(3))}.', f'Leading tacklers: {", ".join(nm("D", n) + f" ({v})" for n, v in s.tk.most_common(3))}.'])
        stn = [x for x in DQ if x['P'].get('stn')]; mug = [x for x in DQ if x['P'].get('mug')]; f1 = C(str(x['P'].get('fr', '')).replace(' FAMILY', '').title() for x in D if x['P'].get('fr'))
        def where(n): c = C('left' if d[2] < 0 else 'right' for x in DQ for d in x['P']['D'] if d[0] == n and abs(d[2]) > 1); t = sum(c.values()); return '' if not t else ', moves side to side' if c.most_common(1)[0][1] / t < .65 else f', usually over our {c.most_common(1)[0][0]} side ({ps(c.most_common(1)[0][1], t)})'
        sheet('ol', 'Offensive line', [f'{nm("D", n)}: {v} pressures on {ru[n]} rushes{where(n)}. {F([x for x in DQ if any(p[0] == n for p in x["P"].get("prd") or [])], nm("D", n) + " pressures", True)}' for n, v in pn.most_common(3)] + [f'Fronts: {names(f1, 4)}.', f'They stunt on {ps(len(stn), len(DQ))} of pass rushes. {F(stn, "Stunts", True)}', f'Linebackers walk up into the gaps on {len(mug)} dropbacks; they blitzed on {sum(bool(x["P"].get("bl")) for x in mug)} of them. {F(mug, "Mugged up", True)}' if len(mug) >= 5 else '', f'Best runs against them: {", ".join(T(k) for k in rg)}.' if rg else ''])
        ol = [f"{r['pos']} #{r['s_num']} {esc(r['starter'])} ({v})" for v, r in s.weakol[:3]]; q = C(x['P']['qb'] for x in Q if x['P'].get('qb')).most_common(1); scr = [x for x in Q if x['P'].get('pr') == 'RUN']; tt = [x['P']['tt'] for x in Q if x['P'].get('tt')]; gp = C(x['call'] for x in R if x['call'] not in SKIP); qrun = [x for x in R if x['P'].get('bc') == (q[0][0] if q else '')]
        sk = [x for x in Q if x['P'].get('pres')]
        sheet('dl', 'Defensive line', [f'Pressures allowed by their line: {", ".join(ol)}.' if ol else '', f'The ball comes out in {avg(tt):.1f} seconds on average.' if tt else '', f'{nm("O", q[0][0])} takes off when the pocket opens. He has scrambled {len([x for x in scr if x["P"].get("qb") == q[0][0]])} times. {F(scr, "Scrambles")}' if q and len(scr) >= 8 else f'{nm("O", q[0][0])} stays in the pocket ({len(scr)} scrambles all year).' if q else '', f'Runs you will see: {names(gp, 4)}.', f'Pullers come on {T("Counter")}, {T("Power")} and {T("Pin-Pull")}: {ps(sum(gp[k] for k in ("Counter", "Power", "Pin-Pull")), len(R))} of their runs. {F([x for x in R if x["call"] in ("Counter", "Power", "Pin-Pull")], "Pullers")}', f'Quarterback runs called: {len(qrun)}. {F(qrun, "QB runs")}' if len(qrun) >= 8 else '', f'How others got pressure. {F(sk, "Pressures on their QB")}'])
        bk = [x for x in Q if x['P'].get('tg') and x['let'].get(x['P']['tg'], '')[:1] in 'HF']; pa = [x for x in Q if x['P'].get('pa')]; sc = [x for x in Q if x['P'].get('scr')]; tellr = [x for x in s.ot if 'run' in x][:3]
        sheet('lb', 'Linebackers', [f'Fit these first: {names(gp, 3)}.'] + tellr + [f'Play action is {ps(len(pa), len(Q))} of their dropbacks. Read your keys. {F(pa, "Play action")}', f'Backs get {ps(len(bk), sum(bool(x["P"].get("tg")) for x in Q))} of the targets. {F(bk, "Throws to backs")}' if bk else '', f'Screens: {len(sc)}. Most to {", ".join(nm("O", n) for n, _ in C(x["P"]["tg"] for x in sc if x["P"].get("tg")).most_common(2))}. {F(sc, "Screens")}' if len(sc) >= 5 else ''])
        tg = C(x['P']['tg'] for x in Q if x['P'].get('tg') and x['let'].get(x['P']['tg'], '')[:1] in 'XZSW')
        def wrline(n, v):
            X = [x for x in Q if x['P'].get('tg') == n]; rt = topn(C((s.S['R'].get(x['P'].get('rtg')) or [''])[0] for x in X), 3, ('route',)); dp = [x for x in X if (x['P'].get('pd') or 0) >= 20]
            return f'{nm("O", n)}: {v} targets, lines up at {" and ".join(k for k, z in C(x["let"].get(n, "")[:1] for x in X).most_common(2) if z / v >= .2)}. Gets it on {", ".join(f"{k} {z}" for k, z in rt)}. {len(dp)} deep shots. {F(X, nm("O", n) + " targets")}'
        deep = [x for x in Q if (x['P'].get('pd') or 0) >= 20]; sit = C(DDT[x['dd']] for x in deep).most_common(1)
        sheet('cb', 'Corners and nickels', [wrline(n, v) for n, v in tg.most_common(4)] + [f'Third and 7+: the ball goes to {", ".join(nm("O", n) + f" ({v})" for n, v in C(x["P"]["tg"] for x in Q if x["dd"] == "3rd/4th & long" and x["P"].get("tg")).most_common(2))}.', f'Top concepts: {names(C(x["call"] for x in Q), 4, SKIP + ("Screen",))}.'])
        te = C(x['P']['tg'] for x in Q if x['P'].get('tg') and x['let'].get(x['P']['tg'], '')[:1] in 'YU').most_common(1); big = [x for x in O if x['exp']]
        sheet('s', 'Safeties', [f'They have thrown it 20+ yards {len(deep)} times, most on {sit[0][0]} ({sit[0][1]}). {F(deep, "Deep shots")}' if deep else '', f'{ps(sum(bool(x["P"].get("pa")) for x in deep), len(deep))} of the deep shots come off play action.' if deep else '', f'Deep targets: {", ".join(nm("O", n) + f" ({v})" for n, v in C(x["P"]["tg"] for x in deep if x["P"].get("tg")).most_common(3))}.' if deep else '', f'Tight end {nm("O", te[0][0])}: {te[0][1]} targets. {F([x for x in Q if x["P"].get("tg") == te[0][0]], nm("O", te[0][0]) + " targets")}' if te else '', f'{len(big)} explosive plays, {sum(x["run"] for x in big)} on the ground. {F(big, "Explosives")}'] + [x for x in s.ot if 'pass' in x][:2])
    # ------------------------------------------------ practice cards
    def cards(s):
        L = s.best(True, 3) + s.best(False, 3); s.add('card', 'co', 'Scout cards: their offense', [], '<div class="pg2 big">' + ''.join(s.card(c, X, i + 1, True) for i, (c, X) in enumerate(L)) + '</div>', 0)
        g = collections.defaultdict(list)
        for x in s.base():
            if not x['run'] and x['cov'] and x['P'].get('fr'): g[(x['fam'], x['cov'], len(x['P'].get('ru') or []) >= 5)].append(x)
        out = []
        for i, (k, X) in enumerate(sorted(g.items(), key=lambda z: -len(z[1]))[:6]):
            kk = lambda x: (x['P'].get('fr'), len(x['P'].get('ru') or [])); t = C(kk(x) for x in X).most_common(1)[0][0]; r = max((x for x in X if kk(x) == t), key=lambda x: (x['date'], x['i'])); out.append(f'<div class="pc" data-e="cd-{i}"><h4>{i + 1}. {T(k[1])} vs 11 {FN[k[0]]}{", pressure" if k[2] else ""}</h4>{look(r, True)}<p>{str(r["P"].get("fr")).replace(" FAMILY", "").capitalize()} front, {len(r["P"].get("ru") or [])} rush. Seen {len(X)} times. {s.film(X, k[1] + " vs 11 " + FN[k[0]], True)}</p></div>')
        s.add('card', 'cd', 'Scout cards: their defense', [], '<div class="pg2 big">' + ''.join(out) + '</div>', 0)
    def appendix(s):
        b = s.b; b.when = ''; b.pages = []; b.people(); b.offense1(); b.formations(); b.situations(); b.runs(); b.passes(); b.pages.append(s.apx_tells); b.defense1(); b.pressure(); b.money()
        for i, (t, sub, h) in enumerate(b.pages):
            h = re.sub(r'<span class="cl">.*?</span>', '', h); h = re.sub(r'<p>(<a class="clip".*?</a>\s*)+</p>', '', h); h = re.sub(r'<a class="clip".*?</a>', '', h); h = h.replace('<h3>Longest runs</h3>', '').replace('<th>Film</th>', '').replace('<td></td></tr>', '</tr>'); h = re.sub(r'<th>\s*Film\s*</th>', '', h); h = re.sub(r'(>|, )\? (?=\d|personnel)', r'\1not charted ', h).replace('<b>?</b>', '<b>Not charted</b>')
            s.pages.append(dict(pk='apx', k=f'ax{i}', t='Appendix: ' + t, h=(f'<p class="mut">{sub}</p>' if sub else '') + h, n=0))
RUNS = ('Inside Zone', 'Split Zone', 'Outside Zone', 'Counter', 'Power', 'Pin-Pull', 'Duo / Man', 'Trap', 'Draw', 'Jet / End Around')
def s_me(g, opp): return '' if not g else g['home'] if g['away'] == opp else g['away']
OFF_FACTS = {
    'erun': ('They want to run it. {v}% run on first and second down in close games, {r} in the country.', 'They throw it early. Only {v}% run on first and second down in close games ({l} rate in the country).'),
    'mot': ('Somebody moves before the snap on {v}% of their plays ({r}). Get the call in and bump late.', 'They line up and play. Motion on only {v}% of snaps, {f} in the country.'),
    'pa': ('Play action on {v}% of dropbacks, {r} in the country. Eyes on your keys.', 'Little play action, {v}% of dropbacks ({f}). When he drops, it is a pass.'),
    'deep': ('They take shots. {v}% of throws go 20 yards or more, {r}.', 'The ball stays short. Only {v}% of throws go 20 or more yards ({f}).'),
    'scr': ('Screens are {v}% of their dropbacks ({r}). Rally to it.', None),
    'qbr': ('The quarterback is a runner: {v}% of the called runs ({r}).', None),
    'prdrop': ('Pressure changes everything. They lose {w} yards a dropback when he is hurried; the average offense loses {b}.', 'Pressure alone won’t do it. They lose only {w} yards a dropback when he is hurried (average is {b}).'),
    'pres': ('The quarterback gets hurried on {v}% of dropbacks, {r}. The line can be beaten.', 'They keep him clean. Pressured on only {v}% of dropbacks ({f}).'),
    'top': ('One man gets the ball: {v}% of targets go to their top receiver ({r}).', 'They spread it around. Their top receiver gets only {v}% of the targets.'),
    'te2': ('Two or more tight ends on {v}% of snaps, {r}. Have the big package ready.', None),
    'rexp': ('Long runs: {v}% of carries go 12 yards or more ({h} rate).', 'Few long runs. Only {v}% go 12 yards or more ({l} rate).'),
    'third': ('They stay on the field: {v}% on third and fourth down ({h} rate).', 'They struggle on third down, {v}% ({l} rate). Get them there.'),
    'empty': ('Empty on {v}% of snaps ({r}).', None)}
DEF_FACTS = {
    'man': ('They play man on {v}% of dropbacks, {r} in the country. Bring man beaters.', 'Mostly zone. Man on only {v}% of dropbacks ({f}).'),
    'bz': ('They bring extra people. Blitz on {v}% of dropbacks, {r} in the country.', 'They rarely blitz, {v}% of dropbacks ({f}). Expect seven or eight in coverage.'),
    'spin': ('They disguise it. Safeties change the picture after the snap on {v}% of dropbacks ({r}).', 'What you see is what you get. The safeties change the picture on only {v}% of dropbacks ({f}).'),
    'four': ('They can get home with four: pressure on {v}% of four-man rushes ({h} rate).', 'Four-man rushes don’t bother people, pressure on {v}% ({l} rate).'),
    'ypr': ('You can run on them. {w} yards a carry allowed, {r} in the country.', 'Hard to run on: {w} yards a carry ({f} in the country).'),
    'ypd': ('You can throw on them. {w} yards a dropback allowed ({r}).', 'Hard to throw on: {w} yards a dropback ({f}).'),
    'pexp': ('Big throws are there. {v}% of dropbacks go for 16 or more ({h} rate).', 'They don’t give up the big throw, {v}% of dropbacks ({l} rate).'),
    'mt': ('They miss tackles, {w} a game ({r}).', 'They tackle well, {w} misses a game ({f}).'),
    'prs': ('Corners get up in your face: press on {v}% of dropbacks ({r}).', 'Corners play off. Press on only {v}% of dropbacks ({f}).'),
    'stn': ('They stunt up front on {v}% of pass rushes ({r}).', None),
    'third': ('They can’t get off the field, {v}% allowed on third and fourth down ({h} rate).', 'They get off the field, only {v}% allowed on third and fourth down ({l} rate).')}
def profile(O, D):
    r = lambda X, f: 100 * sum(bool(f(x)) for x in X) / len(X) if len(X) >= 20 else None; cl = [x for x in O if abs(x['P'].get('sd') or 0) <= 16 and x['dd'][:1] in '12']; Q = [x for x in O if not x['run']]; R = [x for x in O if x['run']]; tg = C(x['P']['tg'] for x in Q if x['P'].get('tg')); th = lambda L: [x for x in L if x['dd'][0] == '3' and x['P'].get('ds')]
    p, c = [x for x in Q if x['P'].get('pres')], [x for x in Q if not x['P'].get('pres')]; aim = [x for x in Q if x['P'].get('pd') is not None]
    o = dict(erun=r(cl, lambda x: x['run']), mot=r(O, lambda x: x['mot']), pa=r(Q, lambda x: x['P'].get('pa')), deep=r(aim, lambda x: x['P']['pd'] >= 20), scr=r(Q, lambda x: x['P'].get('scr')), qbr=r(R, lambda x: x['P'].get('bc') == x['P'].get('qb') and x['P'].get('bc')), prdrop=avg([x['y'] for x in c]) - avg([x['y'] for x in p]), pres=r(Q, lambda x: x['P'].get('pres')), top=100 * tg.most_common(1)[0][1] / sum(tg.values()), te2=r(O, lambda x: x['pers'][1:2].isdigit() and int(x['pers'][1]) >= 2), rexp=r(R, lambda x: x['exp']), third=r(th(O), lambda x: x['y'] >= x['P']['ds']), empty=r(O, lambda x: x['fam'] == 'Empty'))
    Q = [x for x in D if not x['run']]; V = [x for x in Q if x['cov']]; M = [x for x in Q if x['P'].get('ms') and x['P'].get('mp')]; g = len({x['G']['id'] for x in D})
    d = dict(man=r(V, lambda x: x['cov'] in MAN), bz=r(Q, lambda x: x['P'].get('bl')), spin=r(M, lambda x: x['P']['ms'] != x['P']['mp']), four=r([x for x in Q if len(x['P'].get('ru') or []) == 4], lambda x: x['P'].get('pres')), ypr=avg([x['y'] for x in D if x['run']]), ypd=avg([x['y'] for x in Q]), pexp=r(Q, lambda x: x['exp']), mt=sum(len(x['P'].get('mt') or []) for x in D) / g, prs=r(Q, lambda x: x['P'].get('prs')), stn=r(Q, lambda x: x['P'].get('stn')), third=r(th(D), lambda x: x['y'] >= x['P']['ds']))
    return o, d
SITS = [('First down', lambda x: x['dd'] == '1st' and 10 < x['P']['x0'] < 80), ('2nd & 7+', lambda x: x['dd'] == '2nd & long' and x['P']['x0'] < 80), ('2nd & 1–6', lambda x: x['dd'] in ('2nd & med', '2nd & short') and x['P']['x0'] < 80), ('3rd & 1–2', lambda x: x['dd'] == '3rd/4th & short'), ('3rd & 3–6', lambda x: x['dd'] == '3rd/4th & med'), ('3rd & 7+', lambda x: x['dd'] == '3rd/4th & long'), ('Backed up', lambda x: x['P']['x0'] <= 10), ('Red zone', lambda x: x['P']['x0'] >= 80)]
def main():
    ap = argparse.ArgumentParser(); [ap.add_argument(x, required=x != '--only', default='') for x in ('--games', '--con', '--data', '--out', '--only')]; a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); d = lambda f: rd(os.path.join(a.data, f)); K = json.load(open(a.con))
    S0 = B.load(a.games)
    out = os.path.join(a.data, 'out/teams.csv'); D = dict(teams={r['team']: r for r in rd(out if os.path.exists(out) else os.path.join(a.data, 'teams.csv'))}, sched=d('schedule.csv'), depth=d('depth_charts.csv'), inj=d('injuries_raw.csv'), color={r['team']: r['color'] for r in d('team_colors.csv')}, hc={}); TM = sorted(D['teams'])
    S = dict(all=S0, cache={}, off=collections.defaultdict(list), de=collections.defaultdict(list), m=dict(off={}, de={}), prof=dict(off={}, de={}), R=K['R'])
    for x in S0: S['off'][x['off']].append(x); S['de'][x['de']].append(x)
    n = C(x['call'] for x in S0); S['avg0'] = {c: 100 * sum(x['ok'] for x in S0 if x['call'] == c) / v for c, v in n.items() if v >= 200}
    for x in S0: x['call0'] = x['call']; x['call'] = callname(x, K['C'].get(x['G']['id'], [''] * 999)[x['i']])
    n = C(x['call'] for x in S0); ok = C(x['call'] for x in S0 if x['ok']); S['avg'] = {c: 100 * ok[c] / v for c, v in n.items() if v >= 200}
    for t in TM: S['m']['off'][t] = metrics(S['off'][t]); S['m']['de'][t] = metrics(S['de'][t]); S['prof']['off'][t], S['prof']['de'][t] = profile(S['off'][t], S['de'][t])
    G = sorted([r for r in d('picks.csv') if not r.get('result')], key=lambda r: (r['date'], r['kickoff'])); up = {t: r for r in reversed(G) for t in (r['away'], r['home'])}
    # call-sheet numbers: [situation][call] = [snaps, worked], for every offense and every defense
    names_ = sorted({x['call'] for x in S0 if x['call'] not in SKIP}); ix = {c: i for i, c in enumerate(names_)}; cs = dict(calls=names_, sits=[t for t, _ in SITS], base={}, off={}, de={})
    def tally(L):
        o = {}
        for j, f in [(j, f) for j, (_, f) in enumerate(SITS)] + [(9, lambda x: 1)]:
            c = collections.defaultdict(lambda: [0, 0])
            for x in L:
                if x['call'] in ix and f(x): q = c[ix[x['call']]]; q[0] += 1; q[1] += bool(x['ok'])
            o[j] = dict(c)
        return o
    cs['base'] = tally(S0); lk = {}
    for t in TM:
        cs['off'][t] = tally(S['off'][t]); cs['de'][t] = tally(S['de'][t]); c = collections.defaultdict(C)
        for x in S['off'][t]:
            if x['call'] in ix and x['fam'] != 'Other': c[ix[x['call']]][f"{x['pers']} {FN[x['fam']]}"] += 1
        lk[t] = {k: v.most_common(1)[0][0] for k, v in c.items()}
        de = S['de'][t]; cs.setdefault('exp', {})[t] = [None if len(V := [x for x in de if f(x) and not x['run'] and x['cov']]) < 8 else [' '.join(f'{k} {ps(v, len(V))}' for k, v in C(x['cov'] for x in V).most_common(1)), pc(sum(bool(x['P'].get('bl')) for x in V), len(V))] for _, f in SITS]
    cs['look'] = lk; S['ci'] = ix; cs['co'], cs['cd'] = bcells(S0); ONLY = [x.strip() for x in a.only.split(',') if x.strip()]
    for t in TM:
        if ONLY and t not in ONLY: continue
        json.dump(dict(Report(t, up.get(t), S, D).build(), deep=deep.build(t, S['off'][t], S['de'][t], K['R'])), open(os.path.join(a.out, slug(t) + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump(dict(teams=TM, slug={t: slug(t) for t in TM}, games=[[r['away'], r['home'], datetime.strptime(r['date'], '%Y-%m-%d').strftime('%b %-d')] for r in G], cs=cs, built=datetime.now().strftime('%b %-d, %Y')), open(os.path.join(a.out, 'meta.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('reports:', len(ONLY or TM), 'snaps:', len(S0))
if __name__ == '__main__': main()
