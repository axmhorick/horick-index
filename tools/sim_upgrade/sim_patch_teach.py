#!/usr/bin/env python3
"""Dec 30, 2026: teaching upgrade for the Game Sim (joined page or private page).
Reads, protection, matchups, set-ups and explanations in the call-sheet engine; more realistic outcomes; practice mode.
Usage: sim_patch_teach.py page.html   (run on the joined page; safe to run twice)"""
import sys, os
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'teach')
f = sys.argv[1]; s = open(f, encoding='utf-8').read()
rd = lambda n: open(os.path.join(H, n), encoding='utf-8').read()
def R(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (c, a[:110]); s = s.replace(a, b)
def B(tag, new, before=None):
    """put a marked block in, replacing an earlier copy"""
    global s
    a, z = '/*%s*/' % tag, '/*/%s*/' % tag
    if a in s: i, j = s.index(a), s.index(z) + len(z); k = new.strip(); s = s[:i] + k[k.index(a):k.index(z) + len(z)] + s[j:]
    else: assert s.count(before) == 1, (tag, s.count(before)); s = s.replace(before, new + before)
first = '/*TEACHENG*/' not in s
B('TEACHENG', rd('engine.js'), "  function recent(g, side) { return (g.advHist = ")
if first:
    # ---- engine: outcomes of call-sheet snaps
    R("    let shift = -1.5, tail = mean + 1.5;\n", "    if (A && A.real && play !== 'qb_sneak') return realRun(g, play, mean / N.rush, bigm, A);\n    let shift = -1.5, tail = mean + 1.5;\n")
    R("  function passPlay(g, play, defCall) {\n", """  // call-sheet snaps: losses, ordinary gains and breakaways in realistic proportions
  function realRun(g, play, q, bigm, A) {
    const r = g.rng, out = play === 'outside_run', tg = 100 - g.ball; q = Math.max(0.5, Math.min(1.8, q)); let y;
    const st = Math.min(0.5, 0.165 * Math.pow(q, -1) * (out ? 1.2 : 0.95) * (A.stuff || 1) * (tg <= 10 ? 1.15 : 1)), ex = Math.min(0.32, 0.108 * Math.pow(q, 1.1) * Math.pow(bigm, 0.8) * (out ? 1.2 : 1)), x = r();
    if (x < st) y = r() < 0.42 ? 0 : -Math.min(8, 1 + Math.floor(rexp(r, out ? 1.7 : 1.2)));
    else if (x < st + ex) y = 10 + Math.floor(rexp(r, 8.2 * (r() < 0.12 ? 2.4 : 1)));
    else y = 1 + Math.min(8, Math.floor(Math.pow(r(), 1.25 / Math.pow(q, 0.6)) * 8.6));
    return { kind: 'run', yards: y, fumble: r() < 0.018 * ((g._wx && g._wx.fum) || 1) };
  }
  function passPlay(g, play, defCall) {
""")
    R("    const B = BASE[key];\n    const m = matchupMult(g, g.poss);", "    let B = BASE[key]; const RL = g._adv && g._adv.real ? g._adv : null; if (RL && RL.rt) B = { comp: RL.rt[0], shift: RL.rt[1], mean: RL.rt[2], intp: 0.029 * (RL.deepT ? 1.6 : 1), sack: B.sack };\n    const m = matchupMult(g, g.poss);")
    R("    if (r() < B.sack * sackm * (2 - Math.min(1.5, qual))) {", """    if (RL) { // the play he actually got to: scramble, sack, throwaway or the throw
      cadd = RL.pcAdd + 0.35 * cadd;
      if (r() < RL.scr) return { kind: 'run', scr: 1, yards: Math.round(-1.5 + rexp(r, 8.6)), fumble: r() < 0.015 };
      if (r() < RL.sk * (2 - Math.min(1.5, qual))) return { kind: 'sack', yards: -Math.round(3 + r() * 7), fumble: r() < 0.09 };
      if (r() < RL.ta) return { kind: 'inc', yards: 0, away: 1 };
    } else if (r() < B.sack * sackm * (2 - Math.min(1.5, qual))) {""")
    R("(r() < 0.05 * bigm ? 2.2 : 1));\n    return { kind: 'comp'", "(r() < (RL && RL.rt ? 0.03 : 0.05) * bigm ? 2.2 : 1));\n    return { kind: 'comp'")
    R("    let offRole = onField(g, side, pickRole(r, roles));", "    if (g._adv && g._adv.role && kind === 'pass') roles = [[g._adv.role, 1]]; // the read he got to\n    let offRole = onField(g, side, pickRole(r, roles));")
    R("    [offRole, defRole] = retarget(", "    if (g._adv && g._adv.drole && kind === 'pass' && r() < 0.7) defRole = onField(g, dside, g._adv.drole);\n    [offRole, defRole] = retarget(")
    R("    if (res.kind === 'sack') defRole = onField(g, dside, pickRole(r, DEF_ROLES.sack));", "    if (res.scr) { offRole = qbRole; entry.scr = 1; defRole = onField(g, dside, pickRole(r, DEF_ROLES.run)); } if (res.away) entry.away = 1;\n    if (res.kind === 'sack') defRole = onField(g, dside, pickRole(r, g._adv && g._adv.sackBy ? g._adv.sackBy : DEF_ROLES.sack));")
    R("  return { wp, fourth, prt, unitAvg,", "  return { wp, fourth, prt, unitAvg, frontEdge,")
    # ---- SimAdv: resolve uses the reads
    R("    return { key, A, rating, box, rpo };\n", """    let why; { const rn = OFFKIND(key) === 'run'; why = rn ? teachRun(g, oc, dc, A, rpo ? 'iz' : cid, C, rating, box, Pp.blk + (C.read || (rpo && !rpo.thr) ? 1 : 0) + (F.option ? 0.5 : 0)) : teachPass(g, oc, dc, A, rpo ? 'slant' : cid, rpo ? CON.slant : C, rating, key, rpo); }
    return { key, A, rating, box, rpo, why };
""")
    R("    const H = recent(g, side); H.push(oc.concept); if (H.length > 12) H.shift();\n", """    const H = recent(g, side); H.push(oc.concept); if (H.length > 12) H.shift();
    if (R.why && R.why.kind === 'pass') { const HH = (g.huntH = g.huntH || { home: [], away: [] })[side]; HH.push(oc.hunt || ''); if (HH.length > 10) HH.shift(); }
    if (e && e.type !== 'penalty') { const SQ = seqHist(g, side), pd = primed(g, side, oc.concept); if (pd && pd.lv >= 0.25) SQ.push({ p: pd.id }); SQ.push({ c: oc.concept, ok: (e.yards || 0) >= Math.min(4, e.togo || 4) && !['int', 'fumble'].includes(e.res) ? 1 : 0 }); while (SQ.length > 16) SQ.shift(); }
""")
    R("notes: R.A.notes }; e.play = labelOff(oc);", "notes: R.A.notes, why: R.why }; e.play = labelOff(oc);")
    R("return { DGAME, DTAG, PERS,", "return { setups, matchups, progOf, coverMan, PROT, RTN, ISMAN, SETUP, primed, srcOf, DGAME, DTAG, PERS,")
    # AI: calls run or pass by down and distance the way college teams do, uses its set-ups, protections and matchups
    R("    const bk = bucket(g), P = profile(T, bk), D = dprofile(opp, bk);\n    let pers", """    const bk = bucket(g), P = profile(T, bk), D = dprofile(opp, bk); let b0 = b00;
    if (b0 !== 'qb_sneak' && !g.fakeNote) {
      const t = Math.min(g.togo, 100 - g.ball), dn = Math.min(3, g.down), lean = ((T.run_share || 0.52) - 0.52) * 0.9, late = g.qtr === 4 && !g.ot, mn = g.clock / 60;
      let pr = dn === 1 ? 0.54 : dn === 2 ? (t <= 2 ? 0.68 : t <= 6 ? 0.55 : t <= 10 ? 0.43 : 0.31) : (t <= 2 ? 0.75 : t <= 6 ? 0.27 : t <= 10 ? 0.12 : 0.15); if (P.run != null) pr = 0.5 * pr + 0.5 * P.run; if (100 - g.ball <= 5) pr = Math.max(pr, 0.62);
      pr += lean * (dn === 3 && t > 2 ? 0.5 : 1); if (late && mn < 9 && lead > 0) pr += lead > 8 ? 0.3 : 0.17; if (late && mn < 9 && lead < 0) pr -= (lead < -8 ? 0.34 : 0.2) + (mn < 3 ? 0.15 : 0); if (g.qtr === 2 && g.clock < 100) pr -= 0.28;
      if (T.style === 'option') pr = Math.max(pr, dn === 3 && t > 6 ? 0.45 : 0.72); const want = r() < clamp(pr, 0.04, 0.95);
      if (want && OFFKIND(b0) !== 'run') b0 = r() < 0.6 ? 'inside_run' : 'outside_run'; else if (!want && OFFKIND(b0) === 'run') { const w = E.STYLES[T.style || 'balanced'].pass; b0 = pickW(r, { screen: 0.13 * w.screen, short_pass: 0.36 * w.short, medium_pass: (t >= 7 ? 0.36 : 0.26) * w.medium, deep_pass: 0.1 * w.deep, play_action: dn < 3 ? 0.16 * w.pa : 0.02 }) || 'short_pass'; }
    }
    const SU = {}; for (const x of setups(g, side)) if (x.lv > 0.2) for (const c of x.s.pay) SU[c] = Math.max(SU[c] || 0, x.lv);
    let pers""")
    R("    const b0 = E.aiOffense(g);\n    if (!E.OFF_PLAYS[b0] || E.OFF_PLAYS[b0].kind === 'st') return { st: b0 };", "    const b00 = E.aiOffense(g);\n    if (!E.OFF_PLAYS[b00] || E.OFF_PLAYS[b00].kind === 'st') return { st: b00 };")
    R("      else concept = sample(r, P.runc, (c) => CON[c] && allowed(c, form, T));", "      else concept = sample(r, Object.fromEntries(Object.entries(P.runc || {}).map(([k, v]) => [k, v * (1 + 1.5 * (SU[k] || 0))])), (c) => CON[c] && allowed(c, form, T));")
    R("w[c] = Math.exp(0.6 * exp); }", "w[c] = Math.exp(0.6 * exp) * (1 + 1.5 * (SU[c] || 0)); }")
    R("    if (g.human !== g.poss) oc = qbCheck(g, oc, dc);\n", """    if (g.human !== g.poss) oc = qbCheck(g, oc, dc);
    srcOf(g, dc);
    if (g.human !== g.poss && !oc.prot && CON[oc.concept] && CON[oc.concept].kind === 'pass') { // their QB sets the protection and hunts a matchup now and then
      const q = g.rng(), lk = look(g, dc); oc = Object.assign({}, oc); if (lk.tell && dc.src && q < 0.45) oc.prot = dc.src === 'L' ? 'left' : 'right'; else if (q < 0.55 && CON[oc.concept].fam === 'deep') oc.prot = 'max'; else if (q > 0.78 && !FORMS[oc.form].empty) oc.prot = 'free';
      if (g.rng() < 0.3) { const mm = matchups(g, oc, dc)[0]; if (mm && mm.edge >= 5) { oc.hunt = mm.role; oc.mot = mm.mot; } }
    }
""")
    # ---- replay: the pocket, the pressure side and the read he got to
    R("    const Tt = T0 + (fam === 'q' ? 0.15 : fam === 'm' ? 0.27 : 0.34); // throw", "    const WY = a && a.why && a.why.kind === 'pass' ? a.why : null, scr = !!e.scr, Tt = Math.min(0.58, T0 + (fam === 'q' ? 0.15 : fam === 'm' ? 0.27 : 0.34) + (WY && WY.read > 1 && !WY.press ? 0.04 * (WY.read - 1) : 0)); // throw")
    R("    const isRun = res === 'run';\n    const O = []", "    const isRun = res === 'run' && !e.scr;\n    const O = []")
    R("    if (!rb && rec.R) { /* empty: the back is split out */ }", """    let mot = null; if (oc.hunt && oc.mot) { const id = { WR1: 'X', WR2: 'Z' }[oc.hunt], p = rec[id], h = rec.H; if (p) { // he motions inside before the snap
      const sg = Math.sign(p.kf[0][1]) || 1, wide = p.kf[0][1]; let nx = h && Math.sign(h.kf[0][1]) === sg ? h.kf[0][1] : sg * 8; if (h && Math.sign(h.kf[0][1]) === sg) { h.kf = [[0, wide, -1], [T0, wide, -1]]; }
      p.kf = [[0, nx, -1.2], [T0, nx, -1.2]]; mot = [p, wide * 0.8, nx]; } }""")
    R("      let tgt = rec[carrierRole] ||", "      if (WY && WY.reads && rb && WY.reads.some((q) => q.r === 'RB' && q.rt === 'swing') && (routes.R || 'protect') === 'protect') { rb.kf = rb.kf.slice(0, 2); rb.kf.push([T0 + 0.12, rb.kf[1][1], rb.kf[1][2] + 0.6]); const q0 = rb.kf[2]; rb.kf.push([T0 + 0.34, q0[1] + 7, 1], [TE, q0[1] + 10, 3]); }\n      if (scr) { qb.kf.push([Tt, qb.kf[qb.kf.length - 1][1] + 1, drop + 1], [Tt + 0.12, 5, 0], [TE, 7 + (Y % 3), Y]); carrier = qb; finalSpot = [TE, 7 + (Y % 3), Y]; ball.push([T0 + 0.1, ...at(qb.kf, T0 + 0.1)]); }\n      let tgt = scr ? null : rec[carrierRole] ||")
    R("|| (carrierRole === 'R' ? rb : null);\n      if (!tgt || [", "|| (carrierRole === 'R' ? rb : null); const rbSw = tgt && tgt === rb && WY;\n      if (!scr) {\n      if (!rbSw) if (!tgt || [")
    R("        ball.Tc = Tc; ball.tgt = tgt;\n      }\n    }\n", "        ball.Tc = Tc; ball.tgt = tgt;\n      }\n      }\n    }\n")
    R("    if (dc.pres === 'fire' && lbs[0]) rushers.add(lbs[0]);\n    if (dc.pres === 'all')", "    const rsd = dc.src === 'R' && lbs.length > 1 ? lbs[lbs.length - 1] : lbs[0];\n    if (dc.pres === 'fire' && rsd) rushers.add(rsd);\n    if (dc.pres === 'all')")
    R("if (dc.pres === 'sim' && lbs[0]) { rushers.add(lbs[0]); rushers.delete(dl[0]); }", "if (dc.pres === 'sim' && rsd) { rushers.add(rsd); rushers.delete(rsd === lbs[0] ? dl[dl.length - 1] : dl[0]); }")
    R("    // zone landmarks and man assignments\n", "    if (res === 'sack' && !rushers.has(tk)) rushers.add(tk);\n    // zone landmarks and man assignments\n")
    R("    return { O, X, ball, tk, carrier, target: ball.tgt", """    if (mot) { const [p, x0, nx] = mot; p.kf.splice(0, 2, [0, x0, -1.8], [T0 * 0.85, nx, -1.6], [T0, nx, -1.2]); for (const [d, q] of manMap) if (q === p) { const y0 = d.kf[0][2]; d.kf.splice(0, 2, [0, x0 * 0.9, y0 + 1], [T0 * 0.9, d.kf[0][1], y0], [T0, d.kf[0][1], y0]); } }
    return { O, X, ball, tk, carrier, target: ball.tgt""")
    R("isRun, oc, dc, rushers };", "isRun, oc, dc, rushers, manMap, deepers, rec, rb, qb, dl, lbs, Tt, Th: T0 + 0.17, scr };")
    # motion shows man or zone for real in call-sheet games
    R("    const man = def === 'blitz' || def === 'run_stop';\n", "    const man = g._advCall && g._advCall.dc ? ['c0', 'c1', 'c2m'].includes(g._advCall.dc.cov) : def === 'blitz' || def === 'run_stop';\n")
    # words for a scramble and a throwaway
    R("    if (e.res === 'run') t = e.offKey === 'qb_sneak'", "    if (e.scr && e.res === 'run') t = y > 0 ? `${qb} takes off and scrambles for ${y}.` : `${qb} tries to escape and ${d} drags him down for ${y === 0 ? 'no gain' : 'a loss of ' + abs}.`;\n    else if (e.away && e.res === 'inc') t = `${qb} throws it away.`;\n    else if (e.res === 'run') t = e.offKey === 'qb_sneak'")
    # ---- screens
    R("  function renderSide() {\n    const p = pick();", "  window.__nniPick = pick; window.__nniSide = () => me;\n  function renderSide() {\n    const p = pick();")
    R("const keep = new Set([h, $('mode'),", "const keep = new Set([$('pracBtn'), h, $('mode'),")
    R("        h += toolsHTML(false);\n        $('tip').innerHTML = coach && !seen.o ? READ_TIP : '';", "        if (window.NNITEACH) h += NNITEACH.lineHTML(g, AP, g._tact && g._tact.motion && g._tact.motion[me]);\n        h += toolsHTML(false);\n        $('tip').innerHTML = coach && !seen.o ? READ_TIP : '';")
    R("    const ds = b.dataset;\n    if (ds.dg) {", "    const ds = b.dataset; if ((ds.tprot || ds.thunt) && AP && AP.oc && window.NNITEACH && NNITEACH.lineClick(b, AP)) { renderCalls(); return true; }\n    if (ds.dg) {")
    R("      rows.push({ concept: c, forms, why: r ? r.why : shortBeat(A.CON[c]), star: !!r });", "      const sp = A.primed ? A.primed(g, me, c) : null, sup = sp && sp.lv >= 0.5; rows.push({ concept: c, forms, why: sup ? `Set up: ${sp.s.does.charAt(0).toLowerCase() + sp.s.does.slice(1)}` : r ? r.why : shortBeat(A.CON[c]), star: !!r || sup });")
    R("""<option value="1">Disguise (rotate at the snap)</option></select></div>""", """<option value="1">Disguise (rotate at the snap)</option></select></div><div><label>Blitz from</label><select id="adS"><option value="">Either side</option><option value="L">Offense’s left</option><option value="R">Offense’s right</option></select></div>""")
    R("tag: $('adT').value }; if (dc.cov === 'c0') dc.pres = 'all';", "tag: $('adT').value }; if ($('adS') && $('adS').value && dc.pres !== 'none') dc.src = $('adS').value; if (dc.cov === 'c0') dc.pres = 'all';")
    # ---- replay: stop at the moment that decided it and circle the key defender
    R("""    const run = (slow) => { const id = ++RUN, dur = (slow ? 7.5 : 3.6) * 1000, t0 = performance.now(); st.cam = null;
      const step = (now) => { if (id !== RUN || !cv.isConnected) return; const t = Math.min(1.02, (now - t0) / dur); draw(cv, g, S, t, st); if (t < 1.02) requestAnimationFrame(step); };""", """    const wy = window.NNITEACH ? NNITEACH.explain(g, e) : null; if (wy && wy.p && !S.B.real) { const w0 = S.toW(...at(wy.p.kf, wy.t)); st.mk = S.players.filter((p) => p.side === 'd').map((p) => { const q = S.toW(...at(p.kf, wy.t)); return [Math.hypot(q[0] - w0[0], q[1] - w0[1]), p]; }).sort((a, b) => a[0] - b[0])[0][1]; st.lab = wy.lab; }
    const run = (slow) => { const id = ++RUN, dur = (slow ? 7.5 : 3.6) * 1000, t0 = performance.now(), hold = st.mk ? 1900 : 0; st.cam = null; st.show = 0;
      const step = (now) => { if (id !== RUN || !cv.isConnected) return; let el = now - t0; const f0 = wy ? wy.t * dur : 0; st.show = 0; if (hold && el >= f0) { if (el < f0 + hold) { el = f0; st.show = 1; } else { el -= hold; st.show = el < f0 + 420 ? 0.5 : 0; } } const t = Math.min(1.02, el / dur); draw(cv, g, S, t, st); if (t < 1.02) requestAnimationFrame(step); };""")
    R("    const want = clamp(bw[0] + S.dir * 4, VIEW / 2 - 2, 120 - VIEW / 2 + 2);", "    let want = clamp(bw[0] + S.dir * 4, VIEW / 2 - 2, 120 - VIEW / 2 + 2); if (st.show && st.mk) { const mq = S.toW(...at(st.mk.kf, t)); want = clamp(want, mq[0] - VIEW / 2 + 5, mq[0] + VIEW / 2 - 5); }")
    R("      figure(ctx, p, px, py, r * 0.74, S, P, w, t, dpr);\n    }\n", """      if (st.show && p === st.mk) { ctx.save(); ctx.globalAlpha = st.show; ctx.fillStyle = 'rgba(255,210,74,.30)'; ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 3 * dpr; ctx.beginPath(); ctx.ellipse(px, py, r * 3, r * 1.25, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); st.mp = [px, py, r]; }
      figure(ctx, p, px, py, r * 0.74, S, P, w, t, dpr);
    }
    if (st.show && st.mp && st.lab) { const [mx, my, mr] = st.mp, fs = Math.round(Math.max(12, W / dpr / 30) * dpr); ctx.save(); ctx.globalAlpha = st.show; ctx.font = `700 ${fs}px Inter, Arial, sans-serif`; const tw = ctx.measureText(st.lab).width + 14 * dpr, th = fs * 1.55, bx = Math.max(4 * dpr, Math.min(W - tw - 4 * dpr, mx - tw / 2)), by = my - mr * 4.6 - th < 4 * dpr ? my + mr * 1.6 : my - mr * 4.6 - th; ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, tw, th, 5 * dpr) : ctx.rect(bx, by, tw, th); ctx.fill(); ctx.fillStyle = '#14161c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(st.lab, bx + tw / 2, by + th / 2 + 1); ctx.restore(); }
""")
    if 'SimReplay.__rs' in s: # private copy: real film snaps come up on a button, because the explanation is about the sim's own snap
        R("    SimReplay.build = function (e) {\n      const B0 = orig(e);", "    SimReplay.build0 = orig;\n    SimReplay.build = function (e) {\n      const B0 = orig(e); if (e && e.adv && e.adv.why && !e._film) return B0;")
        R('<button class="btn" data-bc="3d">', "${e.adv && e.adv.why && SimReplay.__rs ? `<button class=\"btn\" data-bc=\"film\">${e._film ? 'Sim view' : 'Real snap'}</button>` : ''}<button class=\"btn\" data-bc=\"3d\">")
        R("      if (k === '3d') {", "      if (k === 'film') { e._film = !e._film; mount(box, g, e, me, S.score); wrap.remove(); return; }\n      if (k === '3d') {")
    # ---- the reason, right under the result
    R("""<span>${esc(cut)}</span> <em>Details</em>`;""", """<span>${esc(cut)}</span> <em>Details</em>${(() => { const w = window.NNITEACH && NNITEACH.explain(g || G, e); return w && w.line ? `<span class="cl-why">${esc(w.line)}</span>` : ''; })()}`;""")
    R("if (!touched) stage('next'); }, 5200);", "if (!touched) stage('next'); }, window.NNITEACH && d.entry && NNITEACH.explain(G, d.entry) ? 7600 : 5200);")
B('TEACHCSS', rd('ui.css'), '</body>\n</html>')
B('TEACH', rd('ui.js'), '</body>\n</html>')
open(f, 'w', encoding='utf-8').write(s); print('teach patch ok', f)
