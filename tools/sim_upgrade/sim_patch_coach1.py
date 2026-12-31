#!/usr/bin/env python3
"""Dec 31, 2026: coach upgrade, part 1 (joined page or private page, after sim_patch_lineup.py).
Hash marks and field/boundary, true routes for every concept, blocking assignments, coverage rules, coaching points."""
import sys, os
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'coach'); f=sys.argv[1]; s=open(f,encoding='utf-8').read()
rd=lambda n:open(os.path.join(H,n),encoding='utf-8').read()
if '/*COACHRP*/' in s: print('already patched'); sys.exit()
def R(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:120]); s=s.replace(a,b)
R("  function build(e) {\n    const a = e.adv, oc = a ?", rd('rp_a.js')+"  function build(e) {\n    const a = e.adv, oc = a ?")
# ---- field geometry
R("    const F = FORM[oc.form] || FORM.doubles, txt = e.text || '', Y = e.yards || 0;","    const F = FORM[oc.form] || FORM.doubles, txt = e.text || '', Y = e.yards || 0, sg = oc.str === 'L' ? -1 : 1, bx = (e.bx || 0) * sg; // everything below is drawn strong right, then mirrored\n    const wide = (x) => { const m = Math.abs(x); if (m <= 8.6) return x; const q = Math.sign(x), room = 26.65 - q * bx, to = 20 + (room - 26.65) * (room > 26.65 ? 0.45 : 0.6); return q * (8.6 + (m - 8.6) * (to - 8.6) / 11.4); };")
R("const [x, y] = Array.isArray(v) ? v : [v, -1]; rec[id] = add(O, id,","const [x0, y] = Array.isArray(v) ? v : [v, -1], x = wide(x0); rec[id] = add(O, id,")
R("    const routes = CROUTE[(passPlay","    const AS = passPlay ? assign(oc.concept, oc.form) : null, routes = AS ? AS.routes : CROUTE[(passPlay")
R("      for (const [dx, dy] of RT[name] || RT.go) {","      const own = AS && AS.paths && AS.paths[p.id]; if (own && own.length) name = 'own';\n      for (const [dx, dy] of name === 'own' ? own : RT[name] || RT.go) {")
R("!['block', 'protect', 'fake'].includes(name)) p.kf.push([until, last[1] + (name === 'go' || name === 'seam' ? 0 : 0), last[2] + (name === 'go' || name === 'seam' ?","!DEAD[name]) p.kf.push([until, last[1], last[2] + (['go', 'seam', 'fade', 'sluggo', 'wheel', 'seamx', 'outup'].includes(name) ?")
R("['block', 'protect', 'fake'].includes(routes[tgt.id])) tgt = Object.values(rec).find((r) => !['block', 'protect', 'fake'].includes(routes[r.id]))","DEAD[routes[tgt.id]]) tgt = Object.values(rec).find((r) => !DEAD[routes[r.id]])")
R("      if (conc === 'screen_rb' && rb) tgt = rb;","      if (oc.concept === 'screen_rb' && rb) tgt = rb;")
R("Math.abs(r.kf[0][1]) > 7)[0];\n    const nb","Math.abs(r.kf[0][1]) > 7).sort((p, q) => q.kf[0][1] - p.kf[0][1])[0];\n    const nb")
R("hi === 2 ? -11 : hi === 1 ? 0 : -3, hi === 0 ? 6 : 12.5);","hi === 2 ? -11 - bx * 0.5 : hi === 1 ? -bx * 0.6 : -3, hi === 0 ? 6 : 12.5);")
R("hi === 2 ? 11 : 6, hi === 2 ? 12.5 : 7);","hi === 2 ? 11 - bx * 0.5 : 6, hi === 2 ? 12.5 : 7);")
R("c2m: [[-13, 18], [13, 18]], c0: [] }[dc.cov] || [];\n    const deepers","c2m: [[-13, 18], [13, 18]], c0: [] }[dc.cov] || []; ZN.forEach((z) => { z[0] -= bx * 0.9; });\n    const deepers")
R("    const under = [[-16, 5], [16, 5], [-6, 8], [6, 8], [0, 9]];\n    let ui = 0;","""    const under = [[-16 - bx * 0.8, 5], [16 - bx * 0.8, 5], [-6 - bx * 0.3, 8], [6 - bx * 0.3, 8], [0, 9]];
    let ui = 0, BK = null; const boxS = hi <= 1 ? ss : null;
    if (isRun) { const kk = { ol, rec, fb, rb, dl, lbs, ss: boxS, hi, carrier }; BK = blocking(oc.concept, kk); moveBlocks(BK, kk, Y, tk); BK.fits = fits(BK.box, dl); }
    // match coverages follow the route in their area; spot drops mostly go to a landmark. The man who came open is the one they lost.
    const match = typeof SimAdv !== 'undefined' && SimAdv.rulePlain ? (SimAdv.rulePlain(dc) || {}).m : 0, lost = WY && WY.end === 'open' ? ball.tgt : null, run = [...Object.values(rec), rb].filter((r) => r && r !== lost);
    const follow = (z, deep) => { const t = T0 + (deep ? 0.35 : 0.3), L = run.map((r) => [r, at(r.kf, t)]).filter(([r, p]) => (deep ? p[1] > 7 : p[1] < 11 && p[1] > -0.5) && Math.abs(p[0] - z[0]) < (deep ? 10 : 8)).sort((p, q) => Math.abs(p[1][0] - z[0]) - Math.abs(q[1][0] - z[0])); if (!L.length || isRun) return z; const p = L[0][1], w = match ? 0.7 : 0.28; return [lerp(z[0], p[0], w), deep ? Math.max(z[1], p[1] + 2) : lerp(z[1], Math.max(3, p[1] + 1), w)]; };""")
R("      const x0 = d.kf[0][1], y0 = d.kf[0][2];\n      if (rushers.has(d)) {","      const x0 = d.kf[0][1], y0 = d.kf[0][2]; if (d._bl) continue;\n      if (rushers.has(d)) {")
R("deepers.includes(d)) { const z = ZN[deepers.indexOf(d)] || [x0, 16]; d.kf","deepers.includes(d)) { const z = follow(ZN[deepers.indexOf(d)] || [x0, 16], 1); d.kf")
R("else { const z = under[ui++ % under.length]; d.kf","else { const z = follow(under[ui++ % under.length], 0); d.kf")
R("    for (const P of [...O, ...X]) P.kf.sort((a2, b2) => a2[0] - b2[0]);","    if (BK) for (const { b, d } of BK.list) { if (d._bl !== b && b._fin) continue; b._fin = 1; const last = b.kf[b.kf.length - 1], q = at(d.kf, Math.min(TE, last[0] + 0.2)); b.kf = b.kf.filter((k) => k[0] < TE - 0.04); b.kf.push([TE, lerp(last[1], q[0], 0.5), lerp(last[2], q[1] - 0.8, 0.5)]); }\n    for (const P of [...O, ...X]) P.kf.sort((a2, b2) => a2[0] - b2[0]);")
R("    return { O, X, ball, tk, carrier, target: ball.tgt || carrier, finalSpot: fsp, isRun,","""    // mirror a strong-left call, and keep everyone in bounds
    const fsp2 = fsp.slice(), lo = -26.2 - bx, hiX = 26.2 - bx; for (const k of new Set([...O, ...X].flatMap((p) => p.kf).concat(ball, [fsp2]))) { k[1] = Math.max(lo, Math.min(hiX, k[1])) * sg; }
    return { bx: e.bx || 0, sg, BK, assign: AS, O, X, ball, tk, carrier, target: ball.tgt || carrier, finalSpot: fsp2, isRun,""")
R("    const rsd = dc.src === 'R'","    const rsd = (sg < 0 ? { L: 'R', R: 'L' }[dc.src] : dc.src) === 'R'")
R("  return { build, html, play, diagram };","  return { build, html, play, diagram, assign, prog, slots, USER, CX, RT, RNAME, LIKE, FORM, OLN, DEAD, IDROLE };")
# routes / swing for the back uses the mirrored frame already; chalkboard and broadcast shift to the hash
R("    const SX = (x) => (flip ? HALF - x : x + HALF) * K, SY = (y) => (flip ? y - yLo : yHi - y) * K;\n    const id = 'rp'","    const bxx = B.bx || 0, SX = (x) => (flip ? HALF - x - bxx : x + bxx + HALF) * K, SY = (y) => (flip ? y - yLo : yHi - y) * K;\n    const id = 'rp'")
R("ball: B.ball, flip, yLo, yHi };","ball: B.ball, flip, yLo, yHi, bx: bxx };")
R("SX = (x) => (D.flip ? HALF - x : x + HALF) * K,","SX = (x) => (D.flip ? HALF - x - (D.bx || 0) : x + (D.bx || 0) + HALF) * K,")
R("    const toW = (x, y) => [los + dir * y, 26.65 - dir * x];","    const bx0 = B.bx || 0, toW = (x, y) => [los + dir * y, 26.65 - dir * (x + bx0)];")
# diagram: blocks end in a T
R("if (blk) { const q = kf[kf.length - 1]; g += `<line x1=","if (blk && B.BK) { const c2 = cut(p.kf, T0 + 0.27), q = c2[c2.length - 1], r = c2.length > 1 ? c2[c2.length - 2] : [0, start[1], start[2]], ln = Math.hypot(q[1] - r[1], q[2] - r[2]) || 1, nx = -(q[2] - r[2]) / ln * 0.9, ny = (q[1] - r[1]) / ln * 0.9; g += `<path d=\"${pth([[0, start[1], start[2]]].concat(c2))}M${SX(q[1] - nx)} ${SY(q[2] - ny)}L${SX(q[1] + nx)} ${SY(q[2] + ny)}\" fill=\"none\" stroke=\"#f4f1e6\" stroke-opacity=\".85\" stroke-width=\"1.7\"/>`; }\n        else if (blk) { const q = kf[kf.length - 1]; g += `<line x1=")
R("        const blk = !p.lab; // linemen: short block marks","        const blk = !p.lab || (B.BK && B.BK.list.some((q) => q.b === p)); // blocks end in a T")
R("(oc.concept === 'sneak' || oc.concept === 'qbpower' || oc.concept === 'qb_draw' ? 'QB' : 'RB') : 'WR1', defRole: '' };","(oc.concept === 'sneak' || oc.concept === 'qbpower' || oc.concept === 'qb_draw' ? 'QB' : oc.concept === 'jet' && FORM[oc.form] && FORM[oc.form].r.H ? 'SLOT' : 'RB') : ((prog(oc.concept, oc.form) || [])[0] || ['WR1'])[0], defRole: '' };")
R("    // defense\n    for (const d of B.X) {\n      const kf = cut(d.kf, tD)","    if (side === 'o' && !run && B.assign) B.assign.reads.slice(0, 4).forEach((id, i) => { const p = B.O.find((q) => q.id === id); if (!p) return; const q = p.kf[0]; g += `<circle cx=\"${(+SX(q[1]) + 8).toFixed(1)}\" cy=\"${(+SY(q[2]) + 9).toFixed(1)}\" r=\"5\" fill=\"#ffd24a\"/><text x=\"${(+SX(q[1]) + 8).toFixed(1)}\" y=\"${(+SY(q[2]) + 11.6).toFixed(1)}\" text-anchor=\"middle\" font-size=\"7.5\" font-weight=\"800\" fill=\"#14161c\">${i + 1}</text>`; });\n    // defense\n    for (const d of B.X) {\n      const kf = cut(d.kf, tD)")
# ---- engine
R("  /*TEACHENG*/", rd('eng_a.js')+"  /*TEACHENG*/")
R("  function progOf(cid, form) { const P = PROG[BASEC[cid] || cid]; if (!P) return null; const ids = idsOf(form); return P.filter(([r]) => ids.includes(RID[r])); }","  function progOf(cid, form) { if (typeof SimReplay !== 'undefined' && SimReplay.prog) return SimReplay.prog(cid, form); const P = PROG[BASEC[cid] || cid]; if (!P) return null; const ids = idsOf(form); return P.filter(([r]) => ids.includes(RID[r])); }")
R("let P = rpo ? (progOf('rpo', oc.form) || []) : progOf(cid, oc.form) || [];","let P = progOf(rpo ? oc.concept : cid, oc.form) || []; const RU = ruleOf(g, dc, oc), room = roomFor(g, oc); W.rule = dc.rule; if (RU.pr && press === false && r() < (RU.pr - 1)) W.press = true;")
R("const press = W.press = r() < pp;","let press = W.press = r() < pp;")
R("    P.forEach(([role, rt], i) => {","    press = W.press; const strongId = SimReplay.slots ? SimReplay.slots(oc.form).S : [];\n    P.forEach(([role, rt, nm], i) => {")
R("if (A.bust && i === 0) p += 0.35;\n      R.push({ role, rt,","if (A.bust && i === 0) p += 0.35;\n      p += (RU.adj || {})[rt] || 0; if (['flat', 'corner', 'sail', 'wheel', 'bubble', 'go', 'curl'].includes(rt)) { const rm = strongId.includes(RID[role]) || role === 'RB' ? room : 53.3 - room; p += clamp((rm - 26.65) * 0.009, -0.06, 0.05); }\n      R.push({ role, rt, nm,")
R("reads = R.map((x) => ({ r: x.role, rt: x.rt,","reads = R.map((x) => ({ r: x.role, rt: x.rt, n: x.nm,")
R("P = P.slice(0, 3).concat([['RB', 'swing']]);","P = P.slice(0, 3).concat([['RB', 'swing', 'checkdown']]);")
R("    seqFx(g, side, cid, A, W, false); return W;","    if (['oz', 'toss', 'pin_pull', 'jet', 'option'].includes(cid)) { const rm = roomFor(g, oc) - 26.65; if (Math.abs(rm) > 2) { A.ym *= 1 + rm * 0.009; fx.push([rm * 0.013, 'room']); } } ruleOf(g, dc, oc);\n    seqFx(g, side, cid, A, W, false); return W;")
R("    const side = g.poss, R = resolve(g, oc, dc);","    strength(g, oc); const side = g.poss, bx = ballX(g), drv0 = g.drive, R = resolve(g, oc, dc);")
R("      bubble: [['SLOT', 0.55], ['WR2', 0.3], ['WR1', 0.15]], jailbreak: [['WR1', 0.5], ['SLOT', 0.3], ['WR2', 0.2]], te_screen: [['TE', 1]] };","      te_screen: [['TE', 1]] }; for (const k of ['bubble', 'jailbreak', 'te_screen']) if (oc.concept === k) { const q = (progOf(k, oc.form) || [])[0]; if (q) CARRY[k] = [[q[0], 1]]; }")
R("    const H = recent(g, side); H.push(oc.concept); if (H.length > 12) H.shift();\n    if (R.why","""    if (e && e.type !== 'penalty') { e.bx = bx; // where the next snap is spotted: between the hashes, where this one ended
      let x = bx; if (e.res !== 'inc') { x = bx * 0.4 + (g.rng() - 0.5) * 30; if (g.human && typeof SimReplay !== 'undefined') try { e.adv = { oc, dc, why: R.why, rpo: R.rpo }; const B = (SimReplay.build0 || SimReplay.build)(e); x = bx + B.finalSpot[1]; } catch (err) {} }
      if (g.drive !== drv0) { const q = g.rng(); x = q < 0.4 ? 0 : q < 0.7 ? HASH : -HASH; } newSpot(g, g.poss, g.poss === side || g.drive !== drv0 ? x : -x); }
    const H = recent(g, side); H.push(oc.concept); if (H.length > 12) H.shift();
    if (R.why""")
R("return { setups, matchups, progOf,","return { RULES, ruleOf, ruleDef, rulePlain, ballX, hashName, strength, roomFor, CP, cpKey, newSpot, CONS: CON, FAMSX: FAMS, setups, matchups, progOf,")
# the coach's call: flip the formation at the line, coverage rules on defense
R("AP.look = A.look(g, AP.dc); AP.stage = 'line'; renderCalls();","AP.look = A.look(g, AP.dc); A.strength(g, AP.oc); AP.stage = 'line'; renderCalls();")
R("    const ds = b.dataset; if ((ds.tprot","    const ds = b.dataset; if (ds.tflip && AP && AP.oc) { AP.oc = Object.assign({}, AP.oc, { str: AP.oc.str === 'L' ? 'R' : 'L' }); renderCalls(); return true; } if (ds.trule && AP) { AP.rule = ds.trule; renderCalls(); return true; }\n    if ((ds.tprot")
R("      if (!AP.oc) AP.oc = A.aiOff(g);","      if (!AP.oc) { AP.oc = A.aiOff(g); if (!AP.oc.st) A.strength(g, AP.oc); }")
R("snapAdv(AP.oc, { pkg: c.pkg, front: AP.dsel.fr || c.front, cov: c.cov,","snapAdv(AP.oc, { rule: AP.rule && A.RULES[c.cov] && A.RULES[c.cov][AP.rule] ? AP.rule : A.ruleDef(c, AP.oc.form), pkg: c.pkg, front: AP.dsel.fr || c.front, cov: c.cov,")
# ---- the field before the snap
R("adv: { oc: AP.oc, dc } }); if (!B) return null;","bx: A.ballX(g), adv: { oc: AP.oc, dc } }); if (!B) return null;")
R("style=\"transform:translate(${los}px,${cy}px) scale(${dir},1)\">${pl}</g>`;","style=\"transform:translate(${los}px,${cy + dir * U * (ko || typeof SimAdv === 'undefined' || !g.adv ? 0 : SimAdv.ballX(g))}px) scale(${dir},1)\">${pl}</g>`;")
open(f,'w',encoding='utf-8').write(s); print('coach1 ok')
