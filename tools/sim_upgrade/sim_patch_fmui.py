# Match centre UI (win %, matchups, squads, discipline, 4th downs, highlights) + accept/decline flags.
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*FMUI*/' in s: print('fm ui already in', p); sys.exit(0)
here = os.path.dirname(os.path.abspath(__file__))
js = open(os.path.join(here, 'fm.js'), encoding='utf-8').read(); css = open(os.path.join(here, 'fm.css'), encoding='utf-8').read()
def rep(old, new, req=True):
    global s
    n = s.count(old)
    if n != 1:
        if req: raise SystemExit(f'anchor x{n}: {old[:70]}')
        print('WARN skip', old[:60]); return
    s = s.replace(old, new)
# after the game-day block
gd = s.index('/*GD*/'); end = s.index('</script>', gd) + len('</script>')
s = s[:end] + '\n<script>' + js + '</script>' + s[end:]
# styles: into the sim theme
rep('/*/THEME*/</style>', '/*/THEME*/\n' + css + '</style>')
# Dynasty: your players carry their real overall into the game
rep("const pl = (p) => p ? { n: p.n, num: p.num, c: clsText(p), bb: p.bb || (p.ovr >= 92 ? 40 : p.ovr >= 88 ? 150 : 0), note: '' } : null;",
    "const pl = (p) => p ? { n: p.n, num: p.num, c: clsText(p), bb: p.bb || (p.ovr >= 92 ? 40 : p.ovr >= 88 ? 150 : 0), note: '', ovr: p.ovr } : null;")
# broadcast: replays can be mounted from elsewhere (highlights) with the score at the time
rep("  function mount(box, g, e, me) {\n    const S = makeScene(g, e, me); if (!S) return false;\n    S.score = { home: g.score.home, away: g.score.away };",
    "  function mount(box, g, e, me, sc) {\n    if (e && e.res === 'penalty' && e.pres) e = Object.assign({}, e, { res: e.pres });\n    const S = makeScene(g, e, me); if (!S) return false;\n    S.score = sc ? { home: sc.home, away: sc.away } : { home: g.score.home, away: g.score.away };")
rep("  return { makeScene, draw, driveChart, drives, screen, overlay, abbr, kits };", "  return { makeScene, draw, driveChart, drives, screen, overlay, abbr, kits, mount };")
# play-by-play text: flags ride along with the play
rep("    if (/Turnover on downs/.test(e.text)) t += ' Turnover on downs.';\n    return t;\n  }",
    "    if (/Turnover on downs/.test(e.text)) t += ' Turnover on downs.';\n    if (e.pen) { const f = /🚩.*$/.exec(e.text || ''); if (f) t += ' ' + f[0]; }\n    return t;\n  }")
rep("  function playText(e) {\n", "  function playText(e) {\n    if (e.res === 'penalty' && e.pres && e.offRole) { const f = /🚩.*$/.exec(e.text || ''); return playText(Object.assign({}, e, { res: e.pres, pen: null, text: (e.pen && e.pen.play) || '' })) + (f ? ' ' + f[0] : ''); }\n")
open(p, 'w', encoding='utf-8').write(s); print('fm ui patched', p)
