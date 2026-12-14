# Engine hooks for the pro coaching layer: a per-snap boost hook (scripted plays, install, tempo, chemistry),
# officiating crews, and hurry-up clock.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '/*PROENG*/' in s: print('pro engine already in', p); sys.exit(0)
def rep(old, new):
    global s
    assert s.count(old) == 1, ('anchor', old[:70], s.count(old))
    s = s.replace(old, new)
rep("    const W = g._wx, prevA = g._adv; // weather rides on the play's multipliers\n    if (W && !play) play = aiOffense(g);",
    "    let W = g._wx; const prevA = g._adv; // weather rides on the play's multipliers\n"
    "    const HK = typeof globalThis !== 'undefined' && typeof globalThis.NNIPRO_BX === 'function' ? globalThis.NNIPRO_BX : null; /*PROENG*/\n"
    "    if ((W || HK) && !play) play = aiOffense(g);\n"
    "    if (HK) { let bx = null; try { bx = HK(g, play, defCall); } catch (err) { bx = null; } if (bx) { const M = Object.assign({}, W || {}); for (const k of ['comp', 'deep']) M[k] = (M[k] || 0) + (bx[k] || 0); for (const k of ['pym', 'rym', 'bigm', 'intm', 'fum']) M[k] = (M[k] || 1) * (bx[k] || 1); W = M; } }")
rep("      let p = P.p * PENM * disc(g[P.o ? side : dside]);",
    "      let p = P.p * PENM * disc(g[P.o ? side : dside]) * ((g._crew && g._crew.m) || 1) * (['dpi', 'opi', 'dh'].includes(key) ? ((g._crew && g._crew.pi) || 1) : 1); // the officiating crew")
rep("    if (g.milk && g.milk[side] && ['run', 'comp', 'sack'].includes(entry.res)) secs = Math.min(45, Math.max(secs, Math.round(secs * 1.35)));",
    "    if (g.milk && g.milk[side] && ['run', 'comp', 'sack'].includes(entry.res)) secs = Math.min(45, Math.max(secs, Math.round(secs * 1.35)));\n    if (g.tempo && (g.tempo[side] === 'fast' || g.tempo[side] === 'nohud') && !g.adv && ['run', 'comp', 'sack'].includes(entry.res)) secs = Math.min(secs, g.tempo[side] === 'nohud' ? 14 : 18); // ⚡ hurry-up")
open(p, 'w', encoding='utf-8').write(s); print('pro engine patched', p)
