# Dynasty: long-run competitive balance. Programs rise and fall over the years instead of
# the same elite teams staying on top forever; no team runs away from the field.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*PARITY*/' in s: print('parity already in', p); sys.exit(0)
old = "for (const [n, T] of Object.entries(S.teams)) { if (n === S.team) continue; const r = T.off - T.def, tgt = T.base + clamp((T.w - 6) * 0.25, -1.5, 1.5) + clamp((nilOf(n) - 25) * 0.06, -1.2, 1.6) + ((S.classPts && S.classPts[n]) || 0) / 2500; const nr = r + 0.4 * (tgt - r) + gauss() * 2.6; const dd = (nr - r) / 2; T.off += dd; T.def -= dd; }"
assert old in s, 'regression line not found'
new = """/*PARITY*/ parityYear();"""
s = s.replace(old, new, 1)
fn = r"""
  // ==== ⚖️ Competitive balance over a long dynasty ====
  // Each program has a long-run level (T.base) that slowly follows its results but is always pulled back
  // toward where it really started (T.b0), so programs can rise and fall over a decade without anyone running away.
  // Great seasons cost talent (draft, transfers, coordinators hired away); bad ones bring portal help and new coaches.
  function parityYear() {
    const lg = (S.carousel && S.carousel.year === S.year) ? S.carousel.log : [];
    const hired = new Set(lg.filter((x) => x.k === 'hired').map((x) => x.t)), lost = new Set(lg.filter((x) => x.k === 'left').map((x) => x.t));
    S.parity = S.parity || { y: 0, notes: [] }; const notes = [];
    const soft2 = (x, hi, lo) => x > hi ? hi + (x - hi) * 0.35 : x < lo ? lo + (x - lo) * 0.35 : x;
    const soft = (x, hi, lo) => x > hi ? hi + (x - hi) * 0.45 : x < lo ? lo + (x - lo) * 0.45 : x;
    for (const [n, T] of Object.entries(S.teams)) {
      if (n === S.team) continue;
      if (T.b0 == null) T.b0 = T.base;
      const r = T.off - T.def, gp = T.w + T.l;
      // the anchor itself eases toward the pack over ~8 years: today's outliers don't stay outliers forever
      const yrs = clamp((S.year - Y.year) / 8, 0, 1), anc = T.b0 + (soft2(T.b0, 24, -21) - T.b0) * yrs;
      // the program's level: 14% toward this year's team, 10% back toward its historical level, never more than 10 points away from it
      T.base = clamp(T.base + 0.14 * (r - T.base) + 0.10 * (anc - T.base), anc - 10, anc + 10);
      let tgt = T.base + clamp((T.w - 6) * 0.2, -1.2, 1.2) + clamp((nilOf(n) - 25) * 0.05, -1, 1.3) + ((S.classPts && S.classPts[n]) || 0) / 2500;
      // what a great season costs: early draft entries, starters poached in the portal, coordinators hired away
      if (gp && T.w >= 13) tgt -= 2.4; else if (gp && T.w >= 11) tgt -= 1.4;
      // what a bad season brings: transfers chasing playing time, a fresh start
      if (gp && T.w <= 2) tgt += 1.6; else if (gp && T.w <= 4) tgt += 0.8;
      // a coaching change: new coaches swing a program either way, but usually up at a struggling one
      if (hired.has(n)) { const k = (T.w <= 5 ? 1.2 : 0) + gauss() * 2.4; tgt += k; T.base = clamp(T.base + k * 0.5, anc - 10, anc + 10); if (Math.abs(k) >= 3) notes.push({ t: n, k: +k.toFixed(1) }); }
      if (lost.has(n)) tgt -= 1.5;
      tgt = soft(tgt, 27, -24); // diminishing returns at the extremes
      const nr = soft(r + 0.45 * (tgt - r) + gauss() * 2.9, 33, -30); const dd = (nr - r) / 2; T.off += dd; T.def -= dd;
    }
    S.parity = { y: S.year, notes: notes.slice(0, 6) };
    const up = notes.filter((x) => x.k > 0).sort((a, b) => b.k - a.k)[0];
    if (up && TM(up.t)) S.news.unshift(`📈 Experts expect a big jump at ${up.t} under its new head coach.`);
  }
"""
anchor = "  function newSeason() {"
assert anchor in s
s = s.replace(anchor, fn + anchor, 1)
# in-season momentum: a bit less (each game moved a team 2.5% of its margin vs. expectation)
o2 = "const d = 0.025 * sgn * perf; T.off += d; T.def -= d; };"
assert o2 in s
s = s.replace(o2, "const d = 0.021 * sgn * perf; T.off += d; T.def -= d; };", 1)

o3 = "me.off = st.off + pull; me.def = st.def - pull;"
assert o3 in s
s = s.replace(o3, o3 + " { const rr = me.off - me.def, ex = rr > 27 ? (rr - 27) * 0.4 : rr < -24 ? (rr + 24) * 0.4 : 0; me.off -= ex / 2; me.def += ex / 2; } /* diminishing returns at the extremes, for you too */", 1)
open(p, 'w', encoding='utf-8').write(s); print('parity patched', p)
