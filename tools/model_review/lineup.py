import pickle, collections, re, statistics as st
P = pickle.load(open('plays.pkl', 'rb'))
def grp(lbl, side):
    l = lbl.upper()
    if side == 'o':
        if l.startswith('QB'): return 'QB'
        if l.startswith(('HB', 'FB', 'RB', 'BB', 'WB')): return 'RB'
        if l in ('LT', 'RT'): return 'OT'
        if l in ('LG', 'RG', 'C'): return 'IOL'
        if l.startswith('TE'): return 'TE'
        if 'WR' in l: return 'WR'
        return None
    if l in ('LE', 'RE', 'LEO', 'REO', 'LOLB', 'ROLB', 'LED', 'RED'): return 'EDGE'
    if l in ('NT', 'DLT', 'DRT', 'LDT', 'RDT', 'NTL', 'NTR', 'DT', 'NLT', 'NRT'): return 'DI'
    if 'CB' in l: return 'CB'
    if l in ('FS', 'SS', 'SSR', 'SSL', 'FSR', 'FSL') or l.startswith(('FS', 'SS')): return 'S'
    if 'LB' in l: return 'LB'
    return None
# per player per game: snaps, grade sum, group
pg = collections.defaultdict(lambda: [0, 0.0]); pos = collections.defaultdict(collections.Counter); team = {}
unk = collections.Counter()
for p in P:
    if p['gt']: continue
    for side, key, t in (('o', 'opl', p['o']), ('d', 'dpl', p['d'])):
        for pid, lbl, gr in p[key]:
            g = grp(lbl, side)
            if not g: unk[(side, lbl)] += 1; continue
            x = pg[(pid, p['g'])]; x[0] += 1; x[1] += gr; pos[pid][g] += 1; team[pid] = t
print('unmapped labels', unk.most_common(15))
tot = collections.defaultdict(lambda: [0, 0.0])
for (pid, g), (n, s) in pg.items(): tot[pid][0] += n; tot[pid][1] += s
main = {pid: c.most_common(1)[0][0] for pid, c in pos.items()}
# per-snap grade distribution by group among regulars
by = collections.defaultdict(list)
for pid, (n, s) in tot.items():
    if n >= 300: by[main[pid]].append(s / n)
for g, v in sorted(by.items()): print(g, len(v), 'mean %.4f sd %.4f p10 %.4f p90 %.4f' % (st.mean(v), st.pstdev(v), sorted(v)[len(v)//10], sorted(v)[9*len(v)//10]))
pickle.dump(dict(pg=dict(pg), tot=dict(tot), main=main, team=team), open('players.pkl', 'wb'))
