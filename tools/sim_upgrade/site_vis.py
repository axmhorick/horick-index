# 🎨 Team profile hero + rank bars, rating bars in the rankings table (Dec 22). usage: site_vis.py page.html ... (safe to re-run)
import sys
CSS = """<style>/*SITEVIS*/
.pr-prof-h{--tc:#345;position:relative;overflow:hidden;display:grid!important;grid-template-columns:auto 1fr;gap:2px 16px!important;align-items:center;padding:18px 18px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.2);background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,0) 45%,rgba(0,0,0,.35)),linear-gradient(105deg,color-mix(in srgb,var(--tc) 88%,#05080f) 0 46%,color-mix(in srgb,var(--tc) 38%,#070b14) 46.4% 100%);box-shadow:0 10px 28px rgba(0,0,0,.45)}
.pr-prof-h::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.045) 0 14px,transparent 14px 34px);pointer-events:none}
.pr-prof-h>*{position:relative;z-index:1}
.pr-prof-rk{grid-row:1/3;font:700 58px/.95 'Oswald','Arial Narrow',Impact,sans-serif;color:#fff;text-shadow:0 3px 10px rgba(0,0,0,.6);letter-spacing:-.01em}
.pr-prof-rk small{font-size:26px;vertical-align:18px;opacity:.8;margin-right:2px}
.pr-prof-h .pr-prof-name{font-weight:700;text-transform:uppercase;letter-spacing:.03em;font-size:30px;line-height:1.05;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.6)}
.pr-prof-h .pr-prof-name .pr-chip{display:none!important}
.pr-prof-h .pr-muted{color:rgba(255,255,255,.88);font-size:13px;line-height:1.4;text-shadow:0 1px 3px rgba(0,0,0,.7)}
.pr-bar{height:6px;border-radius:6px;background:rgba(130,160,230,.16);margin-top:8px;overflow:hidden}
.pr-bar i{display:block;height:100%;border-radius:6px;box-shadow:0 0 8px currentColor;background:currentColor}
.pr-rtc{position:relative}
.pr-rtc i{position:absolute;left:4px;right:4px;bottom:3px;height:3px;border-radius:3px;background:rgba(130,160,230,.14);overflow:hidden}
.pr-rtc i::after{content:'';display:block;height:100%;width:var(--w);border-radius:3px;background:linear-gradient(90deg,var(--tc,#3ee0ff),#fff)}
@media (max-width:520px){.pr-prof-rk{font-size:46px}.pr-prof-h .pr-prof-name{font-size:25px}.pr-prof-h{padding:14px}}
</style>
"""
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    if '/*SITEVIS*/' in s: print('already', p); continue
    def rep(a, b):
        global s; assert s.count(a) == 1, (p, s.count(a), a[:80]); s = s.replace(a, b)
    rep("<style>/*THEME*/", CSS + "<style>/*THEME*/")   # its rules carry their own weight; theme stays last
    rep("  el.append(n, m);\n});\ndash.draw('basicStats'", """  const big = document.createElement('span'); big.className = 'pr-prof-rk'; big.innerHTML = '<small>#</small>' + (+r.rank);
  const tcol = (ok('colors') || []).find((x) => x.team === t); if (tcol && tcol.color) el.style.setProperty('--tc', tcol.color); else el.style.removeProperty('--tc');
  el.append(big, n, m);
});
function rankBar(rk) { // national rank as a bar: full = No. 1, green → gold → red
  const f = Math.max(0.03, (139 - rk) / 138), b = document.createElement('div'), i = document.createElement('i');
  b.className = 'pr-bar'; b.title = 'No. ' + rk + ' of 138'; i.style.width = (f * 100).toFixed(0) + '%'; i.style.color = f > 0.8 ? '#35d07f' : f > 0.55 ? '#a8d84a' : f > 0.35 ? '#ffcf4a' : '#ff6b5e'; b.append(i); return b;
}
dash.draw('basicStats'""")
    rep("rr.textContent = 'Nat. rank ' + r[rkf]; box.append(rr); }\n", "rr.textContent = 'Nat. rank ' + r[rkf]; box.append(rr); }\n    { const bk = rkf ? +r[rkf] : (f === 'rank' || f === 'talent_rk' || f === 'toughness_rk') ? +r[f] : f === 'rating' ? +r.rank : 0; if (bk) box.append(rankBar(bk)); }\n")
    rep("rr.textContent = 'Nat. rank ' + s[rk]; box.append(rr); }", "rr.textContent = 'Nat. rank ' + s[rk]; box.append(rr, rankBar(+s[rk])); }")
    rep("    add((+r.rating).toFixed(1), 'pr-strong');\n", """    { const rc = add((+r.rating).toFixed(1), 'pr-strong pr-rtc'), ib = document.createElement('i'), lo = -26, hi = +rows.reduce((a, x) => Math.max(a, +x.rating), 1), col = (ok('colors') || []).find((x) => x.team === r.team); ib.style.setProperty('--w', Math.max(2, 100 * (+r.rating - lo) / (hi - lo)).toFixed(0) + '%'); if (col && col.color) ib.style.setProperty('--tc', col.color); rc.append(ib); }
""")
    open(p, 'w', encoding='utf-8').write(s); print('ok', p)
