// ======================================================================== play reconstruction (accuracy pass, Dec 22)
// World: x = yards from the back of the offense's end zone (goal line 10, LOS 10 + x0), y = yards from the offense's left sideline.
// The offense always attacks toward +x. Everything charted is used as charted: spots, motion, routes, throw, run concept and direction,
// hole, first contact, yards after contact, tacklers, pressures. What isn't charted (exact steps, who each blocker takes) follows the concept's rules.
const DT = 0.05; let SNAP = 1.4;
// Who's coming and how, from the charting: blitzers (rushed from off the ball) and their gap, linemen and edges who dropped, stunts, simulated pressure.
// PFF names the looper only when he came free (type S); otherwise the pair is read from who won inside or outside, and marked likely.
const GAPX = { A: 0.65, B: 1.95, C: 3.3, D: 4.4, E: 5.4 }, gapOf = (l) => (Math.abs(l) < 1.35 ? 'A' : Math.abs(l) < 2.7 ? 'B' : Math.abs(l) < 4.1 ? 'C' : 'E');
function pressOf(P) {
  if (P._pr) return P._pr; const out = { n: (P.ru || []).length, blitz: [], drops: [], bail: [], stunt: null, sim: false, mug: P.mug || '' }; if (P.rp !== 'P' || !P.ru) return out;
  const Q = new Map(P.D.map((d) => [d[0], { num: d[0], lab: d[1], lat: d[2], dep: d[3] }])), R = P.ru.map((n) => Q.get(n)).filter(Boolean), up = (d) => d.dep <= 1.6 && /^(LEO|LE|DLT|NT|DRT|RE|REO|NLT|NRT|LOLB|ROLB)$/.test(d.lab), ub = new Map((P.ub || []).map((x) => [x[0], x])), prd = new Map((P.prd || []).map((x) => [x[0], x]));
  const front = R.filter(up).sort((a, b) => a.lat - b.lat), used = front.map((d) => d.lat);
  for (const d of R) if (!up(d)) { const u = ub.get(d.num); let x; if (u && GAPX[u[1][1]]) x = GAPX[u[1][1]] * (u[1][0] === 'R' ? 1 : -1); else if (d.dep <= 1.6 && Math.abs(d.lat) < 6) x = d.lat || 0.4; else { let bs = 1e9; for (const g of ['A', 'B', 'C', 'E']) for (const s of [-1, 1]) { const y = GAPX[g] * s, c = Math.abs(y - clamp(d.lat, -5.4, 5.4)) + (used.some((z) => Math.abs(z - y) < 0.7) ? 1.2 : 0); if (c < bs) { bs = c; x = y; } } } used.push(x); out.blitz.push({ num: d.num, lab: d.lab, lat: x, gap: gapOf(x), side: x > 0 ? 'right' : 'left', sure: !!u }); }
  for (const n of P.cp || []) { const d = Q.get(n); if (d && up(d)) out.drops.push(d); else if (d && P.mug && d.dep <= 1.6 && Math.abs(d.lat) < 4) out.bail.push(d); }
  out.sim = out.n <= 4 && out.blitz.length > 0 && out.drops.length > 0;
  if (P.stn && front.length > 1) {
    const nb = (d, s) => front.filter((x) => x !== d && (s > 0 ? x.lat > d.lat : x.lat < d.lat)).sort((a, b) => Math.abs(a.lat - d.lat) - Math.abs(b.lat - d.lat))[0]; let loop = front.find((d) => (ub.get(d.num) || [])[2] === 'S'), exit = null, sure = false;
    if (loop) { const u = ub.get(loop.num); exit = GAPX[u[1][1]] ? GAPX[u[1][1]] * (u[1][0] === 'R' ? 1 : -1) : null; sure = true; }
    else { const how = (d) => (prd.get(d.num) || [])[1], edge = (d) => Math.abs(d.lat) > 3; loop = front.find((d) => how(d) === 'U') || front.find((d) => (edge(d) && how(d) === 'I') || (!edge(d) && how(d) === 'O')); if (!loop) { const E = front.filter(edge); loop = E.length ? E[(P.i || 0) % E.length] : front[0]; } }
    const wide = Math.abs(loop.lat) > 3, sg = exit != null ? Math.sign(exit - loop.lat) || 1 : wide ? -Math.sign(loop.lat) : Math.sign(loop.lat) || 1, pick = nb(loop, sg) || nb(loop, -sg);
    if (pick) { if (exit == null) exit = wide ? Math.sign(loop.lat) * 0.65 : Math.sign(pick.lat - loop.lat) * 5; out.stunt = { loop: loop.num, pick: pick.num, exit, gap: gapOf(exit), sure }; } }
  Object.defineProperty(P, '_pr', { value: out, enumerable: false }); return out;
}
function buildPlay(G, P) {
  let seed = (P.i || 1) % 2147483647; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; rnd(); // same play, same picture every time
  const offTeam = G.teams[G.codes.indexOf(P.o)], defTeam = G.teams[G.codes.indexOf(P.o) ^ 1];
  const los = 10 + P.x0, by = HASHY[P.h] || 26.67, xe = clamp(10 + clamp(P.xe, -10, 110), 0.3, 119.7), isPass = P.rp === 'P';
  const pl = [], used = [], CY = (y) => clamp(y, 0.6, 52.7);
  const place = (x, y) => { for (let k = 0; k < 6; k++) { if (!used.some((q) => Math.abs(q[0] - x) < 0.8 && Math.abs(q[1] - y) < 0.8)) break; y += (k % 2 ? -1 : 1) * 0.9 * (k + 1); } used.push([x, y]); return [x, y]; };
  const order = (L) => L.slice().sort((a, b) => /^(C|LG|RG|LT|RT|QB)$/.test(b[1]) - /^(C|LG|RG|LT|RT|QB)$/.test(a[1]));
  const mk = (side, L, team) => { const spot = new Map(); for (const p of order(L)) spot.set(p, side === 'O' ? place(los - p[3], CY(by + p[2])) : place(Math.min(119.3, los + Math.max(p[3], 0.7)), CY(by + p[2]))); for (const p of L) pl.push({ side, num: p[0], lab: p[1], gr: p[4], team, p0: spot.get(p) }); };
  mk('O', P.O, offTeam); mk('D', P.D, defTeam);
  const O = pl.filter((q) => q.side === 'O'), D = pl.filter((q) => q.side === 'D'), IX = new Map(pl.map((q, i) => [q, i])), lat = (q) => q.p0[1] - by, dep = (q) => q.p0[0] - los;
  const find = (num, side) => num && pl.find((q) => q.num === num && (!side || q.side === side)), isOL = (q) => /^(LT|LG|C|RG|RT)$/.test(q.lab), isTE = (q) => /^TE/.test(q.lab), isBack = (q) => /^(HB|FB|RB|TB|WB|BB)/.test(q.lab);
  const qb = find(P.qb, 'O') || pl.find((q) => q.lab === 'QB') || O[0], C = pl.find((q) => q.lab === 'C') || qb;
  const carrier = find(P.bc, 'O') || (isPass ? find(P.tg, 'O') : null) || pl.find((q) => /^(HB|RB)/.test(q.lab)) || qb;
  const tackler = find(P.tk, 'D') || (P.sk ? find(P.fc, 'D') || find(((P.prd || []).slice(-1)[0] || [])[0], 'D') : null), first = find(P.fc, 'D') || tackler, helpers = (P.ta || []).map((n) => find(n, 'D')).filter((q) => q && q !== tackler), missed = (P.mt || []).map((n) => find(n, 'D')).filter((q) => q && q !== tackler && q !== first);
  const intr = P.it ? find(P.it, 'D') : null, gain = xe - los;
  // ---------------- before the snap: motion and shifts, ending at the charted spot
  const mots = []; for (const [num, live, code] of P.mv || []) { const q = find(num, 'O'); if (!q || isOL(q)) continue; const m = /^([LRB]):([LRB])(x|\{([LR])\})?/.exec(String(code).split('>').pop()); if (!m) continue; const y1 = lat(q), s = m[1]; let sx = q.p0[0], sy;
    if (s === 'B' && m[2] === 'B') { if (q === qb) continue; sy = Math.abs(y1) > 0.5 ? -y1 : (rnd() > 0.5 ? 1.5 : -1.5); } else if (s === 'B') { sy = m[2] === 'L' ? -1.5 : 1.5; sx = los - 5; }
    else { const sg = s === 'L' ? -1 : 1, crossed = m[3] === 'x' || m[2] === 'B' || (m[4] && m[4] !== s); sy = crossed ? sg * (Math.abs(y1) > 12 ? 7 : 10) : y1 + sg * 7; if (m[2] === 'B' || isBack(q)) sx = los - 1.2; }
    mots.push({ q, live, from: [sx, CY(by + sy)] }); }
  const lead = Math.max(0, ...mots.map((m) => dist(m.from, m.q.p0) / 5.6 + (m.live ? 0 : 0.9)));
  SNAP = clamp(1.4 + lead * 0.95, 1.4, 4.6);
  // ---------------- scripted paths for the offense (waypoints with arrival times)
  const path = new Map(); for (const q of pl) path.set(q, [[0, ...q.p0], [SNAP, ...q.p0]]);
  for (const { q, live, from } of mots) { const t1 = SNAP - (live ? 0 : 0.8), t0 = Math.max(0.15, t1 - dist(from, q.p0) / 5.6); path.set(q, [[0, ...from], [t0, ...from], [t1, ...q.p0], ...(live ? [] : [[SNAP, ...q.p0]])]); q.mot = live ? Math.sign(q.p0[1] - from[1]) : 0; }
  const go = (q, pts, t0, speed) => { const P0 = path.get(q); let [t, x, y] = P0[P0.length - 1]; t = Math.max(t, t0); if (P0[P0.length - 1][0] < t0) P0.push([t0, x, y]); for (const p of pts) { const d = Math.hypot(p[0] - x, p[1] - y); t += Math.max(d / speed, 0.05); P0.push([t, p[0], p[1]]); x = p[0]; y = p[1]; } return t; };
  const posAt = (q, t) => { const P0 = path.get(q); if (t <= P0[0][0]) return [P0[0][1], P0[0][2]]; for (let i = 1; i < P0.length; i++) if (t <= P0[i][0]) { const a = P0[i - 1], b = P0[i]; const f = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return [lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; } const z = P0[P0.length - 1]; return [z[1], z[2]]; };
  const lastT = (q) => { const P0 = path.get(q); return P0[P0.length - 1][0]; };
  const routePts = (q, code, catchPt) => {
    const [d, out] = routeGeom(code), [x0, y0] = q.p0, lat0 = y0 - by, sd = Math.abs(lat0) < 0.4 ? (out >= 0 ? 1 : -1) * (y0 < 26.67 ? -1 : 1) : Math.sign(lat0), ex = Math.min(los + d, 118.5), ey = clamp(y0 + out * sd, 1, 52.3), pts = [];
    if (d <= 1.5) { pts.push([Math.min(x0, los - 0.5) + 0.3, y0 + (ey - y0) * 0.35]); pts.push([ex, ey]); }
    else if (Math.abs(out) < 4) { pts.push([ex, y0 + (ey - y0) * 0.5]); }
    else if (d > 9 && Math.abs(out) > 5 && Math.abs(out) < 16) { pts.push([los + d * 0.62, y0]); pts.push([ex, ey]); }
    else if (/^x/.test(code.replace(/^(f[lr]?|k[lr]?)/, ''))) { pts.push([los + Math.min(2, d), y0]); pts.push([ex, ey]); }
    else { pts.push([ex, y0]); pts.push([ex, ey]); }
    if (catchPt) { pts[pts.length - 1] = catchPt; const s = pts.length > 1 && pts[pts.length - 2]; if (s && s[0] > catchPt[0] + 3 && !/^(5|6|h|c)/.test(code)) s[0] = Math.max(x0 + 0.5, catchPt[0]); return pts; }
    const a = pts.length > 1 ? pts[pts.length - 2] : [x0, y0], b = pts[pts.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ext = Math.abs(out) < 4 && d > 15 ? 12 : /^(5|6)/.test(code) ? 0.8 : 5;
    pts.push([clamp(b[0] + (b[0] - a[0]) / L * ext, 0.5, 119), clamp(b[1] + (b[1] - a[1]) / L * ext, 0.8, 52.5)]); return pts;
  };
  // after the catch or the hole: to first contact, then the yards after contact, ending on the charted spot. Returns [contact time, end time].
  const finish = (q, t0, from, yEnd, vTop) => {
    const yc = P.yc != null && first && xe - P.yc > from[0] - 1.5 ? clamp(P.yc, 0, Math.max(0, xe - from[0])) : 0, cx = xe - yc, far = cx - from[0], end = [xe, CY(yEnd)], f = Math.abs(xe - from[0]) < 0.01 ? 1 : clamp(far / (xe - from[0]), 0, 1);
    const cp = [cx, lerp(from[1], end[1], f)]; let t = t0; const L = dist(from, cp); // builds speed like a runner: quick off the cut, top speed after ~15 yards
    if (L > 0.4) { const n = Math.max(1, Math.ceil(L / 4)); for (let k = 1; k <= n; k++) { const v = Math.min(vTop, 5.6 + (k - 0.5) * L / n * 0.19); const p = [lerp(from[0], cp[0], k / n), lerp(from[1], cp[1], k / n) + (n > 3 && k < n ? Math.sin(k / n * Math.PI * 2) * Math.min(1.6, L * 0.05) : 0)]; t = go(q, [[p[0], CY(p[1])]], t, v); } }
    const tc = t; if (yc > 0.3) t = go(q, [end], t, yc > 8 ? 7 : yc > 4 ? 5 : 3); return [tc, t];
  };
  let tEnd, tContact = null, ballPath = [], throwInfo = null, handoff = null, tMesh = null; const jobs = new Map(); // jobs: who each blocker takes, and from when
  const routes = Object.assign({}, P.rt || {}), genericRoutes = isPass && !P.rt;
  if (genericRoutes) for (const q of O) { if (/WR/.test(q.lab)) routes[q.num] = /^S/.test(q.lab) ? '6(6)' : '9'; else if (isTE(q) && q.num === P.tg) routes[q.num] = '6(5)'; }
  const target = isPass ? find(P.tg, 'O') : null, front = D.filter((d) => dep(d) < 2.2 && Math.abs(lat(d)) < 9), second = D.filter((d) => !front.includes(d) && dep(d) < 8 && Math.abs(lat(d)) < 9), rushers = new Set(P.ru || []), covers = new Set(P.cp || []);
  const taken2 = new Set(), take = (q, list, score) => { let b = null, bs = 1e9; for (const d of list) { if (taken2.has(d)) continue; const s = score(d); if (s != null && s < bs) { bs = s; b = d; } } if (b) taken2.add(b); return b; };
  const ttt = P.tt != null ? P.tt : (P.pd != null && P.pd < 0 ? 0.9 : 2.4), tThrow = SNAP + clamp(ttt, 0.4, 7);
  if (isPass) {
    // ---------------- quarterback: charted drop depth, rolls and movement off his spot
    const dd = Math.max(P.db || (P.sh === 'S' ? 6 : 7), -dep(qb) + (P.sh === 'S' ? 0.8 : 3)), k = P.dbt || '', roll = /^RR|^RL/.test(k) ? (k === 'RLR' ? 5 : k === 'RRL' ? -5 : k[1] === 'R' ? 9 : -9) : k === 'SR' || k === 'RSR' ? 4 : k === 'SL' || k === 'RSL' ? -4 : 0;
    const scr = P.sc && carrier === qb, rollAt = /^R[RL]$/.test(k); let t = SNAP + 0.05;
    const fake = P.pa && (find(P.pf, 'O') || O.find((q) => isBack(q)));
    if (fake && fake !== qb) { const sgn = Math.sign(lat(fake) - lat(qb)) || 1, m = [Math.min(qb.p0[0], fake.p0[0]) + 1, lerp(qb.p0[1], fake.p0[1], 0.4)]; t = go(qb, [[P.sh === 'S' ? qb.p0[0] - 0.3 : los - 4, qb.p0[1] + sgn * 0.4]], t, 3.6); const tm = go(fake, [m], SNAP + 0.1, 5); t = Math.max(t, tm); tMesh = tm; }
    const spot = [los - dd, CY(qb.p0[1] + (rollAt ? roll : 0))]; const back = go(qb, [spot], t, rollAt ? 5.4 : 4.6);
    if (P.sk) { const sp = [Math.min(xe, los - 0.3), CY(spot[1] + (roll && !rollAt ? roll * 0.7 : (rnd() - 0.5) * 3))]; const s0 = Math.max(back, tThrow - 0.8); go(qb, [sp], s0, Math.max(2, dist(posAt(qb, 99), sp) / Math.max(0.3, tThrow - s0))); tEnd = Math.max(tThrow, lastT(qb)); tContact = tEnd - 0.15; handoff = { q: qb, t: SNAP }; }
    else if (scr) { const sd = P.scd === 'L' ? -1 : P.scd === 'R' ? 1 : 0, ts = Math.max(back, tThrow - 0.5), out = [Math.min(los - 0.5, spot[0] + (sd ? 2.5 : 4)), CY(spot[1] + sd * 6.5)], t1 = go(qb, [out], ts, 5.6), up = [los + 0.5, CY(out[1] + sd * 2.5)]; if (xe > los) { const t2 = go(qb, [up], t1, 6.2); [tContact, tEnd] = finish(qb, t2, up, up[1] + sd * Math.min(5, gain * 0.2), 8.4); } else [tContact, tEnd] = finish(qb, t1, out, out[1] + sd * 2, 6); handoff = { q: qb, t: SNAP }; }
    else if (target === qb && P.pr === 'COMPLETE') { [tContact, tEnd] = finish(qb, Math.max(back, tThrow), spot, spot[1], 7); handoff = { q: qb, t: SNAP }; } // batted back to the passer
    else if (roll && !rollAt && tThrow > back + 0.3) { const p = [spot[0] + 0.8, CY(spot[1] + roll)], s0 = Math.max(back, tThrow - Math.abs(roll) / 4 - 0.35); go(qb, [p], s0, Math.max(3, Math.abs(roll) / Math.max(0.3, tThrow - 0.25 - s0))); }
    let catchPt = null, tCatch = null;
    if (!P.sk && !scr && target && target !== qb && P.pd != null) catchPt = [clamp(los + P.pd, 0.5, 119.5), clamp(P.pw != null ? P.pw : target.p0[1], 0.8, 52.5)];
    if (catchPt) { const qp = posAt(qb, tThrow), ds = dist(qp, catchPt), fl = clamp(ds / (P.pd > 18 ? 19 : 21), 0.3, 3); tCatch = tThrow + fl; throwInfo = { from: qp, to: catchPt, t0: tThrow, t1: tCatch, arc: clamp((P.pd > 14 ? ds / 5 : ds / 9), 0.6, 9) }; }
    const pbk = new Set(P.pb || []);
    for (const q of O) {
      if (q === qb) continue; const code = routes[q.num], pf = q === fake;
      if (q === target && catchPt) {
        const pts = routePts(q, code || '6(6)', catchPt); let L = 0, a = posAt(q, 99); for (const p of pts) { L += dist(a, p); a = p; } const s0 = Math.max(lastT(q), SNAP + 0.12), need = L / Math.max(0.35, tCatch - s0), hold = need < 4 ? Math.min(tCatch - s0 - L / 4.2, 1.6) : 0; // short routes and screens wait, then come open on time
        go(q, pts, s0 + Math.max(0, hold), clamp(L / Math.max(0.35, tCatch - s0 - Math.max(0, hold)), 2.5, 10)); const P0 = path.get(q), z = P0[P0.length - 1], w = P0[P0.length - 2]; z[0] = Math.max(tCatch, w[0] + 0.05);
        if (P.pr === 'COMPLETE' && !P.to) { const yac = xe - catchPt[0], edge = catchPt[1] < 26.67 ? -1 : 1, oob = P.nt === 'RAN'; const ye = oob ? (edge < 0 ? 0.6 : 52.7) : catchPt[1] - edge * Math.min(7, Math.abs(yac) * 0.22); [tContact, tEnd] = finish(q, z[0] + 0.08, catchPt, ye, 8.8); if (tEnd < tCatch + 0.35) tEnd = tCatch + 0.35; handoff = { q, t: tCatch }; }
        else if (intr) go(q, [[catchPt[0] - 2, catchPt[1]]], tCatch + 0.1, 4); else go(q, [[Math.min(119, catchPt[0] + 1.4), catchPt[1]]], tCatch + 0.02, 3.4);
      } else if (code && !isBlock(code)) { const chip = /^(f|k)/.test(code) && !pf ? 0.45 : 0; go(q, routePts(q, code), Math.max(lastT(q), SNAP + 0.12) + chip, isBack(q) ? 6 : isTE(q) ? 6.6 : 7.7); }
      else if (isOL(q) || pbk.has(q.num) || isTE(q) || isBack(q)) jobs.set(q, { pass: true, t: Math.max(SNAP + 0.05, lastT(q)) });
      else if (P.scr) jobs.set(q, { stalk: true, t: SNAP + 0.1 }); else go(q, [[q.p0[0] + 4, q.p0[1]]], SNAP + 0.2, 4);
    }
    // who blocks whom: linemen take rushers in order across the front, extra blockers take what's left, the rest help inside
    const R = D.filter((d) => rushers.has(d.num)).sort((a, b) => a.p0[1] - b.p0[1]), B = [...jobs.keys()].filter((q) => jobs.get(q).pass).sort((a, b) => (isOL(b) - isOL(a))), free = new Set(R), beat = new Map((P.prd || []).filter((x) => x[2]).map((x) => [x[2], x[0]])), un = new Set((P.prd || []).filter((x) => !x[2] || x[1] === 'U').map((x) => x[0]));
    for (const q of B) if (beat.has(q.num)) { const d = find(beat.get(q.num), 'D'); if (d && free.has(d)) { jobs.get(q).d = d; free.delete(d); } }
    for (const d of R) if (un.has(d.num)) free.delete(d);
    for (const d of [...free].sort((a, b) => Math.abs(lat(a)) - Math.abs(lat(b)))) { let b = null, bs = 5.5; for (const q of B) if (!jobs.get(q).d) { const s = Math.abs(q.p0[1] - d.p0[1]) + (isOL(q) ? 0 : 1); if (s < bs) { bs = s; b = q; } } if (b) { jobs.get(b).d = d; free.delete(d); } }
    for (const q of B) if (!jobs.get(q).d && isOL(q)) { let b = null, bs = 3; for (const d of R) { const s = Math.abs(q.p0[1] - d.p0[1]); if (s < bs) { bs = s; b = d; } } if (b) Object.assign(jobs.get(q), { d: b, help: true }); }
    if (catchPt) {
      ballPath = [{ t: SNAP, from: C.p0, to: posAt(qb, SNAP + 0.3), t1: SNAP + 0.3, arc: 0.3 }, { hold: qb, t0: SNAP + 0.3, t1: tThrow }, { t: tThrow, from: throwInfo.from, to: catchPt, t1: tCatch, arc: throwInfo.arc }];
      if (P.pr === 'COMPLETE' && !P.to) ballPath.push({ hold: target, t0: tCatch, t1: 99 }); else if (intr) { ballPath.push({ hold: intr, t0: tCatch, t1: 99 }); handoff = { q: intr, t: tCatch, def: true }; }
      else { const u = [(catchPt[0] - throwInfo.from[0]), (catchPt[1] - throwInfo.from[1])], ul = Math.hypot(...u) || 1, far = P.ic === 'OT' ? 4 : P.ic === 'UT' ? -1.5 : P.bu || /PD|BR|BP/.test(P.ic || '') ? -1 : 1.3; ballPath.push({ t: tCatch, from: catchPt, to: [catchPt[0] + u[0] / ul * far, catchPt[1] + u[1] / ul * far + 0.4], t1: tCatch + 0.5, arc: 0.6, drop: true }); tEnd = tCatch + 0.4; }
    } else if (!P.sk && !scr && target !== qb && P.pr && P.pr !== 'COMPLETE') { const f0 = posAt(qb, tThrow), sd = roll ? Math.sign(roll) : f0[1] < 26.67 ? -1 : 1, to = [los + 6, sd < 0 ? -2 : 55]; ballPath = [{ t: SNAP, from: C.p0, to: posAt(qb, SNAP + 0.3), t1: SNAP + 0.3, arc: 0.3 }, { hold: qb, t0: SNAP + 0.3, t1: tThrow }, { t: tThrow, from: f0, to, t1: tThrow + 1.1, arc: 3, drop: true }]; tEnd = tThrow + 1; } // thrown away
    else { ballPath = [{ t: SNAP, from: C.p0, to: posAt(qb, SNAP + 0.3), t1: SNAP + 0.3, arc: 0.3 }, { hold: qb, t0: SNAP + 0.3, t1: 99 }]; if (!tEnd) tEnd = tThrow + 0.5; if (!handoff) handoff = { q: qb, t: SNAP }; }
    if (intr && catchPt) { const s = [lerp(intr.p0[0], catchPt[0], 0.35), lerp(intr.p0[1], catchPt[1], 0.3)]; go(intr, [s], SNAP + 0.3, 4); const d = dist(posAt(intr, 99), catchPt); go(intr, [catchPt], Math.max(lastT(intr), tCatch - d / 6.5), 6.5); const P0 = path.get(intr); P0[P0.length - 1][0] = Math.max(tCatch, P0[P0.length - 2][0] + 0.05); }
    if (!tEnd) tEnd = (tCatch || tThrow) + 0.6;
  } else {
    // ---------------- run: direction of the call, the hole he hit, and the concept's blocking
    const HL = { LE: -5, LT: -3.3, LG: -1.95, ML: -0.65, MR: 0.65, RG: 1.95, RT: 3.3, RE: 5, 'JET SWEEP LEFT': -11, 'JET SWEEP RIGHT': 11, 'END AROUND - LEFT': -11, 'END AROUND - RIGHT': 11, 'REVERSE - LEFT': -11, 'REVERSE - RIGHT': 11 }, te = (s) => O.some((q) => isTE(q) && Math.sign(lat(q)) === s && Math.abs(lat(q)) < 6);
    const holeOf = (p) => { const v = HL[p]; return v == null ? ((p || '').includes('QB') ? 0 : 0.5) : Math.abs(v) === 5 && te(Math.sign(v)) ? v * 1.28 : v; }, hole = holeOf(P.poa), rc = P.rc || '', c2 = P.c2 || '';
    const dir = P.rd === 'L' ? -1 : P.rd === 'R' ? 1 : Math.sign(hole) || 1, IZ = rc === 'INSIDE ZONE', OZ = rc === 'OUTSIDE ZONE', zone = IZ || OZ, wide = Math.abs(hole) > 9, gy = CY(by + hole), gun = dep(qb) < -3;
    const want = OZ ? dir * Math.max(3.4, Math.abs(hole) * 0.9) : IZ ? dir * 0.9 : P.pi ? holeOf(P.pi) : hole, keep = carrier === qb, kneel = /KNEEL/.test(P.poa || ''), sneak = rc === 'SNEAK' || /SNEAK/.test(P.poa || '');
    const back = keep ? O.filter((q) => isBack(q)).sort((a, b) => a.p0[0] - b.p0[0])[0] : null; ballPath = [{ t: SNAP, from: C.p0, to: posAt(qb, SNAP), t1: SNAP + (gun ? 0.32 : 0.12), arc: gun ? 0.5 : 0.1 }];
    const endY = () => { const s = Math.sign(hole) || dir, oob = P.nt === 'RAN'; return oob ? (s < 0 ? 0.6 : 52.7) : by + hole + s * Math.min(9, Math.max(0, gain) * (Math.abs(hole) > 4 ? 0.34 : 0.16)); };
    const attack = (q, t, from, vh) => { // through the hole when he got there; a loss is stopped before it
      if (gain < 0.4) { const f = clamp((xe - from[0]) / Math.max(0.5, los - from[0]), 0.1, 1); const e = [xe, CY(lerp(from[1], gy, f))], ta = Math.max(t + dist(from, e) / 5.5, SNAP + 1.35); go(q, [e], t, Math.max(0.3, dist(from, e) / Math.max(0.1, ta - t))); return [Math.min(ta, lastT(q)), Math.max(ta, lastT(q))]; }
      const cut = Math.sign(want - hole) && Math.abs(want - hole) > 1.4 ? [los - 1.7, CY(lerp(by + want, gy, 0.45))] : [los - 1.6, CY(lerp(from[1], gy, 0.8))], h = [Math.min(los + 0.4, xe), gy]; const t1 = go(q, [cut, h], t, vh); return finish(q, t1, h, endY(), 9.3); };
    if (kneel) { go(qb, [[los - 1.5, qb.p0[1]]], SNAP + 0.2, 2); handoff = { q: qb, t: SNAP + 0.2 }; tEnd = lastT(qb) + 0.3; }
    else if (keep) {
      let t = SNAP + (gun ? 0.3 : 0.08); const read = /READ|OPTION/.test(c2) || rc === 'TRIPLE OPTION' || P.rpo;
      if (read && back) { const m = [qb.p0[0] + 0.5, qb.p0[1] + (lat(back) >= 0 ? 0.8 : -0.8)]; tMesh = go(back, [m], SNAP + 0.15, 5); go(back, [[los + 0.5, CY(by - Math.sign(hole || dir) * 1.6)], [los + 3, CY(by - Math.sign(hole || dir) * 2.4)]], tMesh, 5.6); t = Math.max(t, tMesh + 0.1); } // he pulls it out of the back's belly
      else if (back && !/DRAW/.test(rc)) jobs.set(back, { lead: true, t: SNAP + 0.1, via: [[los - 1, CY(by + hole * 0.9)]] });
      if (rc === 'DRAW') t = go(qb, [[los - Math.max(5.5, -dep(qb)), qb.p0[1]]], SNAP + 0.1, 3) + 0.25; handoff = { q: qb, t: SNAP + (gun ? 0.32 : 0.12) };
      const from = sneak ? qb.p0 : [posAt(qb, 99)[0] + 0.2, posAt(qb, 99)[1] + Math.sign(hole) * 0.6]; if (!sneak) t = go(qb, [from], t, 3); [tContact, tEnd] = sneak ? finish(qb, t, qb.p0, by + (hole || (rnd() - 0.5)), 3.2) : attack(qb, t, from, 6.1);
    } else {
      const pitch = /PITCH/.test(c2), from0 = posAt(carrier, SNAP), sideB = Math.sign(from0[1] - qb.p0[1]) || -dir, away = gun && Math.sign(want) !== sideB; let mesh, t0 = SNAP + 0.12, v = 4.9;
      if (wide || q_isWR(carrier)) { mesh = [qb.p0[0] + (gun ? 0.9 : -1.6), qb.p0[1] - Math.sign(hole) * 0.3]; v = 7.2; t0 = SNAP + 0.02; }
      else if (pitch) mesh = [from0[0] + 0.4, CY(from0[1] + Math.sign(hole || dir) * 3)];
      else if (gun) mesh = [qb.p0[0] + 0.55, qb.p0[1] + (Math.abs(from0[1] - qb.p0[1]) < 0.7 ? Math.sign(want) * 0.7 : sideB * 0.5)];
      else mesh = [los - 4.2, CY(by + clamp(want, -2.4, 2.4) * 0.7)];
      if (/COUNTER|TRAP/.test(rc) && !wide) go(carrier, [[from0[0] + 0.1, CY(from0[1] - dir * 0.8)]], SNAP + 0.1, 2.6); // counter step
      if (rc === 'DRAW') t0 = SNAP + 0.75; tMesh = Math.max(go(carrier, [mesh], t0, v), SNAP + (gun ? 0.45 : 0.3)); if (lastT(carrier) < tMesh) path.get(carrier).push([tMesh, ...mesh]);
      go(qb, [gun ? [qb.p0[0] - 0.1, qb.p0[1] + sideB * 0.15] : [los - 3.6, CY(by + clamp(want, -2, 2) * 0.35)]], SNAP + 0.08, gun ? 1.5 : 4.4);
      if (pitch) { const tp = SNAP + 0.42; ballPath.push({ hold: qb, t0: SNAP + 0.12, t1: tp }, { t: tp, from: posAt(qb, tp), to: posAt(carrier, tp + 0.35), t1: tp + 0.35, arc: 0.5 }); handoff = { q: carrier, t: tp + 0.35 }; tMesh = tp + 0.35; } else { ballPath.push({ hold: qb, t0: SNAP + (gun ? 0.32 : 0.12), t1: tMesh }); handoff = { q: carrier, t: tMesh }; }
      [tContact, tEnd] = attack(carrier, Math.max(lastT(carrier), tMesh), posAt(carrier, 99), wide ? 7.4 : 5.9); ballPath.push({ hold: carrier, t0: handoff.t, t1: 99 });
      const op = -(Math.sign(want) || dir); go(qb, gun ? [[qb.p0[0] + 0.3, CY(qb.p0[1] + op * 2.2)], [qb.p0[0] + 1, CY(qb.p0[1] + op * 7)]] : [[los - 7, CY(by + op * 3)], [los - 7.5, CY(by + op * 6)]], tMesh + 0.12, 5); // carries out the fake
    }
    if (keep) ballPath.push({ hold: qb, t0: SNAP + (gun ? 0.32 : 0.12), t1: 99 });
    // blocking. Pullers by concept: Counter = backside guard and tackle (or guard and H-back), Power = backside guard, Trap = backside guard, Pull lead = playside
    const pd = Math.sign(zone ? dir : (Math.abs(hole) > 1 ? hole : dir)) || 1, L = (l) => O.find((q) => q.lab === l), bs = pd > 0 ? 'L' : 'R', ps = pd > 0 ? 'R' : 'L', off = O.filter((q) => q !== qb && q !== carrier), H = off.filter((q) => (isTE(q) && dep(q) < -1.2) || /^FB/.test(q.lab)), pull = [];
    if (!sneak && !kneel) { if (rc === 'COUNTER') { pull.push([L(bs + 'G'), 'kick']); const h = H.find((q) => Math.sign(lat(q)) !== pd); pull.push([h || L(bs + 'T'), 'lead']); } else if (rc === 'POWER') { pull.push([L(bs + 'G'), 'lead']); const h = H[0]; if (h) pull.push([h, 'kick']); } else if (rc === 'TRAP') pull.push([L(bs + 'G'), 'kick']); else if (rc === 'PULL LEAD') { pull.push([L(ps + 'G'), 'lead'], [L('C'), 'lead']); } }
    if (/SPLIT/.test(c2)) { const h = off.find((q) => isTE(q) && Math.sign(lat(q)) === pd && Math.abs(lat(q)) < 7) || H[0]; if (h) pull.push([h, 'split']); }
    const pulling = new Map(pull.filter(([q]) => q && q !== carrier));
    // the edge man at the hole for the kick-out; everyone else by the rules of the scheme
    const edge = front.filter((d) => Math.sign(lat(d)) === pd).sort((a, b) => Math.abs(lat(b)) - Math.abs(lat(a))), kick = edge.find((d) => Math.abs(lat(d)) > Math.abs(hole) - 0.6) || edge[0];
    const bsEdge = front.filter((d) => Math.sign(lat(d)) === -pd).sort((a, b) => Math.abs(lat(b)) - Math.abs(lat(a)))[0], held = new Set(); for (const [, k] of pulling) { const d = k === 'kick' ? kick : k === 'split' ? bsEdge : null; if (d) { taken2.add(d); held.add(d); } }
    for (const [q, k] of pulling) { const d = k === 'kick' ? kick : k === 'split' ? bsEdge : take(q, second, (x) => Math.abs(lat(x) - hole) + dep(x) * 0.1), yv = by + (k === 'split' ? -pd * 3.4 : hole * (k === 'kick' ? 1 : 0.85)); jobs.set(q, { d, run: true, lead: k === 'lead', t: SNAP + (k === 'lead' && rc === 'COUNTER' ? 0.12 : 0.05), via: [[los - 1.7 + (k === 'lead' ? -0.6 : 0), CY(q.p0[1] + Math.sign(yv - q.p0[1]) * 0.8)], [los - 1.5 + (k === 'lead' ? -0.5 : 0), CY(yv - Math.sign(yv - q.p0[1]) * 1.1)]] }); }
    const big = off.filter((q) => !pulling.has(q) && !jobs.has(q) && (isOL(q) || (isTE(q) && Math.abs(lat(q)) < 7))).sort((a, b) => (zone ? pd : -pd) * (lat(a) - lat(b)) * -1);
    for (const q of big) { const lq = lat(q), aim = zone ? pd * 0.7 : !isOL(q) || Math.sign(lq) === pd ? -pd * 0.8 : (rc === 'COUNTER' || rc === 'POWER' ? -pd * 0.5 : 0); const d = take(q, front, (x) => { const s = lat(x) - lq - aim; return Math.abs(s) < 2.7 ? Math.abs(s) : null; }); jobs.set(q, { d, run: true, t: SNAP + 0.03, step: [q.p0[0] + (OZ ? 0.4 : 0.8), CY(q.p0[1] + (zone ? pd * (OZ ? 1.3 : 0.7) : aim * 0.6))] }); }
    for (const q of big) { const j = jobs.get(q); if (j.d) continue; const w = lat(q) + (zone ? pd * 1.5 : 0), mate = front.find((x) => Math.abs(lat(x) - lat(q)) < 2 && !held.has(x)); j.d = take(q, second, (x) => { const s = Math.abs(lat(x) - w); return s < 6 ? s + dep(x) * 0.1 : null; }); if (mate && j.d) j.combo = mate; else if (!j.d && mate) { j.d = mate; j.help = true; } } // double team first, then up to the linebacker
    const db = D.filter((d) => !front.includes(d) && !second.includes(d));
    for (const q of off) { if (jobs.has(q) || (tMesh && back === q)) continue; const code = routes[q.num]; if (code && !isBlock(code)) { go(q, routePts(q, code), SNAP + 0.12, isBack(q) ? 6 : 7.4); continue; } if (isBack(q)) { jobs.set(q, { d: take(q, second, (x) => Math.abs(lat(x) - hole)), run: true, lead: true, t: SNAP + 0.1, via: [[los - 0.8, CY(by + hole * 0.9)]] }); continue; } const d = take(q, db.concat(second), (x) => { const s = Math.abs(x.p0[1] - q.p0[1]); return s < 9 ? s + Math.max(0, dep(x) - 8) * 0.5 : null; }); jobs.set(q, { d, stalk: true, t: SNAP + 0.1 }); }
  }
  function q_isWR(q) { return /WR/.test(q.lab); }
  tEnd = Math.max(tEnd || SNAP + 3, SNAP + 0.8); if (tContact == null) tContact = tEnd;
  const T = tEnd + 1.6, nF = Math.ceil(T / DT) + 1, frames = new Array(nF);
  // ---------------- coverage: man matchups, then a landmark for every zone defender
  const cv = (P.cv || '').toUpperCase(), fam = covFam(P), man = fam === '0' || fam === '1' || fam === '2M', edgeX = Math.min(119.2, 200);
  const runners = O.filter((q) => q !== qb && routes[q.num] && !isBlock(routes[q.num])), mm = new Map(), c1 = isPass ? find(P.c1, 'D') || find(P.bu, 'D') : null;
  if (c1 && target && covers.has(c1.num)) mm.set(c1, target);
  { const pairs = []; for (const d of D) if (covers.has(d.num) && !mm.has(d) && !(dep(d) > 9 && /^(FS|SS)/.test(d.lab) && (fam === '1' || fam === '2M' || !man))) for (const r of runners) if (![...mm.values()].includes(r)) pairs.push([dist(d.p0, r.p0) + (/CB/.test(d.lab) && isBack(r) ? 8 : 0), d, r]); pairs.sort((a, b) => a[0] - b[0]); const td = new Set(mm.keys()), tr = new Set(mm.values()); for (const [s, d, r] of pairs) if (s < 17 && !td.has(d) && !tr.has(r)) { mm.set(d, r); td.add(d); tr.add(r); } }
  const land = new Map(); if (isPass || !isPass) {
    const Z = D.filter((d) => (isPass ? covers.has(d.num) : dep(d) > 2.2) && !(man && mm.has(d))), saf = Z.filter((d) => /^(FS|SS)/.test(d.lab)).sort((a, b) => b.p0[0] - a.p0[0]), cor = Z.filter((d) => /^[LR]CB/.test(d.lab)), put = (d, x, y) => { if (d) land.set(d, [Math.min(118.6, los + x), CY(y)]); }, rest = () => Z.filter((d) => !land.has(d)).sort((a, b) => a.p0[1] - b.p0[1]);
    const spread = (x, ys) => { const L = rest(); L.forEach((d, i) => { const y = L.length === 1 ? 26.67 : ys[Math.round(i * (ys.length - 1) / (L.length - 1))]; put(d, Math.abs(y - 26.67) > 17 ? Math.max(4, x - 3) : x, y); }); };
    const side = (d) => (d.p0[1] < 26.67 ? 0 : 1), two = () => { const S = saf.slice(0, 2).sort((a, b) => a.p0[1] - b.p0[1]); return S; };
    if (fam === '0') spread(7, [10, 18, 26.67, 35, 43]);
    else if (fam === '1') { put(saf.slice().sort((a, b) => Math.abs(a.p0[1] - 26.67) - dep(a) * 0.6 - Math.abs(b.p0[1] - 26.67) + dep(b) * 0.6)[0] || Z.slice().sort((a, b) => b.p0[0] - a.p0[0])[0], 17, 26.67); spread(8, [18, 26.67, 35]); }
    else if (fam === '2' || fam === '2M') { const S = two(); put(S[0], 18, S[1] ? 13.3 : 26.67); put(S[1], 18, 40); for (const c of cor) put(c, 5.5, side(c) ? 47.5 : 5.8); spread(10, [15, 26.67, 38]); }
    else if (fam === '4' || fam === '6') { const h = fam === '6' ? ((P.pc || '')[1] === 'L' ? 0 : (P.pc || '')[1] === 'R' ? 1 : side(saf[0] || Z[0] || D[0]) ^ 1) : -1, S = two(); // Cover 6: quarters to one side, a half to the other
      for (const c of cor) { const s = side(c); if (s === h) put(c, 5.5, s ? 47.5 : 5.8); else put(c, 14, s ? 46.5 : 6.8); } S.forEach((d, i) => { const s = S.length === 1 ? side(d) : i; put(d, s === h ? 18 : 13, s === h ? (s ? 40 : 13.3) : s ? 33.6 : 19.7); }); spread(8, [9, 21, 32, 44]); }
    else if (fam === '3') { const cl = /CL/.test(P.pc || '') ? 0 : /CR/.test(P.pc || '') ? 1 : -1, S = saf.slice().sort((a, b) => Math.abs(a.p0[1] - 26.67) - Math.abs(b.p0[1] - 26.67)); let mid = S[0], oth = S[1]; if (cl >= 0 && S.length > 1) { oth = S.slice(0, 2).sort((a, b) => (cl ? b.p0[1] - a.p0[1] : a.p0[1] - b.p0[1]))[0]; mid = S.find((x) => x !== oth); put(oth, 17, cl ? 44.4 : 8.9); }
      put(mid || Z.slice().sort((a, b) => b.p0[0] - a.p0[0])[0], 18, 26.67); for (const c of cor) if (!land.has(c)) { const s = side(c); if (s === cl) put(c, 5.5, s ? 47.5 : 5.8); else put(c, 17, s ? 44.4 : 8.9); } spread(/SEAM/.test(cv) ? 10 : 9, /SEAM/.test(cv) ? [7, 18.5, 26.67, 34.8, 46] : [7, 20, 33.3, 46]); }
    else spread(9, [8, 17, 26.67, 36, 45]);
  }
  // ---------------- the rush: every rusher gets a lane; stunts cross, blitzers hit their gap
  const press = pressOf(P), lane = new Map(); if (isPass) { const how = new Map((P.prd || []).map((x) => [x[0], x[1]])), sn = press.stunt; for (const q of D) { if (!rushers.has(q.num)) continue; const l = lat(q), s = Math.sign(l) || 1, h = how.get(q.num) || '', bz = press.blitz.find((b) => b.num === q.num);
      if (sn && q.num === sn.loop) { const pk = find(sn.pick, 'D'); lane.set(q, { end: 1.9, loop: true, v: 5, pts: [[los + 1.5, CY(by + lerp(l, lat(pk), 0.25))], [los + 1.5, CY(by + lerp(lat(pk), sn.exit, 0.7))], [los - 1.4, CY(by + sn.exit)]] }); }
      else if (sn && q.num === sn.pick) { const lp = find(sn.loop, 'D'); lane.set(q, { end: 1.1, v: 3.6, pts: [[los - 0.5, CY(by + lerp(l, lat(lp), 0.62))]] }); }
      else if (bz) lane.set(q, { end: 1.3, v: 6.4, pts: [[los + 0.4, CY(by + bz.lat)], [los - 1.3, CY(by + bz.lat)]] });
      else { const o = /^O|^BO/.test(h) ? 1.1 : /^I|^BI/.test(h) ? -1.1 : Math.abs(l) > 3.4 ? 0.5 : 0; lane.set(q, { end: 0.8, v: 4.6, pts: [[los - 0.7, CY(by + l + s * o)]] }); } } }
  // ---------------- simulate: blockers and defenders react to each other; charted events happen on time
  const st = pl.map((q) => { const p = posAt(q, 0); return { x: p[0], y: p[1], vx: 0, vy: 0 }; }), S = (q) => st[IX.get(q)], byD = new Map(); for (const [q, j] of jobs) if (j.d && !j.help) byD.set(j.d, [q, j]);
  const star = new Map(); // defenders with an appointment: [time, how far off]
  if (handoff && !handoff.def) { if (first && first !== tackler) star.set(first, [tContact, 0.75]); if (tackler) star.set(tackler, [first === tackler ? tContact : tEnd, 0.6]); helpers.forEach((d, i) => { if (!star.has(d)) star.set(d, [Math.min(tEnd + 0.05, Math.max(tContact, tEnd - 0.1)) + i * 0.12, 0.95]); }); missed.forEach((d, i) => star.set(d, [lerp(handoff.t + 0.35, tContact, (i + 1) / (missed.length + 1)), 1.05, true])); }
  const bu = isPass && throwInfo && P.pr !== 'COMPLETE' ? find(P.bu, 'D') : null, prT = new Map((P.prd || []).map((x) => [x[0], x[1]])), tPress = P.tpr != null ? SNAP + P.tpr : tThrow;
  const step = (s, tx, ty, vmax, stop, k) => { const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy), v = Math.min(vmax, Math.max(0, d - stop) / DT); const ax = d > 1e-6 ? dx / d * v : 0, ay = d > 1e-6 ? dy / d * v : 0; s.vx = lerp(s.vx, ax, k); s.vy = lerp(s.vy, ay, k); s.x += s.vx * DT; s.y += s.vy * DT; };
  for (let f = 0; f < nF; f++) {
    const t = f * DT, late = t > tEnd + 0.2 ? Math.max(0, 1 - (t - tEnd - 0.2) * 1.3) : 1, carry = handoff && t >= handoff.t ? handoff.q : null, cs = carry ? (carry.side === 'O' ? posAt(carry, t) : [S(carry).x, S(carry).y]) : null, qp = posAt(qb, t), ballAir = throwInfo && t >= throwInfo.t0 && t < throwInfo.t1;
    // offense
    for (const q of O) { const s = S(q), j = jobs.get(q);
      if (!j || t < j.t) { const p = posAt(q, t); s.vx = (p[0] - s.x) / DT * 0.5; s.vy = (p[1] - s.y) / DT * 0.5; s.x = p[0]; s.y = p[1]; continue; }
      const age = t - j.t; if (j.via && j.via.length) { const w = j.via[0]; step(s, w[0], w[1], 5.9 * late, 0, 0.4); if (Math.hypot(w[0] - s.x, w[1] - s.y) < 0.55 || age > 2.4) j.via.shift(); continue; }
      if (j.pass) { const set = isOL(q) ? (P.scr && age > 0.9 ? -3 : P.pa ? 0.9 : 1.2 + Math.min(1.6, age * 1.1) * (Math.abs(lat(q)) > 2 ? 1.2 : 0.75)) : 2.2, home = [los - 0.6 - set, q.p0[1] + (Math.abs(lat(q)) > 2 ? Math.sign(lat(q)) * Math.min(1.1, age * 0.7) : 0)];
        if (P.scr && age > 0.9 && target) { const w = throwInfo ? throwInfo.to : home; step(s, Math.max(los + 1, w[0] + 3.5), lerp(q.p0[1], w[1], 0.75), 5 * late, 0.6, 0.25); continue; }
        if (j.d) { const d = S(j.d), ux = qp[0] - d.x, uy = qp[1] - d.y, ul = Math.hypot(ux, uy) || 1; let tx = d.x + ux / ul * (j.help ? 1.15 : 0.95), ty = d.y + uy / ul * (j.help ? 1.15 : 0.95); tx = Math.min(tx, los - 0.5); if (Math.hypot(d.x - s.x, d.y - s.y) > 3.6) { tx = home[0]; ty = lerp(home[1], d.y, 0.35); } step(s, tx, ty, 4.4 * late, 0.05, 0.4); } else step(s, home[0], home[1], 2.8 * late, 0.05, 0.4); continue; }
      if (j.step && age < 0.28) { step(s, j.step[0], j.step[1], 3.2, 0, 0.5); continue; }
      const tgt = j.combo && age < 0.95 ? j.combo : j.d; if (!tgt) { step(s, los + (j.stalk ? 6 : 3.5), lerp(s.y, cs ? cs[1] : s.y, 0.2), 4 * late, 0.5, 0.25); continue; }
      const d = S(tgt), aim = cs || qp, ux = aim[0] - d.x, uy = aim[1] - d.y, ul = Math.hypot(ux, uy) || 1; step(s, d.x + ux / ul * 0.85, d.y + uy / ul * 0.85, (j.stalk ? 6.2 : 5.4) * late, 0.05, 0.35); }
    // defense
    for (const q of D) { const s = S(q); if (t < SNAP) { const r = man && mm.get(q); if (r && r.mot) { const p = posAt(r, t); s.x = q.p0[0]; const e = posAt(r, SNAP); step(s, q.p0[0], CY(q.p0[1] + (p[1] - e[1]) * 0.75), 5.5, 0, 0.5); } continue; }
      if (handoff && handoff.def && q === handoff.q || (q === intr && throwInfo)) { if (t < throwInfo.t1) { const p = posAt(q, t); s.x = p[0]; s.y = p[1]; } else step(s, clamp(Math.min(xe, throwInfo.to[0]), 1, 119), s.y, 6.5 * late, 0, 0.35); continue; }
      const ap = star.get(q), bk = byD.get(q);
      if (ap && t > SNAP + 0.25) { const [ta, gap, miss] = ap, c = carry && carry.side === 'O' ? carry : handoff.q; if (t < ta) { const e = posAt(c, ta), sd = Math.sign(s.y - e[1]) || 1, ex = e[0] + gap * 0.75, ey = CY(e[1] + sd * gap * 0.65), need = Math.hypot(ex - s.x, ey - s.y) / Math.max(DT, ta - t); if (need > (t >= (isPass ? Math.min(handoff.t, tThrow) : handoff.t) - 0.2 ? 2.6 : 5.6) || (ta - t < 0.7 && t > handoff.t)) { step(s, ex, ey, Math.min(10, need * 1.02), 0, 0.6); continue; } }
        else if (miss) { if (t < ta + 1.1) { step(s, s.x, s.y, 0, 0, 0.3); continue; } } else { const e = posAt(c, t); step(s, e[0] + gap * 0.75, CY(e[1] + (Math.sign(s.y - e[1]) || 1) * gap * 0.65), 7.5, 0.05, 0.6); continue; } }
      if (isPass && t < tEnd) {
        if (rushers.has(q.num)) { const ln = lane.get(q); if (ln && ln.pts.length && t - SNAP < ln.end && !(P.scr && t > tThrow)) { const w = ln.pts[0], b = bk && !ln.loop && Math.hypot(S(bk[0]).x - s.x, S(bk[0]).y - s.y) < 1.1; step(s, w[0], w[1], b ? ln.v * 0.5 : ln.v, 0, 0.4); if (Math.hypot(w[0] - s.x, w[1] - s.y) < 0.55) ln.pts.shift(); continue; }
          const pr = prT.has(q.num), t1 = P.sk ? tEnd : tPress, run = t - SNAP; let stop = pr ? Math.max(1.05, 3.4 * clamp((t1 - 0.15 - t) / Math.max(0.5, t1 - SNAP), 0, 1) + 1) : Math.max(1.9, 4.3 - run * 0.5), v = bk && !P.scr ? (Math.hypot(S(bk[0]).x - s.x, S(bk[0]).y - s.y) < 1.35 ? (pr ? 3.4 : 1.7) : 4.4) : dep(q) > 2 ? 6 : 4.8; if (!bk && pr) v = Math.max(3, Math.min(6.5, (Math.hypot(qp[0] - s.x, qp[1] - s.y) - 1.05) / Math.max(0.1, t1 - t))); if (carry === qb && P.sc && t > tThrow) { v = 5; stop = 1.8; }
          const w = Math.abs(lat(q)) > 3.4 && run < 1.7 ? [qp[0] + 1.2, qp[1] + Math.sign(lat(q)) * 2] : qp; step(s, w[0], w[1], v * late, stop, 0.35); continue; }
        if (q === bu && t > tThrow - 0.25) { const e = throwInfo.to, need = Math.hypot(e[0] - s.x, e[1] - s.y) / Math.max(DT, throwInfo.t1 - t); step(s, e[0] - 0.3, e[1] + 0.35, Math.min(9.5, t < throwInfo.t1 ? need : 2), 0.1, 0.6); continue; }
        const r = mm.get(q), L = land.get(q), tight = q === c1 ? (P.pr === 'COMPLETE' ? 1.6 : 1) : 1.3;
        if (carry && carry !== qb || (carry === qb && P.sc && t > tThrow)) { const c = posAt(carry, t + 0.35); step(s, c[0] + 0.6, c[1], 6.7 * late, 1.7, 0.3); continue; }
        if (ballAir && (!r || r === target) && Math.hypot(throwInfo.to[0] - s.x, throwInfo.to[1] - s.y) < 16) { step(s, throwInfo.to[0] + 0.7, throwInfo.to[1], 7, q === c1 ? tight : 1.8, 0.35); continue; }
        if (r && (man || (q === c1 && t > tThrow - 0.6) || !L)) { const p = posAt(r, t - 0.12), deep = p[0] > s.x - 1.5; step(s, p[0] + (deep ? 0.9 : 1.6) * tight * 0.8, CY(p[1] + (p[1] < by ? 0.7 : -0.7) * tight), Math.min(8.6, 3 + (t - SNAP) * 5), 0.15, 0.35); continue; }
        if (P.pa && tMesh && t < tMesh + 0.25 && dep(q) < 8 && dep(q) > 2) { step(s, q.p0[0] - 1.6, lerp(q.p0[1], by, 0.1), 2.6, 0, 0.3); continue; } // the fake holds the linebackers
        if (L) { let x = L[0], y = L[1]; if (t - SNAP > 0.9) { let b = null, bd = L[0] - los > 11 ? 9 : 6.5; for (const o of runners) { const p = posAt(o, t), dd = Math.hypot(p[0] - L[0], p[1] - L[1]); if (dd < bd) { bd = dd; b = p; } } if (b) { x = lerp(x, L[0] - los > 11 ? Math.max(b[0] + 1.5, x - 3) : b[0] + 0.8, 0.6); y = lerp(y, b[1], 0.6); } } step(s, x, CY(y), Math.min(6.4, 2.5 + (t - SNAP) * 5), 0.2, 0.25); continue; } // drop to the landmark, then lean to whoever enters the zone
        step(s, q.p0[0] + 4, lerp(q.p0[1], 26.67, 0.3), 4, 0.3, 0.25); continue;
      }
      if (!isPass && t < tEnd) {
        const eng = bk && Math.hypot(S(bk[0]).x - s.x, S(bk[0]).y - s.y) < 1.2, c = carry ? posAt(carry, t + 0.3) : null;
        if (eng) { const b = S(bk[0]), push = gain > 6 ? 1.1 : gain > 2 ? 0.6 : 0.15, ux = s.x - b.x, uy = s.y - b.y, ul = Math.hypot(ux, uy) || 1; s.vx = lerp(s.vx, ux / ul * push * 0.7 + push * 0.4, 0.3); s.vy = lerp(s.vy, uy / ul * push * 0.6, 0.3); s.x += s.vx * DT; s.y += s.vy * DT; continue; } // held up by his blocker
        const isF = front.includes(q); if (!c) { const rd = isF ? [q.p0[0] - 0.9, q.p0[1]] : dep(q) < 8 ? [q.p0[0] - (t - SNAP > 0.3 ? 1.2 : 0), lerp(q.p0[1], S(carrier).y, 0.12)] : [q.p0[0] + (t - SNAP > 0.25 ? 0.4 : 0), q.p0[1]]; step(s, rd[0], rd[1], isF ? 3 : 2.6, 0, 0.3); continue; }
        const deepS = dep(q) > 9, past = c[0] > los - 1; if (deepS && !past) { step(s, q.p0[0] - 1.5, lerp(q.p0[1], c[1], 0.15), 3, 0, 0.25); continue; }
        step(s, c[0] + (deepS ? 3 : 0.8), CY(c[1]), (isF ? 4.4 : 6) * late, t < tContact ? 2.3 : 1.5, 0.25); continue; }
      const c = cs || (throwInfo ? throwInfo.to : [s.x, s.y]); step(s, c[0] + 0.5, c[1], 3.4 * late, 1.7, 0.2);
    }
    // bodies don't pass through each other (the ball carrier and anyone with an appointment keep their line)
    if (t > SNAP) for (let pass = 0; pass < 2; pass++) for (let i = 0; i < pl.length; i++) for (let j = i + 1; j < pl.length; j++) { const a = st[i], b = st[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= 0.72 || d < 1e-4) continue; const fix = (q) => q === carry || (q.side === 'O' && !jobs.has(q)), fa = fix(pl[i]), fb = fix(pl[j]); if (fa && fb) continue; const push = (0.72 - d) / (fa || fb ? 1 : 2); if (!fa) { a.x -= dx / d * push; a.y -= dy / d * push; } if (!fb) { b.x += dx / d * push; b.y += dy / d * push; } }
    const fr = new Float32Array(pl.length * 2); for (let i = 0; i < pl.length; i++) { fr[i * 2] = clamp(st[i].x, 0.2, 119.8); fr[i * 2 + 1] = clamp(st[i].y, 0.2, 53.1); } frames[f] = fr;
  }
  // round off corners and instant starts (about a quarter second either side), so everyone accelerates like a person
  { const K = [0.06, 0.12, 0.2, 0.24, 0.2, 0.12, 0.06], raw = frames.map((x) => x.slice()); for (let f = 0; f < nF; f++) for (let i = 0; i < pl.length * 2; i++) { let v = 0; for (let k = -3; k <= 3; k++) v += K[k + 3] * raw[clamp(f + k, 0, nF - 1)][i]; frames[f][i] = v; } }
  // ball position over time (x, y, height)
  const ballAt = (t, fr) => {
    for (const seg of ballPath) {
      if (seg.hold) { if (t >= seg.t0 && t < seg.t1) { const i = IX.get(seg.hold); return [fr[i * 2] + 0.35, fr[i * 2 + 1] + 0.25, 1.15]; } }
      else if (t >= seg.t && t < seg.t1) { const k = (t - seg.t) / (seg.t1 - seg.t); return [lerp(seg.from[0], seg.to[0], k), lerp(seg.from[1], seg.to[1], k), 1.2 + Math.sin(Math.PI * k) * seg.arc - (seg.drop ? k * 1.1 : 0)]; }
    }
    if (t < SNAP) return [C.p0[0] + 0.5, C.p0[1], 0.15];
    const last = ballPath[ballPath.length - 1]; if (last.hold) { const i = IX.get(last.hold); return [fr[i * 2] + 0.35, fr[i * 2 + 1] + 0.25, 1.0]; } return [last.to[0], last.to[1], 0.12];
  };
  return { deepIdx: pl.reduce((bi, q, i) => q.side === 'D' && (bi < 0 || q.p0[0] > pl[bi].p0[0]) ? i : bi, -1), mm, fam, rushers, genericRoutes, G, P, pl, frames, T, tEnd, tContact, tThrow: isPass ? tThrow : null, throwInfo, target, qb, los, by, xe, offTeam, defTeam, ballAt, path, isPass, carrier: handoff ? handoff.q : null, routes, jobs, snap: SNAP, press };
}
