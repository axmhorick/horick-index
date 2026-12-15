# Dynasty career mode: family matters for coordinators and position coaches too (Dec 15).
# Weekly strain by role (coordinators most), a "home for dinner" choice (family recovers; a little less player
# development and a little less of the head coach's ear), losses come home with coordinators, the offseason recovers,
# moves hit assistants harder than head coaches, a happy home helps in interviews and an unhappy one flags far moves.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function careerLife' in s: print('carfam already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)
LIFE = r"""  // ---- 🏡 family for assistants: the job is just as hard on the people at home ----
  const famOn = () => { try { return famK() > 0; } catch (e) { return false; } };
  function careerLife(mg, res) {
    const C = S.car; if (!C || !famOn()) return; const F = fam(), k = famK();
    const load = ({ OC: 1.2, DC: 1.2, ST: 0.85, POS: 0.7 })[C.role] || 0.9; // coordinators live in the building in season
    let d = -load * k + (C.home ? 2.2 * (F.type === 'solo' ? 1.3 : 1) : 0) + (65 - F.happy) * 0.05;
    if (res === 'L' && (C.role === 'OC' || C.role === 'DC')) d -= 0.5 * k; // the losses come home with you
    F.happy = clamp(F.happy + d, 0, 100); if (C.home) C.trust = clamp((C.trust ?? 50) - 0.25, 0, 100);
    if (F.happy < 25) { C.famLow = (C.famLow || 0) + 1;
      if (C.famLow === 3) mail({ from: F.type === 'solo' ? 'Home' : F.sp, ic: '🏡', subj: F.type === 'solo' ? 'The kids miss you' : 'We need you home more', body: `${F.type === 'solo' ? 'The sitter called again, and the kids asked if you’re coming to anything this month.' : `${F.sp} sat up waiting again last night.`} Getting home for dinner a couple nights a week (on your Home tab) would help.` });
      if (C.famLow >= 3 && R() < 0.15) { C.trust = clamp((C.trust ?? 50) - 2, 0, 100); S.news.unshift(`😓 ${S.coach} is stretched thin. Stress at home is showing up at work.`); } }
    else C.famLow = 0;
  }
  function famRep() { if (!famOn()) return 0; const h = fam().happy; return h >= 75 ? 2 : h < 30 ? -3 : 0; } // a steady home life reads well in interviews
  function careerFamCard() {
    const C = S.car; if (!C) return ''; const F = fam(); if (!famOn()) return `<div class="hint" style="margin-top:6px">${famLabel(F)}: long weeks don't bother anyone at home, so nobody makes you slow down.</div>`;
    const h = Math.round(F.happy);
    return `<div class="hint" style="margin-top:6px">${famLabel(F)}: ${h}/100 ${h >= 70 ? '😊' : h >= 45 ? '😐' : h >= 25 ? '😟' : '😢'}</div>${meter2(h)}
      <button class="btn${C.home ? ' primary' : ''}" data-chome="1" style="width:100%;margin-top:6px;padding:7px">${C.home ? '🏡 Home for dinner twice a week: on' : '🏡 Get home for dinner twice a week'}</button>
      <div class="hint">${C.home ? 'Your family recovers each week; your players develop a little slower and you have a little less of the head coach’s ear.' : C.role === 'OC' || C.role === 'DC' ? 'Coordinators live in the building during the season. It wears on the people at home.' : 'Position coaches get a little more breathing room than coordinators, but the season still wears on home.'}</div>`;
  }
  document.addEventListener('click', (ev) => { const b = ev.target.closest && ev.target.closest('[data-chome]'); if (!b || !S || !S.car) return; S.car.home = !S.car.home; S.news.unshift(S.car.home ? `🏡 ${S.coach} is making it home for dinner a couple nights a week.` : `🏈 ${S.coach} is back to sleeping at the office.`); save(); render(); });
  function careerMoveFam(from, to) { // assistants move more often, for less money: moves land harder than for a head coach
    if (from === to || !famOn() || !S.prof || !S.prof.st) return; const F = fam(), d = stDist(stOf(to), S.prof.st), f0 = F.happy;
    F.happy = clamp(F.happy + (d <= 0 ? 10 : d < 350 ? 2 : d < 900 ? -8 : -16) * famK() - (f0 < 35 && d >= 900 ? 6 : 0), 0, 100);
    if (F.happy < f0 - 8) S.news.unshift(`📦 The move to ${to} is hard on ${famWho(F)}.`); else if (F.happy > f0 + 5) S.news.unshift(`🏡 ${famWho(F) === F.sp ? F.sp + ' is' : 'The kids are'} thrilled to be closer to home.`);
  }
"""
rep("  function careerWeek(mg, res) {", LIFE + "  function careerWeek(mg, res) {")
rep("if (!isCareer()) return; careerGameReport(mg, res); careerDrillWeek();", "if (!isCareer()) return; try { careerLife(mg, res); } catch (e) { console.error(e); } careerGameReport(mg, res); careerDrillWeek();")
rep("if (ch && R() < ch && p.ovr < (p.pa ?? 99)) { p.ovr++; S.car.dev++; }", "if (ch && R() < ch * (S.car.home ? 0.8 : 1) && p.ovr < (p.pa ?? 99)) { p.ovr++; S.car.dev++; }")
rep("const C = S.car, rep = C.rep, myP = prestige()", "const C = S.car, rep = C.rep + famRep(), myP = prestige()")
rep("function careerOffers(out) {", "function careerOffers(out) { const L = careerOffers0(out); try { if (famOn() && fam().happy < 35 && S.prof && S.prof.st) for (const o of L) if (o.team !== S.team && stDist(stOf(o.team), S.prof.st) >= 900) o.why = (o.why ? o.why + '; ' : '') + `${famWho(fam())} ${fam().type === 'solo' ? 'are' : 'is'} against moving this far`; } catch (e) {} return L; }\n  function careerOffers0(out) {")
rep("const C = S.car, from = S.team;\n    if (o.team !== from) takeJob(o.team);", "const C = S.car, from = S.team;\n    if (o.team !== from) { takeJob(o.team); try { careerMoveFam(from, o.team); } catch (e) {} }")
rep("const C = S.car;\n    return `<div class=\"gm\" style=\"margin-bottom:8px\"><b>🧗 ${esc(S.coach)}, ${esc(roleTxt())}</b>", "const C = S.car;\n    return `<div class=\"gm\" style=\"margin-bottom:8px\"><b>🧗 ${esc(S.coach)}, ${esc(roleTxt())}</b>${careerFamCard()}")
rep("function newSeason() {\n    // player development", "function newSeason() {\n    try { if (isCareer() && famOn()) { const F = fam(); F.happy = clamp(F.happy + 12, 0, 100); } } catch (e) {} // summer: the family gets you back for a while\n    // player development")
open(p, 'w', encoding='utf-8').write(s); print('carfam patched', p)
