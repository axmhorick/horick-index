# Dynasty: play as the school's real head coach (Dec 14). A checkbox on the new-dynasty screen takes over as, e.g.,
# Kirby Smart at Georgia: his name, and his game-day personality and philosophies preset from his real tendencies
# this season (4th-down tries, pace, offensive style; PFF blitz rate on the private site). Everything stays editable.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'id="dynReal"' in s: print('realhc already in', p); sys.exit(0)
def rep(old, new):
    global s
    assert s.count(old) == 1, ('pattern count', s.count(old), old[:90])
    s = s.replace(old, new, 1)

# setup screen: the checkbox under the coach name
rep('<label style="margin-top:8px;display:block">🧢 Coach name</label><input id="dynCoach" maxlength="30" value="Coach" style="width:100%;padding:9px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--fg);font:inherit">',
    '<label style="margin-top:8px;display:block">🧢 Coach name</label><input id="dynCoach" maxlength="30" value="Coach" style="width:100%;padding:9px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--fg);font:inherit">'
    '<label class="toggle" style="margin-top:6px"><input type="checkbox" id="dynReal"> <span id="dynRealL">Play as the real head coach</span></label><p class="hint" id="dynRealH" style="margin-top:2px">Take over as the school’s actual head coach. His game-day personality and philosophies start from his real tendencies this season; you can change any of it.</p>')
rep("$('dynTeam').value = 'Penn St.' in D.teams ? 'Penn St.' : names[0]; info(); $('dynTeam').onchange = info;",
    "$('dynTeam').value = 'Penn St.' in D.teams ? 'Penn St.' : names[0]; info();\n"
    "    const realSync = () => { const t = $('dynTeam').value, n = hcOf(t), on = $('dynReal').checked && !!n; $('dynRealL').textContent = n ? `Play as ${n}, ${t}'s real head coach${RS[t] && RS[t].int ? ' (interim)' : ''}` : 'Play as the real head coach';\n"
    "      $('dynReal').disabled = !n; if (on) { $('dynCoach').value = n; if ($('dynRole')) $('dynRole').value = 'HC'; const pr = realPreset(t); $('dynRealH').textContent = `He plays it like this: ${pr.txt}. Change any of it on your Tactics tab.`; }\n"
    "      else { if ($('dynCoach').value === hcOf($('dynCoach').dataset.t || '')) $('dynCoach').value = 'Coach'; $('dynRealH').textContent = 'Take over as the school’s actual head coach. His game-day personality and philosophies start from his real tendencies this season; you can change any of it.'; }\n"
    "      $('dynCoach').dataset.t = t; $('dynCoach').readOnly = on; if ($('dynRole')) $('dynRole').disabled = on;\n      const pb = $('pfBox'); if (pb) { pb.open = !on; const sm = pb.querySelector('summary'); if (sm) sm.textContent = on ? `🧢 ${n}'s profile (optional: the defaults are placeholders, fill in his real age, hometown and alma mater if you like)` : '🧢 Your coach\\'s profile'; } };\n"
    "    $('dynTeam').onchange = () => { info(); realSync(); }; $('dynReal').onchange = realSync; realSync();")
rep("newDynasty($('dynTeam').value, $('dynCoach').value.trim() || 'Coach'); careerStart($('dynRole') ? $('dynRole').value : 'HC'); profSave(); markConf(); save(); render(); };",
    "const real = $('dynReal') && $('dynReal').checked && hcOf($('dynTeam').value); newDynasty($('dynTeam').value, real ? hcOf($('dynTeam').value) : ($('dynCoach').value.trim() || 'Coach')); careerStart(real ? 'HC' : ($('dynRole') ? $('dynRole').value : 'HC')); if (real) applyReal(); profSave(); if (real) S.news = S.news.filter((x) => !x.startsWith('🧢 Meet ')); markConf(); save(); render(); };")

# presets from his real tendencies, and bookkeeping so he isn't also listed as the man he replaced
rep("  function newDynasty(team, coach) {",
    """  function realPreset(t) {
    const c = (typeof NNITACT === 'object' && NNITACT.coachOf) ? NNITACT.coachOf(t) : null, T = D.teams[t]; if (!T) return { ph: {}, txt: '' };
    const sk = SimEngine.styleKey(T, D.nat), f4 = c ? c.f4 : 1.9, ppg = c ? c.ppg : 66, bl = c ? c.bl : null;
    const mind = f4 >= 2.6 ? 'gambler' : f4 >= 2.0 ? 'analytics' : f4 <= 1.3 ? 'old' : 'steady';
    const off = ppg >= 72 && ['spread', 'airraid'].includes(sk) ? 'tempo' : ['vertical', 'airraid'].includes(sk) ? 'air' : ['power', 'option'].includes(sk) || ppg <= 62 ? 'ground' : 'take';
    const def = bl != null ? (bl >= 0.3 ? 'attack' : bl <= 0.17 ? 'bend' : 'mix') : (T.rush_ypc_allowed && T.rush_ypc_allowed <= 3.4 ? 'run' : 'mix');
    const lab = (ax, k) => PHIL[ax][2][k][0].replace(/^\\S+\\s/, '');
    const txt = `${lab('mind', mind).toLowerCase()} on game day (${f4.toFixed(1)} fourth-down tries a game), ${lab('off', off).toLowerCase()} on offense (${Math.round(ppg)} plays a game), ${lab('def', def).toLowerCase()} on defense${bl != null ? ` (blitzes ${Math.round(bl * 100)}%, PFF)` : ''}`;
    return { ph: { mind, off, def }, txt };
  }
  function applyReal() {
    const pr = realPreset(S.team); S.realHC = { n: S.coach, team: S.team }; Object.assign(phil(), pr.ph);
    S.news.unshift(`📋 ${S.coach} keeps doing it his way: ${pr.txt}.`);
  }
  function newDynasty(team, coach) {""")
rep("S.news.unshift(`🧢 ${S.coach} takes over at ${team} for the ${S.year} season${hcOf(team) ? `, replacing ${hcOf(team)}` : ''}.`);",
    "S.news.unshift(hcOf(team) && hcOf(team) === S.coach ? `🧢 ${S.coach} begins the ${S.year} season at ${team}.` : `🧢 ${S.coach} takes over at ${team} for the ${S.year} season${hcOf(team) ? `, replacing ${hcOf(team)}` : ''}.`);")
rep("const keepAd = S.ad.sec; S.team = team;",
    "const keepAd = S.ad.sec; if (S.team !== team && hcOf(S.team) === S.coach) { S.hcx = S.hcx || {}; S.hcx[S.team] = { n: fakeName(), since: S.year }; } S.team = team;")
rep("`<div class=\"pl\">🧢 Head coach: <b>${esc(S.coach)}</b> (you)${hcOf(S.team) ? `<span class=\"hint\" style=\"margin-left:6px\">replaced ${esc(hcOf(S.team))}</span>` : ''}</div>",
    "`<div class=\"pl\">🧢 Head coach: <b>${esc(S.coach)}</b> (you)${hcOf(S.team) && hcOf(S.team) !== S.coach ? `<span class=\"hint\" style=\"margin-left:6px\">replaced ${esc(hcOf(S.team))}</span>` : ''}</div>")
open(p, 'w', encoding='utf-8').write(s); print('realhc patched', p)
