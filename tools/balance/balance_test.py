#!/usr/bin/env python3
"""Headless long-run balance test for Dynasty mode (Dec 14, 2026).

Plays N seasons of Dynasty in headless Chrome with the AI running the user's team, for several starting programs,
and checks that the league stays competitive over time. Run it after any Dynasty patch:

  python3 tools/balance/balance_test.py --page sim.html --seasons 50 --teams Georgia "Kansas St." Toledo Oregon
  (add --jobs 2 to run two dynasties at once; writes balance_report.json and prints PASS/FAIL per check)

Checks (per run, thresholds below):
  titles_spread    no program wins more than 30% of the titles, and at least 1 distinct champion per 5 seasons
  user_titles      the user's (AI-run) team wins no more than 35% of the titles
  user_wins        the user's (AI-run) team wins no more than 85% of its games over the run
  spread_drift     the spread of team ratings (SD of offense minus defense) stays within +/-20% of season 1
  top_drift        the average rating of the top 5 teams moves no more than 4 points from season 1
  bottom_drift     the average of the bottom 10 moves no more than 4 points
  roster           the user's roster stays between 85 and 105 players
  player_ratings   the user's top-22 players' average rises no more than 3 points from season 1 (last 10 seasons'
                   average), and no season has more than 22 players rated 90+ or 6 rated 95+ (Dec 15: rating inflation;
                   real elite programs carry ~4-6 future first- or second-rounders and ~15-20 future draft picks)
  save_size        the save stays under 4.5 MB of JSON (browser storage limits)
  errors           no page errors
"""
import argparse, asyncio, json, os, statistics as st, sys, time
from playwright.async_api import async_playwright

LIM = dict(top_share=0.30, champ_per_season=1 / 5, user_share=0.35, sd_drift=0.20, top_drift=4.0, bot_drift=4.0,
           roster=(85, 105), save_mb=4.5, user_win=0.85, top22_drift=3.0, n90=22, n95=6)
STAT_JS = """() => { const S = NNIDynasty.state(); const fbs = Object.entries(S.teams).filter(([n, T]) => T.base > -30);
  const rs = fbs.map(([n, T]) => T.off - T.def).sort((a, b) => b - a); const m = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const sd = (a) => { const u = m(a); return Math.sqrt(m(a.map((x) => (x - u) ** 2))); };
  return { top5: m(rs.slice(0, 5)), bot10: m(rs.slice(-10)), sd: sd(rs) }; }"""
SEASON_JS = """() => { const N = NNIDynasty, S = N.state(); let k = 0;
  while (['regular', 'ccg', 'playoff', 'bowls'].includes(S.phase) && k++ < 80) { if (N.staffRec) N.staffRec(); N.advance(); } // the staff works the recruiting board every week
  const T = S.teams[S.team]; const champ = (S.review && S.review.champion) || '';
  const top10 = Object.entries(S.teams).sort((a, b) => (b[1].off - b[1].def) - (a[1].off - a[1].def)).slice(0, 10).map((x) => x[0]);
  const top22 = S.roster.map((p) => p.ovr).sort((a, b) => b - a).slice(0, 22);
  const out = { yr: S.year, w: T.w, l: T.l, champ, top10, roster: S.roster.length, save: JSON.stringify(S).length, t22: top22.reduce((a, b) => a + b, 0) / 22, n90: S.roster.filter((p) => p.ovr >= 90).length, n95: S.roster.filter((p) => p.ovr >= 95).length };
  try { if (S.phase === 'review') N.startOffseason(); if (S.offseason) { N.resolvePortal(); N.resolveRecruiting(); } N.newSeason(); }
  catch (e) { out.err = String(e) + ' @' + S.phase; }
  return out; }"""

async def run(br, page, team, seasons, log):
    ctx = await br.new_context(); pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.route('**/*', lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
    await pg.goto('file://' + os.path.abspath(page) + '#dynasty'); await pg.wait_for_timeout(1500)
    await pg.evaluate(f"() => {{ localStorage.clear(); NNIDynasty.newDynasty({json.dumps(team)}, 'Test Coach', 'HC'); }}")
    first = await pg.evaluate(STAT_JS); rows = []; t0 = time.time()
    for y in range(seasons):
        r = await pg.evaluate(SEASON_JS); r.update(await pg.evaluate(STAT_JS)); rows.append(r)
        if y % 10 == 9: log(f'  {team}: season {y + 1}/{seasons} ({time.time() - t0:.0f}s)')
        if r.get('err'): errs.append(r['err']); break
        try: await pg.evaluate("() => { try { localStorage.clear(); } catch (e) {} }")   # the test never needs the saves
        except Exception: pass
    await ctx.close()
    return grade(team, first, rows, errs)

def grade(team, first, rows, errs):
    n = len(rows); champs = [r['champ'] for r in rows if r['champ']]
    cnt = {}
    for c in champs: cnt[c] = cnt.get(c, 0) + 1
    top = max(cnt.items(), key=lambda x: x[1]) if cnt else ('', 0)
    last = rows[-10:] if n >= 10 else rows
    sd_end, top_end, bot_end = (st.mean(r[k] for r in last) for k in ('sd', 'top5', 'bot10'))
    chk = {
        'titles_spread': (top[1] <= LIM['top_share'] * n and len(cnt) >= LIM['champ_per_season'] * n,
                          f"most titles {top[0]} {top[1]}/{n}; {len(cnt)} different champions"),
        'user_titles': (cnt.get(team, 0) <= LIM['user_share'] * n, f"{team} won {cnt.get(team, 0)}/{n}"),
        'spread_drift': (abs(sd_end / first['sd'] - 1) <= LIM['sd_drift'], f"rating SD {first['sd']:.1f} -> {sd_end:.1f}"),
        'top_drift': (abs(top_end - first['top5']) <= LIM['top_drift'], f"top-5 avg {first['top5']:.1f} -> {top_end:.1f}"),
        'bottom_drift': (abs(bot_end - first['bot10']) <= LIM['bot_drift'], f"bottom-10 avg {first['bot10']:.1f} -> {bot_end:.1f}"),
        'user_wins': ((sum(r['w'] for r in rows) / max(1, sum(r['w'] + r['l'] for r in rows))) <= LIM['user_win'],
                      f"user team won {100 * sum(r['w'] for r in rows) / max(1, sum(r['w'] + r['l'] for r in rows)):.0f}% of games"),
        'roster': (all(LIM['roster'][0] <= r['roster'] <= LIM['roster'][1] for r in rows), f"roster {min(r['roster'] for r in rows)}-{max(r['roster'] for r in rows)}"),
        'player_ratings': (st.mean(r['t22'] for r in last) - rows[0]['t22'] <= LIM['top22_drift'] and max(r['n90'] for r in rows) <= LIM['n90'] and max(r['n95'] for r in rows) <= LIM['n95'],
                           f"top-22 avg {rows[0]['t22']:.1f} -> {st.mean(r['t22'] for r in last):.1f}; most 90+ in a season {max(r['n90'] for r in rows)}, most 95+ {max(r['n95'] for r in rows)}"),
        'save_size': (max(r['save'] for r in rows) / 1e6 <= LIM['save_mb'], f"largest save {max(r['save'] for r in rows) / 1e6:.2f} MB"),
        'errors': (not errs and n > 0, f"{len(errs)} errors" + (': ' + errs[0] if errs else '')),
    }
    rec = (sum(r['w'] for r in rows), sum(r['l'] for r in rows))
    return dict(team=team, seasons=n, checks={k: dict(ok=v[0], detail=v[1]) for k, v in chk.items()}, user_record=rec,
                champions=cnt, save_mb=[round(r['save'] / 1e6, 2) for r in rows], sd=[round(r['sd'], 2) for r in rows],
                top5=[round(r['top5'], 1) for r in rows], bot10=[round(r['bot10'], 1) for r in rows])

async def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--page', default='sim.html'); ap.add_argument('--seasons', type=int, default=50)
    ap.add_argument('--teams', nargs='+', default=['Georgia', 'Kansas St.', 'Toledo', 'Oregon']); ap.add_argument('--jobs', type=int, default=2)
    ap.add_argument('--out', default='balance_report.json'); ap.add_argument('--chrome', default='/usr/bin/google-chrome')
    a = ap.parse_args(); log = lambda m: (print(m), sys.stdout.flush())
    async with async_playwright() as p:
        kw = dict(executable_path=a.chrome, args=['--no-sandbox']) if os.path.exists(a.chrome) else {}
        br = await p.chromium.launch(**kw); sem = asyncio.Semaphore(a.jobs)
        async def one(t):
            async with sem:
                log(f'start {t}'); return await run(br, a.page, t, a.seasons, log)
        res = await asyncio.gather(*(one(t) for t in a.teams)); await br.close()
    json.dump(res, open(a.out, 'w'), indent=1)
    allok = True
    for r in res:
        print(f"\n{r['team']} ({r['seasons']} seasons, user record {r['user_record'][0]}-{r['user_record'][1]})")
        for k, v in r['checks'].items():
            allok &= v['ok']; print(f"  {'PASS' if v['ok'] else 'FAIL'}  {k:13} {v['detail']}")
    print('\nOVERALL:', 'PASS' if allok else 'FAIL'); sys.exit(0 if allok else 1)

asyncio.run(main())
