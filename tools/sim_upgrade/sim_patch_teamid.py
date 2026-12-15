# Team identity in Dynasty (Dec 14): rivalry results move boosters and in-state recruits, school-specific recruiting pitches
# with a report card (academics, home, NFL pipeline, NIL, winning, stage, playing time), academic admissions limits at
# Stanford, Northwestern, Notre Dame, Duke, Vanderbilt and Rice, and a choice of where booster money goes.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'const PITCH_GR' in s: print('teamid already in', p); sys.exit(0)
def rep(old, new):
    global s
    assert s.count(old) == 1, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new, 1)

# ---- S3 rivalries: boosters and in-state recruits care
rep("S.ad.sec = clamp(S.ad.sec + (won ? 3 : -4), 0, 100);\n    S.news.unshift(won ? `${r.e} ${r.n}:",
    "S.ad.sec = clamp(S.ad.sec + (won ? 3 : -4), 0, 100);\n"
    "    if (S.prog) S.prog.boost = clamp(S.prog.boost + (won ? 6 : -8), 0, 100);\n"
    "    { const st = stOf(S.team); let n = 0; if (S.rec && S.rec.board) for (const q of S.rec.board) if (q.st === 'open' && q.hs === st && (stOf(opp) === st || q.ct === opp || (q.top || []).includes(opp))) { q.mi = clamp(q.mi + (won ? 3 : -2), 0, 110); n++; }\n"
    "      if (n) S.news.unshift(won ? `🏠 ${n} in-state recruit${n > 1 ? 's' : ''} who also like ${opp} noticed: winning the ${r.n} helps you at home.` : `🏠 ${n} in-state recruit${n > 1 ? 's' : ''} watched you lose the ${r.n}. ${opp} gains ground at home.`); }\n"
    "    S.news.unshift(won ? `${r.e} ${r.n}:")

# ---- S4 school-specific recruiting
PITCH = r"""const ACAD_ELITE = { Stanford: 3.3, Northwestern: 3.3, 'Notre Dame': 3.0, Duke: 3.0, Vanderbilt: 3.0, Rice: 3.0 };
  const ACAD_HIGH = new Set(['Michigan', 'UCLA', 'USC', 'California', 'Virginia', 'N. Carolina', 'Ga. Tech', 'Wake Forest', 'Boston Coll.', 'Florida', 'Texas', 'Wisconsin', 'Illinois', 'Washington', 'Army', 'Navy', 'Air Force', 'Ohio St.', 'Penn St.', 'Maryland', 'Purdue', 'Pittsburgh', 'SMU', 'Tulane', 'BYU', 'Georgia', 'Miami']);
  const recGpa = (p) => { if (p.gpa == null) { let h = 0; for (const c of String(p.id) + p.n) h = (h * 31 + c.charCodeAt(0)) >>> 0; p.gpa = +clamp(3.05 + ((h % 1000) / 1000 - 0.5) * 1.3, 2.2, 4).toFixed(2); } return p.gpa; };
  const PITCH_GR = (t, p) => { // A=5 ... F=1
    const r = rankOf(t), nr = Object.keys(S.teams).filter((x) => nilOf(x) > nilOf(t)).length, pr = prestigeOf(t);
    const g = {
      'Winning': r <= 10 ? 5 : r <= 25 ? 4 : TM(t).w >= TM(t).l ? 3 : TM(t).w >= TM(t).l - 3 ? 2 : 1,
      'NIL money': isAcad(t) ? 1 : nr < 10 ? 5 : nr < 25 ? 4 : nr < 50 ? 3 : nr < 80 ? 2 : 1,
      'Big stage': P4.has(confOf(t)) ? (pr >= 75 ? 5 : 4) : pr >= 60 ? 3 : 2,
      'Academics': ACAD_ELITE[t] ? 5 : ACAD_HIGH.has(t) ? 4 : 3,
      'NFL pipeline': pr >= 85 ? 5 : pr >= 72 ? 4 : pr >= 58 ? 3 : pr >= 45 ? 2 : 1,
      'Close to home': p && p.hs ? [1, 3, 4, 5][proximity(t, p.hs) ?? 0] : 3,
      'Playing time': p ? (thin(p.pos) ? 5 : 3) : 3,
      'Scheme fit': p ? clamp(3 + Math.round(recFit(p)), 1, 5) : 3,
    };
    return g;
  };
  const GRADE = ['', 'F', 'D', 'C', 'B', 'A'];
  function pitchCard() {
    const g = PITCH_GR(S.team, null), keys = ['Winning', 'NIL money', 'Big stage', 'Academics', 'NFL pipeline'];
    const lim = ACAD_ELITE[S.team];
    return `<details class="sec" id="recPitch"><summary class="h3">🏫 Your pitch at ${esc(S.team)}</summary><p class="hint">What recruits hear when your staff calls. Each prospect wants one thing most; the better your grade there, the more every call and visit moves him. Close to home and playing time depend on the player.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px">${keys.map((k) => `<div class="pl" style="display:block;padding:6px 8px;border:1px solid var(--line);border-radius:10px"><b style="font-size:18px">${GRADE[g[k]]}</b><br><span class="hint">${esc(k)}</span></div>`).join('')}</div>
      ${lim ? `<p class="hint">🎓 Admissions: ${esc(S.team)} can only offer prospects with about a ${lim.toFixed(1)} core GPA or better, and fewer portal transfers get in. The academic pitch is the best in the country.</p>` : ''}${isAcad(S.team) ? '<p class="hint">🎖️ Service academy: no NIL and a service commitment after graduation. Transfers in are rare.</p>' : ''}</details>`;
  }
  const pitchFit = (p) => { const g = PITCH_GR(S.team, p)[p.pref]; return g == null ? 1 : [0, 0.55, 0.75, 1, 1.3, 1.6][g]; };
  """
rep("const COST = { call: 5,", PITCH + "const COST = { call: 5,")
rep("p.pref = pickOne(['Playing time', 'NIL money', 'Winning', 'Big stage', 'Scheme fit']);",
    "p.pref = pickOne(['Playing time', 'NIL money', 'Winning', 'Big stage', 'Scheme fit', 'Academics', 'Close to home', 'NFL pipeline']); recGpa(p);")
rep("if (kind === 'call') p.mi += Math.round((3 + Math.floor(R() * 4)) * eff);",
    "if (kind === 'call') p.mi += Math.round((3 + Math.floor(R() * 4)) * eff * pitchFit(p));")
rep("if (kind === 'offer') { if (p.off) return 'Already offered.';",
    "if (kind === 'offer' && ACAD_ELITE[S.team] && recGpa(p) < ACAD_ELITE[S.team]) return `Admissions won't clear him: ${recGpa(p).toFixed(2)} core GPA (${S.team} needs about ${ACAD_ELITE[S.team].toFixed(1)}).`;\n"
    "    if (kind === 'offer') { if (p.off) return 'Already offered.';")
rep("const needBox = `<details class=\"sec\" open id=\"recNeeds\">", "const needBox = pitchCard() + `<details class=\"sec\" open id=\"recNeeds\">")
rep("if (p.pref) h += r('What mattered most', esc(p.pref));",
    "if (p.pref) h += r('What mattered most', esc(p.pref) + (S.rec && p.st === 'open' && PITCH_GR(S.team, p)[p.pref] ? ` (your grade: ${GRADE[PITCH_GR(S.team, p)[p.pref]]})` : ''));\n"
    "    if (p.gpa != null && p.st === 'open') h += r('Core GPA', p.gpa.toFixed(2) + (ACAD_ELITE[S.team] && p.gpa < ACAD_ELITE[S.team] ? ' · below your admissions line' : ''));")
# weekly drift: the new preferences pull a little every week
rep("if (p.pref === 'Playing time' && thin(p.pos)) p.mi += 2;",
    "if (p.pref === 'Playing time' && thin(p.pos)) p.mi += 2;\n"
    "      if (p.pref === 'Academics' || p.pref === 'NFL pipeline' || p.pref === 'Close to home') p.mi += (PITCH_GR(S.team, p)[p.pref] - 3) * 0.8;")

# ---- S5 school money: choose where booster donations go
rep("P.fund = +(P.fund + don * (isAcad(S.team) ? 1 : 0.6)).toFixed(1); P.bonus = isAcad(S.team) ? 0 : +(don * 0.4).toFixed(1);",
    "const fs = isAcad(S.team) ? 1 : (P.split ?? 0.6); P.fund = +(P.fund + don * fs).toFixed(1); P.bonus = isAcad(S.team) ? 0 : +(don * (1 - fs)).toFixed(1);")
rep("After the season they give to the facilities fund (60%) and next year's NIL budget (40%).",
    "After the season their donations split between the facilities fund and next year's NIL budget: ${isAcad(S.team) ? 'at an academy it all goes to facilities' : `<select data-bsplit style=\"margin:4px 0\">${[[0.8, '80% facilities / 20% NIL'], [0.6, '60% facilities / 40% NIL (usual)'], [0.4, '40% facilities / 60% NIL'], [0.2, '20% facilities / 80% NIL']].map(([v, l]) => `<option value=\"${v}\"${(P.split ?? 0.6) === v ? ' selected' : ''}>${l}</option>`).join('')}</select>`}.")
rep("{ const a = $('recPf'); if (a) a.onchange = () => { S.rec.pf = a.value; render(); };",
    "document.querySelectorAll('#dyn [data-bsplit]').forEach((x) => { x.onchange = () => { S.prog.split = +x.value; S.news.unshift(`🤝 Boosters told: ${Math.round(S.prog.split * 100)}% of this year's donations to facilities, the rest to NIL.`); save(); }; });\n    { const a = $('recPf'); if (a) a.onchange = () => { S.rec.pf = a.value; render(); };")
open(p, 'w', encoding='utf-8').write(s); print('teamid patched', p)
