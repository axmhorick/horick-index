# Dynasty: real 2027 recruits with their real hometowns, high schools, heights, weights, ratings and commitments (Dec 15).
# Data: On3/Rivals industry top 200 (recr/recruits.json: [rank, name, pos, high school, city, state, height in, weight, rating, commit]).
import sys, os, json
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'const RHOME' in s: print('realrec already in', p); sys.exit(0)
REC = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'recr', 'recruits.json'), encoding='utf-8'))
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)
# data: swap the recruit list inside window.__DYN__
k = 'window.__DYN__ = '; i = s.index(k) + len(k); j = s.index('</script>', i); body = s[i:j].rstrip()
semi = body.endswith(';'); D = json.loads(body.rstrip(';'))
for r in REC: r[6] = round(r[6])  # whole inches
D['recruits'] = REC
s = s[:i] + json.dumps(D, separators=(',', ':')).replace('</', '<\\/') + (';' if semi else '') + s[j:]
# hometowns: real ones for real recruits (made-up homes only for made-up prospects)
rep("function fakeHome(name) { // deterministic: the same recruit always gets the same made-up hometown",
    "const RHOME = {}, RCOMMIT = {}; for (const r of (Y.recruits || [])) { if (r[5]) RHOME[r[1]] = { hs: r[5], town: r[4], hsch: r[3], made: 0 }; if (r[9]) RCOMMIT[r[1]] = r[9]; }\n"
    "  function fakeHome(name) { if (RHOME[name]) return Object.assign({}, RHOME[name]); // real recruits: their real hometown and high school; everyone else: deterministic made-up home")
# keep real high schools as they are (several real recruits can share one powerhouse school)
rep("for (const p of list) {\n      if (!p.hsch || !p.hs) continue;", "for (const p of list) {\n      if (!p.hsch || !p.hs) continue;\n      if (p.real && !p.made) { cnt[key(p)] = (cnt[key(p)] || 0) + 1; pos[key(p) + '|' + p.pos] = (pos[key(p) + '|' + p.pos] || 0) + 1; continue; }")
# sizes, stars and rating from the real profile
rep("for (const [rk, nm, ps] of pick) { const rp = mkPlayer(nm, realPos(ps), 1, 64 + (realRating(rk) - 89) * 1.2 + gauss() * 1.5, { stars: rk <= 32 ? 5 : 4, rank: rk, real: 1 }); homeTown(rp); recruits.push(rp); }",
    "for (const r of pick) { const [rk, nm, ps] = r, rt = r[8] ? 90 + (r[8] - 91.4) * (8 / 7.4) : realRating(rk), g = ps === 'DL' && r[7] ? (r[7] >= 275 ? 'DT' : 'EDGE') : ps === 'ATH' && r[7] ? (r[7] >= 200 ? 'S' : r[6] >= 74 ? 'WR' : 'CB') : realPos(ps);\n"
    "        const rp = mkPlayer(nm, g, 1, 64 + (rt - 89) * 1.2 + gauss() * 1.5, Object.assign({ stars: r[8] ? (r[8] >= 98 ? 5 : 4) : rk <= 32 ? 5 : 4, rank: rk, real: 1, ind: r[8] || 0 }, r[6] ? { h: r[6], w: r[7] } : {})); homeTown(rp); recruits.push(rp); }")
# his real commitment: that school leads his list (you can still flip him)
rep("        p.top = top; p.ct = top[0] || pickOne(cands);\n      }",
    "        p.top = top; p.ct = top[0] || pickOne(cands);\n"
    "        const rc = p.real && RCOMMIT[p.n]; if (rc && rc !== S.team && S.teams[rc]) { p.top = [rc, ...top.filter((t) => t !== rc)].slice(0, 3); p.ct = rc; p.rc = rc; }\n"
    "        else if (rc === S.team) p.rc = rc;\n      }")
rep("p.st = 'open'; p.off = false; p.vis = 0; p.wk = {};",
    "p.st = 'open'; p.off = false; p.vis = 0; p.wk = {}; if (p.rc && p.rc !== S.team) p.ci = Math.round(clamp(p.ci + 18, 5, 80)); if (p.rc === S.team) p.mi = Math.round(clamp(p.mi + 22, 0, 85));")
# signing day: the real class mostly lands where it really committed
rep("for (const [rk, n, ps] of Y.recruits) { let t = S.team; const hh = fakeHome(n).hs,",
    "for (const [rk, n, ps, , , , , , , rcm] of Y.recruits) { let t = S.team; const hh = fakeHome(n).hs,")
rep("if (fixed.has(n)) t = fixed.get(n); else if (!mine.has(n)) {",
    "if (fixed.has(n)) t = fixed.get(n); else if (!mine.has(n) && rcm && rcm !== S.team && S.teams[rcm] && R() < 0.85) t = rcm; else if (!mine.has(n)) {")
# say so on the board and in his profile
rep("${S.year === Y.year && Y.recruits ? 'Real names: the 2027 Rivals/On3 top 200.' : ''}",
    "${S.year === Y.year && Y.recruits ? 'Real recruits: the class of 2027 On3/Rivals industry top 200, with their real hometowns, high schools, sizes and commitments (a committed recruit leans to that school, but you can flip him).' : ''}")
rep("    if (others.length) h += r(p.tr ? 'Other schools after him' : 'Also considered', esc(others.join(', ')));",
    "    if (p.rc) h += r('Committed in real life', esc(p.rc) + (p.rc === S.team ? ' (you!)' : '') + ' · On3/Rivals');\n    if (p.ind) h += r('Industry rating', p.ind.toFixed(2) + (p.h ? ` · ${Math.floor(p.h / 12)}-${p.h % 12}, ${p.w} lb` : ''));\n"
    "    if (others.length) h += r(p.tr ? 'Other schools after him' : 'Also considered', esc(others.join(', ')));")
open(p, 'w', encoding='utf-8').write(s); print('realrec patched', p)
