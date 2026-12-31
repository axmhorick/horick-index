  /*TEACHENG*/
  // ---------- why plays work: reads, protection, matchups and set-ups (Dec 30) ----------
  // Every pass play is a list of reads. Each read is open or covered for a stated reason, pressure can cut the list
  // short, and the throw he ends up making decides the odds. The explanation after the snap comes from these facts.
  const RID = { WR1: 'X', WR2: 'Z', SLOT: 'H', TE: 'Y', RB: 'R' };
  const FORM_IDS = { ace: 'XYZR', pro: 'XYZR', iform: 'XYZR', jumbo: 'YZR', empty: 'XHYZ' };
  const BASEC = { spacing: 'stick', snag: 'stick', shallow: 'mesh', levels: 'dagger', drive: 'mesh', hank: 'curlflat', cornerpost: 'postwheel', mills: 'pa_shot', sluggo: 'fourverts', pa_naked: 'pa_boot', pa_yankee: 'pa_shot', flea: 'pa_shot', rpo_glance: 'rpo', rpo_stick: 'rpo' };
  const PROG = {
    slant: [['WR1', 'slant'], ['SLOT', 'flat'], ['WR2', 'slant'], ['TE', 'flat']], stick: [['SLOT', 'stick'], ['RB', 'flat'], ['TE', 'stick'], ['WR1', 'go']],
    mesh: [['SLOT', 'drag'], ['TE', 'drag'], ['RB', 'swing'], ['WR2', 'corner']], smash: [['SLOT', 'corner'], ['WR1', 'hitch'], ['TE', 'corner'], ['WR2', 'hitch']],
    flood: [['WR2', 'go'], ['SLOT', 'sail'], ['RB', 'flat'], ['TE', 'sail']], curlflat: [['WR1', 'curl'], ['SLOT', 'flat'], ['WR2', 'curl'], ['TE', 'flat']],
    dagger: [['SLOT', 'seam'], ['WR2', 'dig'], ['TE', 'drag']], ycross: [['TE', 'cross'], ['WR1', 'post'], ['SLOT', 'drag'], ['RB', 'flat']],
    fourverts: [['SLOT', 'seam'], ['TE', 'seam'], ['WR1', 'go'], ['WR2', 'go']], postwheel: [['WR1', 'post'], ['SLOT', 'wheel'], ['TE', 'wheel'], ['WR2', 'post']],
    shot: [['WR2', 'post'], ['WR1', 'go']], pa_boot: [['TE', 'cross'], ['SLOT', 'flat'], ['WR2', 'go']], pa_shot: [['WR1', 'post'], ['WR2', 'dig'], ['TE', 'drag']],
    rpo: [['WR2', 'slant'], ['SLOT', 'bubble'], ['WR1', 'slant']],
  };
  const RTN = { slant: 'slant', flat: 'flat route', stick: 'stick route', go: 'go route', drag: 'shallow cross', swing: 'checkdown', corner: 'corner route', hitch: 'hitch', sail: 'sail route', curl: 'curl', seam: 'seam', dig: 'dig', cross: 'deep cross', post: 'post', wheel: 'wheel route', bubble: 'bubble' };
  // how each route is thrown: completion rate, shortest gain, average gain
  const RTV = { swing: [0.86, -1, 5.6], bubble: [0.86, -2, 5.5], flat: [0.8, 0, 6], drag: [0.76, 1, 8.2], hitch: [0.74, 4, 7.6], stick: [0.76, 3, 7], slant: [0.67, 4, 9.6], curl: [0.68, 7, 11], dig: [0.6, 9, 14.8], cross: [0.59, 8, 14.8], sail: [0.55, 10, 15.8], corner: [0.48, 12, 19], seam: [0.5, 13, 20.5], post: [0.44, 15, 26], wheel: [0.47, 11, 22], go: [0.37, 17, 30] };
  const Z7 = (c0, c1, c2, c2m, c3, c4, c6) => ({ c0, c1, c2, c2m, c3, c4, c6 }); // how often a route comes open by coverage (hand set)
  const OPEN = { slant: Z7(0.6, 0.45, 0.45, 0.3, 0.55, 0.6, 0.55), flat: Z7(0.45, 0.4, 0.25, 0.35, 0.65, 0.7, 0.5), stick: Z7(0.45, 0.4, 0.5, 0.3, 0.65, 0.65, 0.6), hitch: Z7(0.45, 0.4, 0.35, 0.3, 0.6, 0.7, 0.55), curl: Z7(0.4, 0.35, 0.5, 0.3, 0.6, 0.6, 0.55),
    drag: Z7(0.6, 0.55, 0.55, 0.45, 0.55, 0.55, 0.55), dig: Z7(0.45, 0.4, 0.55, 0.3, 0.55, 0.6, 0.55), cross: Z7(0.6, 0.55, 0.45, 0.4, 0.55, 0.5, 0.5), sail: Z7(0.45, 0.4, 0.4, 0.3, 0.65, 0.5, 0.5), corner: Z7(0.5, 0.4, 0.7, 0.3, 0.45, 0.3, 0.45),
    seam: Z7(0.45, 0.35, 0.45, 0.2, 0.55, 0.25, 0.35), post: Z7(0.55, 0.35, 0.5, 0.2, 0.3, 0.35, 0.35), wheel: Z7(0.5, 0.5, 0.35, 0.35, 0.45, 0.35, 0.35), go: Z7(0.4, 0.35, 0.35, 0.15, 0.25, 0.2, 0.25), swing: Z7(0.55, 0.55, 0.7, 0.6, 0.75, 0.75, 0.75), bubble: Z7(0.5, 0.45, 0.4, 0.45, 0.6, 0.65, 0.6) };
  const ISMAN = { c0: 1, c1: 1, c2m: 1 };

  // --- plays that set each other up
  const SETUP = [
    { id: 'flow', by: ['oz', 'toss', 'pin_pull', 'jet', 'split_zone'], pay: ['pa_naked', 'pa_boot', 'counter', 'gt_counter'], n: 'outside runs', does: 'Linebackers are flowing to the sideline', next: 'Bootleg or Counter', k: 'LB' },
    { id: 'fill', by: ['iz', 'duo', 'power', 'iso', 'trap', 'counter', 'gt_counter', 'qbpower', 'option'], pay: ['pa_shot', 'pa_yankee', 'flea', 'rpo_glance'], n: 'inside runs', does: 'Linebackers and safeties are stepping up', next: 'a play-action shot', k: 'S' },
    { id: 'quick', by: ['slant', 'stick', 'hank', 'curlflat', 'spacing', 'snag'], pay: ['sluggo', 'cornerpost', 'fourverts'], n: 'short throws', does: 'Corners are driving on the short routes', next: 'a double move', k: 'CB' },
    { id: 'screen', by: ['bubble', 'jailbreak', 'screen_rb', 'te_screen'], pay: ['postwheel', 'shot'], n: 'screens', does: 'Defenders are racing up on the screen', next: 'Post-wheel or a deep shot', k: 'NB' },
    { id: 'deep', by: ['fourverts', 'shot', 'postwheel', 'cornerpost', 'mills', 'sluggo', 'pa_shot', 'pa_yankee'], pay: ['drive', 'mesh', 'shallow', 'levels', 'ycross'], n: 'deep shots', does: 'Safeties are backing up', next: 'crossers underneath', k: 'S' },
    { id: 'rush', by: ['smash', 'flood', 'dagger', 'ycross', 'levels', 'drive', 'fourverts', 'cornerpost', 'mills', 'shot'], pay: ['draw', 'qb_draw', 'trap', 'screen_rb', 'te_screen'], n: 'dropback passes', does: 'Rushers are flying upfield', next: 'a draw or a screen', k: 'DL' },
  ];
  const seqHist = (g, side) => (g.seqH = g.seqH || { home: [], away: [] })[side];
  function setups(g, side) { // how primed each set-up is: 0 (nothing) to 1 (they are leaning hard)
    const H = seqHist(g, side);
    return SETUP.map((s) => { let v = 0, n = 0, ok = 0; for (let i = H.length - 1, a = 0; i >= 0 && a < 9; i--, a++) { const h = H[i]; if (h.p === s.id) break; if (s.by.includes(h.c)) { n++; if (h.ok) ok++; v += (h.ok ? 1.4 : 0.7) * Math.pow(0.93, a); } } return { id: s.id, s, n, ok, lv: clamp((v - 1.6) / 2.4, 0, 1), jump: clamp((v - 3.4) / 2.5, 0, 1) }; });
  }
  function primed(g, side, cid) { return setups(g, side).filter((x) => x.lv > 0 && x.s.pay.includes(cid)).sort((a, b) => b.lv - a.lv)[0] || null; }
  function jumped(g, side, cid) { return setups(g, side).filter((x) => x.jump > 0 && x.s.by.includes(cid)).sort((a, b) => b.jump - a.jump)[0] || null; }

  // --- receiver against defender
  function coverMan(dc, role, inside) { // who draws him in this package
    const nk = dc.pkg === 'nickel' || dc.pkg === 'dime';
    if (inside) return nk ? 'NB' : 'LB2'; return { WR1: 'CB1', WR2: 'CB2', SLOT: nk ? 'NB' : 'LB2', TE: dc.cov === 'c1' || dc.cov === 'c0' ? 'S2' : 'LB2', RB: 'LB' }[role] || 'LB';
  }
  const MISM = { WR: { LB: 9, LB2: 9, NB: 1, S2: 4 }, TE: { CB1: -5, CB2: -4, S2: 0, LB2: 2 }, RB: { LB: 3, LB2: 3 } };
  function edgeOf(g, role, d) { const o = g.poss, f = other(o); return (E.prt(g, o, role) - E.unitAvg(g, o, true)) - (E.prt(g, f, d) - E.unitAvg(g, f, false)) + ((MISM[role.slice(0, 2)] || {})[d] || 0); }
  const idsOf = (form) => FORM_IDS[form] || 'XHYZR';
  function progOf(cid, form) { const P = PROG[BASEC[cid] || cid]; if (!P) return null; const ids = idsOf(form); return P.filter(([r]) => ids.includes(RID[r])); }
  function matchups(g, oc, dc) { // the ways to get a receiver on someone he can beat, best first
    const P = progOf(oc.concept, oc.form); if (!P) return []; const L = [], seen = {};
    for (const [role, rt] of P) { if (role === 'RB' || seen[role]) continue; seen[role] = 1;
      const d0 = coverMan(dc, role), wide = role === 'WR1' || role === 'WR2', d1 = wide ? coverMan(dc, role, true) : null, e0 = edgeOf(g, role, d0), e1 = d1 ? edgeOf(g, role, d1) : -99;
      L.push(d1 && e1 > e0 + 2 ? { role, rt, d: d1, edge: e1, mot: 1 } : { role, rt, d: d0, edge: e0, mot: 0 }); }
    return L.sort((a, b) => b.edge - a.edge);
  }
  const huntN = (g, side, role) => ((g.huntH || {})[side] || []).slice(-6).filter((x) => x === role).length;

  // --- protection: which side the pressure comes from, and whether the line is ready for it
  const PROT = { std: 'Balanced', left: 'Slide left', right: 'Slide right', max: 'Keep 7 in', free: 'Everyone out' };
  function srcOf(g, dc) { if (dc.src == null) dc.src = dc.pres === 'none' ? '' : g.rng() < 0.5 ? 'L' : 'R'; return dc.src; }
  function protMult(prot, dc) {
    const s = dc.src, hot = dc.pres !== 'none';
    if (prot === 'max') return hot ? 0.62 : 0.8; if (prot === 'free') return hot ? 1.35 : 1.06;
    if (prot === 'left' || prot === 'right') return !hot ? 0.97 : (prot === 'left') === (s === 'L') ? 0.6 : 1.4;
    return 1;
  }
  const throwKey = (rt) => (['swing', 'bubble', 'flat', 'drag', 'hitch', 'stick', 'slant'].includes(rt) ? 'q' : ['go', 'post', 'seam', 'wheel', 'corner'].includes(rt) ? 'd' : 'm');

  function teachRun(g, oc, dc, A, cid, C, rating, box, blk) {
    const side = g.poss, W = { kind: 'run', box: Math.round(box), blk: Math.floor(blk), fx: [] }, d = blk - box, fx = W.fx;
    A.real = 1; if (Math.abs(d) >= 0.75) fx.push([+(0.14 * d).toFixed(2), 'num']);
    const fr = (C.front || {})[dc.front] || 0, pr = (C.pres || {})[dc.pres] || 0, cv = (C.cov || {})[dc.cov] || 0; if (fr) fx.push([0.12 * fr, 'front']); if (pr) fx.push([0.12 * pr, 'pres']); if (cv) fx.push([0.1 * cv, 'cov']);
    if ((dc.game || 'none') !== 'none' && A.notes && A.notes.length) { const t = A.notes[0]; fx.push([/crease|cutback|past the draw/.test(t) ? 0.16 : -0.18, 'game']); }
    if (dc.pres === 'all' || dc.pres === 'fire') { const into = g.rng() < 0.5; if (into) { A.ym *= 0.86; A.stuff = 1.25; fx.push([-0.15, 'blitz']); } else { A.ym *= 1.13; A.bigm *= 1.15; fx.push([0.14, 'blitz']); } }
    seqFx(g, side, cid, A, W, false); return W;
  }
  function seqFx(g, side, cid, A, W, pass) {
    const p = primed(g, side, cid), j = jumped(g, side, cid);
    if (p && p.lv >= 0.25) { W.seq = { id: p.id, lv: +p.lv.toFixed(2), n: p.n }; if (!pass) { A.ym *= 1 + 0.2 * p.lv; A.bigm *= 1 + 0.35 * p.lv; W.fx.push([0.2 * p.lv, 'seq']); } }
    if (j && !p) { W.jump = { id: j.id, lv: +j.jump.toFixed(2), n: j.n }; if (!pass) { A.ym *= 1 - 0.13 * j.jump; W.fx.push([-0.14 * j.jump, 'jump']); } }
  }
  function teachPass(g, oc, dc, A, cid, C, rating, key, rpo) {
    const r = g.rng, side = g.poss, ds = other(side), man = !!ISMAN[dc.cov], src = srcOf(g, dc), prot = oc.prot || 'std', W = { kind: 'pass', fx: [], prot, src, man };
    const third = g.down >= 3 && g.togo >= 7, tg = 100 - g.ball, quick = C.pr === 'hot' || C.fam === 'quick' || !!rpo, screen = C.pr === 'screen';
    seqFx(g, side, cid, A, W, true); A.real = 1;
    // pressure first
    const fr = E.frontEdge ? Math.exp(0.02 * E.frontEdge(g, ds)) : 1, pm = protMult(prot, dc); let pp = 0.355 * Math.pow(A.sackm, 0.55) * pm * fr * (third ? 1.25 : 1) * (g.down === 1 ? 0.92 : 1); if (rpo) pp *= 0.35; if (screen) pp *= 0.45;
    if (W.seq && W.seq.id === 'rush') pp *= 0.8;
    pp = clamp(pp, 0.02, 0.8); const press = W.press = r() < pp; W.pp = +pp.toFixed(2); W.hot = dc.pres !== 'none' ? (pm < 1 ? 1 : pm > 1 ? -1 : 0) : 0;
    A.sk = press ? 0.2 * (quick ? 0.55 : screen ? 0.3 : C.fam === 'deep' ? 1.25 : 1.1) * (pm > 1.2 && dc.pres !== 'none' ? 1.2 : 1) : 0.006;
    if (press && dc.pres !== 'none' && pm >= 1) A.sackBy = [[src === 'L' ? 'LB2' : 'LB', 0.55], [src === 'L' ? 'EDGE2' : 'EDGE', 0.3], ['DT', 0.15]];
    const cadd0 = 0.02 * rating, tag = dc.tag || 'none';
    if (screen) { A.pcAdd = cadd0 + (press ? -0.08 : 0.06); A.scr = 0.01; A.ta = 0.02; W.read = 0; if (A.bust) A.bigm *= 1.2; return W; }
    // the reads
    let P = rpo ? (progOf('rpo', oc.form) || []) : progOf(cid, oc.form) || []; if (oc.hunt) { const i = P.findIndex(([q]) => q === oc.hunt); if (i > 0) P = [P[i]].concat(P.filter((x, j) => j !== i)); }
    const help = tag === 'bracket' ? (oc.hunt || 'WR1') : null, hunted = oc.hunt && huntN(g, side, oc.hunt) >= 3 && help !== oc.hunt; if (help) W.help = help; if (hunted) W.helpAdj = oc.hunt;
    const rbOut = !P.some(([q]) => q === 'RB') && !FORMS[oc.form].empty && C.fam !== 'pa' && prot !== 'max' && !(prot === 'std' && (dc.pres === 'fire' || dc.pres === 'all'));
    P = P.slice(0, 4); if (prot === 'max') P = P.filter(([q]) => q !== 'RB').slice(0, 2); if (rbOut) P = P.slice(0, 3).concat([['RB', 'swing']]);
    const R = [];
    P.forEach(([role, rt], i) => {
      const ins = oc.hunt === role && oc.mot, d = coverMan(dc, role, ins), ed = clamp(edgeOf(g, role, d), -14, 16); let p = OPEN[rt][dc.cov] + 0.055 * (i < 2 ? rating - K.off - 0.3 : 0) + (man ? 0.014 : 0.005) * ed;
      if (FORMS[oc.form].bunch && man && ['drag', 'slant', 'flat', 'cross'].includes(rt)) p += 0.08; if (W.seq && i < 2) p += 0.22 * W.seq.lv; if (W.jump && i < 2) p -= 0.14 * W.jump.lv;
      if (oc.hunt === role) p += man ? 0.12 : 0.03; if (prot === 'max') p -= dc.pres === 'none' ? 0.12 : 0.03; if (help) p += help === role ? -0.3 : 0.05; if (hunted) p += role === oc.hunt ? -0.2 : 0.06;
      if (tag === 'press' && ['slant', 'stick', 'hitch'].includes(rt)) p -= 0.08; if (tag === 'press' && rt === 'go') p += 0.08; if (tag === 'robber' && ['dig', 'cross', 'drag'].includes(rt)) p -= 0.15; if (dc.disg && i === 0) p -= 0.05; if (A.bust && i === 0) p += 0.35;
      R.push({ role, rt, d, ed: Math.round(ed), p: clamp(p, 0.06, 0.93) });
    });
    if (prot === 'free') R.forEach((x) => { x.p = Math.min(0.93, x.p + 0.05); });
    const lim = !press ? R.length : quick ? (r() < 0.55 ? 1 : 2) : r() < 0.4 ? 1 : r() < 0.7 ? 2 : 3; let pick = -1;
    for (let i = 0; i < Math.min(lim, R.length); i++) { R[i].s = r() < R[i].p ? 'o' : 'c'; if (R[i].s === 'o') { pick = i; break; } }
    let end = 'open'; A.scr = press ? 0.12 : 0.025; A.ta = 0;
    if (pick < 0) { // nobody he got to was open
      const q = r(), back = R.findIndex((x) => x.role === 'RB' && ['swing', 'flat'].includes(x.rt) && !x.s);
      A.scr = press ? 0.16 : 0.22 + (man ? 0.05 : 0); if (tag === 'spy') A.scr *= 0.4;
      if (back >= 0 && q < 0.45) { pick = back; end = 'dump'; } else if (q < 0.7) { end = 'away'; A.ta = 1; pick = 0; } else { end = 'force'; pick = Math.max(0, Math.min(lim, R.length) - 1); }
      A.sk *= 1.2;
    } else if (tag === 'spy') A.scr *= 0.4;
    const T = R[pick] || { role: 'WR1', rt: 'slant' }; W.read = pick + 1; W.end = end; W.reads = R.map((x) => ({ r: x.role, rt: x.rt, d: x.d, e: x.ed, s: x.s || '' }));
    A.rt = RTV[T.rt]; A.role = T.role; A.drole = T.d; A.deepT = throwKey(T.rt) === 'd';
    A.pcAdd = cadd0 * 0.6 + (end === 'open' ? 0.055 : end === 'dump' ? 0.04 : -0.24) + (press ? -0.15 : 0) - 0.045 + (tg <= 20 ? -0.09 : 0) + (man ? -0.12 : 0.012) + (g.down >= 3 && g.togo > 2 ? -0.04 : 0) + (dc.pres === 'all' ? 0.03 : 0) ;
    A.intm = clamp(A.intm * (end === 'force' ? 2.6 : end === 'dump' ? 0.35 : 0.72) * (press ? 1.3 : 1), 0.2, 3.5); if (man) A.ym *= 1.07; if (W.seq) A.bigm *= 1 + 0.5 * W.seq.lv;
    return W;
  }
  /*/TEACHENG*/
