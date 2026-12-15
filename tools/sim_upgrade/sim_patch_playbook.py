# Game Sim call sheet tailored to each offense's playbook (Dec 15).
# The engine already plays each team in its real style (option, power, balanced, spread, Air Raid, vertical, from its
# real run share, completion % and yards per attempt). The call sheet now speaks that playbook:
#  - every offensive call shows the concept that system actually runs for it, changing with the situation
#    (Air Raid short pass = Mesh; on 3rd & long = Stick; in the red zone = Snag; flexbone outside run = Triple option)
#  - a "⭐ Bread & butter" group on top with the calls the system is built on (and gets the biggest boost for)
#  - a "👉 Playbook call" marker on what that system likes in this down, distance and field position
#  - the header names the playbook; on defense it names THEIR playbook and what to expect
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'const PLAYBOOK' in s: print('playbook already in', p); sys.exit(0)
def rep(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new)

PB = r"""  // ---- 📖 each offense's playbook: real concept names for the engine's calls, by system and situation ----
  const PLAYBOOK = {
    option: { n: 'Flexbone option', sig: ['outside_run', 'inside_run', 'play_action'],
      c: { inside_run: 'Midline option', outside_run: 'Triple option', qb_sneak: 'QB sneak', screen: 'Tunnel screen', short_pass: 'Quick slant', medium_pass: 'Sprint-out dig', deep_pass: 'Switch verticals', play_action: 'Bang 8 (PA post)' },
      rec: { norm: ['outside_run', 'inside_run'], short: ['inside_run', 'qb_sneak'], long: ['play_action', 'medium_pass'], rz: ['outside_run', 'inside_run'], goal: ['inside_run', 'qb_sneak'] } },
    power: { n: 'Power run', sig: ['inside_run', 'outside_run', 'play_action'],
      c: { inside_run: 'Duo', outside_run: 'Counter', qb_sneak: 'QB sneak', screen: 'RB slip screen', short_pass: 'Stick', medium_pass: 'Flood', deep_pass: 'Post-wheel', play_action: 'Boot' },
      rec: { norm: ['inside_run', 'outside_run'], short: ['inside_run', 'qb_sneak'], long: ['medium_pass', 'screen'], rz: ['inside_run', 'play_action'], goal: ['inside_run', 'play_action'] } },
    balanced: { n: 'Pro style', sig: ['inside_run', 'play_action', 'medium_pass'],
      c: { inside_run: 'Inside zone', outside_run: 'Outside zone', qb_sneak: 'QB sneak', screen: 'RB screen', short_pass: 'Spacing', medium_pass: 'Dagger', deep_pass: 'Post-dig', play_action: 'PA crossers' },
      rec: { norm: ['inside_run', 'play_action'], short: ['inside_run', 'qb_sneak'], long: ['medium_pass', 'screen'], rz: ['play_action', 'short_pass'], goal: ['inside_run', 'play_action'] } },
    spread: { n: 'Spread RPO', sig: ['inside_run', 'screen', 'short_pass'],
      c: { inside_run: 'Zone read', outside_run: 'Power read', qb_sneak: 'QB power', screen: 'Bubble RPO', short_pass: 'Glance RPO', medium_pass: 'Smash', deep_pass: 'Seams', play_action: 'Run-pass post' },
      rec: { norm: ['inside_run', 'short_pass'], short: ['qb_sneak', 'inside_run'], long: ['medium_pass', 'screen'], rz: ['short_pass', 'inside_run'], goal: ['qb_sneak', 'short_pass'] } },
    airraid: { n: 'Air Raid', sig: ['short_pass', 'screen', 'medium_pass'],
      c: { inside_run: 'Shotgun draw', outside_run: 'Jet sweep', qb_sneak: 'QB sneak', screen: 'Smoke screen', short_pass: 'Mesh', medium_pass: 'Y-Cross', deep_pass: 'Four verts', play_action: 'Shallow PA' },
      rec: { norm: ['short_pass', 'screen'], short: ['short_pass', 'qb_sneak'], long: ['medium_pass', 'deep_pass'], rz: ['short_pass', 'screen'], goal: ['short_pass', 'qb_sneak'] } },
    vertical: { n: 'Vertical spread', sig: ['deep_pass', 'medium_pass', 'play_action'],
      c: { inside_run: 'Inside zone', outside_run: 'Split zone', qb_sneak: 'QB sneak', screen: 'WR tunnel screen', short_pass: 'Hitch-seam', medium_pass: 'Dagger', deep_pass: 'Go / post shot', play_action: 'Max-protect shot' },
      rec: { norm: ['play_action', 'inside_run'], short: ['inside_run', 'qb_sneak'], long: ['medium_pass', 'deep_pass'], rz: ['short_pass', 'play_action'], goal: ['inside_run', 'short_pass'] } },
  };
  const PB_SIT = { // situational names that every playbook uses, unless the system has its own
    short: { all: { short_pass: 'Slant-flat', play_action: 'PA boot flat' }, option: { inside_run: 'Fullback dive' }, power: { inside_run: 'Iso', outside_run: 'Power O' }, airraid: { short_pass: 'Snag' } },
    long: { all: { short_pass: 'Stick', screen: 'Screen vs. pressure', medium_pass: 'Dagger' }, airraid: { medium_pass: 'Y-Cross', short_pass: 'Stick-nod' }, option: { medium_pass: 'Sprint-out dig' } },
    rz: { all: { short_pass: 'Fade-slant', deep_pass: 'Back-pylon corner', play_action: 'Sprint-out PA' }, airraid: { short_pass: 'Snag' }, option: { outside_run: 'Triple option', play_action: 'PA wheel' } },
    goal: { all: { short_pass: 'Fade-slant', play_action: 'Boot flat', deep_pass: 'Back-pylon corner' }, power: { inside_run: 'Iso' }, option: { inside_run: 'Fullback dive', outside_run: 'Rocket toss' } },
  };
  const pbSit = (g) => { const t = Math.min(g.togo, 100 - g.ball); if (100 - g.ball <= 5) return 'goal'; if (g.ball >= 80) return 'rz'; if (g.down >= 3 && t <= 2) return 'short'; if (g.down >= 3 && t >= 7) return 'long'; return 'norm'; };
  const pbOf = (g, side) => PLAYBOOK[(g[side] && g[side].style) || 'balanced'] || PLAYBOOK.balanced;
  const pbName = (g, side, key) => { const st = (g[side] && g[side].style) || 'balanced', sit = pbSit(g), S = PB_SIT[sit] || {}; return (S[st] && S[st][key]) || (S.all && S.all[key]) || pbOf(g, side).c[key] || ''; };
  function pbDecorate(g, me, btns) { // adds the concept name, the ⭐ and the 👉 to your offensive calls; returns the signature buttons
    const P = pbOf(g, me), sit = pbSit(g), keys = btns.map((b) => b.dataset.o), rec = (P.rec[sit] || P.rec.norm).find((k) => keys.includes(k)), sig = [];
    for (const b of btns) { const k = b.dataset.o; if (!P.c[k]) continue;
      if (!b.querySelector('.cs-pb')) b.insertAdjacentHTML('beforeend', `<small class="cs-pb">📖 ${esc(pbName(g, me, k))}</small>`);
      if (k === rec) { b.classList.add('cs-rec'); if (!b.querySelector('.cs-recb')) b.insertAdjacentHTML('afterbegin', '<span class="cs-recb">👉 Playbook call</span>'); }
      if (P.sig.includes(k)) sig.push(b); }
    return sig;
  }
"""
rep("  const succ = (e) =>", PB + "  const succ = (e) =>")
rep("    const g = cur.g, me = cur.me, used = new Set(), frag = [];\n    for (const [lab, col, keys] of GROUPS[attr]) {",
    "    const g = cur.g, me = cur.me, used = new Set(), frag = [];\n"
    "    if (attr === 'o' && !g.pat) { try { const sig = pbDecorate(g, me, btns); if (sig.length) { const P = pbOf(g, me), grp = document.createElement('div'); grp.className = 'cs-grp cs-sig'; grp.style.setProperty('--cs', '#ffd166');\n"
    "      grp.innerHTML = `<div class=\"cs-gh\">⭐ Bread & butter: ${esc(P.n)}</div><div class=\"cs-gb\"></div>`; sig.sort((a, b) => P.sig.indexOf(a.dataset.o) - P.sig.indexOf(b.dataset.o)).forEach((b) => { used.add(b); if (!b.querySelector('.cs-st')) b.insertAdjacentHTML('beforeend', callStats(g, me, attr, b.dataset.o)); grp.lastChild.appendChild(b); }); frag.push(grp); } } catch (e) { console.error(e); } }\n"
    "    for (const [lab, col, keys] of GROUPS[attr]) {")
rep("    h.innerHTML = '<span class=\"cs-badge\">CALL SHEET</span>' + chips.map((c) => `<span>${c}</span>`).join('');",
    "    try { if (!g.pat && (me === 'home' || me === 'away') && g.poss) { const mine = g.poss === me, P = pbOf(g, g.poss);\n"
    "      chips.push(mine ? `<b class=\"cs-pbc\">📖 ${esc(g[me].name)} playbook: ${esc(P.n)}</b>` : `<b class=\"cs-pbc\">📖 Their playbook: ${esc(P.n)} · expect ${P.sig.slice(0, 2).map((k) => esc(pbName(g, g.poss, k))).join(', ')}</b>`); } } catch (e) {}\n"
    "    h.innerHTML = '<span class=\"cs-badge\">CALL SHEET</span>' + chips.map((c) => `<span>${c}</span>`).join('');")
rep(".cs-st.good{color:#35d07f}.cs-st.bad{color:#ff8a8a}",
    ".cs-st.good{color:#35d07f}.cs-st.bad{color:#ff8a8a}\n"
    ".cs-pb{display:block;margin-top:3px;font-size:12px;font-weight:700;color:#ffd166;letter-spacing:.01em}\n"
    ".cs-rec{box-shadow:0 0 0 2px #ffd166 inset!important}.cs-recb{display:block;font-size:10.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#ffd166;margin-bottom:2px}\n"
    ".cs-sig .cs-gh{color:#ffd166}.cs-pbc{color:#ffd166;font-weight:700}")
open(p, 'w', encoding='utf-8').write(s); print('playbook patched', p)
