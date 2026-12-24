#!/usr/bin/env python3
"""Scouting books (private): one printed-style opponent report per team with a game left. See README.md here.
usage: python3 build_gameplan.py --games DIR --data DATA_DIR --out gameplan.html
DIR = decrypted Film Room games (temp folder, never committed). DATA_DIR = the project's data/ folder.
PFF data is licensed: the output is only ever published encrypted (private/gameplan.html)."""
import argparse, base64, collections, csv, glob, gzip, html, json, math, os, re, statistics as st, sys
from datetime import datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from label import label, run_name, pass_name, cover, HASH, UP, GAPS, MAN
C = collections.Counter
esc = lambda x: html.escape(str('' if x is None else x))
def pc(a, b): return round(100 * a / b) if b else None
def ps(a, b): return '–' if not b else f'{round(100 * a / b)}%'
def jn(n): return str(n).lstrip('D').lstrip('0') or '0'
def rd(p): return list(csv.DictReader(open(p, newline='', encoding='utf-8')))
def hl(v, t, lo=70): return f'<td class="hi">{t}</td>' if v is not None and v >= lo else f'<td>{t}</td>'
DDS = ['1st', '2nd & long', '2nd & med', '2nd & short', '3rd/4th & long', '3rd/4th & med', '3rd/4th & short']
DDT = {'1st': '1st down', '2nd & long': '2nd & 7+', '2nd & med': '2nd & 3-6', '2nd & short': '2nd & 1-2', '3rd/4th & long': '3rd/4th & 7+', '3rd/4th & med': '3rd/4th & 3-6', '3rd/4th & short': '3rd/4th & 1-2'}
SUB = 'Coverage shares are of dropbacks with a charted coverage. <mark>Shaded</mark> = 40% or more for a coverage, 50% or more for man or blitz. A dash means too few snaps to say.'
ZONES = ['Backed up (own 1-10)', 'Own 11-39', 'Midfield (40-40)', 'Opp 39-21', 'Red zone (20-6)', 'Goal line (5-1)']
NO = ('Sack / no throw', 'Sack', 'Throwaway', 'Other routes')
FAMS = ['2x2', '3x1', 'Empty', 'Two-back', 'Other']

def load(gdir):
    out = []
    for f in sorted(glob.glob(os.path.join(gdir, '*.json'))):
        G = json.load(open(f)); n, te = C(), C()
        for P in G['plays']:
            for o in P['O']: n[(P['o'], o[0])] += 1; te[(P['o'], o[0])] += o[1].startswith('TE')
        tes = {c: {k for (t, k), v in n.items() if t == c and te[(t, k)] / v >= .3} for c in G['codes']}
        for i, P in enumerate(G['plays']):
            if P.get('o') not in G['codes'] or P.get('pr') == 'SPIKE' or 'KNEEL' in str(P.get('poa', '')): continue
            k = G['codes'].index(P['o']); L = label(P, tes[P['o']])
            out.append(dict(L, P=P, G=G, i=i, off=G['teams'][k], de=G['teams'][k ^ 1], run=P['rp'] == 'R', date=G['date'],
                            call=run_name(P) if P['rp'] == 'R' else pass_name(P), cov=cover(P), epa=P.get('epa') or 0.0))
    return out

def clip(s, t='', d=False):
    return f'<a class="clip" data-g="{s["G"]["id"]}" data-p="{s["i"]}"{" data-m=D" if d else ""}>▶{" " + esc(t) if t else ""}</a>'
def clips(L, n=3, d=False):
    """n examples from different games, newest first"""
    seen, out = set(), []
    for s in sorted(L, key=lambda s: s['date'], reverse=True):
        if s['G']['id'] in seen: continue
        seen.add(s['G']['id']); out.append(clip(s, '', d))
        if len(out) == n: break
    return '<span class="cl">' + ''.join(out) + '</span>'
def eff(L): return pc(sum(s['ok'] for s in L), len(L))
def top(c, n=2, mn=1):
    c = C({k: v for k, v in c.items() if k}); t = sum(c.values())
    return ', '.join(f'{esc(k)} {ps(v, t)}' for k, v in c.most_common(n) if v >= mn) or '–'
def lst(c):
    c = C({k: v for k, v in c.items() if k}); t = sum(c.values()); return ' and '.join(f'{esc(k)} ({ps(v, t)})' for k, v in c.most_common(2)) or '–'
def nice(c):
    c = c.lower(); return c + ' passes' if ')' in c else 'screens' if c == 'screen' else c
def table(head, rows, cls=''):
    return f'<div class="tw"><table class="{cls}"><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr>' + ''.join('<tr>' + ''.join(c if str(c).startswith('<td') else f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</table></div>'

# ---------------------------------------------------------------- tells
def wilson(k, n, z=1.64):
    p = k / n; return (p + z * z / (2 * n) - z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / (1 + z * z / n)
def tail(k, n, p):
    """chance of k or more out of n by luck when the true rate is p"""
    return sum(math.comb(n, i) * p ** i * (1 - p) ** (n - i) for i in range(k, n + 1))
PMAX = 1e-3      # set with luck.py: shuffled (random) play calls clear it only about once in ten teams
def mine(L, dims, outs, base, last, mn=10, rate=.70, lift=.15, keep=8):
    """if-then rules: any 1-3 looks after which one outcome comes >=70% over >=10 snaps AND well above what this team does
    anyway in the same down and distance. 'last' = ids of the last four games, to show whether the rule still holds."""
    import itertools
    cand = []
    for oname, use, hit in outs:
        U = [s for s in L if use(s)]
        if len(U) < 30: continue
        bb = collections.defaultdict(lambda: [0, 0])
        for s in U: b = bb[base(s)]; b[0] += hit(s); b[1] += 1
        for r in (1, 2, 3):
            for D in itertools.combinations(dims, r):
                g = collections.defaultdict(list)
                for s in U:
                    v = tuple(dims[d](s) for d in D)
                    if all(v): g[v].append(s)
                for v, X in g.items():
                    n = len(X)
                    if n < mn: continue
                    k = sum(hit(s) for s in X)
                    if k / n < rate: continue
                    exp = sum(bb[base(s)][0] / bb[base(s)][1] for s in X) / n
                    if k / n - exp < lift or tail(k, n, min(.999, exp)) > PMAX: continue
                    R = [s for s in X if s['G']['id'] in last]
                    cand.append(((wilson(k, n) - exp) - .02 * r, oname, v, X, k, exp, sum(hit(s) for s in R), len(R), hit, (tuple(D), oname)))
    cand.sort(key=lambda c: -c[0]); out = []
    for c in cand:
        ids = {id(s) for s in c[3]}
        if any(o[2] == c[2] or o[1] == c[1] and len(ids & {id(s) for s in o[3]}) / min(len(ids), len(o[3])) > .5 for o in out): continue
        out.append(c)
        if len(out) == keep: break
    return out

# ---------------------------------------------------------------- drawings
def formation_svg(X):
    """the most typical snap of this look, turned so strength is to the right; letters are the spots"""
    def norm(s):
        r = {}
        for o in s['P']['O']:
            k = s['let'].get(o[0]) or ('QB' if o[1] == 'QB' else 'OL' + o[1] if o[1] in ('LT', 'LG', 'C', 'RG', 'RT') else None)
            if k: r[k] = (o[2] * s['st'], o[3])
        return r
    N = [norm(s) for s in X]; keys = C(tuple(sorted(r)) for r in N).most_common(1)[0][0]; N = [r for r in N if tuple(sorted(r)) == keys]
    far = lambda a, b: sum(min(12, abs(a[k][0] - b[k][0])) + abs(a[k][1] - b[k][1]) for k in keys)
    m = min(N[:120], key=lambda a: sum(far(a, b) for b in N[:120])); sc = 104 / max(24, max(abs(v[0]) for v in m.values())); pts = {}
    for k, (x, d) in m.items():
        a = abs(x); pts[k] = [120 + (1 if x > 0 else -1) * (a * 9 if k.startswith('OL') or a < 3 else 27 + (a - 3) * (104 - 27) / max(21, 104 / sc - 3)), 20 + d * 5.4]
    sk = sorted([k for k in pts if not k.startswith('OL') and k != 'QB'], key=lambda k: abs(pts[k][0] - 120)); placed = [pts[k] for k in pts if k.startswith('OL') or k == 'QB']
    for k in sk:
        q = pts[k]; s = 1 if q[0] >= 120 else -1
        for _ in range(40):
            if all(math.hypot(q[0] - w[0], q[1] - w[1]) >= 15.5 for w in placed): break
            if q[1] > 34 and abs(q[0] - 120) < 3: q[1] += 1.5
            else: q[0] += 1.5 * s
        q[1] = min(q[1], 62); placed.append(q)
    o = ['<svg viewBox="0 0 240 72" class="fm"><line x1="4" x2="236" y1="12" y2="12"/>']
    for k, (cx, cy) in pts.items():
        if k == 'OLC': o.append(f'<rect x="{cx - 4.5:.0f}" y="{cy - 4.5:.0f}" width="9" height="9"/>')
        elif k.startswith('OL'): o.append(f'<circle cx="{cx:.0f}" cy="{cy:.0f}" r="4.3"/>')
        else: o.append(f'<circle cx="{cx:.0f}" cy="{cy:.0f}" r="7.5" class="sk"/><text x="{cx:.0f}" y="{cy + 3:.0f}"{" style=font-size:7.5px" if len(k) > 1 else ""}>{esc(k)}</text>')
    return ''.join(o) + '</svg>'
def lineup_svg(L, bk, hurt):
    """who stands where on defense: a typical recent snap of the most common package against 11 personnel"""
    pk = C(s['P'].get('pk') for s in L if s['pers'] == '11').most_common(1)
    X = [s for s in L if s['pers'] == '11' and pk and s['P'].get('pk') == pk[0][0] and len(s['P']['D']) == 11 and s['zone'][:3] in ('Own', 'Mid')]
    if len(X) < 5: return ''
    use = C(d[0] for s in X for d in s['P']['D']); s = max(X, key=lambda s: sum(use[d[0]] for d in s['P']['D'])); o = ['<svg viewBox="0 0 720 230" class="fm lu"><line x1="10" x2="710" y1="212" y2="212"/>']; put = []
    for n, lab, x, d, *_ in sorted(s['P']['D'], key=lambda d: d[3]):
        cx, cy = 360 + (x * 24 if abs(x) < 6 else (1 if x > 0 else -1) * (144 + (abs(x) - 6) * 10)), 186 - min(d, 14) * 11.6
        while any(abs(cx - a) < 66 and abs(cy - b) < 31 for a, b in put): cx += 6 if cx >= 360 else -6
        cx = max(34, min(686, cx)); put.append((cx, cy)); nm = str(bk.names.get(('D', n), '')); h = hurt.get(re.sub(r'\W', '', nm.lower()))
        o.append(f'<circle cx="{cx:.0f}" cy="{cy - 6:.0f}" r="10" class="sk{" ht" if h else ""}"/><text x="{cx:.0f}" y="{cy - 2:.0f}" style="font-size:10px">{jn(n)}</text><text x="{cx:.0f}" y="{cy + 14:.0f}" style="font-size:10px;font-weight:400">{esc(re.sub(" (Jr.?|Sr.?|I+|IV|V)$", "", nm).split(" ")[-1] if nm else "")}</text>')
    return f'<h3>Who stands where: {esc(str(pk[0][0]).lower())} package vs 11 personnel, last four games</h3>' + ''.join(o) + '</svg><p class="nt">One actual snap with their most-used group. Red ring = on the injury list.</p>'
def holes_svg(R):
    h = {g: [s for s in R if s['P'].get('poa') == g] for g in GAPS}; mx = max([len(v) for v in h.values()] + [1]); T = sum(len(v) for v in h.values()) or 1
    nm = ['Outside', 'C gap', 'B gap', 'A gap', 'A gap', 'B gap', 'C gap', 'Outside']; o = ['<svg viewBox="0 0 640 190" class="hs">']
    for i, g in enumerate(GAPS):
        X = h[g]; x = 24 + i * 76; bh = 72 * len(X) / mx
        y = st.mean(s['y'] for s in X) if X else 0
        o.append(f'<rect x="{x}" y="{116 - bh:.0f}" width="60" height="{bh:.0f}" class="{"b1" if len(X) == mx else "b0"}"/><text x="{x + 30}" y="{110 - bh:.0f}" class="n">{len(X)} · {ps(len(X), T)}</text>'
                 f'<text x="{x + 30}" y="164">{nm[i]}</text><text x="{x + 30}" y="180" class="m">{y:.1f} · {ps(sum(s["ok"] for s in X), len(X))}</text>')
    for i, x in enumerate((168, 244, 320, 396, 472)):
        o.append(f'<rect x="{x - 7}" y="124" width="14" height="14" class="ol"/>' if i == 2 else f'<circle cx="{x}" cy="131" r="8" class="ol"/>')
    return ''.join(o) + '<text x="60" y="12" class="m">LEFT</text><text x="580" y="12" class="m">RIGHT</text></svg>'
def targets_svg(T):
    o = ['<svg viewBox="0 0 640 236" class="tg">']; rows = [(20, 99, '20+ yards'), (10, 20, '10-19 yards'), (0, 10, '0-9 yards'), (-99, 0, 'Behind the line')]; n = len(T) or 1
    cell = {}
    for s in T:
        c = min(2, int(s['P']['pw'] / 17.78)); r = next(i for i, (a, b, _) in enumerate(rows) if a <= s['P']['pd'] < b); cell.setdefault((r, c), []).append(s)
    mx = max([len(v) for v in cell.values()] + [1])
    for r, (_, _, t) in enumerate(rows):
        o.append(f'<text x="92" y="{48 + r * 54}" class="rl">{t}</text>')
        for c in range(3):
            X = cell.get((r, c), []); cp = sum(s['P'].get('pr') == 'COMPLETE' for s in X); it = sum(s['P'].get('pr') == 'INTERCEPTION' for s in X); yd = sum(s['y'] for s in X if s['P'].get('pr') == 'COMPLETE')
            x, y = 104 + c * 178, 18 + r * 54
            o.append(f'<rect x="{x}" y="{y}" width="174" height="50" style="fill-opacity:{.05 + .5 * len(X) / mx:.2f}"/><text x="{x + 87}" y="{y + 21}" class="n">{cp}/{len(X)}, {yd:.0f} yds{f", {it} INT" if it else ""}</text><text x="{x + 87}" y="{y + 39}" class="m">{ps(len(X), n)} of throws{f" · {yd / len(X):.1f} per throw" if X else ""}</text>')
    for c, t in enumerate(('LEFT THIRD', 'MIDDLE THIRD', 'RIGHT THIRD')): o.append(f'<text x="{191 + c * 178}" y="12" class="m">{t}</text>')
    return ''.join(o) + '</svg>'

# ---------------------------------------------------------------- the book
class Book:
    def __init__(s, me, opp, g, S, D):
        s.me, s.opp, s.g, s.D = me, opp, g, D; s.pages = []; s.off, s.de = S['off'][opp], S['de'][opp]; s.mo, s.md = S['off'][me], S['de'][me]; s.S = S
        ids = sorted({(x['date'], x['G']['id']) for x in s.off + s.de}); s.ngames = len(ids); s.last = {i for _, i in ids[-4:]}
        s.names = {}
        for x in s.off + s.de:
            for k, v in x['G']['names'].items():
                a, t, n = k.split('|')
                if t == opp: s.names[(a, n)] = v
    def nm(s, side, n): v = s.names.get((side, n)); return f'#{jn(n)}' + (f' {esc(v)}' if v else '')
    def page(s, title, body, sub=''): s.pages.append((title, sub, body))
    def rank(s, key, side, rev=True):
        v = s.S['m'][side]; o = sorted(v, key=lambda t: -v[t][key] if rev else v[t][key]); return o.index(s.opp) + 1
    def build(s):
        s.cover(); s.people(); s.offense1(); s.formations(); s.situations(); s.runs(); s.passes(); s.tells(); s.defense1(); s.pressure(); s.money(); s.callsheet()
        n = len(s.pages); col = s.D['color'].get(s.opp, '#333333'); out = []
        for i, (t, sub, b) in enumerate(s.pages):
            out.append(f'<section class="pg" id="p{i}"><div class="hd" style="--c:{col}"><b>{esc(s.opp)}</b><span>{esc(t)}</span><i>{esc(s.me)} staff</i></div>{f"<p class=sub>{sub}</p>" if sub else ""}{b}<div class="ft"><span>{esc(s.opp)} scouting report · {esc(s.when)}</span><span>Staff use only</span><span>{i + 1} / {n}</span></div></section>')
        idx = ''.join(f'<a href="#p{i}">{i + 1}. {esc(t)}</a>' for i, (t, _, _) in enumerate(s.pages))
        return f'<nav class="toc">{idx}</nav>' + ''.join(out)
    # ---- 1
    def cover(s):
        g, T = s.g, s.D['teams'][s.opp]; s.when = datetime.strptime(g['date'], '%Y-%m-%d').strftime('%B %-d, %Y'); src = (g.get('source') or '').split(';')
        bowl = next((x.strip() for x in reversed(src) if 'Bowl' in x or 'CFP' in x or 'Quarterfinal' in x), ''); bowl = re.sub(r'schedule fb.*', '', bowl).strip(' ,')
        res = []
        for r in s.D['sched']:
            if s.opp not in (r['away'], r['home']) or not r['away_pts']: continue
            h = r['home'] == s.opp; o = r['away'] if h else r['home']; a, b = (r['home_pts'], r['away_pts']) if h else (r['away_pts'], r['home_pts'])
            X = [x for x in s.off if x['de'] == o]; Y = [x for x in s.de if x['off'] == o]
            yp = lambda L: f"{st.mean(x['y'] for x in L):.1f}" if L else '–'
            res.append([('vs ' if h or r['neutral'] == '1' else 'at ') + esc(o), f"<b>{'W' if int(a) > int(b) else 'L'}</b> {a}-{b}", ps(sum(x['run'] for x in X), len(X)), yp(X), yp(Y)])
        m = s.S['m']; o, d = m['off'][s.opp], m['de'][s.opp]; N = len(m['off'])
        rk = lambda key, side, rev=True: f'{s.rank(key, side, rev)} of {N}'
        num = table(['Offense', '', 'Rank*', 'Defense', '', 'Rank*'], [
            ['Yards per play', f"{o['ypp']:.1f}", rk('ypp', 'off'), 'Yards per play allowed', f"{d['ypp']:.1f}", rk('ypp', 'de', False)],
            ['Efficiency', f"{o['eff']:.0f}%", rk('eff', 'off'), 'Efficiency allowed', f"{d['eff']:.0f}%", rk('eff', 'de', False)],
            ['Yards per run', f"{o['ypr']:.1f}", rk('ypr', 'off'), 'Yards per run allowed', f"{d['ypr']:.1f}", rk('ypr', 'de', False)],
            ['Yards per dropback', f"{o['ypd']:.1f}", rk('ypd', 'off'), 'Yards per dropback allowed', f"{d['ypd']:.1f}", rk('ypd', 'de', False)],
            ['Explosive plays', f"{o['exp']:.0f}%", rk('exp', 'off'), 'Explosives allowed', f"{d['exp']:.0f}%", rk('exp', 'de', False)],
            ['3rd/4th down', f"{o['third']:.0f}%", rk('third', 'off'), '3rd/4th down allowed', f"{d['third']:.0f}%", rk('third', 'de', False)],
            ['Pressured on dropbacks', f"{o['pres']:.0f}%", rk('pres', 'off', False), 'Pressure rate', f"{d['pres']:.0f}%", rk('pres', 'de')]], 'nums')
        s.keys()
        b = (f'<div class="ttl"><div>SCOUTING REPORT</div><h1>{esc(s.opp)}</h1><p>{esc(T["record"])} · {esc(T["head_coach"] if s.opp not in s.D["hc"] else s.D["hc"][s.opp])}</p></div>'
             f'<p class="gm"><b>{esc(s.me)} vs {esc(s.opp)}</b> · {esc(bowl)} · {esc(s.when)}, {esc(re.sub("^[A-Z][a-z]+ ", "", g["kickoff"]))}</p>'
             f'<div class="two"><div><h3>Keys on defense: stop their offense</h3><ol>{"".join(f"<li>{k}</li>" for k in s.kd)}</ol></div><div><h3>Keys on offense: attack their defense</h3><ol>{"".join(f"<li>{k}</li>" for k in s.ko)}</ol></div></div>'
             f'<h3>By the numbers</h3>{num}<h3>Results</h3>{table(["Opponent", "Result", "Run %", "Yds/play", "Allowed"], res, "tight")}'
             f'<p class="nt">*Among the {N} teams with a game left, all games charted. Efficient = 50% of the yards needed on 1st down, 70% on 2nd, all of them on 3rd and 4th. Explosive = 12+ yard run or 16+ yard pass.</p>')
        s.page('Overview and keys', b)
    def keys(s):
        O, D = s.off, s.de; R = [x for x in O if x['run']]; Pp = [x for x in O if not x['run']]; early = [x for x in O if (x['P'].get('dn') or 1) <= 2]
        c = C(x['call'] for x in R if x['call'] not in ('Other run', 'QB sneak')); k = [f"Expect <b>{ps(sum(x['run'] for x in early), len(early))} run on 1st and 2nd down</b>, mostly from {lst(C(x['pers'] for x in O))} personnel."]
        if c: a, n = c.most_common(1)[0]; X = [x for x in R if x['call'] == a]; k.append(f"<b>Fit {esc(a.lower())} first</b>: {n} calls, {st.mean(x['y'] for x in X):.1f} yards, {eff(X)}% efficient.")
        tg = C(x['P']['tg'] for x in Pp if x['P'].get('tg'))
        if tg: n, v = tg.most_common(1)[0]; X = [x for x in Pp if x['P'].get('tg') == n]; k.append(f"<b>Know where {s.nm('O', n)} is</b>: {v} targets ({ps(v, sum(tg.values()))}), most often at {top(C(x['let'].get(n, '')[:1] for x in X), 2)}.")
        pr, cl = [x for x in Pp if x['P'].get('pres')], [x for x in Pp if not x['P'].get('pres')]
        if pr and cl: k.append(f"<b>Get to the quarterback</b>: {st.mean(x['y'] for x in pr):.1f} yards per dropback under pressure, {st.mean(x['y'] for x in cl):.1f} when clean.")
        s.kd = k
        Dp = [x for x in D if not x['run']]; cv = C(x['cov'] for x in Dp); k = [f"Base answer is <b>{lst(cv)}</b>; man coverage {ps(sum(x['cov'] in MAN for x in Dp), sum(bool(x['cov']) for x in Dp))} of dropbacks."]
        m3 = [x for x in Dp if x['dd'] in ('3rd/4th & long', '3rd/4th & med')]; k.append(f"They <b>blitz {ps(sum(bool(x['P'].get('bl')) for x in Dp), len(Dp))}</b> of dropbacks and {ps(sum(bool(x['P'].get('bl')) for x in m3), len(m3))} on 3rd/4th & 3 or more.")
        A = s.S['avg']; w = []
        for a in {x['call'] for x in D}:
            X = [x for x in D if x['call'] == a]
            if len(X) >= 20 and a in A and a not in NO + ('Scramble', 'QB sneak', 'QB Sneak', 'Other run'): w.append((eff(X) - A[a], a, X))
        w.sort(key=lambda t: t[0], reverse=True); s.weak = w
        if w and w[0][0] > 0: k.append('<b>Attack with ' + ' and '.join(f"{esc(nice(a))}</b> ({eff(X)}% efficient against them, average {A[a]:.0f}%)" + ('<b>' if i == 0 and len([z for z in w[:2] if z[0] > 0]) > 1 else '') for i, (_, a, X) in enumerate([z for z in w[:2] if z[0] > 0])) + '.')
        if w and w[-1][0] < 0: k.append(f"<b>Stay away from {esc(nice(w[-1][1]))}</b>: only {eff(w[-1][2])}% efficient (average {A[w[-1][1]]:.0f}%).")
        pn = C(p[0] for x in Dp for p in x['P'].get('prd') or [])
        if pn: n, v = pn.most_common(1)[0]; k.append(f"<b>Account for {s.nm('D', n)}</b>: {v} pressures, their most.")
        s.ko = k
    # ---- 2
    def people(s):
        dc = [r for r in s.D['depth'] if r['team'] == s.opp]; inj = {(re.sub(r'\W', '', r['player'].lower())): r for r in s.D['inj'] if r['team'] == s.opp}
        use = C(o[0] for x in s.off for o in x['P']['O']); usd = C(o[0] for x in s.de for o in x['P']['D']); nO, nD = len(s.off), len(s.de)
        def tb(side, title):
            rows = []
            for r in dc:
                if r['side'] != side or not r['starter']: continue
                def pl(n, num, cl):
                    if not n: return '–'
                    i = inj.get(re.sub(r'\W', '', n.lower())); return f'#{esc(num)} {esc(n)} <small>{esc(cl)}</small>' + (f' <em>{esc(i["status"].upper())}</em>' if i and i['status'] != 'Probable' else '')
                u = (use if side == 'O' else usd); z = (('D' if side == 'D' else '') + r['s_num'].zfill(2)); rows.append([f"<b>{esc(r['pos'])}</b>", pl(r['starter'], r['s_num'], r['s_class']), ps(u.get(z, 0), nO if side == 'O' else nD) if z in u else '–', pl(r['backup'], r['b_num'], r['b_class'])])
            return f'<h3>{title}</h3>' + table(['Pos', 'Starter', 'Snaps', 'Backup'], rows, 'tight')
        out = [r for r in s.D['inj'] if r['team'] == s.opp and r['status'] != 'Probable']; out.sort(key=lambda r: (r['starter'] != '1', r['status']))
        upd = dc[0]['updated'] if dc else ''
        s.page('Personnel', f'<div class="two">{"".join(f"<div>{tb(a, b)}</div>" for a, b in (("O", "Offense"), ("D", "Defense")))}</div><h3>Availability</h3><p class="av">' + ('; '.join(('<b>' if r['starter'] == '1' else '') + f"{esc(r['player'])} ({esc(r['pos'])}) {esc(r['status'].lower())}" + ('</b>' if r['starter'] == '1' else '') for r in out[:30]) or 'Nobody listed') + '.</p>' + lineup_svg([x for x in s.de if x['G']['id'] in s.last], s, {k: 1 for k, v in inj.items() if v['status'] != 'Probable'}), f'Depth chart from Ourlads, updated {esc(upd)}. Bold in the availability list = starter. Snaps = share of all charted snaps this season.')
        Pp = [x for x in s.off if not x['run']]; rows = []
        tg = C(x['P']['tg'] for x in Pp if x['P'].get('tg'))
        for n, v in tg.most_common(8):
            X = [x for x in Pp if x['P'].get('tg') == n]; c = [x for x in X if x['P'].get('pr') == 'COMPLETE']; dp = [x['P']['pd'] for x in X if x['P'].get('pd') is not None]
            rows.append([s.nm('O', n), v, ps(v, sum(tg.values())), len(c), f"{sum(x['y'] for x in c):.0f}", f'{st.mean(dp):.1f}' if dp else '–', top(C(x['let'].get(n, '')[:1] for x in X), 3), clips([x for x in c if x['exp']] or c)])
        b = '<h3>Pass catchers</h3>' + table(['Player', 'Targets', 'Share', 'Catches', 'Yards', 'Avg depth', 'Lines up at', 'Film'], rows)
        R = [x for x in s.off if x['run'] and x['P'].get('bc')]; rows = []
        for n, v in C(x['P']['bc'] for x in R).most_common(5):
            X = [x for x in R if x['P']['bc'] == n]; rows.append([s.nm('O', n), v, f"{st.mean(x['y'] for x in X):.1f}", f'{eff(X)}%', ps(sum(x['exp'] for x in X), v), top(C(x['call'] for x in X), 2), clips([x for x in X if x['exp']] or X)])
        b += '<h3>Ball carriers</h3>' + table(['Player', 'Runs', 'Avg', 'Efficient', 'Explosive', 'Top runs', 'Film'], rows)
        rows = []
        for n, v in C(x['P']['qb'] for x in Pp if x['P'].get('qb')).most_common(3):
            X = [x for x in Pp if x['P'].get('qb') == n]
            if v < 15: continue
            A = [x for x in X if x['P'].get('pr') in ('COMPLETE', 'INCOMPLETE', 'INTERCEPTION', 'THROWN AWAY', 'BATTED PASS', 'HIT AS THREW')]; tt = [x['P']['tt'] for x in A if x['P'].get('tt')]
            rows.append([s.nm('O', n), v, f"{sum(x['P'].get('pr') == 'COMPLETE' for x in A)}/{len(A)}", f"{st.mean(x['y'] for x in X):.1f}", sum(x['P'].get('pr') == 'INTERCEPTION' for x in A), ps(sum(bool(x['P'].get('pres')) for x in X), v), ps(sum(bool(x['P'].get('sk')) for x in X), v), ps(sum(x['P'].get('pr') == 'RUN' for x in X), v), f'{st.mean(tt):.2f}s' if tt else '–'])
        b += '<h3>Quarterbacks</h3>' + table(['Player', 'Dropbacks', 'Comp/att', 'Yds/dropback', 'INT', 'Pressured', 'Sacked', 'Scrambles', 'Time to throw'], rows)
        d = s.de; Dp = [x for x in d if not x['run']]; pn = C(p[0] for x in Dp for p in x['P'].get('prd') or []); tk = C(x['P']['tk'] for x in d if x['P'].get('tk')); ru = C(n for x in Dp for n in x['P'].get('ru') or [])
        cvr = C(x['P']['c1'] for x in Dp if x['P'].get('c1') and x['P'].get('tg'))
        b += '<div class="two"><div><h3>Pass rushers</h3>' + table(['Player', 'Rushes', 'Pressures', 'Rate'], [[s.nm('D', n), ru[n], v, ps(v, ru[n])] for n, v in pn.most_common(6)]) + '</div><div><h3>Coverage, by who was thrown at</h3>'
        rows = []
        for n, v in cvr.most_common(6): X = [x for x in Dp if x['P'].get('c1') == n and x['P'].get('tg')]; rows.append([s.nm('D', n), v, sum(x['P'].get('pr') == 'COMPLETE' for x in X), f"{sum(x['y'] for x in X if x['P'].get('pr') == 'COMPLETE'):.0f}", sum(bool(x['P'].get('it')) for x in X)])
        s.page('Players to know', b + table(['Player', 'Targets', 'Catches', 'Yards', 'INT'], rows) + f'</div></div><p><b>Most tackles:</b> {"; ".join(f"{s.nm("D", n)} {v}" for n, v in tk.most_common(6))}.</p>')
    # ---- offense
    def offense1(s):
        O = s.off; n = len(O); L4 = [x for x in O if x['G']['id'] in s.last]; rows = []
        for p, v in C(x['pers'] for x in O).most_common(5):
            X = [x for x in O if x['pers'] == p]; r = pc(sum(x['run'] for x in X), v); f = C(x['fam'] for x in X)
            rows.append([f'<b>{esc(p)}</b>', v, ps(v, n), ps(sum(x['pers'] == p for x in L4), len(L4)), hl(r, f'{r}%'), hl(100 - r, f'{100 - r}%')] + [ps(f[k], v) for k in FAMS[:4]] + [f'{eff(X)}%'])
        b = '<h3>Personnel, and how they line it up</h3>' + table(['Group', 'Plays', 'Use', 'Last 4', 'Run', 'Pass', '2x2', '3x1', 'Empty', 'Two-back', 'Efficient'], rows)
        rows = []
        for k in ('Gun strong', 'Gun weak', 'Pistol', 'Gun split', 'Gun two-back', 'Under center', 'Empty'):
            X = [x for x in O if x['bk'] == k]
            if len(X) < 8: continue
            R = [x for x in X if x['run']]; r = pc(len(R), len(X)); sd = [x for x in R if x['dir']]; stg = pc(sum(x['dir'] == x['st'] for x in sd), len(sd)); bs = [x for x in sd if x['bside']]
            rows.append([f'<b>{k}</b>', len(X), ps(len(X), n), hl(r, f'{r}%'), hl(100 - r, f'{100 - r}%'), hl(stg, f'{stg}%') if len(sd) >= 8 else '–', hl(100 - stg, f'{100 - stg}%') if len(sd) >= 8 else '–', ps(sum(x['dir'] != x['bside'] for x in bs), len(bs)) if len(bs) >= 8 else '–', top(C(x['call'] for x in R if x['call'] != 'Other run'), 1), clips(X)])
        b += '<h3>Backfield set</h3>' + table(['Set', 'Plays', 'Use', 'Run', 'Pass', 'Runs strong', 'Runs weak', 'Runs away from back', 'Top run', 'Film'], rows)
        rows = []
        for t, F in (('Runs', [x for x in O if x['run'] and x['dir'] and x['field']]), ('Throws', [x for x in O if not x['run'] and x['field'] and x['P'].get('pw') is not None])):
            g = {'Field': [], 'Middle': [], 'Boundary': []}
            for x in F:
                if t == 'Runs': g['Field' if x['dir'] == x['field'] else 'Boundary'].append(x)
                else: z = min(2, int(x['P']['pw'] / 17.78)); g['Middle' if z == 1 else 'Field' if (z == 2) == (x['field'] > 0) else 'Boundary'].append(x)
            for k, X in g.items():
                if X: v = pc(len(X), len(F)); rows.append([f'<b>{t} to the {k.lower()}</b>', len(X), hl(v, f'{v}%'), f"{st.mean(x['y'] for x in X):.1f}", f'{eff(X)}%', top(C(x['call'] for x in X), 2), clips([x for x in X if x['ok']] or X)])
        b += '<h3>Field and boundary (ball on a hash)</h3>' + table(['Where', 'Plays', 'Share', 'Avg yards', 'Efficient', 'What it is', 'Film'], rows)
        M = [x for x in O if x['mot']]; rows = []
        for k, v in C(x['mot'] for x in M).most_common(7):
            X = [x for x in M if x['mot'] == k]
            if v < 8: continue
            r = pc(sum(x['run'] for x in X), v); rows.append([f'<b>{esc(k)}</b>', v, hl(r, f'{r}%'), hl(100 - r, f'{100 - r}%'), top(C(x['fam'] for x in X), 2), top(C(x['call'] for x in X), 2), f'{eff(X)}%', clips(X)])
        b += f'<h3>Motion ({ps(len(M), n)} of snaps)</h3>' + table(['Motion', 'Plays', 'Run', 'Pass', 'From', 'Top calls', 'Efficient', 'Film'], rows) + '<p class="nt">Letter = the spot that moves. IN = toward the ball, OUT = away, AC = across the formation, BACK = into the backfield, SHIFT = the back changes sides.</p>'
        s.page('Offense: how they line up', b, 'Personnel is backs then tight ends (11 = one back, one tight end). Strength is the tight end side, then the side with more receivers, then the field. <mark>Shaded</mark> = 70% or more.')
    def formations(s):
        O = s.off; c = C((x['fam'], x['bk'], x['pers']) for x in O if x['fam'] != 'Other').most_common(8); cards = []
        for (f, b, p), v in c:
            X = [x for x in O if (x['fam'], x['bk'], x['pers']) == (f, b, p)]; R = [x for x in X if x['run']]; Q = [x for x in X if not x['run']]; r = pc(len(R), v); lt = C(x['let'].get(x['P'].get('tg'), '')[:1] for x in Q if x['P'].get('tg'))
            sd = [x for x in R if x['dir']]
            cards.append(f'<div class="fc"><h4>{esc(p)} personnel · {esc(f) if b != f else ""} {esc(b)}</h4>{formation_svg(X)}<p><b>{v} plays</b> ({ps(v, len(O))}) · <span class="{"hi" if r >= 70 else ""}">run {r}%</span> · <span class="{"hi" if r <= 30 else ""}">pass {100 - r}%</span> · {eff(X)}% efficient</p>'
                         f'<p><b>Runs:</b> {top(C(x["call"] for x in R if x["call"] != "Other run"), 3)}{f"; {ps(sum(x["dir"] == x["st"] for x in sd), len(sd))} to strength" if len(sd) >= 6 else ""}</p><p><b>Passes:</b> {top(C(x["call"] for x in Q if x["call"] not in NO), 2)}</p><p><b>Ball goes to:</b> {top(lt, 4)} {clips(X)}</p></div>')
        s.page('Offense: top formations', f'<div class="fg">{"".join(cards)}</div>', 'Drawn from where players usually stand, with strength to the right. X and Z are the outside receivers (Z to strength), S and W the inside receivers, Y and U the tight ends, H and F the backs.')
    def sits(s, L, keys, k, names=None):
        rows = []
        for d in keys:
            X = [x for x in L if x[k] == d]
            if len(X) < 5: continue
            r = pc(sum(x['run'] for x in X), len(X)); R = [x for x in X if x['run']]; Q = [x for x in X if not x['run']]
            rows.append([f'<b>{esc((names or {}).get(d, d))}</b>', len(X), hl(r, f'{r}%'), hl(100 - r, f'{100 - r}%'), top(C(x['pers'] for x in X), 2), top(C(x['call'] for x in R if x['call'] != 'Other run'), 1), top(C(x['call'] for x in Q if x['call'] not in NO), 1), f"{st.mean(x['y'] for x in X):.1f}", f'{eff(X)}%', clips(X)])
        return table(['Situation', 'Plays', 'Run', 'Pass', 'Personnel', 'Top run', 'Top pass', 'Yards', 'Efficient', 'Film'], rows)
    def situations(s):
        O = s.off; b = '<h3>Down and distance</h3>' + s.sits(O, DDS, 'dd', DDT) + '<h3>Field zone</h3>' + s.sits(O, ZONES, 'zone')
        h = [dict(x, hh={'L': 'Left hash', 'R': 'Right hash', 'C': 'Middle'}[x['P'].get('h', 'C')]) for x in O]; b += '<h3>Ball spot</h3>' + s.sits(h, ['Left hash', 'Middle', 'Right hash'], 'hh')
        sc = [dict(x, sc='Ahead by 9 or more' if x['P'].get('sd', 0) >= 9 else 'Behind by 9 or more' if x['P'].get('sd', 0) <= -9 else 'Within one score') for x in O]; b += '<h3>Score</h3>' + s.sits(sc, ['Ahead by 9 or more', 'Within one score', 'Behind by 9 or more'], 'sc')
        s.page('Offense: situations', b, '<mark>Shaded</mark> = 70% or more. Top run and top pass show the most common call and its share of runs or passes in that spot.')
    def runs(s):
        R = [x for x in s.off if x['run']]; rows = []; A = s.S['avg']
        for c, v in C(x['call'] for x in R).most_common(9):
            X = [x for x in R if x['call'] == c]; d = [x for x in X if x['dir']]
            if v < 5: continue
            rows.append([f'<b>{esc(c)}</b>', v, ps(v, len(R)), f"{st.mean(x['y'] for x in X):.1f}", f'{eff(X)}%', f'{A[c]:.0f}%' if c in A else '–', ps(sum(x['exp'] for x in X), v), ps(sum(x['dir'] == x['st'] for x in d), len(d)), top(C(x['bk'] for x in X), 1), clips([x for x in X if x['ok']] or X)])
        rp = [x for x in R if x['P'].get('rpo')]; bx = []
        for t, f in (('6 or fewer', lambda b: b <= 6), ('7', lambda b: b == 7), ('8 or more', lambda b: b >= 8)):
            X = [x for x in R if x['P'].get('box') and f(x['P']['box'])]
            if X: bx.append([f'<b>{t} in the box</b>', len(X), f"{st.mean(x['y'] for x in X):.1f}", f'{eff(X)}%', ps(sum(x['exp'] for x in X), len(X))])
        big = sorted(R, key=lambda x: -x['y'])[:8]
        s.page('Offense: run game', f'<h3>Where they run ({len(R)} runs)</h3>{holes_svg(R)}<p class="nt">Above each bar: runs and share. Below: average yards and efficiency.</p><h3>Run concepts</h3>' + table(['Concept', 'Runs', 'Share', 'Avg', 'Efficient', 'Avg team', 'Explosive', 'To strength', 'Usual set', 'Film'], rows) + '<h3>Against the box</h3>' + table(['Look', 'Runs', 'Avg', 'Efficient', 'Explosive'], bx) + f'<p>{ps(len(rp), len(R))} of their runs are handoffs on a run-pass option.</p><h3>Longest runs</h3><p>' + ' '.join(clip(x, f"{x['y']:.0f} yds, {x['call'].lower()} vs {x['de']}") for x in big) + '</p>')
    def passes(s):
        Q = [x for x in s.off if not x['run']]; T = [x for x in Q if x['P'].get('pd') is not None and x['P'].get('pw') is not None]; A = s.S['avg']; rows = []
        for c, v in C(x['call'] for x in Q if x['call'] not in NO).most_common(9):
            X = [x for x in Q if x['call'] == c]
            if v >= 5: rows.append([f'<b>{esc(c)}</b>', v, ps(v, len(Q)), f"{st.mean(x['y'] for x in X):.1f}", f'{eff(X)}%', f'{A[c]:.0f}%' if c in A else '–', ps(sum(x['exp'] for x in X), v), top(C(x['let'].get(x['P'].get('tg'), '')[:1] for x in X), 3), clips([x for x in X if x['ok']] or X)])
        b = f'<h3>Where they throw ({len(T)} throws with a target)</h3>{targets_svg(T)}<h3>Pass types</h3>' + table(['Type', 'Plays', 'Share', 'Avg', 'Efficient', 'Avg team', 'Explosive', 'Goes to', 'Film'], rows)
        rows = []
        for t, X in (('4 or fewer rushers', [x for x in Q if 0 < len(x['P'].get('ru') or []) <= 4]), ('5 or more rushers', [x for x in Q if len(x['P'].get('ru') or []) >= 5]), ('Clean pocket', [x for x in Q if not x['P'].get('pres')]), ('Under pressure', [x for x in Q if x['P'].get('pres')]), ('Against man', [x for x in Q if x['cov'] in MAN]), ('Against zone', [x for x in Q if x['cov'] and x['cov'] not in MAN])):
            if len(X) >= 5: a = [x for x in X if x['P'].get('pr') in ('COMPLETE', 'INCOMPLETE', 'INTERCEPTION', 'BATTED PASS', 'HIT AS THREW', 'THROWN AWAY')]; rows.append([f'<b>{t}</b>', len(X), ps(sum(x['P'].get('pr') == 'COMPLETE' for x in a), len(a)), f"{st.mean(x['y'] for x in X):.1f}", f'{eff(X)}%', ps(sum(bool(x['P'].get('sk')) for x in X), len(X)), sum(x['P'].get('pr') == 'INTERCEPTION' for x in X)])
        b += '<h3>What bothers them</h3>' + table(['Look', 'Dropbacks', 'Completion', 'Yards', 'Efficient', 'Sacked', 'INT'], rows)
        rows = []
        for f in FAMS[:4]:
            X = [x for x in Q if x['fam'] == f and x['P'].get('tg')]; l = C(x['let'].get(x['P']['tg'], '')[:1] for x in X)
            if len(X) >= 10: rows.append([f'<b>{f}</b>', len(X)] + [hl(pc(l[k], len(X)), ps(l[k], len(X)), 35) for k in 'XZSWYUHF'])
        b += '<h3>Who gets the ball, by spot</h3>' + table(['Formation', 'Targets'] + list('XZSWYUHF'), rows) + '<p class="nt">Shaded here = 35% or more of the targets from that formation.</p>'
        s.page('Offense: pass game', b)
    # ---- tells
    def field(s, c, L, dims, outs, side):
        """the same look and outcome for the other teams"""
        D, on = c[-1]; key = (side, D, on); K = s.S['cache']
        if key not in K:
            _, use, hit = next(o for o in outs if o[0] == on); g = collections.defaultdict(C); K[key] = g
            for x in L:
                if use(x): v = tuple(dims[d](x) for d in D); g[v][(x[side], 1 if hit(x) else 0)] += 1
        g = K[key][c[2]]; k = sum(v for (t, h), v in g.items() if h and t != s.opp); n = sum(v for (t, h), v in g.items() if t != s.opp); return ps(k, n) if n >= 30 else '–'
    def tells(s):
        dims = {'pers': lambda x: x['pers'] + ' personnel' if x['pers'] != '?' else '', 'fam': lambda x: x['fam'] if x['fam'] != 'Other' and x['fam'] != 'Empty' else '', 'bk': lambda x: x['bk'].lower(), 'mot': lambda x: x['mot'] + ' motion' if x['mot'] else '',
                'dd': lambda x: DDT[x['dd']], 'zone': lambda x: 'in the red zone' if x['zone'][:3] in ('Red', 'Goa') else ''}
        base = lambda x: x['dd']; f = lambda x: x['run'] and x['dir'] and x['field']; g = lambda x: x['run'] and x['dir'] and x['bk'] != 'Empty'
        outs = [('RUN', lambda x: 1, lambda x: x['run']), ('PASS', lambda x: 1, lambda x: not x['run']), ('RUN TO THE FIELD', f, lambda x: x['dir'] == x['field']), ('RUN TO THE BOUNDARY', f, lambda x: x['dir'] != x['field']), ('RUN STRONG', g, lambda x: x['dir'] == x['st']), ('RUN WEAK', g, lambda x: x['dir'] != x['st'])]
        T = mine(s.off, dims, outs, base, s.last, keep=10); s.ot = T; oth = lambda T, L, dims, outs, side: [s.field(c, L, dims, outs, side) for c in T]; ov = oth(T, s.S['all'], dims, outs, 'off'); s.ov = ov
        def rows(T, ov, d=False): return [[f'<b>If</b> {esc(", ".join(v))}', f'<b>{esc(o)}</b>', f'<td class="hi">{round(100 * k / len(X))}% ({k} of {len(X)})</td>', f'{round(100 * e)}%', w, f'{rk} of {rn}' if rn else 'not seen', clips([x for x in X if h(x)], 3, d)] for (_, o, v, X, k, e, rk, rn, h, _k), w in zip(T, ov)]
        H = ['The look', 'Expect', 'How often', 'Normal', 'Other teams', 'Last 4 games', 'Film']
        b = '<h3>Their offense gives it away</h3>' + (table(H, rows(T, ov), 'tell') if T else '<p>No look passed the test. They are balanced out of everything they show.</p>')
        dd = {'fam': lambda x: 'offense in ' + x['fam'] if x['fam'] != 'Other' else '', 'dd': lambda x: DDT[x['dd']], 'pers': lambda x: 'offense in ' + x['pers'] + ' personnel' if x['pers'] != '?' else '', 'zone': lambda x: 'in the red zone' if x['zone'][:3] in ('Red', 'Goa') else '', 'pk': lambda x: str(x['P'].get('pk', '')).lower() + ' package' if x['P'].get('pk') not in (None, 'NICKEL') else '',
              'mug': lambda x: 'linebackers mugged up' if x['P'].get('mug') else '', 'ms': lambda x: {'O': 'two-high shown', 'C': 'one-high shown'}.get(x['P'].get('ms'), '')}
        ps_ = lambda x: not x['run']; cv = lambda x: not x['run'] and x['cov']
        outs = [('BLITZ', ps_, lambda x: bool(x['P'].get('bl'))), ('NO BLITZ', ps_, lambda x: not x['P'].get('bl')), ('MAN COVERAGE', cv, lambda x: x['cov'] in MAN), ('ZONE COVERAGE', cv, lambda x: x['cov'] not in MAN)] + [(c.upper(), cv, (lambda c: lambda x: x['cov'] == c)(c)) for c in ('Cover 1', 'Cover 2', 'Cover 3', 'Cover 4')]
        T = mine(s.de, dd, outs, lambda x: 1, s.last, keep=8); s.dtl = T; s.dov = oth(T, s.S['all'], dd, outs, 'de')
        b += '<h3>Their defense gives it away</h3>' + (table(H, rows(T, s.dov, True), 'tell') if T else '<p>No look passed the test. Their calls stay mixed.</p>')
        s.page('Tells: if you see this, expect that', b, 'A look makes the list only if the same thing follows at least 70% of the time over 10 or more snaps, and clearly more than they do it anyway ("Normal", which for the offense is matched to the same down and distance). "Other teams" is how often everyone else does the same thing from that look: if it is close, it is just football, not a tip. Check the last four games before trusting a small sample. The bar is set high enough that random play calling almost never clears it.')
    # ---- defense
    def dt(s, groups, first):
        rows = []
        for t, X in groups:
            Q = [x for x in X if not x['run']]; V = [x for x in Q if x['cov']]
            if len(X) < 8: continue
            c = C(x['cov'] for x in V); m = pc(sum(x['cov'] in MAN for x in V), len(V)); bz = pc(sum(bool(x['P'].get('bl')) for x in Q), len(Q)); bx = [x['P']['box'] for x in X if x['P'].get('box')]
            rows.append([f'<b>{esc(t)}</b>', len(X), f'{st.mean(bx):.1f}' if bx else '–'] + [hl(pc(c[k], len(V)), ps(c[k], len(V)), 40) if len(V) >= 5 else '–' for k in ('Cover 1', 'Cover 2', 'Cover 3', 'Cover 4', 'Cover 6', 'Cover 0')] + [hl(m, f'{m}%', 50) if len(V) >= 5 else '–', hl(bz, f'{bz}%', 50) if len(Q) >= 5 else '–', f'{eff(X)}%', clips(Q or X, 3, True)])
        return table([first, 'Plays', 'Box', 'Cov 1', 'Cov 2', 'Cov 3', 'Cov 4', 'Cov 6', 'Cov 0', 'Man', 'Blitz', 'Eff. allowed', 'Film'], rows)
    def defense1(s):
        D = s.de; n = len(D); fr = C(str(x['P'].get('fr', '')).replace(' FAMILY', '').title() for x in D); rows = []
        for f, v in fr.most_common(6):
            X = [x for x in D if str(x['P'].get('fr', '')).replace(' FAMILY', '').title() == f and f]
            if len(X) >= 8: r = [x for x in X if x['run']]; rows.append([f'<b>{esc(f)}</b>', len(X), ps(len(X), n), top(C(x['pers'] for x in X), 2), f"{st.mean(x['y'] for x in r):.1f}" if r else '–', f'{eff(r)}%' if r else '–', clips(X, 3, True)])
        b = f'<h3>Fronts and packages</h3><p>{top(C(str(x["P"].get("pk", "")).title() for x in D), 4)}</p>' + table(['Front', 'Plays', 'Use', 'Usually against', 'Yds/run', 'Run eff. allowed', 'Film'], rows)
        by = lambda k, ks, nm=None: [((nm or {}).get(v, v), [x for x in D if x[k] == v]) for v in ks]
        b += '<h3>By down and distance</h3>' + s.dt(by('dd', DDS, DDT), 'Situation') ; V = s.disg()
        s.page('Defense: fronts and coverage', b + V, SUB)
        b = '<h3>By formation</h3>' + s.dt(by('fam', FAMS[:4]), 'Offense in') + '<h3>By personnel</h3>' + s.dt(by('pers', [p for p, _ in C(x['pers'] for x in D).most_common(4)]), 'Personnel') + '<h3>By field zone</h3>' + s.dt(by('zone', ZONES), 'Ball at')
        s.page('Defense: answers to formations', b, SUB)
    def disg(s):
        D = s.de
        V = [x for x in D if not x['run'] and x['P'].get('ms') and x['P'].get('mp')]; two = [x for x in V if x['P']['ms'] == 'O']; one = [x for x in V if x['P']['ms'] == 'C']; r2 = [x for x in two if x['P']['mp'] == 'C']; r1 = [x for x in one if x['P']['mp'] == 'O']
        Q = [x for x in D if not x['run']]
        return f'<h3>Disguise</h3><p>They show two high safeties on {ps(len(two), len(V))} of dropbacks and <b>spin to one high {ps(len(r2), len(two))}</b> of those. From one high they get to two high {ps(len(r1), len(one))}. At least one corner is up in press on {ps(sum(bool(x["P"].get("prs")) for x in Q), len(Q))} of dropbacks. {clips(r2, 3, True)}</p>'
    def pressure(s):
        Q = [x for x in s.de if not x['run'] and x['P'].get('ru')]; rows = []
        for t, X in [(f'{k} rushers', [x for x in Q if len(x['P']['ru']) == k]) for k in (3, 4, 5)] + [('6 or more', [x for x in Q if len(x['P']['ru']) >= 6]), ('With a stunt', [x for x in Q if x['P'].get('stn')]), ('Linebackers mugged up', [x for x in Q if x['P'].get('mug')])]:
            if len(X) >= 5: rows.append([f'<b>{t}</b>', len(X), ps(len(X), len(Q)), ps(sum(bool(x['P'].get('pres')) for x in X), len(X)), ps(sum(bool(x['P'].get('sk')) for x in X), len(X)), f"{st.mean(x['y'] for x in X):.1f}", f'{eff(X)}%', top(C(x['cov'] for x in X), 1), clips(X, 3, True)])
        b = '<h3>How many they bring</h3>' + table(['Rush', 'Plays', 'Use', 'Pressure', 'Sack', 'Yds allowed', 'Eff. allowed', 'Coverage behind', 'Film'], rows)
        who, sd, ex = C(), C(), collections.defaultdict(list); fl = [0, 0]
        for x in Q:
            for d in x['P']['D']:
                if d[0] in x['P']['ru'] and not (UP.match(d[1]) and d[3] <= 1.6):
                    k = 'cornerback' if 'CB' in d[1] else 'safety' if d[1][:2] in ('FS', 'SS') else 'linebacker'; who[d[0]] += 1; sd[(d[0], k)] += 1; ex[d[0]].append(x)
                    if x['field']: fl[(d[2] > 0) == (x['field'] > 0)] += 1
        cs = C(p for x in s.de if not x['run'] for p in [d[0] for d in x['P']['D']])
        b += '<h3>Who comes from off the ball</h3>' + table(['Player', 'Blitzes', 'Of his pass snaps', 'From', 'Film'], [[s.nm('D', p), v, ps(v, cs[p]), max(((c, k) for (q, k), c in sd.items() if q == p))[1], clips(ex[p], 3, True)] for p, v in who.most_common(8)])
        if sum(fl) >= 15: b += f'<p>With the ball on a hash, <b>{ps(fl[1], sum(fl))} of those blitzers come from the field</b> and {ps(fl[0], sum(fl))} from the boundary.</p>'
        rows = []
        for d in DDS:
            X = [x for x in Q if x['dd'] == d]
            if len(X) >= 6: v = pc(sum(bool(x['P'].get('bl')) for x in X), len(X)); rows.append([f'<b>{DDT[d]}</b>', len(X), hl(v, f'{v}%', 50), ps(sum(bool(x['P'].get('pres')) for x in X), len(X)), ps(sum(bool(x['P'].get('stn')) for x in X), len(X)), top(C(x['cov'] for x in X if x['P'].get('bl')), 2), clips([x for x in X if x['P'].get('bl')], 3, True)])
        b += '<h3>When they come</h3>' + table(['Situation', 'Dropbacks', 'Blitz', 'Pressure', 'Stunts', 'Coverage with the blitz', 'Film'], rows)
        A = s.S['avg']; mk = lambda W: [[f'<b>{esc(a)}</b>', len(X), f"{st.mean(x['y'] for x in X):.1f}", f'{eff(X)}%', f'{A[a]:.0f}%', clips(sorted([x for x in X if x['ok']], key=lambda x: -x['y'])[:6] or X, 3)] for _, a, X in W]
        H = ['Call', 'Faced', 'Yards', 'Efficient', 'Avg team', 'Film']; W = s.weak; k = min(5, len(W) // 2)
        b += f'<div class="two"><div><h3>What has worked against them</h3>{table(H, mk(W[:k]))}</div><div><h3>What hasn\'t</h3>{table(H, mk(W[::-1][:k]))}</div></div>'
        s.page('Defense: pressure and weak spots', b)
    def money(s):
        b = ''
        for t, L, d in (('Their offense', s.off, False), ('Their defense', s.de, True)):
            T = [x for x in L if x['dd'][0] == '3' and x['P'].get('ds')]; Z = [x for x in L if x['zone'][:3] in ('Red', 'Goa')]; conv = lambda X: ps(sum(x['y'] >= x['P']['ds'] for x in X), len(X)); rows = []
            for n, f in (('1-2 to go', lambda k: k <= 2), ('3-6 to go', lambda k: 3 <= k <= 6), ('7-10 to go', lambda k: 7 <= k <= 10), ('11 or more', lambda k: k > 10)):
                X = [x for x in T if f(x['P']['ds'])]; Q = [x for x in X if not x['run']]
                if len(X) >= 4: rows.append([f'<b>{n}</b>', len(X), conv(X), ps(len(X) - len(Q), len(X)), top(C(x['fam'] for x in X), 2) if not d else top(C(x['cov'] for x in Q), 2), ps(sum(bool(x['P'].get('bl')) for x in Q), len(Q)), top(C(x['call'] for x in X if x['call'] not in NO), 2), clips([x for x in X if x['y'] >= x['P']['ds']] or X, 3, d)])
            b += f'<h3>{t}: 3rd and 4th down</h3>' + table(['Distance', 'Plays', 'Converted' if not d else 'Allowed', 'Run', 'Formation' if not d else 'Coverage', 'Blitzed' if not d else 'Blitz', 'Top calls' if not d else 'Calls faced', 'Film'], rows)
            rows = []
            for n, lo, hi in (('20 to 11', 80, 90), ('10 to 6', 90, 95), ('5 to 1', 95, 101)):
                X = [x for x in Z if lo <= x['P']['x0'] < hi]; Q = [x for x in X if not x['run']]
                if len(X) >= 4: rows.append([f'<b>{n}</b>', len(X), ps(sum(bool(x['P'].get('td') and x['P'].get('pr') != 'INTERCEPTION' and not x['P'].get('to')) for x in X), len(X)), ps(len(X) - len(Q), len(X)), top(C(x['pers'] for x in X), 2), ps(sum(bool(x['P'].get('bl')) for x in Q), len(Q)), top(C(x['call'] for x in X if x['call'] not in NO), 2), clips([x for x in X if x['P'].get('td')] or X, 3, d)])
            b += f'<h3>{t}: red zone</h3>' + table(['Yard line', 'Plays', 'TD per play', 'Run', 'Personnel', 'Blitzed' if not d else 'Blitz', 'Top calls' if not d else 'Calls faced', 'Film'], rows)
        s.page('Money downs and red zone', b)
    def callsheet(s):
        """our offense's own best calls in each spot, weighed with what their defense gives up there"""
        A = s.S['avg']; skip = ('Scramble', 'Sack / no throw', 'Other run'); cells = []
        th = collections.defaultdict(list); us = collections.defaultdict(list)
        for x in s.de: th[x['call']].append(x)
        for x in s.mo: us[x['call']].append(x)
        def score(c, X, a, Z):      # a = every team's efficiency on this call in this spot; Z = their defense on it in this spot
            sh = lambda L, b, k: (sum(x['ok'] for x in L) * 100 + b * k) / (len(L) + k) - b      # pull small samples toward average
            b = A.get(c, 45); return a + .5 * sh(us[c], b, 25) + .5 * sh(th[c], b, 25) + sh(X, a, 20) + .5 * sh(Z, a, 20)
        groups = [('First down', lambda x: x['dd'] == '1st' and x['P']['x0'] < 80), ('2nd & 7+', lambda x: x['dd'] == '2nd & long'), ('2nd & 1-6', lambda x: x['dd'] in ('2nd & med', '2nd & short')), ('3rd/4th & 1-2', lambda x: x['dd'] == '3rd/4th & short'), ('3rd/4th & 3-6', lambda x: x['dd'] == '3rd/4th & med'), ('3rd/4th & 7+', lambda x: x['dd'] == '3rd/4th & long'), ('Backed up (own 1-10)', lambda x: x['P']['x0'] <= 10), ('Red zone', lambda x: x['P']['x0'] >= 80)]
        for t, f in groups:
            if t not in s.S['cache']:
                g = collections.defaultdict(list)
                for x in s.S['all']:
                    if f(x): g[x['call']].append(x['ok'])
                s.S['cache'][t] = {c: (100 * sum(v) / len(v), len(v)) for c, v in g.items()}
            base = s.S['cache'][t]
            O = [x for x in s.mo if f(x)]; X = [x for x in s.de if f(x)]; Q = [x for x in X if not x['run']]; c = collections.defaultdict(list)
            for x in O:
                if x['call'] not in skip: c[x['call']].append(x)
            best = sorted([(score(k, v, base[k][0], [x for x in X if x['call'] == k]), k, v) for k, v in c.items() if len(v) >= max(4, .05 * len(O)) and base[k][1] >= 30], reverse=True, key=lambda z: z[0])[:5]
            li = ''.join(f'<li>{esc(k)} <small>{esc(C((y["pers"], y["fam"]) for y in v).most_common(1)[0][0][0])} {esc(C((y["pers"], y["fam"]) for y in v).most_common(1)[0][0][1])} · {eff(v)}% on {len(v)} here, average team {base[k][0]:.0f}%</small></li>' for _, k, v in best)
            cells.append(f'<div class="cs"><h4>{t}</h4><p>{f'Expect {top(C(x["cov"] for x in Q), 2)}; blitz {ps(sum(bool(x["P"].get("bl")) for x in Q), len(Q))}' if len(Q) >= 8 else 'Too few dropbacks faced here to show a coverage'}</p><ol>{li or "<li>Too few snaps</li>"}</ol></div>')
        al = ''.join(f'<li>{esc(", ".join(v))}: <b>{esc(o.lower())}</b> {round(100 * k / len(X))}%</li>' for _, o, v, X, k, e, rk, rn, h, _k in s.ot[:6]); dl = ''.join(f'<li>{esc(", ".join(v))}: <b>{esc(o.lower())}</b> {round(100 * k / len(X))}%</li>' for _, o, v, X, k, e, rk, rn, h, _k in s.dtl[:6])
        s.page('Call sheet', f'<h3>{esc(s.me)} offense vs {esc(s.opp)} defense</h3><div class="cg">{"".join(cells)}</div><div class="two"><div class="cs"><h4>Alerts for our defense</h4><ul>{al or "<li>None</li>"}</ul></div><div class="cs"><h4>Alerts for our offense</h4><ul>{dl or "<li>None</li>"}</ul></div></div>',
               f"Calls {esc(s.me)} already runs in each spot, best first: how well the call works for everyone in that spot, then how well {esc(s.me)} runs it and how {esc(s.opp)} defends it. The percentage is {esc(s.me)}'s efficiency there. A starting point for the staff meeting, not a prediction.")

def metrics(L):
    R = [x for x in L if x['run']]; Q = [x for x in L if not x['run']]; T = [x for x in L if x['dd'][0] == '3' and x['P'].get('ds')]; m = lambda X: st.mean(x['y'] for x in X); p = lambda X, f: 100 * sum(map(f, X)) / len(X)
    return dict(ypp=m(L), eff=p(L, lambda x: x['ok']), ypr=m(R), ypd=m(Q), exp=p(L, lambda x: x['exp']), third=p(T, lambda x: x['y'] >= x['P']['ds']), pres=p(Q, lambda x: bool(x['P'].get('pres'))))

def main():
    ap = argparse.ArgumentParser()
    for x in ('--games', '--data', '--out'): ap.add_argument(x, required=True)
    a = ap.parse_args(); d = lambda f: rd(os.path.join(a.data, f)); H = os.path.dirname(os.path.abspath(__file__))
    S0 = load(a.games); G = sorted([r for r in d('picks.csv') if not r.get('result')], key=lambda r: (r['date'], r['kickoff']))
    S = dict(all=S0, cache={}, off=collections.defaultdict(list), de=collections.defaultdict(list), m=dict(off={}, de={}))
    for x in S0: S['off'][x['off']].append(x); S['de'][x['de']].append(x)
    T = [t for r in G for t in (r['away'], r['home'])]
    for t in T: S['m']['off'][t] = metrics(S['off'][t]); S['m']['de'][t] = metrics(S['de'][t])
    n = C(x['call'] for x in S0); S['avg'] = {c: 100 * sum(x['ok'] for x in S0 if x['call'] == c) / v for c, v in n.items() if v >= 200}
    out = os.path.join(a.data, 'out/teams.csv'); D = dict(teams={r['team']: r for r in rd(out if os.path.exists(out) else os.path.join(a.data, 'teams.csv'))}, sched=d('schedule.csv'), depth=d('depth_charts.csv'), inj=d('injuries_raw.csv'), color={r['team']: r['color'] for r in d('team_colors.csv')}, hc={})
    for r in d('bowl_factors.csv'):
        if r['kind'] == 'coach': D['hc'][r['team']] = 'interim head coach for this game'
    books, menu = {}, []
    for r in G:
        for me, op in ((r['away'], r['home']), (r['home'], r['away'])): books[me] = base64.b64encode(gzip.compress(Book(me, op, r, S, D).build().encode(), 9)).decode()
        menu.append([r['away'], r['home'], datetime.strptime(r['date'], '%Y-%m-%d').strftime('%b %-d')])
    t = open(os.path.join(H, 'book.html'), encoding='utf-8').read().replace('__BOOKS__', json.dumps(books)).replace('__MENU__', json.dumps(menu, ensure_ascii=False))
    open(a.out, 'w', encoding='utf-8').write(t); print(f'wrote {a.out}: {len(books)} books, {len(S0)} snaps, {len(t) // 1024} KB')

if __name__ == '__main__': main()
