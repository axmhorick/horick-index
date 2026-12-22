# Film Room rooms (Dec 22): Games / Cut-ups / Scout & self-scout / My clips, one filter bar, position focus with
# position quizzes, tendency tests (feed the Dynasty prep edge on the private sim), playlists with notes.
import re
s = open('film_tpl.html', encoding='utf-8').read()
assert '/*ROOMS*/' not in s
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90]); s = s.replace(a, b)

# ---------- CSS ----------
rep("""@media (max-width: 820px) {""", """/*ROOMS*/
#room button { font-size:11.5px; padding:7px 4px; }
.fbar { display:grid; grid-template-columns:1fr 1fr; gap:5px; padding:0 14px 8px; }
.fbar select { padding:6px 7px; font-size:12px; min-width:0; }
.rep { margin:0 8px 8px; padding:8px 10px; border:1px solid var(--line); border-radius:10px; background:rgba(62,224,255,.04); font-size:12px; }
.rep h4 { margin:0 0 5px; font:600 12px/1.1 Oswald, sans-serif; letter-spacing:.08em; text-transform:uppercase; color:#9fe9ff; }
.rep table { width:100%; border-collapse:collapse; } .rep td, .rep th { padding:2px 4px; border-bottom:1px dotted rgba(130,160,230,.15); text-align:left; font-size:11.5px; }
.rep th { color:var(--mut); font-weight:600; }
.rep .act { display:flex; gap:6px; flex-wrap:wrap; margin-top:7px; }
.rep .act .btn { cursor:pointer; padding:6px 9px; font-size:12px; }
.pl .nt { grid-column:1 / -1; color:#ffd76a; font-size:11.5px; }
.pl .x { float:right; color:var(--mut); cursor:pointer; padding:0 4px; }
.modal { position:fixed; inset:0; z-index:8; display:none; align-items:center; justify-content:center; background:rgba(5,7,13,.8); }
.modal form { background:#121a2e; border:1px solid var(--line); border-radius:14px; padding:16px; width:min(380px,92vw); display:flex; flex-direction:column; gap:8px; }
.modal textarea { font:inherit; color:var(--fg); background:rgba(8,12,22,.9); border:1px solid rgba(130,160,230,.28); border-radius:9px; padding:7px 9px; min-height:70px; }
.ptag { color:#3ee0ff; font-weight:700; }
@media (max-width: 820px) {""")

# ---------- sidebar markup ----------
rep("""    <div class="pick">
      <select id="team" aria-label="Team"></select>
      <div class="seg" id="mode"><button data-m="O" class="on">⚔️ Offense</button><button data-m="D">🛡 Defense</button></div>
      <select id="game" aria-label="Game"></select>
    </div>
    <div class="chips" id="chips"></div>""", """    <div class="pick">
      <div class="seg" id="room"><button data-r="game" class="on">🎞 Games</button><button data-r="cuts">✂️ Cut-ups</button><button data-r="scout">🔎 Scout</button><button data-r="lists">⭐ Clips</button></div>
      <select id="team" aria-label="Your team"></select>
      <div class="seg" id="mode"><button data-m="O" class="on">⚔️ Offense</button><button data-m="D">🛡 Defense</button></div>
      <select id="game" aria-label="Game"></select>
      <select id="opp" aria-label="Whose film" style="display:none"></select>
      <select id="list" aria-label="Clip list" style="display:none"></select>
    </div>
    <div class="fbar" id="fbar">
      <select id="fsit" aria-label="Situation"></select><select id="fpers" aria-label="Personnel"></select>
      <select id="fform" aria-label="Formation"></select><select id="fcov" aria-label="Coverage"></select>
      <select id="fpos" aria-label="Position focus" style="grid-column:1 / -1"></select>
    </div>
    <div class="chips" id="chips"></div>
    <div id="report"></div>""")
rep("""      <button class="btn" id="labels" title="Labels: numbers, positions, names">#</button>""", """      <button class="btn" id="labels" title="Labels: numbers, positions, names">#</button>
      <button class="btn" id="saveb" title="Save this clip to one of your lists, with a note">⭐ Save</button>""")
rep("""<div class="lock" id="lock">""", """<div class="modal" id="saveM"><form id="saveF"><b>⭐ Save clip</b><select id="saveL" aria-label="List"></select><input id="saveN" class="btn" placeholder="New list name" style="display:none"><textarea id="saveT" placeholder="Coaching note (what to see on this rep)"></textarea><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn" id="saveX">Cancel</button><button class="btn" style="border-color:var(--gold);color:var(--gold)">Save</button></div></form></div>
<div class="lock" id="lock">""")

# ---------- refs: a play is "gameid:index" so lists can mix games ----------
rep("""let GAME = null, LIST = [], FILTER = 'all', MODE = 'O';""", """let GAME = null, LIST = [], FILTER = 'all', MODE = 'O', ROOM = 'game', POSF = '';
const REF = (gid, i) => gid + ':' + i, UNREF = (r) => { const k = String(r).lastIndexOf(':'); return [String(r).slice(0, k), +String(r).slice(k + 1)]; };""")
rep("""$('plays').onclick = (e) => { const el = e.target.closest('.pl'); if (!el) return; selectPlay(+el.dataset.i, true); if (innerWidth <= 820) window.scrollTo({ top: 0, behavior: 'smooth' }); };""",
"""$('plays').onclick = (e) => { const x = e.target.closest('.x'); if (x) { e.stopPropagation(); delClip(x.dataset.r); return; } const el = e.target.closest('.pl'); if (!el) return; selectPlay(el.dataset.r, true); if (innerWidth <= 820) window.scrollTo({ top: 0, behavior: 'smooth' }); };""")
rep("""function selectPlay(i, autoplay) {
  CUR = i; const P = GAME.plays[i]; ST = buildPlay(GAME, P);""", """function selectPlay(ref, autoplay) {
  if (typeof ref === 'number') ref = REF(GAME.id, ref);
  const [gid, i] = UNREF(ref); if (CACHE[gid]) GAME = CACHE[gid]; CUR = ref; const P = GAME.plays[i]; ST = buildPlay(GAME, P); ST.ref = ref;""")
rep("""  [...$('plays').querySelectorAll('.pl')].forEach((el) => el.classList.toggle('on', +el.dataset.i === i));""",
    """  [...$('plays').querySelectorAll('.pl')].forEach((el) => el.classList.toggle('on', el.dataset.r === ref));""")
rep("""function nextPlay(d) { if (!LIST.length) return; const k = LIST.findIndex(([, i]) => i === CUR); const n = LIST[clamp(k + d, 0, LIST.length - 1)]; if (n && n[1] !== CUR) selectPlay(n[1], true); else AUTO = false; }""",
    """function nextPlay(d) { if (!LIST.length) return; const k = LIST.findIndex(([, r]) => r === CUR); const n = LIST[clamp(k + d, 0, LIST.length - 1)]; if (n && n[1] !== CUR) selectPlay(n[1], true); else AUTO = false; }""")
# spoiler keys use refs
rep("""const WATCHED = new Set(); const wkey = (i) => (GAME ? GAME.id : '') + ':' + i;""", """const WATCHED = new Set(); const wkey = (r) => String(r);""")
rep("""  const el = $('plays').querySelector(`.pl[data-i="${CUR}"]`); if (el && GAME) el.outerHTML = rowHtml(GAME, GAME.plays[CUR], CUR);""",
    """  const el = $('plays').querySelector(`.pl[data-r="${CUR}"]`); if (el && GAME) { const [gid, i] = UNREF(CUR); el.outerHTML = rowHtml(CACHE[gid] || GAME, (CACHE[gid] || GAME).plays[i], CUR); }""")
# row html: ref, note, delete in clip lists
rep("""function rowHtml(G, P, i) {
  const sp = NOSPOIL && !WATCHED.has(wkey(i));""", """function rowHtml(G, P, i) {
  if (typeof i === 'number') i = REF(G.id, i);
  const sp = NOSPOIL && !WATCHED.has(wkey(i)), clip = ROOM === 'lists' ? clipOf(i) : null;""")
rep("""  return `<div class="pl${CUR === i ? ' on' : ''}" data-i="${i}"><span class="s">${situation(G, P)}</span>""",
    """  return `<div class="pl${CUR === i ? ' on' : ''}" data-r="${i}"><span class="s">${clip ? `<span class="x" data-r="${i}" title="Remove from this list">✕</span>` : ''}${ROOM !== 'game' ? `<b>${abbr(G.teams[G.codes.indexOf(P.o)])}</b> ` : ''}${situation(G, P)}${P.pe ? ` · ${P.pe}` : ''}</span>""")
rep("""  return `<div class="pl${CUR === i ? ' on' : ''}" data-r="${i}">""", """  const nt = clip && clip.n ? `<span class="nt">📝 ${esc(clip.n)}</span>` : '';
  return `<div class="pl${CUR === i ? ' on' : ''}" data-r="${i}">""")
rep("""describe(G, P)}</span></div>`;
}
function renderList() {""", """describe(G, P)}</span>${nt}</div>`;
}
function renderList() {""")
# renderList: source by room + filter bar
rep("""function renderList() {
  if (!GAME) return;
  const G = GAME, TEAM = $('team').value; LIST = G.plays.map((P, i) => [P, i]).filter(([P]) => (G.teams[G.codes.indexOf(P.o)] === TEAM) === (MODE === 'O') && passes(P));
  let html = '', drive = null;
  for (const [P, i] of LIST) {
    const off = G.teams[G.codes.indexOf(P.o)];
    const key = off + '|' + P.dr;
    if (key !== drive) { drive = key; html += `<div class="dh">${MODE === 'D' ? TEAM + ' defense vs ' + off : off + ' possession'} · Q${P.q} ${P.c}</div>`; }
    html += rowHtml(G, P, i);
  }""", """function renderList() {
  const SRC = sourcePlays(); if (!SRC) return;
  fillFilters(SRC);
  LIST = SRC.filter(([P]) => passes(P) && fbarPass(P)).map(([P, r, G]) => [P, r, G]);
  let html = '', head = null;
  for (const [P, r, G] of LIST) {
    const off = G.teams[G.codes.indexOf(P.o)], def = G.teams[G.codes.indexOf(P.o) ^ 1];
    const key = ROOM === 'game' ? off + '|' + P.dr : G.id;
    if (key !== head) { head = key; html += ROOM === 'game' ? `<div class="dh">${MODE === 'D' ? $('team').value + ' defense vs ' + off : off + ' possession'} · Q${P.q} ${P.c}</div>` : `<div class="dh">${gameHead(G, MODE === 'O' ? off : def)}</div>`; }
    html += rowHtml(G, P, r);
  }
  if (ROOM !== 'game') html = `<div class="dh" style="position:static">${LIST.length} play${LIST.length === 1 ? '' : 's'}</div>` + html;""")
rep("""  $('plays').innerHTML = html || '<p style="color:#8e9ab8;padding:10px">No plays match.</p>';
}""", """  $('plays').innerHTML = html || `<p style="color:#8e9ab8;padding:10px">${ROOM === 'lists' ? 'No clips here yet. Watch a play and tap ⭐ Save.' : 'No plays match.'}</p>`;
  renderReport(SRC);
}""")
# openGame with refs
rep("""  GAME = await loadGame(id); renderList();
  const first = playIdx != null ? playIdx : (LIST.find(([P]) => MODE === 'D' ? (P.sk || P.it || (P.epa || 0) <= -1.5) : (P.epa || 0) >= 1.8) || LIST[0] || [])[1];
  if (first != null) selectPlay(first, false);
  try { history.replaceState(null, '', `#g=${id}&p=${CUR}${MODE === 'D' ? '&m=D' : ''}`); } catch (e) {}""", """  GAME = await loadGame(id); renderList();
  const first = playIdx != null ? REF(id, playIdx) : (LIST.find(([P]) => MODE === 'D' ? (P.sk || P.it || (P.epa || 0) <= -1.5) : (P.epa || 0) >= 1.8) || LIST[0] || [])[1];
  if (first != null) selectPlay(first, false);
  try { history.replaceState(null, '', `#g=${id}&p=${UNREF(CUR)[1]}${MODE === 'D' ? '&m=D' : ''}`); } catch (e) {}""")
rep("""  if (GAME) { renderList(); const f = LIST[0]; if (f) selectPlay(f[1], false); }""", """  if (GAME) { renderList(); const f = LIST[0]; if (f) selectPlay(f[1], false); }
  fillPos();""")
rep("""$('team').onchange = () => { fillGames($('team').value); openGame($('game').value); };""", """$('team').onchange = () => { fillGames($('team').value); if (ROOM === 'game') openGame($('game').value); else enterRoom(ROOM); };""")
# position highlight ring
rep("""  if (QUIZ.active && QUIZ.cands.includes(q)) {""", """  if (POSF && POSRX[POSF] && POSRX[POSF].test(q.lab || '') && (q.side === 'O') === POSO.includes(POSF)) { ctx.strokeStyle = '#3ee0ff'; ctx.lineWidth = Math.max(1.5, r * 0.22); ctx.beginPath(); ctx.ellipse(base[0], base[1], r * 1.9, r * 0.7, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (QUIZ.active && QUIZ.cands.includes(q)) {""")
# loop: position quiz + tendency test freezes, test advance
rep("""    if (QUIZ.on && MODE === 'D' && !QUIZ.done && T >= SNAP - 0.05) { T = SNAP - 0.05; startDQuiz(); }""",
    """    if (TEST.on && !TEST.asked && T >= SNAP - 0.3) { T = SNAP - 0.3; askTend(); }
    else if (QUIZ.on && QUIZ.pos && !QUIZ.done && !TEST.on && ST.qAt != null && T >= ST.qAt) { T = ST.qAt; startPQuiz(); }
    else if (QUIZ.on && !QUIZ.pos && MODE === 'D' && !QUIZ.done && T >= SNAP - 0.05) { T = SNAP - 0.05; startDQuiz(); }""")
rep("""    else if (QUIZ.on && MODE === 'O' && ST.isPass""", """    else if (QUIZ.on && !QUIZ.pos && !TEST.on && MODE === 'O' && ST.isPass""")
rep("""    if (T >= ST.T) { T = ST.T; PLAYING = false; setPlayBtn(); if (AUTO) setTimeout(() => nextPlay(1), 900); }""",
    """    if (T >= ST.T) { T = ST.T; PLAYING = false; setPlayBtn(); if (TEST.on && TEST.asked) setTimeout(nextTend, 1400); else if (AUTO) setTimeout(() => nextPlay(1), 900); }""")
# selectPlay: compute position-quiz freeze time; info gets the position note + clip note
rep("""  PLAYING = !!autoplay; setPlayBtn(); hideForQuiz();
}
// 🙈 no spoilers""", """  PLAYING = !!autoplay; setPlayBtn(); hideForQuiz();
}
function afterSelect() {
  if (!ST) return; const P = ST.P; ST.qAt = POSF ? qAtFor(POSF, P, ST) : null;
  const pn = POSF ? posNote(POSF, P) : '', cl = clipOf(CUR);
  if ((pn || (cl && cl.n)) && !hidden()) { const add = `${cl && cl.n ? `<div class="note" style="color:#ffd76a">📝 ${esc(cl.n)}</div>` : ''}${pn ? `<div class="note"><span class="ptag">${POSL[POSF]} focus:</span> ${pn}</div>` : ''}`; if (!spoilHidden()) $('info').insertAdjacentHTML('beforeend', add); if (ST.full) ST.full[1] += add; }
}
// 🙈 no spoilers""")
rep("""  [...$('plays').querySelectorAll('.pl')].forEach((el) => el.classList.toggle('on', el.dataset.r === ref));""",
    """  [...$('plays').querySelectorAll('.pl')].forEach((el) => el.classList.toggle('on', el.dataset.r === ref)); setTimeout(afterSelect, 0);""")
rep("""$('quizb').onclick = (e) => { QUIZ.on = !QUIZ.on;""", """$('quizb').onclick = (e) => { if (TEST.on) return; QUIZ.on = !QUIZ.on; QUIZ.pos = QUIZ.on && POSF ? POSF : ''; QUIZ.done = false;""")

# ---------- the new code ----------
NEW = r"""
// ======================================================================== rooms, filters, position focus, tests, clips (Dec 22)
const esc = (x) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const NEXT = __NEXT__;
const LS = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const pct = (x) => Math.round(x * 100) + '%';
function gameHead(G, t) { const o = G.teams[0] === t ? G.teams[1] : G.teams[0]; const d = new Date(G.date + 'T12:00:00'); let s = `${d.getMonth() + 1}/${d.getDate()} vs ${o}`; if (G.final && G.final[t] != null && G.final[o] != null) s += ` · ${G.final[t] > G.final[o] ? 'W' : G.final[t] < G.final[o] ? 'L' : 'T'} ${G.final[t]}-${G.final[o]}`; return s; }
const TCACHE = {};
async function loadTeam(t) { if (TCACHE[t]) return TCACHE[t]; const L = gamesFor(t); let n = 0; $('plays').innerHTML = `<p style="color:#8e9ab8;padding:10px">Loading ${L.length} games…</p>`; const out = []; for (const g of L) { out.push(await loadGame(g.id)); n++; if (n % 3 === 0) $('plays').innerHTML = `<p style="color:#8e9ab8;padding:10px">Loading games… ${n}/${L.length}</p>`; } return (TCACHE[t] = out); }
function whose() { return ROOM === 'scout' ? ($('opp').value === '__self' ? $('team').value : $('opp').value) : $('team').value; }
function sourcePlays() {
  const sideOk = (G, P, team) => (G.teams[G.codes.indexOf(P.o)] === team) === (MODE === 'O');
  if (ROOM === 'game') { if (!GAME) return null; const t = $('team').value; return GAME.plays.map((P, i) => [P, REF(GAME.id, i), GAME]).filter(([P]) => sideOk(GAME, P, t)); }
  if (ROOM === 'lists') { const L = clips()[$('list').value] || []; return L.map((c) => { const [gid, i] = UNREF(c.r); const G = CACHE[gid]; return G ? [G.plays[i], c.r, G] : null; }).filter(Boolean); }
  const t = whose(), GS = TCACHE[t]; if (!GS) return null;
  return GS.flatMap((G) => G.plays.map((P, i) => [P, REF(G.id, i), G]).filter(([P]) => sideOk(G, P, t)));
}
// situations, like a staff's cut-ups
const SITS = [['', 'All situations'], ['1d', '1st & 10'], ['2l', '2nd & long (7+)'], ['2s', '2nd & short/medium'], ['3s', '3rd & short (1-2)'], ['3m', '3rd & medium (3-6)'], ['3l', '3rd & long (7+)'], ['4d', '4th down'], ['rz', 'Red zone'], ['gl', 'Goal line (inside 5)'], ['2min', '2-minute (end of half)'], ['bu', 'Backed up (inside own 10)'], ['lead', 'Protecting a lead (4th qtr)'], ['trail', 'Trailing (4th qtr)']];
const clk = (c) => { const m = /^(\d+):(\d+)/.exec(c || ''); return m ? +m[1] * 60 + +m[2] : 900; };
function sitOk(k, P) {
  switch (k) {
    case '1d': return P.dn === 1 && P.ds >= 10; case '2l': return P.dn === 2 && P.ds >= 7; case '2s': return P.dn === 2 && P.ds < 7;
    case '3s': return P.dn === 3 && P.ds <= 2; case '3m': return P.dn === 3 && P.ds >= 3 && P.ds <= 6; case '3l': return P.dn === 3 && P.ds >= 7; case '4d': return P.dn === 4;
    case 'rz': return P.x0 >= 80; case 'gl': return P.x0 >= 95; case '2min': return (P.q === 2 || P.q === 4) && clk(P.c) <= 120; case 'bu': return P.x0 <= 10;
    case 'lead': return P.q >= 4 && (P.sd || 0) > 0; case 'trail': return P.q >= 4 && (P.sd || 0) < 0;
    default: return true;
  }
}
const COVOPTS = [['', 'All coverages'], ['0', 'Cover 0'], ['1', 'Cover 1'], ['2', 'Cover 2'], ['2M', '2-Man'], ['3', 'Cover 3'], ['4', 'Cover 4'], ['6', 'Cover 6'], ['bl', 'Blitzes'], ['rot', 'Disguised (rotated)']];
function fbarPass(P) {
  const s = $('fsit').value, pe = $('fpers').value, f = $('fform').value, c = $('fcov').value;
  if (s && !sitOk(s, P)) return false; if (pe && P.pe !== pe) return false; if (f && P.f !== f) return false;
  if (c === 'bl') return !!P.bl; if (c === 'rot') return !!(P.ms && P.mp && P.ms !== P.mp); if (c && covFam(P) !== c) return false;
  return true;
}
function opts(sel, L, keep) { const v = sel.value; sel.innerHTML = L.map(([k, l]) => `<option value="${esc(k)}">${esc(l)}</option>`).join(''); sel.value = keep && L.some(([k]) => k === v) ? v : ''; }
function fillFilters(SRC) {
  if (!$('fsit').options.length) { opts($('fsit'), SITS); opts($('fcov'), COVOPTS); }
  const cnt = (k) => { const C = {}; for (const [P] of SRC) if (P[k]) C[P[k]] = (C[P[k]] || 0) + 1; return Object.entries(C).sort((a, b) => b[1] - a[1]); };
  opts($('fpers'), [['', 'All personnel']].concat(cnt('pe').slice(0, 12).map(([k, n]) => [k, `${k} personnel (${n})`])), true);
  opts($('fform'), [['', 'All formations']].concat(cnt('f').slice(0, 25).map(([k, n]) => [k, `${k.toLowerCase()} (${n})`])), true);
}
['fsit', 'fpers', 'fform', 'fcov'].forEach((id) => { $(id).onchange = () => { renderList(); if (ROOM !== 'game' && LIST[0] && !LIST.some(([, r]) => r === CUR)) selectPlay(LIST[0][1], false); }; });
// ---------- rooms ----------
async function enterRoom(r) {
  ROOM = r; [...$('room').children].forEach((c) => c.classList.toggle('on', c.dataset.r === r));
  $('game').style.display = r === 'game' ? '' : 'none'; $('opp').style.display = r === 'scout' ? '' : 'none'; $('list').style.display = r === 'lists' ? '' : 'none';
  $('team').style.display = r === 'lists' ? 'none' : '';
  if (r === 'game') { $('report').innerHTML = ''; return openGame($('game').value); }
  if (r === 'scout') fillOpp();
  if (r === 'lists') { fillLists(); const L = clips()[$('list').value] || []; for (const c of L) await loadGame(UNREF(c.r)[0]); }
  else await loadTeam(whose());
  renderList(); if (LIST[0] && !LIST.some(([, x]) => x === CUR)) selectPlay(LIST[0][1], false);
}
$('room').onclick = (e) => { const b = e.target.closest('button'); if (b && b.dataset.r !== ROOM) { TEST.on = false; enterRoom(b.dataset.r); } };
function fillOpp() {
  const me = $('team').value, nx = NEXT[me], cur = $('opp').value;
  $('opp').innerHTML = `<option value="__self">🪞 Self-scout: ${esc(me)}</option>` + (nx ? `<option value="${esc(nx)}">🔎 Next opponent: ${esc(nx)}</option>` : '') + teams.filter((t) => t !== me).map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('');
  $('opp').value = cur && [...$('opp').options].some((o) => o.value === cur) ? cur : nx || '__self';
}
$('opp').onchange = () => enterRoom('scout');
$('list').onchange = () => enterRoom('lists');
// ---------- scouting report (tendencies) ----------
function famO(P) { if (P.rp === 'R') return /^(ML|MR|LG|RG|LT|RT)$/.test(P.poa || '') ? 'Run inside' : 'Run outside'; if (P.scr) return 'Screen'; if (P.pa) return 'Play action'; if (P.tt != null && P.tt < 2.3 && !P.sk) return 'Quick pass'; return 'Dropback'; }
const FAMO = ['Run inside', 'Run outside', 'Screen', 'Quick pass', 'Dropback', 'Play action'];
function tendRows(L) {
  const rows = [];
  for (const [k, lab] of SITS.slice(1, 11)) {
    const X = L.filter(([P]) => sitOk(k, P)); if (X.length < 6) continue;
    if (MODE === 'O') { const run = X.filter(([P]) => P.rp === 'R').length / X.length; const C = {}; X.forEach(([P]) => { const f = famO(P); C[f] = (C[f] || 0) + 1; }); const tp = Object.entries(C).sort((a, b) => b[1] - a[1])[0]; const pe = {}; X.forEach(([P]) => { if (P.pe) pe[P.pe] = (pe[P.pe] || 0) + 1; }); const tpe = Object.entries(pe).sort((a, b) => b[1] - a[1])[0];
      rows.push(`<tr><td>${lab}</td><td>${X.length}</td><td>${pct(run)}</td><td>${tp[0]} ${pct(tp[1] / X.length)}</td><td>${tpe ? tpe[0] : '—'}</td></tr>`); }
    else { const C = {}; let bl = 0, n = 0; X.forEach(([P]) => { if (P.rp !== 'P') return; n++; const f = covFam(P); if (f) C[f] = (C[f] || 0) + 1; if (P.bl) bl++; }); if (!n) continue; const tc = Object.entries(C).sort((a, b) => b[1] - a[1])[0];
      rows.push(`<tr><td>${lab}</td><td>${n}</td><td>${tc ? COVNAME[tc[0]] + ' ' + pct(tc[1] / n) : '—'}</td><td>${pct(bl / n)}</td></tr>`); }
  }
  return rows.join('');
}
function renderReport(SRC) {
  const R = $('report'); if (ROOM === 'game' || ROOM === 'lists' || !SRC) { R.innerHTML = ''; return; }
  const t = whose(), self = ROOM === 'scout' && $('opp').value === '__self';
  const head = MODE === 'O' ? '<tr><th>Situation</th><th>Plays</th><th>Run</th><th>Favorite</th><th>Pers.</th></tr>' : '<tr><th>Situation</th><th>Passes</th><th>Top coverage</th><th>Blitz</th></tr>';
  const T = LS.get('nniFilmTend', {})[t];
  R.innerHTML = `<div class="rep"><h4>${ROOM === 'scout' ? (self ? '🪞 What opponents see: ' : '🔎 Scouting report: ') : '✂️ Cut-ups: '}${esc(t)} ${MODE === 'O' ? 'offense' : 'defense'}</h4>${ROOM === 'scout' ? `<table>${head}${tendRows(SRC)}</table>` : '<div style="color:#8e9ab8">Every snap of the season in one reel. Use the filters to build a cut-up: a situation, a personnel group, a formation, a coverage.</div>'}
    <div class="act">${ROOM === 'scout' ? `<button class="btn" id="tendb">🧠 Tendency test (10)</button>` : ''}<button class="btn" id="autob">▶ Play the reel</button></div>
    ${T ? `<div style="color:#8e9ab8;margin-top:5px">Best tendency test on ${esc(t)}: ${T.s}/${T.n}${T.s / T.n >= 0.6 ? ' · counts toward your Dynasty game plan this week' : ''}</div>` : ''}</div>`;
  const tb = $('tendb'); if (tb) tb.onclick = startTend;
  $('autob').onclick = () => { AUTO = true; if (LIST[0]) selectPlay(LIST[0][1], true); };
}
// ---------- tendency test: "from this look, what's coming?" ----------
const TEST = { on: false, items: [], i: 0, s: 0, asked: false, ans: null };
function startTend() {
  if (LIST.length < 10) { alertQ('Need at least 10 plays in this cut-up. Clear a filter.'); return; }
  QUIZ.on = false; $('quizb').classList.remove('on');
  const pool = LIST.slice(); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  Object.assign(TEST, { on: true, items: pool.slice(0, 10).map((x) => x[1]), i: 0, s: 0, asked: false });
  if (CAM === 'qb' || CAM === 'safety') setCamMode('all22'); selectPlay(TEST.items[0], true);
}
function alertQ(t) { const z = $('quiz'); z.style.display = 'block'; z.innerHTML = `<div class="r">${t}</div>`; setTimeout(() => { z.style.display = 'none'; }, 2600); }
function tendencyOf(P, G) { // how often this team ran each family from the same personnel + formation in the same down bucket
  const L = sourcePlays() || [], b = (Q) => (Q.dn >= 3 ? (Q.ds >= 7 ? '3l' : '3s') : Q.dn === 2 && Q.ds >= 7 ? '2l' : 'e');
  const X = L.filter(([Q]) => Q.pe === P.pe && Q.f === P.f && b(Q) === b(P)); const C = {}; X.forEach(([Q]) => { const k = MODE === 'O' ? famO(Q) : covFam(Q) || '?'; C[k] = (C[k] || 0) + 1; });
  return { n: X.length, top: Object.entries(C).sort((a, b) => b[1] - a[1]).slice(0, 3) };
}
function askTend() {
  PLAYING = false; setPlayBtn(); TEST.asked = true; const P = ST.P, z = $('quiz'); z.style.display = 'block';
  const look = `${P.pe ? P.pe + ' personnel, ' : ''}${(P.f || '').toLowerCase()} · ${ORD[P.dn] || ''} & ${P.ds}`;
  let O, truth;
  if (MODE === 'O') { O = FAMO.map((x) => [x, x]); truth = famO(P); }
  else { truth = covFam(P) || ''; if (!truth || P.rp !== 'P') { O = [['Run', 'Run'], ['Pass', 'Pass']]; truth = P.rp === 'R' ? 'Run' : 'Pass'; } else O = ['0', '1', '2', '2M', '3', '4', '6'].map((x) => [x, COVNAME[x]]); }
  z.innerHTML = `<div class="q">Play ${TEST.i + 1} of ${TEST.items.length} · ${esc(look)}</div><div class="r" style="text-align:center">${MODE === 'O' ? 'What are they running?' : P.rp === 'P' && covFam(P) ? 'What coverage are they in?' : 'Run or pass?'}</div><div class="opts">${O.map(([v, l]) => `<button data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div>`;
  z.querySelectorAll('button').forEach((b) => b.onclick = () => {
    const ok = b.dataset.v === truth; if (ok) TEST.s++;
    const td = tendencyOf(P), lab = (k) => (MODE === 'O' ? k : COVNAME[k] || k);
    reveal(); z.innerHTML = `<div class="r">${ok ? '✅' : '❌'} <b>${esc(MODE === 'O' ? truth : COVNAME[truth] || truth)}</b>. ${td.n >= 4 ? `From this look in this down range they showed: ${td.top.map(([k, n]) => `${esc(lab(k))} ${pct(n / td.n)}`).join(', ')} (${td.n} snaps).` : 'Not enough snaps from this exact look to call it a tendency.'}<br><span style="color:#8e9ab8">${TEST.s}/${TEST.i + 1}</span></div>`;
    WATCHED.add(wkey(CUR)); PLAYING = true; setPlayBtn();
  });
}
function nextTend() {
  if (!TEST.on) return; TEST.i++; TEST.asked = false;
  if (TEST.i >= TEST.items.length) {
    TEST.on = false; const t = whose(), A = LS.get('nniFilmTend', {}), prev = A[t];
    if (!prev || TEST.s / TEST.items.length >= prev.s / prev.n || Date.now() - (prev.at || 0) > 7 * 864e5) A[t] = { s: TEST.s, n: TEST.items.length, at: Date.now(), side: MODE }; LS.set('nniFilmTend', A);
    const z = $('quiz'); z.style.display = 'block'; z.innerHTML = `<div class="r"><b>Tendency test: ${TEST.s}/${TEST.items.length}</b> on ${esc(t)}. ${TEST.s >= 6 ? 'Saved: in your private Dynasty this counts as film study for a game against them this week (up to +0.25).' : 'Watch the reel and try again: 6 of 10 makes it count in Dynasty.'}</div>`; setTimeout(() => { z.style.display = 'none'; }, 8000); renderList(); return;
  }
  selectPlay(TEST.items[TEST.i], true);
}
// ---------- position focus + position quizzes ----------
const POSO = ['QB', 'OL', 'WR', 'TE', 'RB'], POSD = ['DL', 'LB', 'CB', 'S'];
const POSL = { QB: 'QB', OL: 'O-line', WR: 'Receivers', TE: 'Tight ends', RB: 'Running backs', DL: 'D-line', LB: 'Linebackers', CB: 'Corners', S: 'Safeties' };
const POSRX = { QB: /^QB/, OL: /^(LT|LG|C|RG|RT|OL)$/, WR: /WR/, TE: /TE/, RB: /^(HB|FB|RB|TB|HB-?\w*)/, DL: DLAB, LB: /LB$|ILB|OLB|MLB|WLB|SLB|^LB/, CB: /CB/, S: /^(FS|SS|S|SSR|SSL|FSR|FSL)$/ };
const POSCAM = { QB: 'qb', OL: 'all22', WR: 'broadcast', TE: 'broadcast', RB: 'broadcast', DL: 'all22', LB: 'all22', CB: 'all22', S: 'safety' };
function fillPos() { const L = MODE === 'O' ? POSO : POSD; $('fpos').innerHTML = `<option value="">🎯 Position focus: whole unit</option>` + L.map((p) => `<option value="${p}"${POSF === p ? ' selected' : ''}>🎯 ${POSL[p]} room</option>`).join(''); if (!L.includes(POSF)) POSF = ''; }
$('fpos').onchange = () => { POSF = $('fpos').value; if (POSF) { setCamMode(POSCAM[POSF]); LABELS = 2; $('labels').textContent = 'Pos'; $('labels').classList.add('on'); } $('quizb').textContent = POSF ? `🧠 ${POSL[POSF]} quiz` : MODE === 'D' ? '🧠 Read the D' : '🎯 Guess the throw'; if (QUIZ.on) QUIZ.pos = POSF; if (CUR) selectPlay(CUR, false); };
const zoneOrGap = (rc) => (/ZONE/.test(rc || '') ? 'Zone' : /DRAW/.test(rc || '') ? 'Draw' : rc && rc !== 'UNDEFINED' ? 'Gap / man' : '');
const isMan = (P) => ['0', '1', '2M'].includes(covFam(P));
function qAtFor(pos, P, st) {
  const pre = SNAP - 0.05, early = SNAP + 0.35;
  if (pos === 'QB' || pos === 'OL' || pos === 'WR' || pos === 'TE') return pre;
  if (pos === 'RB') return P.rp === 'R' ? SNAP + 0.2 : pre;
  if (pos === 'DL' || pos === 'LB') return early;
  if (pos === 'CB' || pos === 'S') return st.isPass && st.tThrow ? Math.max(SNAP + 0.4, st.tThrow - 0.15) : early;
  return null;
}
function posQs(pos, P) {
  const Q = [], fam = covFam(P);
  const pick4 = (right, pool) => { const o = [right]; for (const x of pool.sort(() => Math.random() - 0.5)) if (o.length < 4 && !o.includes(x)) o.push(x); return o.sort(() => Math.random() - 0.5).map((x) => [x, x]); };
  if (pos === 'QB') { if (P.rp === 'P' && P.ms && P.mp) Q.push({ k: 'Shell', q: 'After the snap, will it be 1-high or 2-high?', opts: [['C', '1-high'], ['O', '2-high']], a: P.mp });
    if (P.rp === 'P' && P.ru && P.ru.length) { const n = P.ru.length; Q.push({ k: 'Pressure', q: 'How many are coming?', opts: [['4', '4 or fewer'], ['5', '5'], ['6', '6+']], a: n <= 4 ? '4' : n >= 6 ? '6' : '5' }); }
    if (P.rp === 'R' && P.box) Q.push({ k: 'Box', q: 'How many defenders in the box?', opts: [['6', '6 or fewer'], ['7', '7'], ['8', '8+']], a: P.box <= 6 ? '6' : P.box >= 8 ? '8' : '7' }); }
  if (pos === 'OL') { if (P.fr) Q.push({ k: 'Front', q: 'Which front is this?', opts: pick4(P.fr, FRONTS.slice()), a: P.fr });
    if (P.box) Q.push({ k: 'Box', q: 'Count the box.', opts: [['6', '6 or fewer'], ['7', '7'], ['8', '8+']], a: P.box <= 6 ? '6' : P.box >= 8 ? '8' : '7' });
    if (P.rp === 'P') Q.push({ k: 'Stunt', q: 'Is a stunt or game coming up front?', opts: [['y', 'Yes'], ['n', 'No']], a: P.stn ? 'y' : 'n' }); }
  if ((pos === 'WR' || pos === 'TE') && P.rp === 'P' && fam) { Q.push({ k: 'Man/zone', q: 'Man or zone? (it decides how you run your route)', opts: [['m', 'Man'], ['z', 'Zone']], a: isMan(P) ? 'm' : 'z' });
    Q.push({ k: 'Coverage', q: 'Which coverage?', opts: ['0', '1', '2', '3', '4', '6'].map((x) => [x, COVNAME[x]]), a: fam === '2M' ? '2' : fam }); }
  if (pos === 'RB') { if (P.rp === 'R' && runDir(P.poa)) Q.push({ k: 'Hole', q: 'Where does this one hit?', opts: ['Their left edge', 'Their left side', 'Up the middle', 'Their right side', 'Their right edge'].map((x) => [x, x]), a: runDir(P.poa) });
    if (P.rp === 'P') Q.push({ k: 'Blitz', q: 'Blitz coming? (you may have to pick it up)', opts: [['y', 'Yes'], ['n', 'No']], a: P.bl ? 'y' : 'n' }); }
  if (pos === 'DL' || pos === 'LB') { Q.push({ k: 'Run/pass', q: 'Read the line: run or pass?', opts: [['R', 'Run'], ['P', 'Pass']], a: P.rp === 'R' ? 'R' : 'P' });
    if (P.rp === 'R' && zoneOrGap(P.rc)) Q.push({ k: 'Scheme', q: 'Zone or gap scheme?', opts: [['Zone', 'Zone'], ['Gap / man', 'Gap / man (pullers, down blocks)'], ['Draw', 'Draw']], a: zoneOrGap(P.rc) });
    if (pos === 'LB' && P.rp === 'R' && runDir(P.poa)) Q.push({ k: 'Fit', q: 'Where is it going?', opts: ['Their left edge', 'Their left side', 'Up the middle', 'Their right side', 'Their right edge'].map((x) => [x, x]), a: runDir(P.poa) }); }
  if ((pos === 'CB' || pos === 'S')) { if (P.rp === 'P' && P.rtg) { const r = routeLabel(P.rtg); Q.push({ k: 'Route', q: 'The ball is coming out. What route is the target running?', opts: pick4(r, ['slant', 'out', 'curl', 'go', 'post', 'corner', 'dig', 'flat', 'comeback', 'screen', 'drag', 'seam']), a: r }); }
    else Q.push({ k: 'Run/pass', q: 'Run or pass?', opts: [['R', 'Run'], ['P', 'Pass']], a: P.rp === 'R' ? 'R' : 'P' });
    if (pos === 'S' && P.ms && P.mp) Q.push({ k: 'Shell', q: 'Did the shell rotate after the snap?', opts: [['y', 'Yes'], ['n', 'No']], a: P.ms !== P.mp ? 'y' : 'n' }); }
  return Q;
}
let FRONTS = [];
function startPQuiz() {
  PLAYING = false; setPlayBtn(); QUIZ.done = true; const P = ST.P, z = $('quiz');
  if (!FRONTS.length) { const C = {}; for (const G of Object.values(CACHE)) for (const Q of G.plays) if (Q.fr) C[Q.fr] = (C[Q.fr] || 0) + 1; FRONTS = Object.entries(C).sort((a, b) => b[1] - a[1]).slice(0, 10).map((x) => x[0]); }
  const qs = posQs(QUIZ.pos, P); if (!qs.length) { PLAYING = true; setPlayBtn(); return; }
  const SC = LS.get('filmPosQuiz', {}); const res = [];
  const ask = (i) => {
    if (i >= qs.length) { LS.set('filmPosQuiz', SC); const s = SC[QUIZ.pos]; reveal(); z.innerHTML = `<div class="r">${res.join('<br>')}<br><span style="color:#8e9ab8">${POSL[QUIZ.pos]} room: ${s.ok}/${s.n} all time</span></div>`; WATCHED.add(wkey(CUR)); setTimeout(() => { PLAYING = true; setPlayBtn(); }, 900); setTimeout(() => { if (!QUIZ.active) z.style.display = 'none'; }, 6500); return; }
    const Q = qs[i]; z.style.display = 'block';
    z.innerHTML = `<div class="q">${POSL[QUIZ.pos]} · ${esc(Q.q)}</div><div class="opts">${Q.opts.map(([v, l]) => `<button data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div>`;
    z.querySelectorAll('button').forEach((b) => b.onclick = () => { const ok = b.dataset.v === Q.a; const s = (SC[QUIZ.pos] = SC[QUIZ.pos] || { n: 0, ok: 0 }); s.n++; if (ok) s.ok++;
      res.push(`${ok ? '✅' : '❌'} <b>${Q.k}:</b> ${esc((Q.opts.find(([v]) => v === Q.a) || [])[1] || Q.a)}`); ask(i + 1); });
  };
  ask(0);
}
function posNote(pos, P) {
  const N = (side, num) => { if (!num) return ''; const t = side === 'O' ? ST.offTeam : ST.defTeam; const n = nm(GAME, side, t, num); return jn(num) + (n ? ' ' + n : ''); };
  switch (pos) {
    case 'QB': return P.rp === 'P' ? [P.tt != null ? `ball out in ${P.tt.toFixed(1)}s` : '', P.pres ? 'pressured' : 'clean pocket', P.ru ? `${P.ru.length} rushers${P.bl ? ' (blitz)' : ''}` : '', P.ms && P.mp ? `shell ${P.ms === 'O' ? '2-high' : '1-high'} → ${P.mp === 'O' ? '2-high' : '1-high'}` : ''].filter(Boolean).join(' · ') : `box of ${P.box || '?'}${P.rc ? ' · ' + P.rc.toLowerCase() : ''}`;
    case 'OL': return [P.fr ? `front: ${P.fr.toLowerCase()}` : '', P.box ? `${P.box} in the box` : '', P.stn ? 'stunt' : '', P.rp === 'P' ? (P.pres ? 'pressure allowed' : 'held up') : P.rc ? P.rc.toLowerCase() : ''].filter(Boolean).join(' · ');
    case 'WR': case 'TE': return P.rp === 'P' ? [covFam(P) ? COVNAME[covFam(P)] : '', isMan(P) ? 'man: win your matchup' : 'zone: find the window', P.prs && P.prs.length ? `press on ${P.prs.length}` : '', P.tg ? `target ${N('O', P.tg)} on a ${routeLabel(P.rtg)}` : ''].filter(Boolean).join(' · ') : 'run play: your block';
    case 'RB': return P.rp === 'R' ? [P.rc ? P.rc.toLowerCase() : '', runDir(P.poa) || '', P.box ? `${P.box} in the box` : ''].filter(Boolean).join(' · ') : [P.bl ? 'blitz: check protection' : 'no blitz', P.pres ? 'QB pressured' : ''].filter(Boolean).join(' · ');
    case 'DL': return P.rp === 'R' ? `${zoneOrGap(P.rc) || 'run'}${runDir(P.poa) ? ' · ' + runDir(P.poa).toLowerCase() : ''}` : [P.stn ? 'stunt called' : '', P.pres ? 'got pressure' : 'no pressure', P.sk ? 'sack' : ''].filter(Boolean).join(' · ');
    case 'LB': return P.rp === 'R' ? `${zoneOrGap(P.rc) || 'run'} · ${runDir(P.poa) || ''}${P.tk ? ' · tackle ' + N('D', P.tk) : ''}` : `${isMan(P) ? 'man' : 'zone'} drop · ${covFam(P) ? COVNAME[covFam(P)] : ''}${P.bl ? ' · blitz' : ''}`;
    case 'CB': case 'S': return P.rp === 'P' ? [covFam(P) ? COVNAME[covFam(P)] : '', P.rtg ? `target ran a ${routeLabel(P.rtg)}` : '', P.ms && P.mp && P.ms !== P.mp ? 'shell rotated' : ''].filter(Boolean).join(' · ') : `run fit${P.tk ? ' · tackle ' + N('D', P.tk) : ''}`;
  }
  return '';
}
// ---------- clips: playlists with notes ----------
const clips = () => LS.get('filmLists', { 'My clips': [] });
function clipOf(r) { if (!r) return null; const A = clips(); const L = ROOM === 'lists' ? A[$('list').value] || [] : Object.values(A).flat(); return L.find((c) => c.r === r) || null; }
function fillLists() { const A = clips(), v = $('list').value; $('list').innerHTML = Object.keys(A).map((k) => `<option value="${esc(k)}">⭐ ${esc(k)} (${A[k].length})</option>`).join(''); $('list').value = A[v] ? v : Object.keys(A)[0]; }
function delClip(r) { const A = clips(), k = $('list').value; A[k] = (A[k] || []).filter((c) => c.r !== r); LS.set('filmLists', A); fillLists(); renderList(); }
$('saveb').onclick = () => { if (!CUR) return; const A = clips(); $('saveL').innerHTML = Object.keys(A).map((k) => `<option>${esc(k)}</option>`).join('') + '<option value="__new">＋ New list…</option>'; $('saveN').style.display = 'none'; const c = clipOf(CUR); $('saveT').value = c ? c.n || '' : ''; $('saveM').style.display = 'flex'; };
$('saveL').onchange = () => { $('saveN').style.display = $('saveL').value === '__new' ? '' : 'none'; };
$('saveX').onclick = () => { $('saveM').style.display = 'none'; };
$('saveF').onsubmit = (e) => { e.preventDefault(); const A = clips(); let k = $('saveL').value; if (k === '__new') k = ($('saveN').value || '').trim() || 'New list'; const L = (A[k] = A[k] || []); const old = L.find((c) => c.r === CUR); if (old) old.n = $('saveT').value.trim(); else L.push({ r: CUR, n: $('saveT').value.trim(), at: Date.now() }); LS.set('filmLists', A); $('saveM').style.display = 'none'; alertQ(`⭐ Saved to “${esc(k)}”.`); if (ROOM === 'lists') { fillLists(); renderList(); } };
fillPos();
"""
rep("""window.FILM = {""", NEW + """window.FILM = { enterRoom, TEST, get ROOM() { return ROOM; }, get CUR() { return CUR; }, get POSF() { return POSF; }, """)
# 2-minute context in the situation line
rep("""  return `Q${P.q} ${P.c} · ${P.dn ? ORD[P.dn] + ' & ' + (P.x0 + P.ds >= 100 ? 'goal' : P.ds) : ''} at ${yl}`;""",
    """  const late = (P.q === 2 || P.q >= 4) && clk(P.c) <= 240 && P.sd != null;
  return `Q${P.q} ${P.c} · ${P.dn ? ORD[P.dn] + ' & ' + (P.x0 + P.ds >= 100 ? 'goal' : P.ds) : ''} at ${yl}${late ? ` · ${P.sd > 0 ? 'up ' + P.sd : P.sd < 0 ? 'down ' + -P.sd : 'tied'}, ${P.tmo || 0} TO left` : ''}`;""")
open('film_tpl.html', 'w', encoding='utf-8').write(s); print('rooms patched')
