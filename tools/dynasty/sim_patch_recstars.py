# Dynasty (Dec 10): every player card shows the stars he had as a recruit, not just players you recruited.
# Idempotent. Run after sim_patch_recprofile.py, on sim.html and on the DECRYPTED private sim (then re-encrypt).
#  - Your recruits and the real 2027 class: their actual board stars (unchanged).
#  - Players from the real 2026 rosters (and real transfers): the game has no recruiting history for them, so the card
#    shows an estimate, labeled "(est.)". It's drawn once and kept, from how programs at that level really recruit
#    (a blue blood's roster is mostly 4- and 5-stars, a rebuilding Group of 5 roster mostly 2- and 3-stars), nudged up
#    for players on the NFL big board (top 50: always 4-5 stars) and for starters.
#  - Made-up roster fill-ins: stars that match their potential. Preferred walk-ons stay unranked.
#  - Transfers you're looking at in the portal show their recruit rating too.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function recStars(' in s: print('already', p); sys.exit()
assert 'function recProfileRows(' in s, 'run sim_patch_recprofile.py first'
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)
rep("  function recProfileRows(p) {", r"""  function recStars(p) { // { s: stars, est: estimated? } for any player
    if (p.stars) return { s: p.stars, est: 0 }; if (p.wo || p.pwo) return null;
    if (p.rs0) return p.rs0;
    const real = p.rl || (p.from && !p.town); let s0;
    if (real) { const t = p.from || S.team, pr = TM(t) ? prestigeOf(t) : 50, r = seeded('stars:' + p.n + '|' + t);
      const P = pr >= 88 ? [0.25, 0.56, 0.18] : pr >= 76 ? [0.1, 0.5, 0.37] : pr >= 64 ? [0.03, 0.3, 0.57] : pr >= 50 ? [0.01, 0.1, 0.62] : [0, 0.04, 0.52];
      const x = r(); s0 = x < P[0] ? 5 : x < P[0] + P[1] ? 4 : x < P[0] + P[1] + P[2] ? 3 : 2;
      const bb = p.bb || 0; if (bb && bb <= 50) s0 = Math.max(s0, r() < 0.5 ? 5 : 4); else if (bb && bb <= 150 && r() < 0.7) s0 = Math.max(s0, 4); else if (bb && s0 < 3) s0 = 3;
      if (s0 < 5 && p.ovr >= 85 && r() < 0.25) s0++;
      p.rs0 = { s: s0, est: 1 }; return p.rs0; }
    if (p.pa != null) { s0 = p.pa >= 93 ? 4 : p.pa >= 84 ? 3 : 2; p.rs0 = { s: s0, est: 0 }; return p.rs0; }
    return null;
  }
  const starRow = (p) => { const x = recStars(p); return x ? `<div class="arow"><span>Recruit rating${x.est ? ' (est.)' : ''}</span><span style="text-align:right"${x.est ? ' title="Estimated: the game has no recruiting history for this real player"' : ''}>${'★'.repeat(x.s)}${'☆'.repeat(Math.max(0, 5 - x.s))}${p.rank ? ` · No. ${p.rank} nationally` : ''}</span></div>` : ''; };
  function recProfileRows(p) {""")
rep("    if (p.stars) h += r('Recruit rating', `${'★'.repeat(p.stars)}${'☆'.repeat(Math.max(0, 5 - p.stars))}${p.rank ? ` · No. ${p.rank} nationally` : ''}`);",
    "    h += starRow(p); // every player: real stars, or an estimate for real players we have no history for")
rep("${p.town || (mine && recProfileRows(p)) ?", "${p.town || (mine && recProfileRows(p)) || (!mine && p.tr && starRow(p)) ?")
rep("${mine ? recProfileRows(p) : ''}</div>", "${mine ? recProfileRows(p) : p.tr ? starRow(p) : ''}</div>")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
