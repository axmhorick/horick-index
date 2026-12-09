# Dynasty (Dec 9): transfer details on player cards + a thinner late signing period. Idempotent. Run on sim.html and
# on the DECRYPTED private sim (then re-encrypt with the same salt). Needs sim_patch_recprofile.py first.
#  - Transfers: signing a portal player (or a player who follows you) now records the details (p.trInfo: year, old
#    school, rating and class when he came in, his NIL deal, the rival collective's offer he turned down). His card's
#    Background shows them, plus why he left (followed you; a backup at a real program looking to play; or a reason
#    that fits a made-up transfer). Transfers already on your roster show what's known (old school, NIL deal, rival bid).
#  - Late signing period: most good prospects who were still uncommitted have signed elsewhere by then (about 92% of
#    5-stars, 75% of 4-stars, 35% of 3-stars), unless you offered him and are leading or close; and the new names added
#    in the late period are a tier lower (drawn as if from a program 35 prestige points lower).
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'p.trInfo' in s: print('already', p); sys.exit()
assert 'function recProfileRows(' in s, 'run sim_patch_recprofile.py first'
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

rep("p.pay = portalCost(p); setupPlayer(p); revealNote(p); S.roster.push(p);",
    "p.pay = portalCost(p); setupPlayer(p); revealNote(p); p.trInfo = { y: S.year, from: p.from, pay: p.pay, bid: p.bid ? { t: p.bid.t, amt: p.bid.amt } : null, ovr: p.ovr, cls: p.cls, real: !!(p.from && RR[p.from] && RR[p.from].some((r) => r[0] === p.n)) }; S.roster.push(p);")
rep("q.tr = true; q.follow = F.from;", "q.tr = true; q.follow = F.from; q.trInfo = { y: S.year, from: F.from, follow: 1, ovr: q.ovr, cls: q.cls };")
rep("    if (p.wo) h += r('How he got here', 'Preferred walk-on');\n    else if (p.tr && p.from) h += r('How he got here', `Transfer from ${esc(p.from)}${p.follow ? ' (followed you)' : ''}`);",
    """    if (p.wo) h += r('How he got here', 'Preferred walk-on');
    else if (p.tr) { const T = p.trInfo || {}, from = T.from || p.from || p.follow || 'another program';
      h += r('How he got here', `Transfer from ${from === 'another program' ? from : esc(from)}${T.y ? ` (${T.y + 1} portal)` : ''}`);
      const why = T.follow || p.follow ? `Followed you from ${esc(p.follow || from)}` : T.real ? `A backup at ${esc(from)} looking for a starting job` : ['More playing time', 'Closer to home', 'A coaching change at his old school', 'A bigger NIL deal', 'A better fit for his game'][(p.n.length + (p.id || 0)) % 5];
      h += r('Why he transferred', why);
      if (T.ovr != null && T.ovr !== p.ovr) h += r('Rating when he arrived', `${T.ovr} (now ${p.ovr})`);
      if (T.pay || p.pay) h += r('NIL deal to sign', money(T.pay || p.pay));
      const B = T.bid || p.bid; if (B && B.t) h += r('Turned down', `${esc(B.t)}'s collective (${money(B.amt)})`); }""")
rep("      recruits = R0.board.filter((p) => p.st === 'open'); for (const x of makeBoard(pr, 45 - recruits.length, true)) recruits.push(x);",
    "      const KEEP = { 5: 0.08, 4: 0.25, 3: 0.65, 2: 1 }; // the good ones mostly signed elsewhere already\n"
    "      recruits = R0.board.filter((p) => p.st === 'open').filter((p) => { if (p.off && p.mi >= p.ci - 5) return true; if (R() < (KEEP[p.stars] ?? 1)) return true; p.st = 'other'; return false; });\n"
    "      for (const x of makeBoard(clamp(pr - 35, 5, 100), 45 - recruits.length, true)) recruits.push(x); // late additions: a tier lower")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
