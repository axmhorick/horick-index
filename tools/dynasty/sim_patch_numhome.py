# Dynasty (Dec 9): position-appropriate numbers for every new player, and a hometown + high school on every made-up
# player's card. Idempotent. Run on sim.html and on the DECRYPTED private sim (then re-encrypt with the same salt).
#  - Other programs' made-up signing classes (seasons after 2026) wore random numbers 1-99 (a QB in the 70s, a
#    lineman in the 20s). They now get a free number that fits the position (same table as your roster: linemen
#    50-79, receivers single digits/teens/80s, DBs under 50 ...), chosen with a separate seeded generator so the
#    players' ratings stay exactly what they were.
#  - Your own roster already gets fitting numbers on every save (fixNums); unchanged.
#  - Player cards: any made-up player without a hometown (roster fill-ins, walk-ons, made-up transfers) gets one from
#    your recruiting footprint the first time his card opens, with a real high school program in that state where we
#    have one. Real players (real rosters, the real 2027 class, real transfers) are left alone.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'num-fit (Dec 9)' in s: print('already', p); sys.exit()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

rep("    const taken = new Set(pool.map((x) => x.num));",
    "    const taken = new Set(pool.map((x) => x.num)), tk = new Set(pool.map((x) => SIDE(x.g) + '|' + +x.num)); // num-fit (Dec 9): tk = side|number already worn")
rep("          let num = String(1 + Math.floor(rr() * 99)), tries = 0; while (taken.has(num) && tries++ < 20) num = String(1 + Math.floor(rr() * 99)); taken.add(num);\n",
    "          let num = String(1 + Math.floor(rr() * 99)), tries = 0; while (taken.has(num) && tries++ < 20) num = String(1 + Math.floor(rr() * 99)); taken.add(num);\n"
    "          { const r2 = rng(hs(team + '|' + yrIn + '|' + g + '|' + i + '|num')), L0 = NUMS[g] || [rng_(1, 99), []], free = (P0) => P0.filter((x) => !tk.has(SIDE(g) + '|' + x)); // a number that fits his position (separate generator: ratings unchanged)\n"
    "            const c = free(L0[0]).length ? free(L0[0]) : free(L0[0].concat(L0[1])).length ? free(L0[0].concat(L0[1])) : L0[0]; num = String(c[Math.floor(r2() * c.length)]); tk.add(SIDE(g) + '|' + num); }\n")
rep("    genExtra(p); const mine = isMine(p), k = know(p)",
    "    if (!p.town && !p.rl && !p.real && !p.from && POS_ATTR[p.pos]) { try { if (!p.hs) p.hs = pickState(stOf(S.team), S.team); homeTown(p); } catch (e) {} } // made-up players get a hometown and high school\n"
    "    genExtra(p); const mine = isMine(p), k = know(p)")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
