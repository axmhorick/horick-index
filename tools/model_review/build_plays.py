"""Compact per-play table from the 2026 PFF college feeds (private; never published)."""
import csv, pickle, re, sys
csv.field_size_limit(10**9)
U = '/mnt/user-data/uploads/'
FEEDS = ['play_feed_3.csv', 'play_feed_Week_11.csv', 'play_feed__1_.csv', '1efcc4fb-play_feed_2.csv', '6aacf63a-play_feed_3.csv', '0f91fe36-play_feed_4.csv']
M = {r['code']: r['team'] for r in csv.DictReader(open('/home/claude/val/pff_teams.csv'))}
PL = re.compile(r'(\S+) (D?\d+) \(([^)]*)\)')
def players(s, rs):
    g = {m.group(1) + ' ' + m.group(2): float(m.group(3).replace('+', '')) for m in PL.finditer(rs or '') if m.group(3).replace('+', '').replace('-', '').replace('.', '').isdigit()}
    return [(m.group(1) + ' ' + m.group(2), m.group(3), g.get(m.group(1) + ' ' + m.group(2), 0.0)) for m in PL.finditer(s or '')]
def f(x, d=None):
    try: return float(x) if x not in ('', None) else d
    except ValueError:
        try: return float(str(x).split(';')[0])
        except ValueError: return d
seen, out = set(), []
for fn in FEEDS:
    for r in csv.DictReader(open(U + fn, newline='')):
        pid = r['pff_PLAYID']
        if pid in seen: continue
        seen.add(pid)
        if r['pff_RUNPASS'] not in ('P', 'R') or r['pff_NOPLAY'] == '1' or r['pff_SPECIALTEAMSTYPE']: continue
        o, d = r['pff_OFFTEAM'], r['pff_DEFTEAM']
        wk = r['pff_WEEK']; wk = 14 if wk == 'CC' else int(wk)
        epa = f(r['pff_EXPECTED_POINTS_ADDED'])
        if epa is None: continue
        gain = f(r['pff_GAINLOSSNET'], 0)
        out.append(dict(g=r['pff_GAMEID'], wk=wk, date=r['pff_GAMEDATE'], o=M.get(o, o), d=M.get(d, d), ofbs=o in M, dfbs=d in M,
            q=int(r['pff_QUARTER'] or 0), down=int(r['pff_DOWN'] or 0), dist=f(r['pff_DISTANCE'], 0), ytg=f(r['pff_YARDS_TO_GOAL_LINE'], 50),
            epa=epa, ep=f(r['pff_EXPECTED_POINTS'], 0), succ=r['pff_OFFSUCCESS'] == 'T', gt=r['pff_GARBAGETIME'] == '1', sd=f(r['pff_SCOREDIFFERENTIAL'], 0),
            rp=r['pff_RUNPASS'], gain=gain, press=bool(r['pff_QBPRESSURE']), sack=r['pff_SACK'] not in ('', '0'), to=r['pff_TURNOVER'] not in ('', '0', 'F'),
            pen=bool(r['pff_PENALTY']), drive=r['pff_DRIVEID'] or (r['pff_GAMEID'] + '-' + r['pff_DRIVE']), dend=r['pff_DRIVEENDEVENT'],
            ttt=f(r['pff_TIMETOTHROW']), box=f(r['pff_BOXPLAYERS']), opl=players(r['pff_OFFPLAYERS'], r['pff_OFFPLAYERSRATINGS']), dpl=players(r['pff_DEFPLAYERS'], r['pff_DEFPLAYERSRATINGS'])))
    print(fn, len(out), file=sys.stderr)
pickle.dump(out, open('/home/claude/val/plays.pkl', 'wb'))
print('plays', len(out), 'games', len({p['g'] for p in out}))
