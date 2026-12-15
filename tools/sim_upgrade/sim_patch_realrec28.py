# Dynasty: the class of 2028 is real too (Dec 15). On the board in the dynasty's second season (S.year = Y.year + 1).
# Data: On3/Rivals industry top 200 for 2028 (recr/recruits28.json, same row format as the 2027 class).
import sys, os, json
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'const RCLS' in s: print('realrec28 already in', p); sys.exit(0)
REC = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'recr', 'recruits28.json'), encoding='utf-8'))
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)
k = 'window.__DYN__ = '; i = s.index(k) + len(k); j = s.index('</script>', i); body = s[i:j].rstrip()
semi = body.endswith(';'); D = json.loads(body.rstrip(';')); D['recruits28'] = REC
s = s[:i] + json.dumps(D, separators=(',', ':')).replace('</', '<\\/') + (';' if semi else '') + s[j:]
rep("const realRating = (rk) =>", "const RCLS = () => (S && S.year === Y.year && Y.recruits && Y.recruits.length ? Y.recruits : S && S.year === Y.year + 1 && Y.recruits28 && Y.recruits28.length ? Y.recruits28 : null); // the real class on this year's board\n  const realRating = (rk) =>")
rep("const real = !fakeOnly && S.year === Y.year && Y.recruits && Y.recruits.length ? Y.recruits : [];", "const real = !fakeOnly && RCLS() ? RCLS() : [];")
rep("if (S.year === Y.year && Y.recruits) { // everyone you didn't sign picks a school", "if (RCLS()) { // everyone you didn't sign picks a school")
rep("for (const [rk, n, ps, , , , , , , rcm] of Y.recruits) {", "for (const [rk, n, ps, , , , , , , rcm] of RCLS()) {")
rep("S.news.unshift(`📝 Signing day: No. 1 recruit ${Y.recruits[0][1]} picks ${dest[0][3]}.`);", "S.news.unshift(`📝 Signing day: No. 1 recruit ${RCLS()[0][1]} picks ${String(dest[0][3]).replace(/\\.$/, '')}.`);")
rep("for (const r of (Y.recruits || [])) { if (r[5])", "for (const r of [...(Y.recruits || []), ...(Y.recruits28 || [])]) { if (r[5])")
rep("${S.year === Y.year && Y.recruits ? 'Real recruits: the class of 2027 On3/Rivals industry top 200,", "${RCLS() ? `Real recruits: the class of ${S.year + 1} On3/Rivals industry top 200,")
rep("you can flip him).' : ''}", "you can flip him).` : ''}")
rep("'<p class=\"hint\">Real names and rankings: the 2027 Rivals/On3 top 200. Later classes are made up.</p>'",
    "`<p class=\"hint\">Real names, hometowns and rankings: the class of ${S.year + 1} On3/Rivals industry top 200. Real classes run through 2028; later classes are made up.</p>`")
open(p, 'w', encoding='utf-8').write(s); print('realrec28 patched', p)
