"""Box-score production per player from the PFF play feeds (Dec 22), for the market price.
Counts per player (PFF id 'TEAM NN' offense / 'TEAM DNN' defense): passing (att, comp, yds, td, int), rushing (att, yds, td),
receiving (targets, rec, yds, td), defense (tackles, assists, stops, missed tackles, sacks, pressures, INT, PBU, FF),
pass-block pressures allowed (from pressure detail), plus each game's date so later steps can order a player's games.
Writes prodstats.csv and game_dates.json. Private (PFF)."""
import collections, csv, json, re, os
import pandas as pd
U = '/mnt/user-data/uploads/'
FEEDS = ['play_feed_3.csv', 'play_feed_Week_11.csv', 'play_feed__1_.csv', '1efcc4fb-play_feed_2.csv', '6aacf63a-play_feed_3.csv',
         '0f91fe36-play_feed_4.csv', '6ce86bff-play_feed_5.csv']
C = ['pff_PLAYID', 'pff_GAMEID', 'pff_GAMEDATE', 'pff_SPECIALTEAMSTYPE', 'pff_NOPLAY', 'pff_RUNPASS', 'pff_PASSER', 'pff_PASSRESULT',
     'pff_PASSRECEIVERTARGET', 'pff_BALLCARRIER', 'pff_GAINLOSS', 'pff_TOUCHDOWN', 'pff_SACK', 'pff_TACKLE', 'pff_TACKLEASSIST', 'pff_STOP',
     'pff_MISSEDTACKLE', 'pff_INTERCEPTION', 'pff_PASSBREAKUP', 'pff_FORCEDFUMBLE', 'pff_QBPRESSURE', 'pff_PRESSUREDETAIL', 'pff_OFFTEAM']
S = collections.defaultdict(collections.Counter)
GD = {}; seen = set()
ids = lambda v: [x.strip() for x in str(v).split(';') if x.strip() and x.strip() != 'nan'] if v == v and v is not None else []
pid1 = lambda v: re.sub(r'\s*\(.*\)$', '', str(v)).strip() if v == v and v else None
for fn in FEEDS:
    p = U + fn
    if not os.path.exists(p): continue
    for df in pd.read_csv(p, usecols=lambda c: c in C, dtype=str, chunksize=200000):
        df = df[~df.pff_PLAYID.isin(seen)]; seen.update(df.pff_PLAYID)
        for g, d in zip(df.pff_GAMEID, df.pff_GAMEDATE):
            if g == g and d == d: GD[g] = d
        df = df[(df.pff_SPECIALTEAMSTYPE.isna()) & (df.pff_NOPLAY != '1') & df.pff_RUNPASS.isin(['P', 'R'])]
        for r in df.itertuples(index=False):
            gain = float(r.pff_GAINLOSS) if r.pff_GAINLOSS == r.pff_GAINLOSS and r.pff_GAINLOSS else 0.0
            td = set(ids(r.pff_TOUCHDOWN)); sacks = ids(r.pff_SACK)
            if r.pff_RUNPASS == 'P':
                q = pid1(r.pff_PASSER)
                if q and not sacks:
                    res = r.pff_PASSRESULT; S[q]['att'] += res in ('COMPLETE', 'INCOMPLETE', 'INTERCEPTION', 'BATTED PASS', 'HIT AS THREW', 'THROWN AWAY') or 0
                    if res == 'COMPLETE':
                        S[q]['comp'] += 1; S[q]['pyds'] += gain
                        t = pid1(r.pff_PASSRECEIVERTARGET)
                        if t: S[t]['rec'] += 1; S[t]['ryds'] += gain; S[t]['rtd'] += t in td
                        if t and t in td: S[q]['ptd'] += 1
                    if res == 'INTERCEPTION': S[q]['int'] += 1
                t = pid1(r.pff_PASSRECEIVERTARGET)
                if t: S[t]['tgt'] += 1
                bc = pid1(r.pff_BALLCARRIER)
                if bc and q and bc == q and r.pff_PASSRESULT in ('RUN', 'SCRAMBLE') or (bc and r.pff_PASSRESULT == 'RUN'):
                    S[bc]['ratt'] += 1; S[bc]['ruyds'] += gain; S[bc]['rutd'] += bc in td
            else:
                bc = pid1(r.pff_BALLCARRIER)
                if bc: S[bc]['ratt'] += 1; S[bc]['ruyds'] += gain; S[bc]['rutd'] += bc in td
            for x in ids(r.pff_TACKLE): S[x]['tkl'] += 1
            for x in ids(r.pff_TACKLEASSIST): S[x]['ast'] += 1
            for x in ids(r.pff_STOP): S[x]['stop'] += 1
            for x in ids(r.pff_MISSEDTACKLE): S[x]['mt'] += 1
            for x in sacks: S[x]['sack'] += 1 / len(sacks)
            for x in ids(r.pff_INTERCEPTION): S[x]['dint'] += 1
            for x in ids(r.pff_PASSBREAKUP): S[x]['pbu'] += 1
            for x in ids(r.pff_FORCEDFUMBLE): S[x]['ff'] += 1
            for x in ids(r.pff_QBPRESSURE): S[x]['pr'] += 1
            for part in str(r.pff_PRESSUREDETAIL).split(';') if r.pff_PRESSUREDETAIL == r.pff_PRESSUREDETAIL else []:
                m = re.match(r'\s*\S+ D\d+ \([A-Z]+\)\s+(\S+ \d+)', part)
                if m: S[m.group(1)]['pa'] += 1   # pressure allowed by this blocker
    print(fn, len(seen), flush=True)
K = ['att', 'comp', 'pyds', 'ptd', 'int', 'ratt', 'ruyds', 'rutd', 'tgt', 'rec', 'ryds', 'rtd', 'tkl', 'ast', 'stop', 'mt', 'sack', 'pr', 'dint', 'pbu', 'ff', 'pa']
with open('prodstats.csv', 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['pid'] + K)
    for p, c in S.items(): w.writerow([p] + [round(c[k], 1) for k in K])
json.dump(GD, open('game_dates.json', 'w'))
print('players', len(S), 'games', len(GD))
