# Dynasty: real transfers are rated from who they really are (Dec 15). Before, a real player in the portal got a rating
# based on YOUR program (base - 4 +/- 6, 20% chance of +8), so a deep-backup freshman at UCF could arrive at Penn St. as a 94.
# Now: his real school's level, his real role there (starter / rotation / backup / reserve), years of growth, big-board rank
# and tier (PFF grade in the private build), plus a small chance he was buried on the depth chart. About a third of real
# transfers are now starters or rotation players from programs below yours moving up, like the real portal.
# Existing saves: real transfers who arrived badly overrated are brought back toward their real level once, with a note.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function realTransferOvr' in s: print('realportal already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)
OLD = s[s.index('  function realTransfer(g) {'):s.index('  function makeBoard(pr, n, fakeOnly) {')]
NEW = r"""  function realTransfer(g) { // a real player from another program (who he is is real; the move is this dynasty's)
    const used = S.usedReal || (S.usedReal = []), age = S.year - Y.year, me = rating(S.team), r0 = R(), peer = r0 < 0.12, up = !peer && r0 < 0.45;
    const all = Object.keys(S.teams).filter((t) => t !== S.team && RR[t]);
    // three kinds: backups from programs near your level; starters/rotation players from programs below you moving up; now and then a starter from a peer program (the big portal names)
    const order = peer ? all.filter((t) => Math.abs(rating(t) - me) <= 7) : up ? all.filter((t) => rating(t) <= me - 6 && rating(t) >= me - 26) : all.sort((a, b) => Math.abs(rating(a) - me) - Math.abs(rating(b) - me)).slice(0, 40);
    for (let k = 0; k < 6; k++) { const t = pickOne(order.length ? order : all); const L = RR[t].filter((p) => p[1] === g && (peer ? p[6] === 'S' : up ? ['S', 'R'].includes(p[6]) : p[6] !== 'S') && p[2] + age >= 1 && p[2] + age <= 3 && !used.includes(p[0]) && !S.roster.some((x) => x.n === p[0])); if (L.length) { const p = pickOne(L); used.push(p[0]); if (used.length > 3000) used.splice(0, 1000); return { n: p[0], c: Math.max(2, p[2] + age), cls0: p[2], t, g, h: p[4], w: p[5], num: p[3], role: p[6] || '', bb: p[7] || 0, tier: p[8] || 0 }; } }
    return null;
  }
  function realTransferOvr(rp) { // what he really is: his school's level and his real role there, plus the years since
    const T = TM(rp.t), b = teamBaseOvr(T ? T.off - T.def : (D.teams[rp.t] ? D.teams[rp.t].rating : 0));
    let o = b + (({ S: 2, R: -1, B: -4 })[rp.role] ?? (-11 + rp.c * 1.5)) + bbBonus(rp.bb) + (rp.tier || 0) * 2.5 + (rp.role ? (rp.c - rp.cls0) * 1.5 : 0) + gauss() * 2 + (R() < 0.15 ? 4 : 0);
    const pf = pffOf(rp.t, rp.g, rp.num); if (pf) o = pffOvr(pf, o, b, rp.bb);
    return clamp(Math.round(o), 50, 94);
  }
  const ROLE_TXT = { S: 'starter', R: 'rotation player', B: 'backup', '': 'reserve' };
  function fixRealTransfers() { // once per save: real transfers who arrived badly overrated come back toward their real level
    if (!S || S.rtFix) return; S.rtFix = 1; const out = [];
    for (const p of S.roster || []) { const T = p.trInfo; if (!T || !T.real || !T.from || !RR[T.from] || p.trSrc) continue;
      const r = RR[T.from].find((x) => x[0] === p.n); if (!r) continue; const c = T.cls || p.cls, age = (T.y || S.year) - Y.year;
      const fair = realTransferOvr({ t: T.from, g: r[1], c, cls0: r[2], num: r[3], role: r[6] || '', bb: r[7] || 0, tier: r[8] || 0 }) + 1;
      p.trSrc = { t: T.from, role: r[6] || '', c0: r[2] };
      const over = (T.ovr || p.ovr) - fair; if (over <= 6) continue; const cut = Math.round(over * 0.85);
      p.ovr = clamp(p.ovr - cut, 50, 99); if (p.pa != null) p.pa = Math.max(p.ovr, p.pa - Math.round(cut * 0.6)); try { fitAttrs(p, p.ovr); } catch (e) {} out.push(`${p.pos} ${p.n} (${p.ovr})`); }
    if (out.length) S.news.unshift(`🔧 Rating fix: real transfers are now rated from their real role at their old school. Adjusted: ${out.slice(0, 6).join(', ')}${out.length > 6 ? ` and ${out.length - 6} more` : ''}.`);
  }
"""
s = s.replace(OLD, NEW)
rep("portal.push(mkPlayer(rp ? rp.n : fakeName(), g, c, clamp(base - 4 + gauss() * 6 + (R() < 0.2 ? 8 : 0), 60, 94), { tr: true, from: rp ? rp.t : '',",
    "portal.push(mkPlayer(rp ? rp.n : fakeName(), g, c, rp ? realTransferOvr(rp) : clamp(base - 4 + gauss() * 6 + (R() < 0.2 ? 8 : 0), 60, 94), { tr: true, from: rp ? rp.t : '', trSrc: rp ? { t: rp.t, role: rp.role, c0: rp.cls0 } : undefined,")
rep("function openSlot(id) { const st = loadSlot(id); if (!st) return false; S = st;", "function openSlot(id) { const st = loadSlot(id); if (!st) return false; S = st; try { fixRealTransfers(); } catch (e) { console.error(e); }")
rep("function recProfileRows(p) { // your player's recruiting profile, kept after he signs\n    const r = (k, v) => `<div class=\"arow\"><span>${k}</span><span style=\"text-align:right\">${v}</span></div>`; let h = '';",
    "function recProfileRows(p) { // your player's recruiting profile, kept after he signs\n    const r = (k, v) => `<div class=\"arow\"><span>${k}</span><span style=\"text-align:right\">${v}</span></div>`; let h = '';\n"
    "    if (p.trSrc && p.trSrc.t) h += r('Before the portal', `${esc(p.trSrc.t)} ${ROLE_TXT[p.trSrc.role] || 'reserve'} (real ${Y.year} roster${p.trSrc.c0 ? ', ' + CLS[p.trSrc.c0] : ''})`);")
rep("newDynasty: (t, c, r) =>", "fixRT: () => { fixRealTransfers(); return S.news[0]; }, newDynasty: (t, c, r) =>")
open(p, 'w', encoding='utf-8').write(s); print('realportal patched', p)
