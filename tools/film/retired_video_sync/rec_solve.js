// the same solver for readings that were already taken (a screen recording): S = [{ t, c }], any spacing, from any number of recordings
function solveSamples(P, S) {
  const F = fitQuarters(S), a = {}, open = []; if (F.length < 12) return { a, open, few: true, n: F.length };
  const I = P.map((p, i) => ({ i, g: p.q <= 4 ? G0(p.q, clk(p.c)) : null })).filter((x) => x.g != null);
  for (const { i, g } of I) { if (clk(P[i].c) === 0) continue; if (I.some((x) => x.i > i && x.i - i <= 2 && x.g === g)) continue; // two snaps on one clock: only the later one moves it
    const B = bracket(F, g); if (!B) continue; const w = B.hi - B.lo; if (w <= 4 && w > -3) a[i] = Math.round(Math.max(0, (B.lo + B.hi) / 2 - 0.75) * 10) / 10; else if (w > 4 && w < 420) open.push({ i, lo: B.lo, hi: B.hi }); }
  const K = Object.keys(a).map(Number).sort((x, y) => x - y); for (let k = 1; k < K.length; k++) if (a[K[k]] - a[K[k - 1]] < 4) delete a[K[k - 1]]; return { a, open, n: F.length };
}
// where a second, shorter recording should look: evenly through each stretch that is still open
function probeSpots(open, gap = 4) { const o = []; for (const { lo, hi } of open) { const n = Math.min(14, Math.max(1, Math.ceil((hi - lo) / gap) - 1)); for (let k = 1; k <= n; k++) o.push(lo + (hi - lo) * k / (n + 1)); } o.sort((x, y) => x - y); return o.filter((t, k) => !k || t - o[k - 1] > 1.5); }
