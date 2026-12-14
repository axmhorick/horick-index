# Dynasty (Dec 14): 🏢 the coach's office at the top of the Home tab (Phase 1 visuals). A desk in the program's
# colors: the whiteboard (week, record, ranking, next opponent and the line), a phone that rings when the inbox has
# something, the wall calendar, and the trophy shelf (titles, playoff trips, bowl wins, best finish). Idempotent.
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if 'function officeCard(' in s: print('already', p); sys.exit()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

rep("  function homeTab() {", r"""  function officeCard() { // 🏢 the coach's office
    try {
      const T = TM(S.team) || { w: 0, l: 0, cw: 0, cl: 0 }, col = (D.teams[S.team] && D.teams[S.team].color) || '#1e407c';
      const games = currentGames(), mg = games.find((g) => g.a === S.team || g.h === S.team), L = mg ? gameLine(mg) : null;
      const rk = rankOf(S.team), n = unread(), H = (S.hist || []).filter((h) => h.team === S.team);
      const titles = H.filter((h) => /National champions/.test(h.result || '')).length, cfp = H.filter((h) => /Playoff/.test(h.result || '') || /National/.test(h.result || '')).length, bowls = H.filter((h) => /: won/.test(h.result || '')).length;
      const best = H.reduce((m, h) => (h.rank && (!m || h.rank < m) ? h.rank : m), 0);
      const shelf = (titles ? '🏆'.repeat(Math.min(5, titles)) : '') + (cfp ? '🎟️'.repeat(Math.min(4, cfp)) : '') + (bowls ? '🥣'.repeat(Math.min(6, bowls)) : '');
      const step = (() => { try { return stepLabel(); } catch (e) { return ''; } })();
      return `<div class="of-wrap" style="--tc:${col}">
        <div class="of-top"><span>🏢 ${esc(S.team)} Football · ${isCareer() && S.car ? esc(S.car.role === 'HC' ? 'Head coach' : S.car.role === 'OC' ? 'Offensive coordinator' : S.car.role === 'DC' ? 'Defensive coordinator' : 'Assistant') : 'Head coach'}'s office</span><span>${S.year}</span></div>
        <div class="of-desk">
          <div class="of-board"><div class="of-bt">${esc(step || 'This week')}</div>
            <div class="of-line"><b>${T.w}-${T.l}</b><span>overall</span><b>${T.cw || 0}-${T.cl || 0}</b><span>conf</span><b>${rk ? '#' + rk : 'NR'}</b><span>AP</span></div>
            <div class="of-next">${L ? `<b>Next:</b> ${esc(L.txt)}<br><span>${esc(L.proj)}</span>` : '<b>No game this week.</b>'}</div></div>
          <div class="of-side">
            <button class="of-phone${n ? ' ring' : ''}" data-tab="inbox" aria-label="${n} new messages">☎️${n ? `<i>${n}</i>` : ''}</button>
            <div class="of-cal"><div>${esc(String(S.phase || '').replace('regular', 'Season').replace('ccg', 'Title week').replace('playoff', 'Postseason').replace('offseason', 'Offseason'))}</div><b>${S.year}</b></div>
          </div>
        </div>
        <div class="of-shelf"><span>${shelf || '🪵 Empty shelf: go win something'}</span><span class="hint">${H.length ? H.length + ' season' + (H.length === 1 ? '' : 's') + ' here' : 'First season here'}${best ? ' · best finish #' + best : ''}${titles ? ' · ' + titles + ' national title' + (titles > 1 ? 's' : '') : ''}</span></div>
      </div>`;
    } catch (e) { console.error(e); return ''; }
  }
  function homeTab() {""")
rep("    let h = profCard() + resumeUI() + careerCard() + bossCard() +", "    let h = officeCard() + profCard() + resumeUI() + careerCard() + bossCard() +")
CSS = """<style>/*OFFICE*/
.of-wrap{border-radius:14px;overflow:hidden;margin:0 0 10px;box-shadow:0 0 0 1px rgba(255,255,255,.12),0 8px 24px rgba(0,0,0,.45);background:linear-gradient(180deg,#3b2a1d,#2a1d13)}
.of-top span:first-child{overflow:hidden;text-overflow:ellipsis}.of-top{display:flex;justify-content:space-between;gap:8px;padding:7px 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:var(--tc);color:#fff;font:700 13px Oswald,Impact,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-shadow:0 1px 2px #000}
.of-desk{display:grid;grid-template-columns:1fr 92px;gap:10px;padding:10px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.025) 0 3px,transparent 3px 11px),linear-gradient(180deg,#5a3d27,#3d2a1b)}
.of-board{background:#f3f4f1;color:#1d2433;border-radius:6px;border:5px solid #b9bec7;padding:8px 10px;box-shadow:inset 0 0 0 1px #d7dbe2,0 4px 10px rgba(0,0,0,.4);font-family:'Comic Sans MS','Marker Felt','Segoe Print',cursive}
.of-bt{font-weight:700;color:#c0392b;font-size:13px;border-bottom:1px dashed #9aa3b2;margin-bottom:4px}
.of-line{display:grid;grid-template-columns:auto auto auto auto auto auto;gap:2px 6px;align-items:baseline}
.of-line b{font-size:20px;color:#1f3c88}.of-line span{font-size:11px;color:#5b6475}
.of-next{font-size:13px;margin-top:4px;line-height:1.3}.of-next span{font-size:12px;color:#2f6b45}
.of-side{display:flex;flex-direction:column;gap:8px;align-items:stretch}
.of-phone{position:relative;font-size:30px;line-height:1;padding:8px 0;border-radius:10px;border:0;background:#1a1a1a;box-shadow:inset 0 0 0 2px #444;cursor:pointer}
.of-phone i{position:absolute;top:-6px;right:-6px;background:#ff3b30;color:#fff;font:700 12px Inter,sans-serif;border-radius:999px;padding:2px 6px;font-style:normal}
.of-phone.ring{animation:ofRing 1.2s ease-in-out infinite}
@keyframes ofRing{0%,60%,100%{transform:rotate(0)}10%,30%,50%{transform:rotate(-12deg)}20%,40%{transform:rotate(12deg)}}
.of-cal{background:#fff;color:#222;border-radius:6px;text-align:center;overflow:hidden;box-shadow:0 3px 8px rgba(0,0,0,.4)}
.of-cal div{background:var(--tc);color:#fff;font:700 10px Inter,sans-serif;text-transform:uppercase;padding:2px 0}.of-cal b{display:block;font:800 20px Oswald,sans-serif;padding:2px 0}
.of-shelf{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;background:linear-gradient(180deg,#6b4a2f,#4a321f);border-top:3px solid #2a1c11;font-size:18px}
.of-shelf .hint{font-size:12px;color:#e8d9c4}
@media (prefers-reduced-motion: reduce){.of-phone.ring{animation:none}}
/*/OFFICE*/</style>
"""
j = s.find('</head>'); assert j > 0
s = s[:j] + CSS + s[j:]
open(p, 'w', encoding='utf-8').write(s); print('patched', p)
