// ---------- pass concepts, read from the charted routes ----------
// Each side is read outside in. Full-field ideas come first (Four verticals, Mesh...), then the concept on the side the ball went to.
const RSHORT = { flat: 1, swing: 1, 'check-flat': 1, 'jet screen': 1, angle: 1, 'check-down': 1, 'check-release': 1 };
function routeList(P) {
  if (P._rl) return P._rl; const L = []; for (const [n, lab, lat] of P.O || []) { const c = (P.rt || {})[n]; if (!c || isBlock(c)) continue; const t = routeLabel(c), m = /\((-?\d+)\)/.exec(c), d = m ? +m[1] : routeGeom(c)[0], bk = /^(HB|FB|RB|TB|WB|BB)/.test(lab); L.push({ n, lab, lat, t, d, bk, c }); }
  Object.defineProperty(P, '_rl', { value: L, enumerable: false }); return L;
}
function sideCon(S) { // S: one side's routes, outside in
  const is = (r, re) => re.test(r.t), W = S.filter((r) => !r.bk), a = W[0], b = W[1], vert = (r) => is(r, /^(go|seam|fade|go \(stutter\)|double move)$/) || (is(r, /^post$/) && r.d >= 16), flat = (r) => is(r, /flat|swing/) || (is(r, /^(out|out-curl)$/) && r.d <= 4), hitch = (r) => is(r, /curl/) && r.d <= 7, inn = (r) => is(r, /^(dig|slant|drag|shallow cross|slant-curl)$/), has = (f) => S.find(f), hw = (f) => W.find(f);
  if (!a) return '';
  if (S.length >= 3 && has((r) => is(r, /^corner$/)) && has(flat) && has((r) => is(r, /curl|slant-curl/) && r.d <= 8)) return 'Snag';
  if (S.length >= 3 && has((r) => vert(r) || is(r, /^post$/)) && has((r) => (is(r, /^(out|corner|comeback)$/) && r.d >= 8) || (is(r, /^(over|deep over)$/) && r.d >= 8)) && has(flat)) return 'Flood';
  if (a && b && hitch(a) && W.slice(1).some((r) => is(r, /^corner$/))) return 'Smash';
  if (a && b && is(a, /^post$/) && W.slice(1).some((r) => is(r, /^corner$/))) return 'Scissors';
  if (a && b && is(a, /^post$/) && W.slice(1).some((r) => is(r, /^(dig|over|curl)$/) && r.d >= 8)) return 'Mills';
  if (a && b && is(a, /^dig$/) && a.d >= 10 && W.slice(1).some(vert)) return 'Dagger';
  if (S.length >= 3 && vert(a) && S.slice(1).some((r) => is(r, /curl/) && r.d <= 7) && S.slice(1).some(flat)) return 'Stick';
  if (a && b && is(a, /^post$/) && S.some((r) => is(r, /wheel/) || (r.bk && vert(r)))) return 'Post-wheel';
  if (W.filter((r) => is(r, /^slant$/)).length >= 2) return 'Double slants';
  if (is(a, /^slant$/) && S.slice(1).some(flat)) return 'Slant-flat';
  if (is(a, /curl|comeback/) && a.d >= 8 && S.slice(1).some(flat)) return 'Curl-flat';
  if (is(a, /curl|comeback/) && W.slice(1).some(vert)) return 'Curl-seam';
  if (is(a, /^corner$/) && S.slice(1).some((r) => is(r, /^out$/) || flat(r))) return 'Corner-out';
  if (W.filter((r) => inn(r)).length >= 2 && Math.abs(W.filter(inn)[0].d - W.filter(inn)[1].d) >= 3) return 'Levels';
  if (W.filter((r) => is(r, /^out$/)).length >= 2) return 'Double outs';
  if (vert(a) && S.slice(1).some((r) => is(r, /^out$/) || flat(r))) return 'Go-out';
  if (vert(a) && W.slice(1).some((r) => is(r, /curl/))) return 'Go-curl';
  if (vert(a) && W.slice(1).some((r) => vert(r) || is(r, /^post$/))) return 'Double verticals';
  if (W.filter((r) => is(r, /curl/)).length >= 2) return 'Double curls';
  return '';
}
function passCon(P) {
  if (P._pc != null) return P._pc; let v = ''; const put = (x) => { Object.defineProperty(P, '_pc', { value: x, enumerable: false }); return x; }; if (P.rp !== 'P' || P.scr || !P.rt) return put('');
  const L = routeList(P), W = L.filter((r) => !r.bk), n = (f) => L.filter(f).length, is = (re) => (r) => re.test(r.t), side = (r) => (r.lat < 0 ? 0 : 1), vert = (r) => /^(go|seam|fade|go \(stutter\))$/.test(r.t), sh = L.filter(is(/^(drag|shallow cross)$/)); if (L.length < 2) return put('');
  const S = [0, 1].map((k) => L.filter((r) => side(r) === k).sort((a, b) => Math.abs(b.lat) - Math.abs(a.lat))), tr = L.find((r) => r.n === P.tg);
  if (n(vert) >= 4 || (n(vert) === 3 && n((r) => vert(r) || /^(post|deep over|over)$/.test(r.t) && r.d >= 12) >= 4)) v = 'Four verticals';
  else if (sh.length >= 2 && sh.some((r) => side(r) === 0) && sh.some((r) => side(r) === 1)) v = 'Mesh';
  else if (L.length <= 4 && W.some((r) => /^(deep over|over)$/.test(r.t) && r.d >= 13) && W.some((r) => /^(post|go)$/.test(r.t) && r.d >= 14)) v = 'Yankee (post-cross)';
  else if (sh.length && L.some((r) => /^dig$/.test(r.t) && r.d >= 8)) v = L.some((r) => /^dig$/.test(r.t) && r.d >= 8 && side(r) === side(sh[0])) ? 'Drive' : 'Shallow cross';
  else if (W.some((r) => /^(deep over|over)$/.test(r.t) && r.d >= 10)) v = 'Y-cross';
  else if (W.filter((r) => /curl/.test(r.t) && r.d <= 8).length >= 3) v = 'All hitches';
  else if (W.filter(is(/^comeback$/)).length >= 2) v = 'Comebacks';
  else { const k = tr ? side(tr) : S[0].length >= S[1].length ? 0 : 1; v = sideCon(S[k]) || sideCon(S[1 - k]); if (!v && tr && !tr.bk && S[k].filter((r) => !r.bk).length === 1) v = 'Isolated ' + (/^(go|fade|go \(stutter\)|double move)$/.test(tr.t) ? 'go' : tr.t); if (!v && sh.length) v = 'Shallow cross'; if (!v && W.length <= 3 && n(vert) >= 2) v = 'Max-protect shots'; }
  return put(v || 'Other routes');
}
