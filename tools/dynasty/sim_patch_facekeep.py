# Dynasty (Dec 10): a player's face never changes: not when he transfers, follows you to a new job, or gets older.
# Idempotent. Run on sim.html and on the DECRYPTED private sim (then re-encrypt), and on tools/dynasty/faces.js.
#  - The face was drawn from name + player id + a home-state guess that used his current school. A transfer (or a
#    player following you) gets a new id and a new school, so his face changed. Now the first time a face is drawn,
#    its seed and the home-state guess are saved on the player (p.fk, p.fst) and reused forever after.
#  - Facial hair used to be rolled only from sophomore year on, so a freshman's face shifted when he aged. The roll
#    now happens the same way every year (sophomores and older look exactly as before; freshmen change once).
import sys
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    if 'p.fk' in s or ('beard: bR <' in s and p.endswith('.js')): print('already', p); continue
    a = "beard: (o.cls || 1) >= 2 && r() < (g === 'a' ? 0.12 : 0.34) ? L(['stubble', 'goatee', 'beard', 'mustache', 'stubble']) : '', ears: r() };"
    b = "beard: ((bR) => bR < (g === 'a' ? 0.12 : 0.34) ? L(['stubble', 'goatee', 'beard', 'mustache', 'stubble']) : '')(r()), ears: r() }; // same draw every year: the face never changes"
    assert s.count(a) == 1, p; s = s.replace(a, b)
    if not p.endswith('.js'):
        a = "    return FC.svg({ key: p.n + '|' + p.id, name: p.n, st: p.hs || (real ? stOf(isMine(p) ? S.team : p.from || S.team) : ''), town: p.town, weak: !p.hs, cls: p.cls }"
        b = ("    if (!p.fk) { p.fk = p.n + '|' + p.id; p.fst = p.hs || (real ? stOf(isMine(p) ? S.team : p.from || S.team) : ''); } // drawn once, kept for good (transfers keep their face)\n"
             "    return FC.svg({ key: p.fk, name: p.n, st: p.fst, town: p.town, weak: !p.hs, cls: p.cls }")
        assert s.count(a) == 1, p; s = s.replace(a, b)
    else:
        a = "    return FC.svg({ key: p.n + '|' + p.id, name: p.n, st: p.hs || (real ? stOf(isMine(p) ? S.team : p.from || S.team) : ''), town: p.town, weak: !p.hs, cls: p.cls }"
        b = ("    if (!p.fk) { p.fk = p.n + '|' + p.id; p.fst = p.hs || (real ? stOf(isMine(p) ? S.team : p.from || S.team) : ''); } // drawn once, kept for good (transfers keep their face)\n"
             "    return FC.svg({ key: p.fk, name: p.n, st: p.fst, town: p.town, weak: !p.hs, cls: p.cls }")
        if s.count(a) == 1: s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s); print('patched', p)
