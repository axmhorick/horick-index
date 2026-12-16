# Dynasty faces: real people get a helmet with the visor down instead of a guessed face (Dec 16).
# Drawn faces pick skin tone and hair from name, home state and hometown. That's fine for made-up players, but for real
# recruits and real roster/portal players it means guessing a real person's race from his name. Real players now wear a
# helmet (team color; recruits gray) with a dark visor, and keep their jersey and number. Made-up players are unchanged.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function helmet(size, jersey, num)' in s: print('realhelmet already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)
H = r"""    function helmet(size, jersey, num) { // real players: no guessed face, just the helmet with the visor down
      const J = /^#[0-9a-f]{6}$/i.test(jersey || '') ? jersey : '#6b7280', light = ((n) => 0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255))(parseInt(J.slice(1), 16)) > 165 ? '#111' : '#fff';
      const sh = J === '#5b6472' || J === '#6b7280' ? '#9aa3ad' : J, dk = shade(sh, 0.62), hi = shade(sh, 1.35);
      return `<svg class="fc" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">`
        + `<path d="M6 100 Q10 78 32 72 L50 80 L68 72 Q90 78 94 100Z" fill="${J}"/><path d="M38 73 L50 82 L62 73" fill="none" stroke="${shade(J, 0.7)}" stroke-width="3"/>${num ? `<text x="50" y="97" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="13" fill="${light}">${String(num).slice(0, 2)}</text>` : ''}`
        + `<path d="M22 54 Q20 16 50 14 Q80 16 78 54 L78 66 Q66 74 50 74 Q34 74 22 66Z" fill="${sh}" stroke="${dk}" stroke-width="1.5"/>`
        + `<path d="M50 14 L50 40" stroke="${hi}" stroke-width="5" opacity=".5"/><path d="M47 14 L47 40 M53 14 L53 40" stroke="${dk}" stroke-width="1" opacity=".6"/>`
        + `<ellipse cx="33" cy="30" rx="7" ry="4" fill="#fff" opacity=".18"/>`
        + `<path d="M28 42 Q50 36 72 42 L71 55 Q50 60 29 55Z" fill="#14161b"/><path d="M33 44 Q45 41 56 43" stroke="#fff" stroke-width="1.6" opacity=".22" fill="none"/>`
        + `<path d="M26 53 Q50 60 74 53 M28 61 Q50 68 72 61 M38 55 L38 72 M50 57 L50 74 M62 55 L62 72" stroke="#c9ced6" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
        + `<circle cx="24" cy="52" r="3" fill="${dk}"/><circle cx="76" cy="52" r="3" fill="${dk}"/></svg>`;
    }
"""
rep("    return { svg, look, group };\n  })();", H + "    return { svg, look, group, helmet };\n  })();")
rep("    return FC.svg({ key: p.fk, name: p.n, st: p.fst, town: p.town, weak: !p.hs, cls: p.cls }, size, col || '#5b6472', isMine(p) ? p.num : '');",
    "    if (real || p.tr && p.trSrc || RHOME[p.n]) return FC.helmet(size, col || '#5b6472', isMine(p) ? p.num : ''); // real people: no guessed face\n"
    "    return FC.svg({ key: p.fk, name: p.n, st: p.fst, town: p.town, weak: !p.hs, cls: p.cls }, size, col || '#5b6472', isMine(p) ? p.num : '');")
open(p, 'w', encoding='utf-8').write(s); print('realhelmet patched', p)
