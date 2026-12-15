# Dynasty: spouses like warmer places. Moving somewhere warmer lifts family happiness, colder winters cost some (Dec 15).
# Applies to head-coach moves and career-mode moves; job lists show the climate change. Also moves the career "family is
# against moving this far" note off o.why (which counts as a staff connection) onto its own o.fam field.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function warmOf' in s: print('warm already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)
W = r"""  // ---- ☀️ climate: spouses tend to want warmer winters ----
  const WARM_FIX = { HI: 3, AZ: 3, CA: 2.5, NV: 1.5, NM: 1.5, CO: -1.5, UT: -1, WY: -2.5, MT: -2.5, ID: -1.5, OR: 0, WA: -0.5, AK: -3 };
  function warmOf(st) { if (st in WARM_FIX) return WARM_FIX[st]; const A = ST_LL[st]; return A ? clamp((37 - A[0]) / 3, -2.5, 3) : 0; }
  const hasSpouse = (F) => F.type === 'couple' || F.type === 'kids';
  function warmDelta(from, to) { const F = fam(); if (!hasSpouse(F)) return 0; return Math.round((warmOf(stOf(to)) - warmOf(stOf(from))) * 3); }
  function warmNote(t) { try { const F = fam(); if (!hasSpouse(F) || t === S.team) return ''; const d = warmDelta(S.team, t); return d >= 4 ? `☀️ Warmer winters: ${F.sp} would love it` : d <= -4 ? `❄️ Colder winters: ${F.sp} isn't excited` : ''; } catch (e) { return ''; } }
  function warmMove(from, to) { const F = fam(), d = warmDelta(from, to); if (!d) return; F.happy = clamp(F.happy + d, 0, 100);
    if (d >= 5) S.news.unshift(`☀️ ${F.sp} is loving the warmer weather in ${to}.`); else if (d <= -5) S.news.unshift(`❄️ ${F.sp} is not looking forward to the winters at ${to}.`); }
"""
rep("  function homeNote(t) {", W + "  function homeNote(t) {")
# homeNote shows climate too
rep("return d <= 0 ? '🏡 Home state: the family is thrilled' : d < 350",
    "const wn = warmNote(t); if (d >= 900 && /^☀️/.test(wn)) return `✈️ Far from home, but ${F.sp} would love the warmer winters`; return (d <= 0 ? '🏡 Home state: the family is thrilled' : d < 350")
rep("`✈️ Far from home: ${famWho(F)} ${F.type === 'solo' ? 'aren\\'t' : 'isn\\'t'} sold on moving`;\n  }",
    "`✈️ Far from home: ${famWho(F)} ${F.type === 'solo' ? 'aren\\'t' : 'isn\\'t'} sold on moving`) + (wn ? ' · ' + wn : '');\n  }")
# head-coach move
rep("takeJob(t); S.contract = { sal: A.final.sal", "const from0 = S.team; takeJob(t); try { warmMove(from0, t); } catch (e) {} S.contract = { sal: A.final.sal")
# career move
rep("if (o.team !== from) { takeJob(o.team); try { careerMoveFam(from, o.team); } catch (e) {} }",
    "if (o.team !== from) takeJob(o.team);\n    const famFx = () => { if (o.team !== from) try { careerMoveFam(from, o.team); if (famOn()) warmMove(from, o.team); } catch (e) {} };")
rep("cat: 'ad' }); return; }\n    const hc0 = C.hc;", "cat: 'ad' }); famFx(); return; }\n    const hc0 = C.hc;")
rep("initContract(); careerPlace(); S.news.unshift(`💵 Your new contract: ${money(S.contract.sal)} a year for ${S.contract.yrs} years.`);\n  }", "initContract(); careerPlace(); famFx(); S.news.unshift(`💵 Your new contract: ${money(S.contract.sal)} a year for ${S.contract.yrs} years.`);\n  }")
# career offers: family notes on their own field
rep("for (const o of L) if (o.team !== S.team && stDist(stOf(o.team), S.prof.st) >= 900) o.why = (o.why ? o.why + '; ' : '') + `${famWho(fam())} ${fam().type === 'solo' ? 'are' : 'is'} against moving this far`; } catch (e) {} return L; }",
    "for (const o of L) if (o.team !== S.team && stDist(stOf(o.team), S.prof.st) >= 900) o.fam = `${famWho(fam())} ${fam().type === 'solo' ? 'are' : 'is'} against moving this far`; } catch (e) {} try { if (famOn()) for (const o of L) { const w = warmNote(o.team); if (w) o.fam = (o.fam ? o.fam + ' · ' : '') + w; } } catch (e) {} return L; }")
rep("${o.hot ? ` <span class=\"hint\">· 🔥 ${esc(o.hot)}</span>` : ''} · ${money(jobSal(o.team, o.role))}",
    "${o.hot ? ` <span class=\"hint\">· 🔥 ${esc(o.hot)}</span>` : ''}${o.fam ? ` <span class=\"hint\">· 🏡 ${esc(o.fam)}</span>` : ''} · ${money(jobSal(o.team, o.role))}")
open(p, 'w', encoding='utf-8').write(s); print('warm patched', p)
