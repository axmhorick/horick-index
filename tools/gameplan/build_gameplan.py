#!/usr/bin/env python3
"""🗒️ Game plans (Dec 24, private): one printable scouting sheet per upcoming game, built from the Film Room's charted
snaps. Every clip opens that exact play in the Film Room's 3D view (film.html#g=<game>&p=<play>), so the look is the
Film Room's own. PFF data is licensed: the output is only ever published encrypted (private/gameplan.html).

Inputs: a folder of DECRYPTED Film Room games (<id>.json; private working copy, never committed), the Film Room index
(from private/film.html), picks.csv (open games = upcoming), injuries_raw.csv (who's out), team_colors.csv.
usage: python3 build_gameplan.py --games DIR --index index.json --picks picks.csv --injuries injuries_raw.csv \
           --colors team_colors.csv --out gameplan.html
Then encrypt with the private-site salt (title "Game plans (private)") to private/gameplan.html.
"""
import argparse, collections, csv, glob, html, json, os, re, statistics as st
from datetime import datetime

def esc(x): return html.escape(str(x if x is not None else ''))
def pct(a, b): return f'{round(100 * a / b)}%' if b else '—'

def fam(P):
    if P.get('rp') == 'R': return 'Run inside' if re.match(r'^(ML|MR|LG|RG|A|AL|AR|C)$', P.get('poa') or '') else 'Run outside'
    if str(P.get('pr', '')).upper() == 'RUN': return 'QB scramble'
    if P.get('scr'): return 'Screen'
    d = P.get('pd')
    if d is None: return 'Pass (no throw)'
    return 'Quick pass (<8)' if d < 8 else 'Intermediate (8-17)' if d < 18 else 'Deep (18+)'

def concept(P):
    if P.get('rp') == 'R':
        rc = (P.get('rc') or '').title()
        if not rc or rc == 'Undefined': rc = 'Run'
        side = {'L': 'left', 'R': 'right'}.get((P.get('poa') or ' ')[-1:], '')
        return f"{rc} {side}".strip()
    f = fam(P)
    t = ('Play-action ' if P.get('pa') else 'RPO ' if P.get('rpo') else '') + f.split(' (')[0].lower()
    return t[0].upper() + t[1:]

def cov(P):
    c = (P.get('cv') or '').upper()
    if not c: return ''
    if c.startswith('COVER 3'): return 'Cover 3'
    if c.startswith('COVER 2 MAN'): return 'Cover 2 man'
    m = re.match(r'COVER (\d)', c)
    return f'Cover {m.group(1)}' if m else c.title()

def sit(P):
    dn, ds, x0 = P.get('dn') or 1, P.get('ds') or 10, P.get('x0') or 0
    if x0 >= 80: return 'Red zone'
    if dn == 1: return '1st down'
    if dn == 2: return '2nd & long (7+)' if ds >= 7 else '2nd & medium (3-6)' if ds >= 3 else '2nd & short (1-2)'
    return '3rd/4th & long (7+)' if ds >= 7 else '3rd/4th & medium (3-6)' if ds >= 3 else '3rd/4th & short (1-2)'
SITS = ['1st down', '2nd & long (7+)', '2nd & medium (3-6)', '2nd & short (1-2)', '3rd/4th & long (7+)', '3rd/4th & medium (3-6)', '3rd/4th & short (1-2)', 'Red zone']

def mode(c, n=1):
    c = collections.Counter({k: v for k, v in c.items() if k}); tot = sum(c.values())
    return ', '.join(f'{k} {pct(v, tot)}' for k, v in c.most_common(n) if k) if tot else '—'

def load(gdir):
    snaps = []
    for f in sorted(glob.glob(os.path.join(gdir, '*.json'))):
        G = json.load(open(f))
        for i, P in enumerate(G['plays']):
            if P.get('rp') not in ('R', 'P'): continue
            k = G['codes'].index(P['o']) if P.get('o') in G['codes'] else None
            if k is None: continue
            snaps.append(dict(G=G, P=P, i=i, off=G['teams'][k], de=G['teams'][k ^ 1], epa=P.get('epa') or 0.0,
                              ok=(P.get('epa') or 0) > 0, fam=fam(P), con=concept(P), sit=sit(P), cov=cov(P),
                              blitz=len(P.get('ru') or []) >= 5, pres=bool(P.get('prs')), run=P.get('rp') == 'R'))
    return snaps

def name(G, side, team, num):
    if not num: return ''
    n = G.get('names', {})
    for k in (f'{side}|{team}|{num}', f'{side}|{team}|{num.lstrip("D")}', f'{side}|{team}|D{num.lstrip("D")}'):
        if n.get(k): return n[k]
    return ''

def clip(s, label, d=False):
    return f'<a class="clip" href="#" data-g="{esc(s["G"]["id"])}" data-p="{s["i"]}"{" data-m=D" if d else ""} title="Watch in 3D">▶ {esc(label)}</a>'

def clabel(s):
    P = s['P']; y = (P.get('xe') or 0) - (P.get('x0') or 0)
    when = datetime.strptime(s['G']['date'], '%Y-%m-%d').strftime('%b %-d')
    res = 'TD' if P.get('td') else ('INC' if str(P.get('pr', '')).upper() in ('INCOMPLETE', 'THROWN AWAY') else f'{y:+.0f}')
    return f"vs {s['de'] if s['off'] else ''}, {when}: {res}"

def side_report(O, D, S, natl):
    off = [s for s in S if s['off'] == O]; de = [s for s in S if s['de'] == D]
    if len(off) < 40 or len(de) < 40: return '<p class="muted">Not enough charted snaps for one of these teams.</p>'
    n = len(off); run = sum(s['run'] for s in off); early = [s for s in off if (s['P'].get('dn') or 1) <= 2]
    epa = st.mean(s['epa'] for s in off); succ = sum(s['ok'] for s in off)
    pers = collections.Counter(s['P'].get('pe') or '' for s in off); form = collections.Counter(s['P'].get('fg') or '' for s in off)
    passes = [s for s in off if not s['run']]
    out = [f'<div class="snap"><b>{esc(O)} offense</b> · {n} snaps · run {pct(run, n)} (early downs {pct(sum(s["run"] for s in early), len(early))}) · '
           f'success {pct(succ, n)} · EPA/play {epa:+.2f} · personnel {esc(mode(pers, 3))} · formations {esc(mode(form, 3))} · '
           f'play-action {pct(sum(bool(s["P"].get("pa")) for s in passes), len(passes))} of passes · RPO {pct(sum(bool(s["P"].get("rpo")) for s in off), n)} · '
           f'motion {pct(sum(bool(s["P"].get("mv")) for s in off), n)}</div>']
    dn = len(de)
    out.append(f'<div class="snap"><b>{esc(D)} defense</b> · {dn} snaps · success allowed {pct(sum(s["ok"] for s in de), dn)} · EPA allowed {st.mean(s["epa"] for s in de):+.2f} · '
               f'blitz {pct(sum(s["blitz"] for s in de if not s["run"]), sum(not s["run"] for s in de))} of dropbacks · pressure {pct(sum(s["pres"] for s in de if not s["run"]), sum(not s["run"] for s in de))} · '
               f'coverage {esc(mode(collections.Counter(s["cov"] for s in de if not s["run"]), 3))} · avg box {st.mean([s["P"]["box"] for s in de if s["P"].get("box")] or [0]):.1f}</div>')
    # situations
    rows = []
    for k in SITS:
        a = [s for s in off if s['sit'] == k]; b = [s for s in de if s['sit'] == k]
        if len(a) < 5: continue
        rows.append(f'<tr><td>{esc(k)}</td><td>{len(a)}</td><td>{pct(sum(s["run"] for s in a), len(a))}</td><td>{esc(mode(collections.Counter(s["con"] for s in a), 2))}</td>'
                    f'<td>{pct(sum(s["ok"] for s in a), len(a))}</td><td class="sep">{len(b)}</td><td>{pct(sum(s["blitz"] for s in b if not s["run"]), sum(not s["run"] for s in b))}</td>'
                    f'<td>{esc(mode(collections.Counter(s["cov"] for s in b if not s["run"]), 1))}</td><td>{pct(sum(s["ok"] for s in b), len(b))}</td></tr>')
    out.append('<h4>By situation</h4><table><tr><th>Situation</th><th>Plays</th><th>Run</th><th>Top calls</th><th>Success</th>'
               f'<th class="sep">{esc(D)} snaps</th><th>Blitz</th><th>Top coverage</th><th>Success allowed</th></tr>' + ''.join(rows) + '</table>')
    # bread and butter
    cc = collections.Counter(s['con'] for s in off); bb = []
    for c, k in cc.most_common(6):
        L = [s for s in off if s['con'] == c]; best = max(L, key=lambda s: s['epa']); typ = sorted(L, key=lambda s: s['epa'])[len(L) // 2]
        bb.append(f'<tr><td>{esc(c)}</td><td>{k} ({pct(k, n)})</td><td>{pct(sum(s["ok"] for s in L), k)}</td><td>{st.mean(s["epa"] for s in L):+.2f}</td><td>{clip(best, "best")} {clip(typ, "typical")}</td></tr>')
    out.append(f'<h4>{esc(O)}\'s bread and butter</h4><table><tr><th>Call</th><th>How often</th><th>Success</th><th>EPA/play</th><th>Film</th></tr>' + ''.join(bb) + '</table>')
    # attack / avoid: offense family success vs national + defense family success allowed vs national
    lines = []
    for f in sorted({s['fam'] for s in off}):
        a = [s for s in off if s['fam'] == f]; b = [s for s in de if s['fam'] == f]
        if len(a) < 8 or len(b) < 8 or f not in natl: continue
        sa, sb = sum(s['ok'] for s in a) / len(a), sum(s['ok'] for s in b) / len(b)
        lines.append((sa - natl[f] + sb - natl[f], f, sa, sb, a, b))
    lines.sort(reverse=True)
    def ln(x, verdict):
        sc, f, sa, sb, a, b = x; worst = max(b, key=lambda s: s['epa'])
        return (f'<li><b>{verdict}: {esc(f)}</b>. {esc(O)} succeeds on {round(100 * sa)}% (nation {round(100 * natl[f])}%); {esc(D)} allows {round(100 * sb)}%. '
                f'{clip(worst, D + " beaten")}</li>')
    if lines:
        out.append('<h4>Where the matchup tilts</h4><ul>' + ''.join(ln(x, 'Attack') for x in lines[:3] if x[0] > 0)
                   + ''.join(ln(x, 'Avoid') for x in lines[::-1][:2] if x[0] < 0) + '</ul>')
    # how this defense gets beaten / wins
    bad = sorted(de, key=lambda s: -s['epa'])[:4]; good = sorted(de, key=lambda s: s['epa'])[:3]
    out.append(f'<h4>{esc(D)}: plays that beat them</h4><p>' + ' '.join(clip(s, f"{s['off']} {s['con']}") for s in bad) + '</p>')
    out.append(f'<h4>{esc(D)}: their best stops</h4><p>' + ' '.join(clip(s, f"vs {s['off']}: {s['con']}", True) for s in good) + '</p>')
    # key players
    tg = collections.Counter(); yd = collections.Counter(); car = collections.Counter(); ry = collections.Counter(); G0 = {}
    for s in off:
        P = s['P']
        if P.get('tg') and not s['run']: tg[P['tg']] += 1; G0[('O', P['tg'])] = s['G']; yd[P['tg']] += ((P.get('xe') or 0) - (P.get('x0') or 0)) if str(P.get('pr', '')).upper() == 'COMPLETE' else 0
        if s['run'] and P.get('bc'): car[P['bc']] += 1; ry[P['bc']] += (P.get('xe') or 0) - (P.get('x0') or 0); G0[('O', P['bc'])] = s['G']
    pr = collections.Counter(); tk = collections.Counter()
    for s in de:
        for x in s['P'].get('prs') or []: pr[x] += 1; G0[('D', x)] = s['G']
        if s['P'].get('tk'): tk[s['P']['tk']] += 1; G0[('D', s['P']['tk'])] = s['G']
    nm = lambda side, team, num: (name(G0.get((side, num), {}), side, team, num) or '#' + num.lstrip('D').lstrip('0'))
    out.append('<h4>Key players</h4><p>' +
               'Targets: ' + '; '.join(f'{esc(nm("O", O, k))} {v} ({yd[k]:.0f} yds)' for k, v in tg.most_common(3)) +
               ' · Runners: ' + '; '.join(f'{esc(nm("O", O, k))} {v} carries, {ry[k] / v:.1f} ypc' for k, v in car.most_common(2)) +
               f' · {esc(D)} pressure: ' + '; '.join(f'{esc(nm("D", D, k))} {v}' for k, v in pr.most_common(3)) +
               ' · Tackles: ' + '; '.join(f'{esc(nm("D", D, k))} {v}' for k, v in tk.most_common(3)) + '</p>')
    return ''.join(out)

def main():
    ap = argparse.ArgumentParser()
    for x in ('--games', '--picks', '--injuries', '--colors', '--out'): ap.add_argument(x, required=True)
    a = ap.parse_args()
    S = load(a.games)
    natl = {}
    for f in {s['fam'] for s in S}:
        L = [s for s in S if s['fam'] == f]
        if len(L) >= 50: natl[f] = sum(s['ok'] for s in L) / len(L)
    games = sorted([r for r in csv.DictReader(open(a.picks)) if not r.get('result')], key=lambda r: (r['date'], r['kickoff']))
    inj = collections.defaultdict(list)
    for r in csv.DictReader(open(a.injuries)):
        if r.get('starter') == '1' and r.get('status') in ('Out', 'Out for season', 'Doubtful'): inj[r['team']].append(f"{r['player']} ({r['pos']}, {r['status'].lower()})")
    col = {r['team']: r['color'] for r in csv.DictReader(open(a.colors)) if r.get('color')}
    cards, nav = [], []
    for k, r in enumerate(games):
        A, H = r['away'], r['home']; gid = f'g{k}'
        bowl = (r.get('source') or '').split(';')[-1].strip()
        when = datetime.strptime(r['date'], '%Y-%m-%d').strftime('%a %b %-d')
        nav.append(f'<a href="#{gid}">{esc(A)} vs {esc(H)} <small>{esc(when)}</small></a>')
        head = (f'<div class="gh" style="--a:{col.get(A, "#556")};--h:{col.get(H, "#556")}"><h2>{esc(A)} vs {esc(H)}</h2>'
                f'<div class="muted">{esc(when)} · {esc(r["kickoff"])} · {esc(bowl)} · line: {esc(H)} {float(r["home_spread"]):+g}, total {esc(r.get("total") or "—")} · '
                f'our pick: {esc(r["pick"])} ({esc(r["conf"])}), {esc(r.get("total_pick") or "")}</div>'
                f'<div class="out"><b>Out/doubtful starters</b> — {esc(A)}: {esc("; ".join(inj[A][:8]) or "none listed")} · {esc(H)}: {esc("; ".join(inj[H][:8]) or "none listed")}</div></div>')
        body = (f'<details open><summary>When {esc(A)} has the ball</summary>{side_report(A, H, S, natl)}</details>'
                f'<details open><summary>When {esc(H)} has the ball</summary>{side_report(H, A, S, natl)}</details>')
        cards.append(f'<section id="{gid}" class="card">{head}{body}</section>')
    stamp = datetime.now().strftime('%b %-d, %Y')
    page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Game plans (private)</title><style>
body{{margin:0;background:#0b1020;color:#e8ecf6;font:14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif}}
header{{padding:16px 20px;background:linear-gradient(180deg,#141c33,#0b1020);border-bottom:1px solid #26304a}}
h1{{margin:0;font-size:22px}} .muted{{color:#9aa6c2}} nav{{display:flex;flex-wrap:wrap;gap:6px;padding:10px 20px}}
nav a{{color:#cfd6e6;text-decoration:none;background:#141a28;border:1px solid #2b3550;border-radius:14px;padding:3px 10px;font-size:12px}}
.card{{margin:14px 20px;background:#11172a;border:1px solid #26304a;border-radius:10px;overflow:hidden}}
.gh{{padding:12px 16px;background:linear-gradient(90deg,var(--a) 0 6px,transparent 6px),linear-gradient(270deg,var(--h) 0 6px,#151d35 6px)}}
.gh h2{{margin:0 0 4px}} .out{{margin-top:6px;font-size:12px;color:#ffb4a8}}
details{{padding:6px 16px 12px}} summary{{cursor:pointer;font-weight:600;font-size:15px;color:#ffd166;padding:6px 0}}
.snap{{background:#0d1324;border-left:3px solid #2f6fdb;padding:6px 10px;margin:6px 0;font-size:13px}}
h4{{margin:12px 0 4px;color:#cfd6e6}} table{{border-collapse:collapse;width:100%;font-size:12.5px}}
th,td{{text-align:left;padding:4px 6px;border-bottom:1px solid #1f2840}} th{{color:#9aa6c2;font-weight:600}} .sep{{border-left:2px solid #2b3550}}
.clip{{display:inline-block;color:#0b1020;background:#ffd166;border-radius:10px;padding:1px 8px;margin:2px 3px 2px 0;font-size:12px;text-decoration:none;font-weight:600}}
ul{{margin:4px 0 0 18px;padding:0}} li{{margin:3px 0}}
#mv{{position:fixed;inset:0;background:rgba(0,0,0,.72);display:none;align-items:center;justify-content:center;z-index:9}}
#mv .box{{width:min(1100px,96vw);height:min(760px,88vh);background:#000;border-radius:10px;overflow:hidden;position:relative}}
#mv iframe{{width:100%;height:100%;border:0}} #mv button{{position:absolute;top:6px;right:8px;z-index:2;font-size:16px;background:#141a28;color:#fff;border:1px solid #2b3550;border-radius:6px;padding:2px 9px}}
@media print{{nav,#mv,.clip{{display:none!important}} body{{background:#fff;color:#000}} .card{{break-inside:avoid-page;border-color:#ccc;background:#fff}} .gh{{background:#f3f3f3}} .snap{{background:#f7f7f7}} summary{{color:#000}} .muted{{color:#444}}}}
</style></head><body><header><h1>🗒️ Game plans</h1><div class="muted">Private · built {esc(stamp)} from every charted 2026 snap · tap ▶ to watch a play in the Film Room's 3D view · print-friendly</div></header>
<nav>{''.join(nav)}</nav>{''.join(cards)}
<div id="mv"><div class="box"><button aria-label="Close">✕</button><iframe title="Film Room"></iframe></div></div>
<script>
const mv=document.getElementById('mv'),fr=mv.querySelector('iframe');
document.addEventListener('click',(e)=>{{const a=e.target.closest('.clip');if(!a)return;e.preventDefault();fr.src='film.html#g='+a.dataset.g+'&p='+a.dataset.p+(a.dataset.m?'&m=D':'');mv.style.display='flex';}});
mv.querySelector('button').onclick=()=>{{mv.style.display='none';fr.src='about:blank';}};
mv.addEventListener('click',(e)=>{{if(e.target===mv){{mv.style.display='none';fr.src='about:blank';}}}});
</script></body></html>'''
    open(a.out, 'w', encoding='utf-8').write(page)
    print(f'wrote {a.out}: {len(cards)} games, {len(S)} snaps, {len(page) // 1024} KB')

if __name__ == '__main__':
    main()
