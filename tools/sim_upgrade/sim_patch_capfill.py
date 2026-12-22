# Schools spend their money (Dec 21). Payroll used to drift well under budget: departures free money, freshmen sign
# cheap and nobody's pay rises as he improves unless he asks. Now, every new season (after the over-budget check), the
# unspent budget goes to the roster, like a real program spending its rev-share cap and collective: raises to the most
# underpaid players first (up to market value), then the rest spread over the roster by market value (a rich program pays a premium over the national market),
# until payroll is ~95% of budget (5% kept for in-season raise requests). First-year contracts may also go above market
# (was capped at 1.1x). The cap sheet judges Overpaid/Bargain against your program's own premium. 'Spend the rest' button.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function capFill(' in s: print('capfill already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:100])
    s = s.replace(old, new)
FN = r"""
  function capFill(tgt) { // put unspent budget to work: raises to the most underpaid, then retention bonuses
    if (!S || !S.prog || isAcad(S.team)) return null; const B = budget(); let room = +(B * tgt - payroll()).toFixed(2); if (room <= 0.05) return null;
    let n = 0, spent = 0;
    const L = S.roster.filter((p) => !p.wo && value(p) > (p.pay || 0) + 0.01).sort((a, b) => (value(b) - (b.pay || 0)) - (value(a) - (a.pay || 0)));
    for (const p of L) { if (room <= 0.02) break; const add = Math.min(room, value(p) - (p.pay || 0)); p.pay = +((p.pay || 0) + add).toFixed(2); room -= add; spent += add; n++; p.m = clamp((p.m ?? 70) + 3, 5, 100); }
    if (room > 0.1) { const T = S.roster.filter((p) => !p.wo && value(p) >= 0.02), tv = T.reduce((t, p) => t + value(p), 0) || 1, R0 = room;
      for (const p of T) { const add = Math.min(R0 * value(p) / tv, value(p) * 3 - (p.pay || 0)); if (add > 0.005) { p.pay = +((p.pay || 0) + add).toFixed(2); spent += add; room -= add; } } }
    return spent > 0.05 ? { n, spent: +spent.toFixed(2) } : null;
  }
"""
rep("  function scalePay() {", FN + "  function scalePay() {")
rep("S.news.unshift('💵 Payroll was over budget: every deal was restructured to fit.'); } }",
    "S.news.unshift('💵 Payroll was over budget: every deal was restructured to fit.'); } }\n    { const f = capFill(0.95); if (f) S.news.unshift(`💵 New year, money spent: ${f.n ? f.n + ' raise' + (f.n === 1 ? '' : 's') + ' and ' : ''}retention deals worth ${money(f.spent)} bring payroll to ${money(payroll())} of your ${money(budget())} budget.`); }")
rep("""<span>${room >= 0 ? 'Room' : 'Over by'} <b>${money(Math.abs(room))}</b></span></div></div>""",
    """<span>${room >= 0 ? 'Room' : 'Over by'} <b>${money(Math.abs(room))}</b></span></div></div>${room > B * 0.06 ? `<div class="bc-ask"><div><b>💵 ${money(room)} unspent</b> <span class="hint">Programs spend close to their cap. Raises go to your most underpaid players first, then retention deals for your best; 5% stays open for raise requests. (This also happens on its own every new season.)</span></div><div><button class="btn" data-bcfill="1">Spend the rest</button></div></div>` : ''}""")
rep("const b = ev.target.closest('[data-cxbuy],[data-bclt],[data-bcraise],[data-bcnoraise],#bcAdvGo,[data-bcdock]'); if (!b) return;",
    "const b = ev.target.closest('[data-cxbuy],[data-bclt],[data-bcraise],[data-bcnoraise],#bcAdvGo,[data-bcdock],[data-bcfill]'); if (!b) return;\n    if (b.dataset.bcfill) { const f = capFill(0.95); S.news.unshift(f ? `💵 Money spent: ${f.n ? f.n + ' raise' + (f.n === 1 ? '' : 's') + ' and ' : ''}retention deals worth ${money(f.spent)}. Payroll ${money(payroll())} of ${money(budget())}.` : '💵 Nothing left to spend.'); save(); render(); return; }")
rep("for (const p of S.roster) p.pay = +(value(p) * Math.min(1.1, k)).toFixed(2);", "for (const p of S.roster) p.pay = +(value(p) * Math.min(3, k)).toFixed(2);")
rep("const tag = (x) => x.pay > x.v * 1.35 ? '<i class=\"bc-ov\">Overpaid</i>' : x.v > x.pay * 1.5 ? '<i class=\"bc-un\">Bargain</i>' : '';",
    "const prem = Math.max(1, B * 0.95 / Math.max(0.1, S.roster.filter((q) => !q.wo).reduce((t, q) => t + value(q), 0))), tag = (x) => x.pay > x.v * prem * 1.35 ? '<i class=\"bc-ov\">Overpaid</i>' : x.v * prem > x.pay * 1.5 ? '<i class=\"bc-un\">Bargain</i>' : '';")
open(p, 'w', encoding='utf-8').write(s); print('capfill patched', p)
