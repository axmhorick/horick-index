  /*COACHRP*/
  // ---------- every concept's own routes, set by where a receiver lines up ----------
  // Receivers are numbered from the sideline in, the way coaches do it: S1 S2 S3 on the strong side, W1 W2 on the weak side.
  Object.assign(RT, {
    sit: [[0, 5], [-0.6, 5]], midsit: [[-1, 4], [-5, 7]], snagr: [[-1, 2], [-6, 6], [-5.4, 5.6]], in5: [[0, 5], [-16, 6]], over: [[0, 8], [-9, 16], [-26, 21]], sluggo: [[0, 2], [-3, 5], [-2, 8], [0, 26]],
    comeback: [[0, 15], [2.5, 12.5]], whip: [[-3, 4], [-3.4, 4.4], [5, 5]], arrow: [[4, 1.5], [9, 3]], tunnel: [[1, 1], [-5, -1.5], [-9, -0.5]], tescreen: [[0.6, 0.3], [3, -1.6], [6, -1.2]], seamx: [[0, 10], [-9, 20], [-10, 27]],
    slide: [[-3, -1], [-12, 0.5], [-18, 3]], glance: [[0, 6], [-6, 14]], fade: [[1.5, 8], [2.5, 28]], out10: [[0, 10], [6, 10]], postcorner: [[0, 9], [-2.5, 13], [5, 22]], stickr: [[0, 6], [-1.5, 6]], angle: [[4, 1], [4.5, 3], [-4, 8]], outup: [[0, 6], [3, 6], [4, 26]], lead: [[2, 1]],
  });
  // for each concept: routes by receiver number (strong side by how many are there), and the order the QB looks
  const CX = {
    slant: { s: ['slant', 'arrow', 'sit'], w: ['slant', 'arrow'], reads: ['S1', 'S2', 'W1'] },
    stick: { s2: ['fade', 'stickr'], s3: ['fade', 'arrow', 'stickr'], w: ['slant', 'sit'], r2: 'arrow', reads: ['SI', 'FL', 'W1'] },
    spacing: { s2: ['hitch', 'sit'], s3: ['hitch', 'sit', 'arrow'], w: ['slant', 'sit'], r2: 'arrow', reads: ['S2', 'S1', 'FL'] },
    snag: { s2: ['snagr', 'corner'], s3: ['snagr', 'corner', 'arrow'], w: ['dig', 'hitch'], r2: 'arrow', reads: ['S2', 'S1', 'FL'] },
    mesh: { s2: ['corner', 'drag'], s3: ['corner', 'sit', 'drag'], w1: ['drag'], w2: ['post', 'drag'], r: 'swing', reads: ['SI', 'WI', 'S1', 'R'] },
    shallow: { s2: ['go', 'drag'], s3: ['go', 'hitch', 'drag'], w1: ['dig'], w2: ['post', 'dig'], r: 'swing', reads: ['SI', 'WI', 'R'] },
    drive: { s2: ['drag', 'dig'], s3: ['drag', 'dig', 'sit'], w: ['curl', 'sit'], r: 'swing', reads: ['S1', 'S2', 'W1'] },
    levels: { s2: ['in5', 'dig'], s3: ['in5', 'in5', 'dig'], w1: ['post'], w2: ['post', 'hitch'], r: 'swing', reads: ['S1', 'SI', 'W1'] },
    smash: { s2: ['hitch', 'corner'], s3: ['hitch', 'corner', 'seam'], w1: ['dig'], w2: ['hitch', 'corner'], reads: ['S2', 'S1', 'W1'] },
    flood: { s2: ['go', 'sail'], s3: ['go', 'sail', 'arrow'], w1: ['dig'], w2: ['post', 'drag'], r2: 'arrow', reads: ['S2', 'FL', 'S1'] },
    curlflat: { s2: ['curl', 'arrow'], s3: ['curl', 'arrow', 'midsit'], w: ['curl', 'arrow'], reads: ['S1', 'S2', 'W1'] },
    hank: { s2: ['curl', 'midsit'], s3: ['curl', 'arrow', 'midsit'], w: ['curl', 'arrow'], r2: 'arrow', reads: ['SI', 'S1', 'FL'] },
    dagger: { s2: ['dig', 'seam'], s3: ['dig', 'seam', 'drag'], w1: ['curl'], w2: ['go', 'drag'], r: 'swing', reads: ['S2', 'S1', 'DR'] },
    ycross: { s2: ['go', 'cross'], s3: ['go', 'hitch', 'cross'], w1: ['post'], w2: ['post', 'hitch'], r: 'arrow', reads: ['SI', 'W1', 'R'] },
    fourverts: { s2: ['go', 'seam'], s3: ['go', 'seam', 'seamx'], w1: ['go'], w2: ['go', 'seam'], reads: ['SI', 'S2', 'W1', 'S1'] },
    postwheel: { s2: ['post', 'wheel'], s3: ['post', 'wheel', 'drag'], w1: ['dig'], w2: ['dig', 'sit'], reads: ['S1', 'S2', 'W1'] },
    cornerpost: { s2: ['post', 'corner'], s3: ['post', 'corner', 'drag'], w1: ['dig'], w2: ['dig', 'sit'], reads: ['S2', 'S1', 'W1'] },
    mills: { s2: ['post', 'dig'], s3: ['post', 'dig', 'arrow'], w1: ['curl'], w2: ['go', 'drag'], reads: ['S1', 'S2', 'W1'] },
    sluggo: { s2: ['sluggo', 'arrow'], s3: ['sluggo', 'arrow', 'sit'], w: ['slant', 'arrow'], reads: ['S1', 'W1', 'S2'] },
    shot: { s2: ['post', 'protect'], s3: ['post', 'protect', 'protect'], w1: ['go'], w2: ['go', 'protect'], reads: ['S1', 'W1'] },
    pa_boot: { s2: ['comeback', 'arrow'], s3: ['comeback', 'sail', 'arrow'], w1: ['cross'], w2: ['post', 'cross'], r: 'fake', reads: ['SI', 'WI', 'S1'] },
    pa_naked: { s2: ['go', 'sail'], s3: ['go', 'sail', 'arrow'], w1: ['cross'], w2: ['post', 'slide'], r: 'fake', reads: ['S2', 'WI', 'S1'] },
    pa_shot: { s2: ['dig', 'protect'], s3: ['dig', 'drag', 'protect'], w1: ['post'], w2: ['post', 'protect'], r: 'fake', reads: ['W1', 'S1', 'DR'] },
    pa_yankee: { s2: ['over', 'protect'], s3: ['over', 'protect', 'protect'], w1: ['post'], w2: ['post', 'protect'], r: 'fake', reads: ['S1', 'W1'] },
    flea: { s2: ['go', 'cross'], s3: ['go', 'cross', 'protect'], w1: ['post'], w2: ['post', 'protect'], r: 'fake', reads: ['W1', 'S1', 'S2'] },
    rpo: { s2: ['block', 'bubble'], s3: ['block', 'bubble', 'block'], w1: ['glance'], w2: ['slant', 'block'], r: 'fake', reads: ['S2', 'W1'] },
    rpo_glance: { s2: ['block', 'bubble'], s3: ['block', 'bubble', 'block'], w1: ['glance'], w2: ['glance', 'block'], r: 'fake', reads: ['W1', 'S2'] },
    rpo_stick: { s2: ['fade', 'stickr'], s3: ['fade', 'arrow', 'stickr'], w: ['hitch', 'block'], r: 'fake', reads: ['SI', 'W1'] },
    screen_rb: { s2: ['go', 'block'], s3: ['go', 'go', 'block'], w: ['go', 'dig'], r: 'rbscreen', reads: ['R'] },
    bubble: { s2: ['block', 'bubble'], s3: ['block', 'bubble', 'block'], w: ['hitch', 'sit'], reads: ['S2'] },
    jailbreak: { s2: ['tunnel', 'block'], s3: ['tunnel', 'block', 'block'], w: ['go', 'dig'], reads: ['S1'] },
    te_screen: { s2: ['go', 'tescreen'], s3: ['go', 'go', 'tescreen'], w: ['go', 'dig'], r: 'fake', reads: ['SI'] },
  };
  // the route family each one behaves like when the engine decides if it came open
  const LIKE = { arrow: 'flat', stickr: 'stick', sit: 'hitch', midsit: 'stick', snagr: 'hitch', in5: 'drag', over: 'cross', sluggo: 'go', fade: 'go', comeback: 'curl', whip: 'flat', seamx: 'seam', slide: 'flat', glance: 'slant', out10: 'sail', postcorner: 'corner', angle: 'slant', outup: 'wheel', out: 'flat', tunnel: 'bubble', tescreen: 'bubble', rbscreen: 'bubble' };
  const RNAME = { arrow: 'flat route', stickr: 'stick route', sit: 'sit route', midsit: 'middle sit', snagr: 'snag', in5: '5-yard in', over: 'deep over', sluggo: 'slant and go', fade: 'fade', comeback: 'comeback', whip: 'whip', seamx: 'bender', slide: 'slide to the flat', glance: 'glance', out10: 'deep out', postcorner: 'post-corner', angle: 'angle route', outup: 'out and up', out: 'out', slant: 'slant', flat: 'flat route', stick: 'stick route', go: 'go route', drag: 'shallow cross', swing: 'checkdown', corner: 'corner route', hitch: 'hitch', sail: 'sail route', curl: 'curl', seam: 'seam', dig: 'dig', cross: 'deep cross', post: 'post', wheel: 'wheel route', bubble: 'bubble', tunnel: 'tunnel screen', tescreen: 'tight end screen', rbscreen: 'screen', block: 'block', protect: 'pass protect', fake: 'run fake' };
  const DEAD = { block: 1, protect: 1, fake: 1, lead: 1 };
  const IDROLE = { X: 'WR1', Z: 'WR2', H: 'SLOT', Y: 'TE', T: 'TE', R: 'RB' };
  function slots(form) { // receiver ids by number, outside in
    const F = FORM[form] || FORM.doubles, L = Object.entries(F.r).map(([id, v]) => [id, Array.isArray(v) ? v[0] : v]);
    return { S: L.filter((q) => q[1] > 0).sort((a, b) => b[1] - a[1]).map((q) => q[0]), W: L.filter((q) => q[1] < 0).sort((a, b) => a[1] - b[1]).map((q) => q[0]), back: !!F.rb };
  }
  const USER = {}; // plays drawn by the user: id -> { form, routes: { X: 'post', ... }, paths: { X: [[x, y], ...] }, reads: ['X', ...] }
  function assign(cid, form) { // { routes: { X: 'post', ... }, reads: ['X', 'H', 'R'] }
    const u = USER[cid]; if (u) return { routes: Object.assign({}, u.routes), reads: u.reads.slice(), paths: u.paths || {} };
    const C = CX[cid]; if (!C) return null; const N = slots(form), n = N.S.length, m = N.W.length, s = C['s' + Math.max(2, n)] || C.s, w = C['w' + m] || C.w || C.w2 || C.w1, r = {};
    N.S.forEach((id, i) => { r[id] = (n === 1 ? [s[0]] : s)[i] || 'sit'; }); N.W.forEach((id, i) => { r[id] = w[i] || 'sit'; });
    if (N.back) r.R = C.r || (n < 3 && C.r2) || 'protect';
    if (r.T && !['pa_naked', 'mesh', 'shallow', 'dagger', 'te_screen'].includes(cid)) r.T = DEAD[r.T] ? r.T : /^(pa_|flea|shot)/.test(cid) ? 'protect' : r.T;
    const find = (f) => Object.keys(r).find((id) => f(r[id])), pick = { S1: N.S[0], S2: N.S[1], SI: N.S[n - 1], W1: N.W[0], WI: N.W[m - 1], R: N.back ? 'R' : null, FL: find((x) => x === 'arrow'), DR: find((x) => x === 'drag') };
    const out = []; for (const k of C.reads) { const id = pick[k]; if (id && !DEAD[r[id]] && !out.includes(id)) out.push(id); }
    if (out.length < 2) for (const id of N.S.concat(N.W)) if (!DEAD[r[id]] && !out.includes(id) && out.length < 2) out.push(id);
    return { routes: r, reads: out };
  }
  function prog(cid, form) { const Q = assign(cid, form); if (!Q) return null; const seen = {}, L = []; for (const id of Q.reads) { const role = IDROLE[id]; if (!role || seen[role]) continue; seen[role] = 1; const n = Q.routes[id]; L.push([role, LIKE[n] || n, RNAME[n] || n]); } return L; }

  // ---------- who blocks who ----------
  const OLN = ['left tackle', 'left guard', 'center', 'right guard', 'right tackle'];
  const SCHEME = { iz: 'zone', split_zone: 'zone', option: 'zone', jet: 'reach', oz: 'reach', toss: 'reach', duo: 'man', iso: 'man', draw: 'man', qb_draw: 'man', sneak: 'man', power: 'gap', qbpower: 'gap', counter: 'gap', gt_counter: 'gap', trap: 'gap', pin_pull: 'gap', rpo: 'zone', rpo_glance: 'zone', rpo_stick: 'zone' };
  const PULL = { power: [1], qbpower: [1], counter: [1], gt_counter: [1, 0], trap: [1], pin_pull: [3, 2] };
  function blocking(cid, k) { // every blocker gets a man by the rules of the scheme; what is left over is the free hitter
    const sch = SCHEME[cid] || 'zone', X = (p) => p.kf[0][1], shift = sch === 'zone' ? 0.8 : sch === 'reach' ? 1.2 : 0, pulls = (PULL[cid] || []).map((i) => k.ol[i]);
    const tight = Object.values(k.rec).filter((p) => p !== k.carrier && Math.abs(X(p)) < 9 && p.id !== 'R'), line = k.ol.concat(tight).filter((p) => !pulls.includes(p)), dl = k.dl.slice().sort((a, b) => X(a) - X(b));
    const box = dl.concat(k.lbs, k.hi <= 1 && k.ss ? [k.ss] : []), done = new Map(), used = new Set(), out = [], put = (b, d, kind, climb) => { out.push({ b, d, kind, climb: climb || null }); used.add(b); if (d && !done.has(d)) done.set(d, b); if (climb && !done.has(climb)) done.set(climb, b); };
    const key = ['option', 'jet', 'rpo', 'rpo_glance', 'rpo_stick'].includes(cid) ? dl[0] : null, edge = dl[dl.length - 1], open = (L) => L.filter((d) => !done.has(d) && d !== key), nearX = (L, x) => L.slice().sort((a, b) => Math.abs(X(a) - x) - Math.abs(X(b) - x))[0];
    // the special jobs first
    const helper = k.fb || (tight.find((p) => p.id === 'T')) || null, lbNear = (x) => nearX(open(k.lbs), x);
    if (cid === 'split_zone' && helper) put(helper, dl[0], 'kick'); if (cid === 'iso' && k.fb) { const l = lbNear(1.5); if (l) put(k.fb, l, 'lead'); }
    if (cid === 'power' || cid === 'qbpower') { const kicker = k.fb || (cid === 'qbpower' ? k.rb : null) || null; if (kicker) put(kicker, edge, 'kick'); const l = lbNear(3); if (l) put(pulls[0], l, 'wrap'); }
    if (cid === 'counter') { put(pulls[0], edge, 'kick'); if (helper) { const l = lbNear(3); if (l) put(helper, l, 'wrap'); } }
    if (cid === 'gt_counter') { put(pulls[0], edge, 'kick'); const l = lbNear(3); if (l) put(pulls[1], l, 'wrap'); }
    if (cid === 'trap') { const t = dl.find((d) => X(d) > 0.4 && d !== edge) || edge; put(pulls[0], t, 'trap'); }
    if (cid === 'pin_pull') { const l = nearX(open(k.lbs), 6), f = k.hi <= 1 && k.ss ? k.ss : nearX(open(k.lbs).filter((d) => d !== l), 3); if (l) put(pulls[0], l, 'lead'); if (f) put(pulls[1], f, 'lead'); }
    // then the line: every down lineman gets the blocker his rule sends there
    for (const d of open(dl)) { const L = line.filter((b) => !used.has(b)); if (!L.length) break; const gapside = sch === 'gap' && X(d) > -2, b = L.sort((p, q) => Math.abs(X(p) + (gapside ? -1 : shift) - X(d)) - Math.abs(X(q) + (gapside ? -1 : shift) - X(d)))[0]; if (Math.abs(X(b) - X(d)) < 5) put(b, d, gapside && X(b) - X(d) > 0.8 ? 'down' : sch === 'reach' ? 'reach' : 'base'); }
    // anyone left helps on a double team, then climbs to a linebacker
    for (const b of line.filter((q) => !used.has(q)).sort((p, q) => Math.abs(X(p)) - Math.abs(X(q)))) { const d = nearX(dl.filter((q) => done.has(q) && q !== key), X(b)), l = nearX(open(k.lbs.concat(k.hi <= 1 && k.ss ? [k.ss] : [])), X(b) + shift); if (d && Math.abs(X(d) - X(b)) < 3.2) put(b, d, 'double', l); else if (l) put(b, l, 'climb'); else if (d) put(b, d, 'double'); }
    if (k.fb && !used.has(k.fb) && k.fb !== k.carrier) { const l = lbNear(2); if (l) put(k.fb, l, 'lead'); }
    return { list: out, free: box.filter((d) => !done.has(d) && d !== key), key, box, scheme: sch };
  }
  function moveBlocks(BK, k, Y, tk) { // put the blocks on the field
    const X = (p) => p.kf[0][1], Yy = (p) => p.kf[0][2];
    for (const { b, d, kind, climb } of BK.list) {
      const dx = X(d), dy = Yy(d), pulling = ['kick', 'wrap', 'trap', 'lead'].includes(kind) && /^OL/.test(b.id), start = b.kf[0]; b.kf = [[0, start[1], start[2]], [T0, start[1], start[2]]];
      if (pulling) { b.kf.push([T0 + 0.07, start[1] + Math.sign(dx - start[1]) * 1.6, start[2] - 1.3]); b.kf.push([T0 + 0.2, kind === 'wrap' || kind === 'lead' ? Math.min(dx, 5.5) - 0.8 : dx - 1.2, kind === 'wrap' || kind === 'lead' ? 0.2 : -0.2]); }
      const lb = dy > 2.5, tc = lb ? T0 + 0.27 : pulling ? T0 + 0.24 : T0 + 0.1, mx = dx + (BK.scheme === 'reach' ? 1.3 : BK.scheme === 'zone' ? 0.6 : 0), my = lb ? dy - 1.4 : Math.max(0.5, dy - 0.2), out = kind === 'kick' || kind === 'trap' ? 1.6 : kind === 'down' ? -1.4 : 0;
      b.kf.push([tc, mx - (kind === 'double' ? Math.sign(mx - start[1]) * 0.7 : 0), my - 0.75]);
      if (kind === 'double' && climb) b.kf.push([T0 + 0.32, climb.kf[0][1] + 0.4, climb.kf[0][2] - 1]);
      if (!d._bl) { d._bl = b; d.kf = [[0, dx, dy], [T0, dx, dy], [tc, mx, my]]; const push = d === tk ? 0.2 : Y >= 4 ? 1.7 : Y > 0 ? 0.7 : -0.8; d.kf.push([T0 + 0.42, mx + out, my + push]); if (kind !== 'double' || !climb) b.kf.push([T0 + 0.42, mx + out * 0.9, my + push - 0.8]); }
    }
  }
  // gap for every box defender: front first, linebackers fill what is left
  const GAPN = [[-7.8, 'weak D gap'], [-5, 'weak C gap'], [-3, 'weak B gap'], [-1, 'weak A gap'], [1, 'strong A gap'], [3, 'strong B gap'], [5, 'strong C gap'], [7.8, 'strong D gap']];
  function fits(box, dl) { const L = GAPN.slice(), out = [], take = (d) => { const x = d.kf[0][1]; L.sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x)); const q = L.shift(); out.push({ d, gap: q ? q[1] : 'the ball' }); }; dl.forEach(take); L.sort((a, b) => Math.abs(a[0]) - Math.abs(b[0])); const rest = L.slice(0, Math.max(0, box.length - dl.length)); L.length = 0; L.push(...rest); box.filter((d) => !dl.includes(d)).forEach(take); return out; }
  /*/COACHRP*/
