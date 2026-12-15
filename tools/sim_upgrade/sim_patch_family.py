# Coach's family is a choice on the coach profile (Dec 14): single, married/partnered without kids, married with kids,
# or single parent, plus the partner's name and number of kids. Each changes how the family meter behaves.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'const FAM_TYPES' in s: print('family already in', p); sys.exit(0)

def rep(old, new):
    global s
    assert s.count(old) == 1, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new, 1)

FAMDEF = r"""const FAM_TYPES = {
    kids: ['👨‍👩‍👧 Married with kids', 'The family is your anchor: moving near home makes them happier, and long weeks wear on them faster.'],
    couple: ['💍 Married, no kids', 'Your partner keeps you grounded. The standard family meter.'],
    single: ['🧳 Single', 'No family meter and moves upset no one, but nobody makes you slow down: burnout catches up sooner.'],
    solo: ['🧒 Single parent', 'The hardest balance: the meter drops fastest when you overwork, rest helps more, and long moves are tough on the kids.'],
  };
  function fam() { const C = cl(), P = S.prof; if (!C.fam) { const k = Math.floor(R() * 4); C.fam = { sp: pickOne(SPOUSE), kids: k, happy: 72, type: k ? 'kids' : 'couple' }; }
    const F = C.fam; if (!F.type) F.type = F.kids ? 'kids' : 'couple';
    if (P && P.fam) { F.type = P.fam; if (P.sp) F.sp = P.sp; F.kids = P.fam === 'kids' || P.fam === 'solo' ? clamp(P.kids || 1, 1, 6) : 0; if (P.fam === 'single') F.happy = 100; }
    return F; }
  const famK = () => ({ single: 0, couple: 1, kids: 1.35, solo: 1.6 }[fam().type] ?? 1);   // how hard work and moves hit the family
  const famWho = (F) => (F.type === 'solo' ? 'the kids' : F.sp);
  function famLabel(F) {
    const kids = F.kids ? `${F.kids} kid${F.kids > 1 ? 's' : ''}` : '';
    return F.type === 'single' ? '🧳 Single: just you and the job' : F.type === 'solo' ? `🧒 Single parent of ${kids}` : `🏡 ${esc(F.sp)}${kids ? ' and ' + kids : ''}`;
  }"""

rep("function fam() { const C = cl(); if (!C.fam) { const k = Math.floor(R() * 4); C.fam = { sp: pickOne(SPOUSE), kids: k, happy: 72 }; } return C.fam; }", FAMDEF)
rep("return d <= 0 ? '🏡 Home state: the family is thrilled' : d < 350 ? '🏡 A short drive from home' : d < 900 ? '🚗 A long drive from home' : `✈️ Far from home: ${fam().sp} isn't sold on moving`;",
    "const F = fam(); if (F.type === 'single') return d <= 0 ? '🏡 Home state' : d < 900 ? '' : '✈️ Far from home (no one to uproot)';\n"
    "    return d <= 0 ? '🏡 Home state: the family is thrilled' : d < 350 ? '🏡 A short drive from home' : d < 900 ? '🚗 A long drive from home' : `✈️ Far from home: ${famWho(F)} ${F.type === 'solo' ? 'aren\\'t' : 'isn\\'t'} sold on moving`;")
rep("F.happy = clamp(F.happy + (d <= 0 ? 10 : d < 350 ? 4 : d < 900 ? -6 : -14), 0, 100);",
    "F.happy = F.type === 'single' ? 100 : clamp(F.happy + (d <= 0 ? 10 : d < 350 ? 4 : d < 900 ? -6 : -14) * famK(), 0, 100);")
rep("if (W) { F.happy = clamp(F.happy + (W.alloc.rest - 12) * 0.35 - (W.burn > 70 ? 2 : 0), 0, 100);",
    "if (W) { const dl = (W.alloc.rest - 12) * 0.35 - (W.burn > 70 ? 2 : 0), k = famK(); F.happy = !k ? 100 : clamp(F.happy + (dl < 0 ? dl * k : dl * (F.type === 'solo' ? 1.3 : 1)), 0, 100);")
rep("if (C.burnHi >= 2 && !(C.hlCd > 0))", "if (C.burnHi >= (fam().type === 'single' ? 1 : 2) && !(C.hlCd > 0))")
rep("txt: `${F.sp} sits you down: ${F.kids ? `the kids haven't seen you in weeks` : `you haven't been home for dinner in a month`}. Something has to give.`",
    "txt: `${F.type === 'solo' ? 'Your oldest calls from the school pickup line' : F.sp + ' sits you down'}: ${F.kids ? `the kids haven't seen you in weeks` : `you haven't been home for dinner in a month`}. Something has to give.`")
rep("<div class=\"pl\">🏡 ${esc(F.sp)}${F.kids ? ` and ${F.kids} kid${F.kids > 1 ? 's' : ''}` : ''}${S.prof && S.prof.st ? ` · from ${esc(S.prof.st)}` : ''}<span class=\"o\">${Math.round(F.happy)}/100</span></div>",
    "<div class=\"pl\">${famLabel(F)}${S.prof && S.prof.st ? ` · from ${esc(S.prof.st)}` : ''}<span class=\"o\">${F.type === 'single' ? '' : Math.round(F.happy) + '/100'}</span></div>")

# profile form: family type, partner's name, kids
rep("""        <label style="grid-column:1/3">Position you played<select id="pfPos">""",
    """        <label>Family<select id="pfFam" onchange="var k=this.value;document.getElementById('pfFamHint').textContent=this.selectedOptions[0].title;document.getElementById('pfSpL').style.display=(k==='kids'||k==='couple')?'':'none';document.getElementById('pfKidsL').style.display=(k==='kids'||k==='solo')?'':'none'">${Object.entries(FAM_TYPES).map(([k, [l, d]]) => `<option value="${k}" title="${esc(d)}"${sel(P.fam || ((S && S.cl && S.cl.fam && S.cl.fam.type) || 'kids'), k)}>${l}</option>`).join('')}</select></label>
        <label id="pfSpL"${['single', 'solo'].includes(P.fam) ? ' style="display:none"' : ''}>Partner's name<input id="pfSp" maxlength="20" value="${esc(P.sp || (S && S.cl && S.cl.fam && S.cl.fam.sp) || 'Jenny')}" ${inp}></label>
        <label id="pfKidsL"${['single', 'couple'].includes(P.fam) ? ' style="display:none"' : ''}>Kids<select id="pfKids">${[1, 2, 3, 4, 5, 6].map((n) => `<option${sel(P.kids || 2, n)}>${n}</option>`).join('')}</select></label>
        <p class="hint" id="pfFamHint" style="grid-column:1/3;margin:0">${esc(FAM_TYPES[P.fam || 'kids'][1])}</p>
        <label style="grid-column:1/3">Position you played<select id="pfPos">""")
rep("pos: v('pfPos') || 'LB', type: v('pfType') || 'rec' }; }",
    "pos: v('pfPos') || 'LB', type: v('pfType') || 'rec', fam: v('pfFam') || 'kids', sp: (v('pfSp') || '').trim().slice(0, 20), kids: clamp(+v('pfKids') || 0, 0, 6) }; }")
rep("return `${P.age}, from ${P.city}, ${P.st}. He ${played}. ${PROF_TYPES[P.type][0].replace(/^\\S+ /, '')}.`;",
    "const fm = P.fam === 'single' ? ' Single.' : P.fam === 'solo' ? ` Single parent of ${P.kids || 1}.` : P.fam === 'couple' ? ` Married${P.sp ? ' to ' + P.sp : ''}.` : P.fam === 'kids' ? ` Married${P.sp ? ' to ' + P.sp : ''}, ${P.kids || 1} kid${(P.kids || 1) > 1 ? 's' : ''}.` : '';\n"
    "    return `${P.age}, from ${P.city}, ${P.st}. He ${played}. ${PROF_TYPES[P.type][0].replace(/^\\S+ /, '')}.${fm}`;")
open(p, 'w', encoding='utf-8').write(s); print('family patched', p)
