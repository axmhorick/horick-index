"""Build the private player value page (market price as the main number). Run after value.py and market.py."""
import csv, json, collections, re
src = open('market.py').read()
ANCH = eval(re.search(r'ANCH = (dict\(.*?\))\n', src, re.S).group(1))
ELITE = eval(re.search(r'ELITE = (dict\(.*?\))\n', src, re.S).group(1))
meta = json.load(open('value_meta.json'))
R = list(csv.DictReader(open('player_market.csv')))
P = []
for r in R:
    P.append(dict(team=r['team'], name=r['name'], num=r['num'], pos=r['pos'], cls=r['cls'], snaps=int(r['snaps']), games=int(r['games']),
                  grade=float(r['grade']), par=float(r['par']), war=float(r['war']), rk=int(r['pos_rank']), board=int(r['board'] or 0),
                  mkt=int(r['market_usd']), win=int(r['value_usd']), gap=float(r['next_up_gap']), ac=int(r['academy']),
                  pp=int(r.get('pct_pffm') or 0), pr=int(r.get('pct_prod') or 0), tr=int(r.get('pct_trend') or 0), yl=r.get('yrs_left', ''), ms=int(r.get('missed') or 0), adj=float(r.get('adj') or 1)))
T = collections.defaultdict(lambda: dict(mkt=0, win=0, war=0.0))
for p in P:
    t = T[p['team']]; t['mkt'] += p['mkt']; t['win'] += p['win']; t['war'] += max(0, p['war'])
REP = [('Sam Leavitt', 'LSU', 'QB', 6.0, 'reported by an SEC GM to On3, Jan 2026'), ('Trinidad Chambliss', 'Ole Miss', 'QB', 5.0, 'Yahoo Sports'),
       ('Demond Williams Jr.', 'Washington', 'QB', 4.0, 'ESPN'), ('Drew Mestemaker', 'Oklahoma St.', 'QB', 3.5, '2-year deal, $3.5M in 2026'),
       ('Jordan Seaton', 'LSU', 'OT', 4.0, 'CBS Sports'), ('Cam Coleman', 'Texas', 'WR', 2.9, 'On3 valuation'),
       ('Princewill Umanmielen', 'LSU', 'EDGE', 1.0, 'rev share + NIL, reported'), ('Jeremiah Smith', 'Ohio St.', 'WR', 4.0, 'reported 2025')]
rep = []
for nm, t, pos, amt, src_ in REP:
    m = [p for p in P if p['team'] == t and p['name'] == nm]
    if m: rep.append(dict(name=nm, team=t, pos=pos, rep=amt * 1e6, mkt=m[0]['mkt'], win=m[0]['win'], src=src_))
D = dict(players=P, teams=T, weights=meta['weights'], per_war=meta['per_war'], anch={k: [v[0], ELITE[k], v[1], v[2], v[3]] for k, v in ANCH.items()}, rep=rep)

css = open('value_css.html').read()
body = r'''
<h1>💵 PLAYER VALUE</h1><div class="mut">🔒 Private: built on PFF grades. 2026 regular season and title games. Updated Dec 22, 2026.</div>
<div class="card"><b>How to read it</b><p class="mut" style="margin:6px 0 0">
<b>Market value</b> (the main number) = what he'd draw per year, all-in (rev share plus outside NIL), if he hit the open market today. Each player is ranked nationally at his position on a blend, like our draft board: <b>62% PFF value</b> (how much he adds per game), <b>26% box-score production</b> (yards and touchdowns for skill players, sacks and pressures for the front, tackles, stops, picks and breakups for the back seven, pressures allowed for blockers) and <b>12% late-season trend</b> (his last 4 games vs his season), with G5 play discounted. That rank is placed on the 2026 pay scale for the position: top of market, elite starter, median Power 4 starter, last P4 starter, depth. The scale comes from ESPN's Aug 2026 survey of GMs and agents plus reported portal deals. A top-100 NFL draft standing sets a floor (reputation), and a first-round grade adds 10%, because a school has to outbid the draft. Then four adjustments: <b>eligibility left</b> (estimated from class year: 3 more years ×1.12, 2 ×1.07, 1 ×1.0, none ×0.90), <b>durability</b> (starters −3% per game missed beyond one), <b>pedigree</b> (recruiting stars where known: 5★ ×1.10, 4★ ×1.04) and <b>scarcity</b> (positions with fewer transfers on the market than usual cost up to 8% more).
<b>Win value</b> = what his winning is worth if a school split the $21.3M cap purely by wins (<span id="pw"></span> per win). The gap between the two shows where the market overpays (QBs, big names) and underpays (linebackers, interior linemen, safeties).
<b>WAR</b> = wins added over the season. <b>Next-man gap</b> = points per game his own team loses if he sits, given who replaces him.
Seniors and graduates can't actually be bought next year; their price is what this season would be worth. Service academy players (Army, Navy, Air Force) aren't on the market at all, so theirs is hypothetical (shown in grey), and option quarterbacks grade high on runs every snap.</p></div>
<div class="card"><b>2026 pay scale by position</b> <span class="mut">($ per year, all-in, Power 4)</span><div class="wrap" style="max-height:none"><table id="sc"><thead><tr><th class="l">Pos</th><th>Top of market</th><th>Elite starter</th><th>Median P4 starter</th><th>Last P4 starter</th><th>Depth</th></tr></thead><tbody></tbody></table></div></div>
<div class="card"><b>Check: reported deals vs our numbers</b><p class="mut" style="margin:4px 0 8px;font-size:13px">Reported deals were signed last winter, on 2025 form and recruiting pedigree. Ours price what the 2026 season showed. A big gap means the player didn't play up to his deal (or the report was inflated).</p><div class="wrap" style="max-height:none"><table id="rp"><thead><tr><th class="l">Player</th><th>Pos</th><th>Reported</th><th>Market value</th><th>Win value</th><th class="l">Team</th><th class="l">Source</th></tr></thead><tbody></tbody></table></div></div>
<h2>Players</h2><div class="ctl"><input id="q" placeholder="Search player or team" style="flex:1;min-width:180px"><select id="pos"><option value="">All positions</option></select><select id="team"><option value="">All teams</option></select></div>
<div class="card wrap"><table id="pt"><thead><tr><th class="l" data-k="name">Player</th><th class="l" data-k="team">Team</th><th data-k="pos">Pos</th><th data-k="mkt">Market value</th><th data-k="win">Win value</th><th data-k="grade">Grade</th><th data-k="rk">Pos rank</th><th data-k="pp" title="PFF value percentile at his position">PFF %</th><th data-k="pr" title="Production percentile at his position">Prod %</th><th data-k="tr" title="Late-season trend percentile">Trend %</th><th data-k="cls">Class</th><th data-k="yl" title="Seasons of eligibility left (estimated)">Yrs left</th><th data-k="snaps">Snaps</th><th data-k="war">WAR</th><th data-k="gap">Next-man gap</th></tr></thead><tbody></tbody></table></div>
<h2>Teams: what the roster would cost on the open market</h2><div class="card wrap"><table id="tt"><thead><tr><th class="l">Team</th><th>Market value</th><th>Win value</th><th>WAR</th><th class="l">Most valuable</th></tr></thead><tbody></tbody></table></div>
<div class="card"><b>Position weights</b><div class="grid" id="wts" style="margin-top:10px"></div><p class="mut" style="margin:8px 0 0;font-size:13px">Points per game for a full-time player one standard deviation (10 grade points) better. Fit from this season's games and blended with prior weights.</p></div>
<script>
(() => { // scoped: the password wrapper already declares S, V, D, N, K and u globally
const D = __DATA__;
const $ = (s) => document.querySelector(s), fmt = (n) => '$' + (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : Math.round(n / 1e3) + 'K');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
$('#pw').textContent = fmt(D.per_war);
$('#wts').innerHTML = Object.entries(D.weights).sort((a, b) => b[1] - a[1]).map(([p, v]) => `<div class="tile"><span class="mut">${p}</span><b>${v.toFixed(2)}</b><span class="mut">pts/game per SD</span></div>`).join('');
$('#sc tbody').innerHTML = Object.entries(D.anch).sort((a, b) => b[1][2] - a[1][2]).map(([p, a]) => `<tr><td class="l pos">${p}</td>${a.map((v) => `<td>${fmt(v * 1e6)}</td>`).join('')}</tr>`).join('');
$('#rp tbody').innerHTML = D.rep.map((r) => `<tr><td class="l">${esc(r.name)}</td><td class="pos">${r.pos}</td><td>${fmt(r.rep)}</td><td><b>${fmt(r.mkt)}</b></td><td>${fmt(r.win)}</td><td class="l">${esc(r.team)}</td><td class="l mut">${esc(r.src)}</td></tr>`).join('');
const P = D.players; const POS = [...new Set(P.map((p) => p.pos))].sort(); const TEAMS = [...new Set(P.map((p) => p.team))].sort();
$('#pos').innerHTML += POS.map((p) => `<option>${p}</option>`).join(''); $('#team').innerHTML += TEAMS.map((t) => `<option>${t}</option>`).join('');
let key = 'mkt', dir = -1;
function draw() {
  const q = $('#q').value.toLowerCase(), ps = $('#pos').value, tm = $('#team').value;
  const L = P.filter((p) => (!ps || p.pos === ps) && (!tm || p.team === tm) && (!q || (p.name + ' ' + p.team).toLowerCase().includes(q)))
    .sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) * dir).slice(0, 400);
  $('#pt tbody').innerHTML = L.map((p) => `<tr${p.ac ? ' style="opacity:.55" title="Service academy: hypothetical price"' : ''}><td class="l">${esc(p.name || '#' + p.num)}${p.board && p.board <= 100 ? ` <span class="mut" title="2027 big board rank">#${p.board}</span>` : ''}</td><td class="l">${esc(p.team)}</td><td class="pos">${p.pos}</td><td><b>${fmt(p.mkt)}</b></td><td class="mut">${fmt(p.win)}</td><td>${p.grade.toFixed(1)}</td><td>${p.rk}</td><td>${p.pp}</td><td>${p.pr}</td><td>${p.tr}</td><td class="mut">${esc(p.cls)}</td><td class="mut">${p.yl === '' ? '—' : p.yl}${p.ms > 1 ? ` <span title="games missed">🩹${p.ms}</span>` : ''}</td><td>${p.snaps}</td><td>${p.war.toFixed(2)}</td><td>${p.gap.toFixed(2)}</td></tr>`).join('');
}
document.querySelectorAll('#pt th').forEach((th) => th.onclick = () => { const k = th.dataset.k; dir = key === k ? -dir : (['name', 'team', 'pos', 'cls', 'rk'].includes(k) ? 1 : -1); key = k; draw(); });
['#q', '#pos', '#team'].forEach((s) => $(s).oninput = draw); draw();
const best = {}; for (const p of P) if (!best[p.team] || p.mkt > best[p.team].mkt) best[p.team] = p;
$('#tt tbody').innerHTML = Object.entries(D.teams).sort((a, b) => b[1].mkt - a[1].mkt).map(([t, v]) => `<tr><td class="l">${esc(t)}</td><td><b>${fmt(v.mkt)}</b></td><td>${fmt(v.win)}</td><td>${v.war.toFixed(1)}</td><td class="l">${best[t] ? esc((best[t].name || '#' + best[t].num) + ' (' + best[t].pos + ', ' + fmt(best[t].mkt) + ')') : ''}</td></tr>`).join('');
})();
</script></main></body></html>
'''
js = json.dumps(D, separators=(',', ':')).replace('</', '<\\/')
open('value_page.html', 'w').write(css + body.replace('__DATA__', js))
print('ok', len(P), 'players')
