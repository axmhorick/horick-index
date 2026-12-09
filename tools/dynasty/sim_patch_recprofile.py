# Dynasty (Dec 9): a player's recruiting profile stays on his card after he joins your roster. Idempotent.
# Run on sim.html and on the DECRYPTED private sim (then re-encrypt). The Background section now shows, for your
# own players: how he got here (high school signee, transfer from X, preferred walk-on), his recruit rating (stars and
# national rank), the other schools that were after him, what mattered most to him, and the rival school that chased
# him hardest. Players from the real 2026 rosters have no recruiting data in the game, so theirs is unchanged.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function recProfileRows(' in s: print('already', p); sys.exit()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)
old_head = "${p.town ? `<div class=\"h3\">🏠 Background</div><div class=\"attrs\"><div class=\"arow\"><span>Hometown</span><span>${esc(p.town)}, ${esc(p.hs)}</span></div><div class=\"arow\"><span>High school</span><span>${esc(p.hsch || '—')}</span></div>${p.hs && S.team ?"
new_head = "${p.town || (mine && recProfileRows(p)) ? `<div class=\"h3\">🏠 Background</div><div class=\"attrs\">${p.town ? `<div class=\"arow\"><span>Hometown</span><span>${esc(p.town)}, ${esc(p.hs)}</span></div><div class=\"arow\"><span>High school</span><span>${esc(p.hsch || '—')}</span></div>` : ''}${p.town && p.hs && S.team ?"
rep(old_head, new_head)
rep("esc(p.mi >= p.ci ? 'you' : nm(p.ct))}</span></div>` : ''}</div>${p.made ?",
    "esc(p.mi >= p.ci ? 'you' : nm(p.ct))}</span></div>` : ''}${mine ? recProfileRows(p) : ''}</div>${p.made ?")
rep("  function profileUI(p) {", r"""  function recProfileRows(p) { // your player's recruiting profile, kept after he signs
    const r = (k, v) => `<div class="arow"><span>${k}</span><span style="text-align:right">${v}</span></div>`; let h = '';
    if (p.wo) h += r('How he got here', 'Preferred walk-on');
    else if (p.tr && p.from) h += r('How he got here', `Transfer from ${esc(p.from)}${p.follow ? ' (followed you)' : ''}`);
    else if (p.stars || p.real || (p.top && p.top.length)) h += r('How he got here', 'High school signee');
    if (p.stars) h += r('Recruit rating', `${'★'.repeat(p.stars)}${'☆'.repeat(Math.max(0, 5 - p.stars))}${p.rank ? ` · No. ${p.rank} nationally` : ''}`);
    const others = (p.top || []).filter((t) => t !== S.team);
    if (others.length) h += r(p.tr ? 'Other schools after him' : 'Also considered', esc(others.join(', ')));
    if (p.ct && p.ct !== S.team && !others.includes(p.ct)) h += r('Main rival for him', esc(p.ct));
    if (p.pref) h += r('What mattered most', esc(p.pref));
    return h;
  }
  function profileUI(p) {""")
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
