/* 🏆 Dynasty mode for the No Name Index Game Sim.
   Coach one program season after season: play or quick-sim each game, the rest of the country sims in the
   background, weekly top 25, conference standings and title games, a 12-team playoff and bowls, injuries and a
   depth chart, an athletic director with goals and a hot seat, then an offseason with graduation, the NFL draft,
   the transfer portal, recruiting and player development. Saved on this device (localStorage).
   Needs window.__SIM__ (teams), window.__DYN__ (season schedule) and SimEngine. */
(() => {
  const D = window.__SIM__, Y = window.__DYN__, E = (typeof SimEngine !== 'undefined') ? SimEngine : window.SimEngine;
  if (!D || !Y || !E) return;
  const KEY = 'nni_dynasty_v1';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const R = Math.random, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const gauss = () => { let u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const phi = (x) => { const t = 1 / (1 + 0.2316419 * Math.abs(x)); const d = 0.3989423 * Math.exp(-x * x / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
  const pickOne = (a) => a[Math.floor(R() * a.length)];
  const NAT = D.nat;

  // ---- 2026 conference membership ----
  const CONF = {
    SEC: ['Alabama', 'Arkansas', 'Auburn', 'Florida', 'Georgia', 'Kentucky', 'LSU', 'Ole Miss', 'Miss. St.', 'Missouri', 'Oklahoma', 'S. Carolina', 'Tennessee', 'Texas', 'Texas A&M', 'Vanderbilt'],
    'Big Ten': ['Illinois', 'Indiana', 'Iowa', 'Maryland', 'Michigan', 'Michigan St.', 'Minnesota', 'Nebraska', 'Northwestern', 'Ohio St.', 'Oregon', 'Penn St.', 'Purdue', 'Rutgers', 'UCLA', 'USC', 'Washington', 'Wisconsin'],
    ACC: ['Boston Coll.', 'California', 'Clemson', 'Duke', 'Florida St.', 'Ga. Tech', 'Louisville', 'Miami', 'N. Carolina', 'NC St.', 'Pittsburgh', 'SMU', 'Stanford', 'Syracuse', 'Virginia', 'Va. Tech', 'Wake Forest'],
    'Big 12': ['Arizona', 'Arizona St.', 'Baylor', 'BYU', 'Cincinnati', 'Colorado', 'Houston', 'Iowa St.', 'Kansas', 'Kansas St.', 'Oklahoma St.', 'TCU', 'Texas Tech', 'UCF', 'Utah', 'W. Virginia'],
    'Pac-12': ['Boise St.', 'Colorado St.', 'Fresno St.', 'Oregon St.', 'San Diego St.', 'Texas St.', 'Utah St.', 'Wash. St.'],
    'Mountain West': ['Air Force', 'Hawaii', 'Nevada', 'New Mexico', 'San Jose St.', 'UNLV', 'Wyoming', 'N. Dakota St', 'N. Illinois', 'UTEP'],
    American: ['Army', 'Charlotte', 'ECU', 'FAU', 'Memphis', 'Navy', 'North Texas', 'Rice', 'USF', 'Temple', 'Tulane', 'Tulsa', 'UAB', 'UTSA'],
    'Sun Belt': ['App. St.', 'Arkansas St.', 'Coastal Caro.', 'Ga. Southern', 'Georgia St.', 'JMU', 'La. Tech', 'Louisiana', 'ULM', 'Marshall', 'ODU', 'S. Alabama', 'So. Miss', 'Troy'],
    MAC: ['Akron', 'Ball St.', 'BGSU', 'Buffalo', 'CMU', 'EMU', 'Kent St.', 'Miami-OH', 'Ohio', 'Toledo', 'WMU', 'UMass', 'Sac State'],
    'Conference USA': ['Delaware', 'FIU', 'Jax St.', 'Kennesaw', 'Liberty', 'MTSU', 'Missouri St.', 'N. Mex. St.', 'Sam Houston', 'WKU'],
    Independent: ['Notre Dame', 'UConn'],
  };
  const CONF_OF = {}; for (const [c, L] of Object.entries(CONF)) for (const t of L) CONF_OF[t] = c;
  const confOf = (t) => CONF_OF[t] || 'Independent';
  const P4 = new Set(['SEC', 'Big Ten', 'ACC', 'Big 12']);
  // ---- NIL budgets: The Athletic's estimates for 68 programs ($M per year, midpoint of each range); rough guesses for everyone else ----
  const G5_TOP = new Set(['Boise St.', 'Memphis', 'Liberty', 'JMU', 'Tulane', 'UNLV', 'USF', 'North Texas', 'Toledo', 'Navy', 'Army', 'Texas St.', 'App. St.']);
  const nilOf = (t) => (Y.nil && Y.nil[t] != null ? +Y.nil[t] : G5_TOP.has(t) ? 5 : 3);
  const ACAD = new Set(['Army', 'Navy', 'Air Force']), isAcad = (t) => ACAD.has(t); // service academies: no NIL, no revenue sharing
  const nilSrc = (t) => (Y.nil && Y.nil[t] != null ? 'estimate from The Athletic' : 'our rough estimate');
  // ---- real 2027 recruiting class (Rivals/On3 top 200): rank -> rating -> stars ----
  const realRating = (rk) => rk <= 5 ? 98 : rk <= 7 ? 96 : rk === 8 ? 95 : rk === 9 ? 94 : rk <= 16 ? 93 : rk <= 42 ? 92 : rk <= 76 ? 91 : 90;
  const realPos = (p) => ({ DL: 'DT', ATH: R() < 0.5 ? 'WR' : 'CB' })[p] || p;

  // ---- roster model ----
  const SLOTS = ['QB', 'RB', 'WR1', 'WR2', 'SLOT', 'TE', 'LT', 'LG', 'C', 'RG', 'RT', 'EDGE', 'DT', 'DT2', 'EDGE2', 'LB', 'LB2', 'CB1', 'CB2', 'NB', 'S', 'S2', 'K', 'P'];
  const GROUP = { QB: 'QB', RB: 'RB', WR1: 'WR', WR2: 'WR', SLOT: 'WR', TE: 'TE', LT: 'OT', RT: 'OT', LG: 'IOL', C: 'IOL', RG: 'IOL', EDGE: 'EDGE', EDGE2: 'EDGE', DT: 'DT', DT2: 'DT', LB: 'LB', LB2: 'LB', CB1: 'CB', CB2: 'CB', NB: 'CB', S: 'S', S2: 'S', K: 'K', P: 'P' };
  const GROUPS = ['QB', 'RB', 'WR', 'TE', 'OT', 'IOL', 'EDGE', 'DT', 'LB', 'CB', 'S', 'K', 'P'];
  const NEED = { QB: 4, RB: 6, WR: 12, TE: 6, OT: 9, IOL: 9, EDGE: 9, DT: 10, LB: 10, CB: 11, S: 9, K: 3, P: 3 }; // a realistic 101-man spread (roster limit 105)
  const ROSTER_MAX = 105, CLASS_LO = 20, CLASS_HI = 25;
  const FIELD = GROUPS.filter((g) => g !== 'K' && g !== 'P');
  const OFF_W = { QB: 3, RB: 1, WR1: 1, WR2: 1, SLOT: 0.8, TE: 0.8, LT: 0.9, RT: 0.8, LG: 0.7, C: 0.7, RG: 0.7 };
  const DEF_W = { EDGE: 1, EDGE2: 1, DT: 1, DT2: 1, LB: 1, LB2: 0.8, CB1: 1, CB2: 1, NB: 0.8, S: 0.9, S2: 0.9 };
  const CLS = ['', 'FR', 'SO', 'JR', 'SR'];
  const clsText = (p) => (p.rs ? 'RS ' : '') + CLS[p.cls] + (p.tr ? '/TR' : '');
  const classYr = () => S.year + 1; // recruits on the board in season N enroll in N+1: the class of N+1 (2027 in year one)
  const FIRST = ['Jalen', 'Marcus', 'Tyler', 'Caleb', 'Jordan', 'Isaiah', 'Ethan', 'Malik', 'Cole', 'Darius', 'Noah', 'Trey', 'Logan', 'Jaylen', 'Mason', 'Xavier', 'Brady', 'Elijah', 'Devin', 'Carter', 'Jamal', 'Owen', 'Zion', 'Reid', 'Cam', 'Tristan', 'Bryce', 'Kaden', 'Micah', 'Dante', 'Grant', 'Luke', 'Andre', 'Jace', 'Keon', 'Wyatt', 'Tobias', 'Quinn', 'Rashad', 'Hayden', 'Miles', 'Desmond', 'Colby', 'Nate', 'Jett', 'Silas', 'Roman', 'Tate', 'Amari', 'Beau'];
  const LAST = ['Walker', 'Brooks', 'Coleman', 'Hayes', 'Foster', 'Reed', 'Simmons', 'Porter', 'Bennett', 'Graham', 'Mitchell', 'Perry', 'Sanders', 'Price', 'Holloway', 'Dawson', 'Fletcher', 'Gaines', 'Whitaker', 'Moss', 'Lawson', 'Pruitt', 'McCall', 'Barrett', 'Ingram', 'Shaw', 'Benton', 'Crawford', 'Hollins', 'Vaughn', 'Tillman', 'Mercer', 'Stokes', 'Easley', 'Kirby', 'Langley', 'Odom', 'Rowe', 'Sutton', 'Thornton', 'Wade', 'Yates', 'Ashford', 'Briggs', 'Calloway', 'Dorsey', 'Everett', 'Farris', 'Garland', 'Hutchins'];
  const fakeName = () => pickOne(FIRST) + ' ' + pickOne(LAST);
  let nextId = 1;
  const teamBaseOvr = (rating) => clamp(74 + rating * 0.5, 58, 90);
  const bbBonus = (bb) => !bb ? 0 : bb <= 32 ? 11 : bb <= 100 ? 7 : bb <= 200 ? 4 : 2;
  const parseCls = (c) => { const s = String(c || 'SO'); const tr = /\/TR/.test(s); const rs = /RS/.test(s); const m = s.match(/FR|SO|JR|SR|GR/); const k = m ? m[0] : 'SO'; return { cls: k === 'GR' ? 4 : CLS.indexOf(k), rs: rs || k === 'GR', tr }; };
  // ---- jersey numbers that fit the position (college norms: linemen 50-79, receivers single digits/teens and 80s, DBs under 40, ...) ----
  const rng_ = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const NUMS = { // [usual, also seen]
    QB: [rng_(1, 19), [0]], RB: [rng_(0, 9).concat(rng_(20, 39)), rng_(10, 49)], WR: [rng_(0, 19).concat(rng_(80, 89)), []], TE: [rng_(80, 89), rng_(9, 19).concat(rng_(40, 49))],
    OT: [rng_(50, 79), []], IOL: [rng_(50, 79), []], EDGE: [rng_(1, 19).concat(rng_(90, 99)), rng_(40, 59)], DT: [rng_(90, 99).concat(rng_(50, 79)), rng_(1, 19)],
    LB: [rng_(1, 19).concat(rng_(30, 59)), rng_(20, 29)], CB: [rng_(0, 39), []], S: [rng_(0, 49), []], K: [rng_(10, 49), rng_(90, 99)], P: [rng_(10, 49), rng_(90, 99)],
  };
  const SIDE = (g) => (['QB', 'RB', 'WR', 'TE', 'OT', 'IOL'].includes(g) ? 'o' : ['K', 'P'].includes(g) ? 'k' : 'd');
  const numOk = (g, n) => { const L = NUMS[g]; return !L || (n !== '' && n != null && (L[0].includes(+n) || L[1].includes(+n)) && String(+n) === String(n)); };
  function numFor(g, taken) { // taken: Set of 'side|num' (and 'all|num' for retired numbers)
    const L = NUMS[g] || [rng_(1, 99), []], ok = (n) => !taken || (!taken.has(SIDE(g) + '|' + n) && !taken.has('all|' + n));
    for (const pool of [L[0], L[1], L[0].concat(L[1])]) { const free = pool.filter(ok); if (free.length) { const both = taken ? free.filter((n) => !taken.has((SIDE(g) === 'o' ? 'd' : 'o') + '|' + n)) : free; return String(pickOne(both.length && R() < 0.8 ? both : free)); } }
    return String(pickOne(L[0]));
  }
  function fixNums() { // real players from your original roster keep their real numbers; newcomers get a free number that fits
    if (!S || !S.roster) return;
    const taken = new Set(), keep = (p) => p.rl && !p.from && p.num !== '' && p.num != null;
    for (const r of S.retired || []) if (r.t === S.team && r.num) taken.add('all|' + +r.num);
    for (const p of S.roster) if (keep(p) && p.num !== '' && p.num != null) taken.add(SIDE(p.pos) + '|' + +p.num);
    for (const p of S.roster.filter((x) => !keep(x)).sort((a, b) => b.ovr - a.ovr)) {
      const k = SIDE(p.pos) + '|' + +p.num;
      if (numOk(p.pos, p.num) && !taken.has(k) && !taken.has('all|' + +p.num) && p.numPos === p.pos) { taken.add(k); continue; }
      if (numOk(p.pos, p.num) && !taken.has(k) && !taken.has('all|' + +p.num) && p.numPos == null) { p.numPos = p.pos; taken.add(k); continue; }
      p.num = numFor(p.pos, taken); p.numPos = p.pos; taken.add(SIDE(p.pos) + '|' + +p.num);
    }
  }
  function mkPlayer(n, pos, cls, ovr, extra) { const p = Object.assign({ id: nextId++, n, pos, cls, rs: false, tr: false, ovr: Math.round(clamp(ovr, 40, 99)), inj: 0, injNote: '', bb: 0, num: numFor(pos), stars: 0 }, extra || {}); if (p.num === undefined || p.num === '') p.num = numFor(pos); genExtra(p); return p; }
  // real 2026 rosters for every FBS team (name, position, class, jersey, height, weight; depth-chart role; NFL big board rank)
  const RR = Y.rosters || {};
  // private build only: PFF season grades (window.__DYNPFF__) set ratings for players with real snaps
  const pffOf = (team, g, num) => { const P = window.__DYNPFF__; if (!P || !P[team] || num === '' || num == null) return null; return P[team][(['QB', 'RB', 'WR', 'TE', 'OT', 'IOL'].includes(g) ? 'O' : 'D') + '|' + num] || null; };
  function pffOvr([grade, snaps], fallback, base, bb) { const w = Math.min(1, snaps / 300); return w * (base + (grade - 68) * 0.35 + 0.5 + bbBonus(bb) / 2 + gauss()) + (1 - w) * fallback; }
  function realRoster(team, rt) {
    const T = D.teams[team], base = teamBaseOvr(rt ?? T.rating), out = [];
    if (RR[team]) {
      const age = S ? S.year - Y.year : 0;
      for (const [n, g, cls0, num, h, w, role, bb, tr] of RR[team]) {
        const cls = cls0 + age; if (cls > 4) continue;
        let ovr = base + (({ S: 2, R: -1, B: -4 })[role] ?? (-11 + cls * 1.5)) + gauss() * 1.5 + bbBonus(bb) + (age && role ? cls - cls0 : 0) + (tr || 0) * 2.5;
        const pf = pffOf(team, g, num); if (pf) ovr = pffOvr(pf, ovr, base, bb);
        out.push(mkPlayer(n, g, cls, ovr, Object.assign({ rs: cls >= 2 && R() < 0.3, bb: bb || 0, num: String(num || ''), h, w, rl: 1 }, pf ? { pff: pf[0], pffSnaps: pf[1] } : {})));
      }
      return fillRoster(out, base);
    }
    const ro = T.roster || {};
    for (const s of SLOTS) {
      const st = ro[s];
      const add = (p, isStarter) => { const c = parseCls(p.c); out.push(mkPlayer(p.n, GROUP[s], c.cls, base + (isStarter ? 2 : -5) + gauss() * 3 + bbBonus(+p.bb), { rs: c.rs, tr: c.tr, bb: +p.bb || 0, num: p.num || '', rl: 1 })); };
      if (st) { add(st, true); if (st.b) add(st.b, false); }
    }
    return fillRoster(out, base);
  }
  function fakeRoster(rating) { return fillRoster([], teamBaseOvr(rating)); }
  function fillRoster(list, base, fresh) { // top up every position group to its target size with fictional players (never past 105)
    for (const g of GROUPS) {
      let have = list.filter((p) => p.pos === g).length;
      while (have < NEED[g] && list.length < ROSTER_MAX) { const cls = fresh ? 1 : 1 + Math.floor(R() * 4); list.push(mkPlayer(fakeName(), g, cls, base - 9 + cls * 2 + gauss() * 4, { rs: !fresh && R() < 0.3, fresh: fresh ? 1 : 0 })); have++; }
    }
    return list;
  }

  // ---- state ----
  let S = null;
  // ---- save slots: several dynasties on one device, each saved on its own ----
  const IDX = 'nni_dyn_slots';
  let curId = null, saveOk = true;
  function slots() { try { return JSON.parse(localStorage.getItem(IDX) || '[]'); } catch (e) { return []; } }
  function setSlots(L) { try { localStorage.setItem(IDX, JSON.stringify(L)); } catch (e) {} }
  function slotMeta() { const T = S.teams && S.teams[S.team]; return { id: curId, team: S.team, coach: S.coach, year: S.year, step: S.phase === 'offseason' ? 'Offseason' : S.phase === 'review' ? 'Season review' : stepLabel(), rec: T ? `${T.w}-${T.l}` : '', career: S.career ? `${S.career.w}-${S.career.l}` : '', titles: S.career ? S.career.titles : 0, upd: Date.now() }; }
  function save() { try { fixNums(); } catch (e) {}
    if (!S) return false; if (!curId) curId = Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
    try { localStorage.setItem(KEY + ':' + curId, JSON.stringify(S)); saveOk = true; } catch (e) { saveOk = false; return false; }
    const L = slots().filter((x) => x.id !== curId); L.unshift(slotMeta()); setSlots(L); return true;
  }
  function loadSlot(id) { try { const x = localStorage.getItem(KEY + ':' + id); return x ? JSON.parse(x) : null; } catch (e) { return null; } }
  function deleteSlot(id) { try { localStorage.removeItem(KEY + ':' + id); } catch (e) {} setSlots(slots().filter((x) => x.id !== id)); if (curId === id) { curId = null; S = null; } }
  function migrateOld() { // the single save from before slots existed becomes slot one
    try { const old = localStorage.getItem(KEY); if (!old) return; const st = JSON.parse(old); localStorage.removeItem(KEY); const keep = S; S = st; curId = null; save(); S = keep; curId = null; } catch (e) {}
  }
  function openSlot(id) { const st = loadSlot(id); if (!st) return false; S = st; if (S.year > Y.year && S.phase === 'regular' && S.schedV !== 2 && !S.sched.some((wk) => wk.some((g) => g.res))) { S.sched = SCHED.season(S.year); S.schedV = 2; markConf(); } curId = id; nextId = Math.max(1, S.nextId || 0, ...S.roster.map((p) => p.id + 1)); tab = 'home'; view = null; offTab = 'off'; return true; }
  function backup(id) {
    const st = id === curId && S ? S : loadSlot(id); if (!st) return;
    const blob = new Blob([JSON.stringify({ nniDynasty: 1, saved: new Date().toISOString(), state: st })], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `dynasty-${String(st.team).replace(/[^A-Za-z0-9]+/g, '-')}-${st.year}.json`; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function restore(file, done) {
    const fr = new FileReader();
    fr.onload = () => { try { const j = JSON.parse(fr.result), st = j.state || j; if (!st || !st.team || !st.roster || !st.teams) throw new Error('bad'); S = st; curId = null; nextId = Math.max(1, S.nextId || 0, ...S.roster.map((p) => p.id + 1)); tab = 'home'; view = null; offTab = 'off'; done(save() ? '' : 'Loaded, but this device is out of storage space: delete an old dynasty to keep it.'); } catch (e) { done('That file isn\'t a dynasty backup.'); } };
    fr.readAsText(file);
  }
  const TM = (t) => S.teams[t];
  const isFbs = (t) => !!(S && S.teams[t]);

  function newDynasty(team, coach) {
    nextId = 1;
    const teams = {};
    for (const [n, t] of Object.entries(D.teams)) teams[n] = { off: t.off, def: t.def, base: t.rating, r: t.rating, w: 0, l: 0, cw: 0, cl: 0, pf: 0, pa: 0, color: t.color };
    S = { v: 1, coach: coach || 'Coach', team, year: 2026, startYear: 2026, teams, roster: realRoster(team), order: {}, wi: 0, phase: 'regular', sched: buildSeason(false),
      post: null, news: [], hist: [], career: { w: 0, l: 0, titles: 0, conf: 0, playoffs: 0 }, ad: null, offseason: null, nextId: 0 };
    syncAll(); initTac(); S.inbox = []; autoDepth(); S.base = rosterAvgs(); initProg(); setGoals(); initRec(); initAw(); initContract(); S.nextId = nextId; welcomeMail();
    S.news.unshift(`🧢 ${S.coach} takes over at ${team} for the ${S.year} season${hcOf(team) ? `, replacing ${hcOf(team)}` : ''}.`);
    save();
  }
  /*SCHED*/
  // Future regular seasons (2027 on), built the way conferences actually schedule:
  // - protected rivals every year (venue alternates), the rest of the league rotates year to year
  // - annual non-conference rivalries stay (Clemson-South Carolina, Florida-Florida St., Iowa-Iowa St., ...)
  // - power-conference teams host their Group of 5 and FCS opponents (buy games: no return trip)
  // - power-vs-power and G5-vs-G5 non-conference games are two-year home-and-home series
  // - each team keeps its 2026 rhythm: same number of conference games, bye weeks and rivalry week
  function makeScheduler(Y, CONF) {
    const CONF_OF = {}; for (const [c, L] of Object.entries(CONF)) for (const t of L) CONF_OF[t] = c;
    const cf = (t) => CONF_OF[t] || null, fbs = (t) => !!CONF_OF[t];
    const P4C = new Set(['SEC', 'Big Ten', 'ACC', 'Big 12']), tier = (t) => (P4C.has(cf(t)) || t === 'Notre Dame' ? 'P4' : 'G5');
    const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
    const PROT = ('Alabama|Auburn;Alabama|Tennessee;Alabama|LSU;Georgia|Florida;Georgia|Auburn;Georgia|S. Carolina;Ole Miss|Miss. St.;LSU|Texas A&M;LSU|Ole Miss;Texas|Oklahoma;Texas|Texas A&M;Arkansas|Missouri;Arkansas|Texas;Kentucky|Tennessee;Tennessee|Vanderbilt;Kentucky|Vanderbilt;S. Carolina|Kentucky;Missouri|Oklahoma;Auburn|Vanderbilt;'
      + 'Illinois|Northwestern;Illinois|Purdue;Indiana|Purdue;Iowa|Minnesota;Iowa|Nebraska;Iowa|Wisconsin;Maryland|Rutgers;Michigan|Michigan St.;Michigan|Ohio St.;Minnesota|Wisconsin;Oregon|Washington;UCLA|USC;'
      + 'Kansas|Kansas St.;Arizona|Arizona St.;BYU|Utah;Baylor|TCU;Iowa St.|Kansas St.;TCU|Texas Tech;'
      + 'Miami|Florida St.;N. Carolina|NC St.;N. Carolina|Duke;Virginia|Va. Tech;California|Stanford;Clemson|Florida St.;Clemson|Ga. Tech;Pittsburgh|Syracuse;Boston Coll.|Syracuse;Duke|Wake Forest;NC St.|Wake Forest;'
      + 'Nevada|UNLV;Hawaii|San Jose St.;Miami-OH|Ohio;BGSU|Toledo;CMU|WMU;CMU|EMU;Akron|Kent St.;WKU|MTSU;Georgia St.|Ga. Southern;App. St.|Ga. Southern;Louisiana|ULM;Troy|S. Alabama;Marshall|ODU;JMU|ODU;Tulane|Memphis;Memphis|UAB;Charlotte|ECU;USF|FAU;'
      + 'Clemson|S. Carolina;Florida|Florida St.;Georgia|Ga. Tech;Kentucky|Louisville;Iowa|Iowa St.;Notre Dame|Navy;Notre Dame|Stanford;Army|Air Force;Navy|Air Force;Cincinnati|Miami-OH;New Mexico|N. Mex. St.;Wash. St.|Washington;Wyoming|Colorado St.')
      .split(';').map((p) => p.split('|'));
    // ---- the 2026 template ----
    const base = [], wk26 = {}, weeksOf = {}, confWk = {}, ncSlots = {}, fcsPool = new Set(), nW = Y.weeks.length;
    const isConf = (a, b) => fbs(a) && fbs(b) && cf(a) === cf(b) && cf(a) !== 'Independent';
    Y.weeks.forEach((wk, w) => wk.forEach(([a, h, n]) => {
      base.push({ a, h, n: !!n, w }); wk26[key(a, h)] = { a, h, n: !!n, w };
      for (const t of [a, h]) { (weeksOf[t] = weeksOf[t] || new Set()).add(w); if (!fbs(t)) fcsPool.add(t); }
      if (isConf(a, h)) for (const t of [a, h]) (confWk[t] = confWk[t] || new Set()).add(w);
    }));
    const protSet = new Set(), protGames = [];
    for (const [a, b] of PROT) { const g = wk26[key(a, b)]; if (g && !protSet.has(key(a, b))) { protSet.add(key(a, b)); protGames.push(g); } }
    const confN = {}; // games per team, from the 2026 league schedule (most common count)
    for (const [c, L] of Object.entries(CONF)) { if (c === 'Independent') continue; const cnt = {}; for (const t of L) { const k = (confWk[t] || new Set()).size; cnt[k] = (cnt[k] || 0) + 1; } confN[c] = +Object.entries(cnt).sort((x, y) => y[1] - x[1] || y[0] - x[0])[0][0]; }
    // non-conference slots: what kind of game each team had in each non-conference week of 2026
    for (const g of base) {
      if (isConf(g.a, g.h) || protSet.has(key(g.a, g.h))) continue;
      const add = (t, kind, home) => { if (fbs(t)) (ncSlots[t] = ncSlots[t] || []).push({ kind, home, w: g.w, n: g.n }); };
      if (!fbs(g.a) || !fbs(g.h)) { add(fbs(g.a) ? g.a : g.h, 'fcs', true); continue; }
      const ta = tier(g.a), th = tier(g.h);
      if (ta !== th) { const p = ta === 'P4' ? g.a : g.h, o = p === g.a ? g.h : g.a; add(p, 'buyH', true); add(o, 'buyR', false); }
      else if (g.n) { add(g.a, 'neut' + ta, false); add(g.h, 'neut' + ta, false); }
      else { add(g.a, 'ser' + ta, false); add(g.h, 'ser' + ta, true); }
    }
    // ---- helpers ----
    function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
    const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // round-robin rotation for one league in one year
    const LG = {}, conf26 = {};
    for (const g of base) if (isConf(g.a, g.h) && !protSet.has(key(g.a, g.h))) (conf26[cf(g.a)] = conf26[cf(g.a)] || []).push({ a: g.a, h: g.h });
    function leagueGames(c, y) {
      if (y <= 0) return conf26[c] || [];
      if (LG[c + y]) return LG[c + y];
      const prev = [leagueGames(c, y - 1), y >= 2 ? leagueGames(c, y - 2) : []], recent = new Map();
      prev.forEach((L2, i) => { for (const g of L2) if (!recent.has(key(g.a, g.h))) recent.set(key(g.a, g.h), { h: g.h, ago: i + 1 }); });
      const L = CONF[c].slice(), N = L.length, r = rng(hash(c + y)), need = {}; for (const t of L) need[t] = (confWk[t] || new Set()).size || confN[c];
      const cnt = {}; for (const t of L) cnt[t] = 0;
      const used = new Set(), out = [];
      for (const g of protGames) if (cf(g.a) === c && cf(g.h) === c) { used.add(key(g.a, g.h)); cnt[g.a]++; cnt[g.h]++; }
      const ring = N % 2 ? L.concat([null]) : L, M = ring.length, rounds = [];
      for (let k = 0; k < M - 1; k++) { const rr = []; for (let i = 0; i < M / 2; i++) { const p = ring[(k + i) % (M - 1)], q = i === 0 ? ring[M - 1] : ring[(k + M - 1 - i) % (M - 1)]; if (p && q) rr.push([p, q]); } rounds.push(rr); }
      const nProt = protGames.filter((g) => cf(g.a) === c && cf(g.h) === c).length, start = (y * Math.max(1, Math.round(confN[c] - 2 * nProt / N)) + Math.floor(r() * 2)) % rounds.length;
      const add = (p, q) => { used.add(key(p, q)); cnt[p]++; cnt[q]++; out.push([p, q]); };
      for (const pass of [2, 1, 0]) for (let k = 0; k < rounds.length; k++) for (const [p, q] of rounds[(start + k) % rounds.length]) { const rc = recent.get(key(p, q)); if (rc && rc.ago <= pass) continue; if (!used.has(key(p, q)) && cnt[p] < need[p] && cnt[q] < need[q]) add(p, q); }
      for (let guard = 0; guard < 200; guard++) { // fill anyone still short, swapping out a game if we have to
        const short = shuffle(L.filter((t) => cnt[t] < need[t]), r); if (!short.length) break;
        const p = short[0], q = short.find((t) => t !== p && !used.has(key(p, t)));
        if (q) { add(p, q); continue; }
        const q2 = short.find((t) => t !== p) || null; let done = false;
        for (let i = 0; i < out.length && !done; i++) {
          const [x, z] = out[i]; if ([x, z].includes(p) || [x, z].includes(q2)) continue;
          for (const [u, v] of [[x, z], [z, x]]) {
            if (used.has(key(p, u))) continue;
            if (q2 && used.has(key(q2, v))) continue;
            if (!q2 && cnt[p] + 2 > need[p]) continue;
            if (!q2 && used.has(key(p, v))) continue;
            out.splice(i, 1); used.delete(key(x, z)); cnt[x]--; cnt[z]--;
            add(p, u); if (q2) add(q2, v); else add(p, v); done = true; break;
          }
        }
        if (!done) break;
      }
      // venues: balance home games, ties broken by the year
      const home = {}; for (const t of L) home[t] = 0;
      for (const g of protGames) if (cf(g.a) === c && cf(g.h) === c && !g.n) home[y % 2 ? g.a : g.h]++;
      return (LG[c + y] = shuffle(out, r).map(([p, q]) => { if (key(p, q) === key('Army', 'Navy')) return { a: y % 2 ? 'Army' : 'Navy', h: y % 2 ? 'Navy' : 'Army', n: true, conf: true }; const rc = recent.get(key(p, q)); const ph = rc ? rc.h !== p : home[p] < home[q] || (home[p] === home[q] && (hash(key(p, q) + y) & 1)); const h = ph ? p : q; home[h]++; return { a: h === p ? q : p, h, n: false, conf: true }; }));
    }
    function pairSlots(slots, r, used, cross) { // pair slot holders from different conferences
      shuffle(slots, r); const out = [], left = [];
      while (slots.length) {
        const s = slots.shift(); const j = slots.findIndex((o) => o.t !== s.t && cf(o.t) !== cf(s.t) && !used.has(key(o.t, s.t)));
        if (j < 0) { left.push(s); continue; } const o = slots.splice(j, 1)[0]; used.add(key(s.t, o.t)); out.push([s, o]);
      }
      return { out, left };
    }
    const cache = {};
    function season(year) {
      if (cache[year]) return cache[year].W.map((wk) => wk.map((g) => ({ a: g.a, h: g.h, n: !!g.n, res: null })));
      const y = year - Y.year, r = rng(hash('season' + year)), games = [], used = new Set();
      const push = (g, pref) => { used.add(key(g.a, g.h)); games.push(Object.assign(g, { pref })); };
      for (const g of protGames) { const fl = y % 2 && !g.n; push({ a: fl ? g.h : g.a, h: fl ? g.a : g.h, n: g.n, pin: true, conf: isConf(g.a, g.h) }, [g.w]); }
      for (const c of Object.keys(confN)) for (const g0 of leagueGames(c, y)) { const g = Object.assign({}, g0); if (used.has(key(g.a, g.h))) continue; const ca = confWk[g.a] || new Set(), ch = confWk[g.h] || new Set(); push(g, [...ca].filter((w) => ch.has(w)).concat([...ca, ...ch])); }
      const pool = {}; for (const [t, L] of Object.entries(ncSlots)) for (const s of L) (pool[s.kind] = pool[s.kind] || []).push(Object.assign({ t }, s));
      // home-and-home series: year 1 of a block keeps the 2026 venue pattern, year 2 is the return trip
      const blk = Math.floor(y / 2), ret = y % 2 === 1;
      for (const T of ['P4', 'G5']) {
        const S = (pool['ser' + T] || []).slice(); let pairs;
        if (blk === 0) { pairs = []; for (const g of base) { if (isConf(g.a, g.h) || protSet.has(key(g.a, g.h)) || g.n || !fbs(g.a) || !fbs(g.h) || tier(g.a) !== T || tier(g.h) !== T) continue; pairs.push([{ t: g.a, w: g.w }, { t: g.h, w: g.w }]); } }
        else pairs = pairSlots(S.map((s) => Object.assign({}, s)), rng(hash('series' + T + blk)), new Set(protSet)).out;
        for (let [p, q] of pairs) { if (ret) [p, q] = [q, p]; if (used.has(key(p.t, q.t))) continue; push({ a: p.t, h: q.t, n: false }, [q.w, p.w]); }
      }
      for (const T of ['P4', 'G5']) { const { out } = pairSlots((pool['neut' + T] || []).slice(), r, used); for (const [p, q] of out) push({ a: p.t, h: q.t, n: true }, [p.w, q.w]); }
      // buy games: the power team always hosts
      const H = shuffle((pool.buyH || []).slice(), r), A = shuffle((pool.buyR || []).slice(), r), extra = [];
      for (const s of H) { const j = A.findIndex((o) => !used.has(key(o.t, s.t)) && o.t !== s.t); if (j < 0) { extra.push(s); continue; } const o = A.splice(j, 1)[0]; push({ a: o.t, h: s.t, n: false }, [s.w, o.w]); }
      // FCS guests, then top up anyone short of his 2026 game count (power teams host a G5 team if one is free, otherwise an FCS team)
      const fcs = shuffle([...fcsPool], r); let fi = 0;
      for (const s of (pool.fcs || [])) push({ a: fcs[fi++ % fcs.length], h: s.t, n: false }, [s.w]);
      const n26 = {}, nNow = {}; for (const g of base) for (const t of [g.a, g.h]) n26[t] = (n26[t] || 0) + 1;
      for (const g of games) for (const t of [g.a, g.h]) nNow[t] = (nNow[t] || 0) + 1;
      const short = (t) => fbs(t) && (nNow[t] || 0) < (n26[t] || 0), slotW = (t) => ((ncSlots[t] || [])[0] || { w: 0 }).w;
      const hosts = shuffle(Object.keys(CONF_OF).filter(short), r);
      for (const t of hosts) while (short(t)) {
        const o = tier(t) === 'P4' ? hosts.find((x) => x !== t && short(x) && tier(x) === 'G5' && cf(x) !== cf(t) && !used.has(key(x, t))) : hosts.find((x) => x !== t && short(x) && cf(x) !== cf(t) && !used.has(key(x, t)) && tier(x) === 'G5');
        if (o && !(tier(t) === 'G5' && tier(o) === 'P4')) { push({ a: o, h: t, n: false }, [slotW(t), slotW(o)]); nNow[t]++; nNow[o]++; }
        else { push({ a: fcs[fi++ % fcs.length], h: t, n: false }, [slotW(t)]); nNow[t]++; }
      }
      { // even out home games: flip rotating league games from teams with too many home dates to teams with too few
        const hc = {}; for (const g of games) if (!g.n) hc[g.h] = (hc[g.h] || 0) + 1;
        for (let pass = 0; pass < 3; pass++) for (const g of games) { if (!g.conf || g.pin || g.n) continue; const hh = hc[g.h] || 0, ha = hc[g.a] || 0; if (hh - ha >= 2) { hc[g.h]--; hc[g.a] = ha + 1; [g.a, g.h] = [g.h, g.a]; } }
      }
      // ---- weeks: each team plays at most once a week ----
      let best = null;
      const played = (t, w) => (weeksOf[t] || new Set()).has(w);
      const cost = (g, w) => { let c = (played(g.a, w) ? 0 : 0.6) + (played(g.h, w) ? 0 : 0.6) + (g.pref.includes(w) ? 0 : 0.4) + (g.pref[0] === w ? -0.3 : 0);
        if (g.conf) c += ((confWk[g.a] || new Set()).has(w) ? 0 : 1) + ((confWk[g.h] || new Set()).has(w) ? 0 : 1) + (w <= 1 ? 4 : w === 2 ? 1 : 0); else c += w >= nW - 1 ? 3 : 0, c += ((confWk[g.a] || new Set()).has(w) ? 0.8 : 0) + ((confWk[g.h] || new Set()).has(w) ? 0.8 : 0); return c; };
      for (let tr = 0; tr < 30; tr++) {
        const busy = {}, rr = rng(hash('wk' + year + tr)), W = new Array(nW).fill(0).map(() => []), miss = []; let pen = 0;
        const free = (t, w) => !(busy[t] && busy[t].has(w)), take = (g, w) => { for (const t of [g.a, g.h]) (busy[t] = busy[t] || new Set()).add(w); W[w].push(g); g.wk = w; };
        const order = games.map((g, i) => [g, i < protGames.length ? 0 : g.conf ? 1 + rr() : 2 + rr() * 0.5]).sort((x, y2) => x[1] - y2[1]).map((x) => x[0]);
        for (const g of order) {
          const cand = [...Array(nW).keys()].filter((x) => free(g.a, x) && free(g.h, x)).map((x) => [x, cost(g, x) + rr() * 0.2]).sort((p, q) => p[1] - q[1]);
          let w = cand.length ? cand[0][0] : null;
          if (w == null || cand[0][1] > 2) { // try moving one blocking game to make room in a better week
            for (const x of [...Array(nW).keys()].sort((p, q) => cost(g, p) - cost(g, q))) {
              if (w != null && cost(g, x) >= cand[0][1] - 0.5) break;
              const blk2 = W[x].filter((o) => o.a === g.a || o.h === g.a || o.a === g.h || o.h === g.h);
              if (blk2.length !== 1 || blk2[0].pin) continue;
              const o = blk2[0], z = [...Array(nW).keys()].filter((v) => v !== x && free(o.a, v) && free(o.h, v)).sort((p, q) => cost(o, p) - cost(o, q))[0];
              if (z == null || cost(o, z) - cost(o, x) + cost(g, x) >= (w == null ? 99 : cand[0][1])) continue;
              W[x].splice(W[x].indexOf(o), 1); for (const t of [o.a, o.h]) busy[t].delete(x); take(o, z); w = x; break;
            }
          }
          if (w == null) { miss.push(g); pen += 100; } else { pen += cost(g, w); take(g, w); }
        }
        if (!best || pen < best.pen) best = { W, miss, pen };
      }
      cache[year] = best; return best.W.map((wk) => wk.map((g) => ({ a: g.a, h: g.h, n: !!g.n, res: null })));
    }
    return { season, protGames, confN, ncSlots };
  }
  /*/SCHED*/
  const SCHED = makeScheduler(Y, CONF);
  function buildSeason(flip) {
    return Y.weeks.map((wk) => wk.map(([a, h, n]) => { const sw = flip && !n; return { a: sw ? h : a, h: sw ? a : h, n: !!n, res: null }; }));
  }
  // ---- depth chart ----
  function autoDepth() { S.order = {}; for (const g of GROUPS) S.order[g] = S.roster.filter((p) => p.pos === g).sort((a, b) => slotVal(b) - slotVal(a)).map((p) => p.id); }
  function syncOrder() { for (const g of GROUPS) { const ids = S.roster.filter((p) => p.pos === g).map((p) => p.id); const cur = (S.order[g] || []).filter((i) => ids.includes(i)); for (const i of ids) if (!cur.includes(i)) cur.push(i); S.order[g] = cur; } }
  const byId = (id) => S.roster.find((p) => p.id === id);
  function depth() { // slot -> {st, bk}
    syncOrder(); const out = {}, used = {};
    for (const g of GROUPS) used[g] = S.order[g].map(byId).filter((p) => p && !p.inj && !p.susp && !p.inel);
    const slotsOf = (g) => SLOTS.filter((s) => GROUP[s] === g);
    for (const g of GROUPS) { const L = used[g], ss = slotsOf(g); ss.forEach((s, i) => { out[s] = { st: L[i] || null, bk: L[i + ss.length] || L[ss.length] || null, th: L[i + 2 * ss.length] || null }; }); }
    return out;
  }
  function rosterAvgs() {
    const d = depth(); let o = 0, ow = 0, df = 0, dw = 0;
    for (const [s, w0] of Object.entries(OFF_W)) { const w = slotW(s, w0); o += w * (d[s].st ? slotVal(d[s].st) : 50); ow += w; }
    for (const [s, w0] of Object.entries(DEF_W)) { const w = slotW(s, w0); df += w * (d[s].st ? slotVal(d[s].st) : 50); dw += w; }
    return { off: o / ow, def: df / dw };
  }
  function myStrength(raw) { const a = rosterAvgs(), t = TM(S.team), x = raw ? { off: 0, def: 0 } : progAdj(); return { off: t.off + 0.55 * (a.off - S.base.off) + x.off, def: t.def - 0.55 * (a.def - S.base.def) + x.def }; }
  function realSlots(team) { // opponent depth chart for a game you coach, from his real roster
    const L = RR[team], ro = {}, used = new Set(), age = S.year - Y.year;
    const rank = (p) => (({ S: 0, R: 1, B: 2 })[p[6]] ?? 3) * 10 - p[2];
    const mk = (p) => ({ n: p[0], num: String(p[3] || ''), c: CLS[Math.min(4, p[2] + age)], bb: p[7] || 0, note: '' });
    for (const s of SLOTS) {
      const pool = L.filter((p) => p[1] === GROUP[s] && !used.has(p[0]) && p[2] + age <= 4).sort((a, b) => rank(a) - rank(b));
      if (pool[0]) { used.add(pool[0][0]); ro[s] = mk(pool[0]); }
    }
    for (const s of SLOTS) { if (!ro[s]) continue; const b = L.filter((p) => p[1] === GROUP[s] && !used.has(p[0]) && p[2] + age <= 4).sort((a, b2) => rank(a) - rank(b2))[0]; if (b) { used.add(b[0]); ro[s].b = mk(b); } }
    for (const s of SLOTS) { if (!ro[s] || !ro[s].b) continue; const c = L.filter((p) => p[1] === GROUP[s] && !used.has(p[0]) && p[2] + age <= 4).sort((a, b2) => rank(a) - rank(b2))[0]; if (c) { used.add(c[0]); ro[s].t3 = mk(c); } } // third string
    return ro;
  }
  function simTeamFor(name) { // the team object the game engine plays with
    const base = D.teams[name] || D.teams[S.team], t = TM(name);
    const obj = Object.assign({}, base, { off: t.off, def: t.def, rating: +(t.off - t.def).toFixed(1), record: `${t.w}-${t.l}` });
    if (name !== S.team && RR[name] && !(base.roster && Object.keys(base.roster).length)) obj.roster = realSlots(name);
    if (name === S.team) {
      const st = myStrength(); obj.off = st.off; obj.def = st.def; obj.rating = +(st.off - st.def).toFixed(1);
      const d = depth(), ro = {};
      const pl = (p) => p ? { n: p.n, num: p.num, c: clsText(p), bb: p.bb || (p.ovr >= 92 ? 40 : p.ovr >= 88 ? 150 : 0), note: '' } : null;
      for (const s of SLOTS) { const x = pl(d[s].st); if (!x) continue; const b = pl(d[s].bk); if (b && b.n !== x.n) x.b = b; const c = pl(d[s].th); if (c && x.b && c.n !== x.n && c.n !== x.b.n) x.t3 = c; ro[s] = x; } // third string rotates in too
      obj.roster = ro; engStyle(obj);
    }
    return obj;
  }
  // ---- ratings, results ----
  const rating = (t) => (TM(t) ? (t === S.team ? (() => { const s = myStrength(); return s.off - s.def; })() : TM(t).off - TM(t).def) : -25);
  function expMargin(gm) { const hfa = gm.n ? 0 : 2.5 + travelPen(gm, gm.a); return rating(gm.h) - rating(gm.a) + hfa; }
  function quickScore(gm) {
    const H = TM(gm.h), A = TM(gm.a), hfa = gm.n ? 0 : 2.5 + travelPen(gm, gm.a) + (isGd(gm) ? 0.5 : 0);
    const hs = H ? (gm.h === S.team ? myStrength() : H) : { off: NAT.Loff - 18, def: NAT.Ldef + 18 };
    const as = A ? (gm.a === S.team ? myStrength() : A) : { off: NAT.Loff - 18, def: NAT.Ldef + 18 };
    let he = NAT.L + (hs.off - NAT.Loff) + (as.def - NAT.Ldef) + hfa / 2, ae = NAT.L + (as.off - NAT.Loff) + (hs.def - NAT.Ldef) - hfa / 2;
    { const wb = wxFor(gm).bad; he -= wb * 1.5; ae -= wb * 1.5; } // rain, wind and cold slow everyone down
    const c = gauss() * 4;
    let hp = Math.max(0, Math.round(he + c + gauss() * 9)), ap = Math.max(0, Math.round(ae + c + gauss() * 9));
    const fix = (x) => (x === 1 ? 0 : x === 4 ? 3 : x === 5 ? 6 : x);
    hp = fix(hp); ap = fix(ap);
    while (hp === ap) { if (R() < phi((he - ae) / 10)) hp += R() < 0.6 ? 7 : 3; else ap += R() < 0.6 ? 7 : 3; }
    return [ap, hp];
  }
  function record(gm, ap, hp) {
    apCache = null; gm.res = [ap, hp]; if (S.aw && S.phase !== 'review') awGame(gm);
    const exp = expMargin(gm), act = hp - ap, perf = clamp(act - exp, -28, 28);
    const upd = (t, sgn, pts, opp, won) => { const T = TM(t); if (!T) return;
      T.w += won ? 1 : 0; T.l += won ? 0 : 1; T.pf += pts; T.pa += opp;
      if (gm.conf) { T.cw += won ? 1 : 0; T.cl += won ? 0 : 1; }
      const d = 0.025 * sgn * perf; T.off += d; T.def -= d; };
    upd(gm.h, 1, hp, ap, hp > ap); upd(gm.a, -1, ap, hp, ap > hp);
  }
  function markConf() { for (const wk of S.sched) for (const gm of wk) gm.conf = isFbs(gm.a) && isFbs(gm.h) && confOf(gm.a) === confOf(gm.h) && confOf(gm.a) !== 'Independent'; }

  // ---- rankings ----
  function pollScore(t) { const T = TM(t); const r = t === S.team ? rating(t) : T.off - T.def; return r + 1.35 * T.w - 2.1 * T.l; }
  function top(n) { return apOrder().slice(0, n); }
  function rankOf(t) { return apOrder().indexOf(t) + 1; } // the AP-style poll
  function standings(conf) {
    return CONF[conf].filter((t) => TM(t)).sort((a, b) => { const A = TM(a), B = TM(b); const pa = A.cw / Math.max(1, A.cw + A.cl), pb = B.cw / Math.max(1, B.cw + B.cl); return (pb - pa) || (B.cw - A.cw) || (pollScore(b) - pollScore(a)); });
  }
  const myGame = (wk) => wk.find((g) => g.a === S.team || g.h === S.team) || null;
  const recStr = (t) => { const T = TM(t); return T ? `${T.w}-${T.l}` : ''; };
  const lab = (t) => { const k = S && TM(t) ? rankOf(t) : 99; return (k <= 25 ? '#' + k + ' ' : '') + t; };

  // ---- athletic director ----
  function projWins() { let w = 0; for (const wk of S.sched) { const g = myGame(wk); if (!g) continue; const m = expMargin(g); w += g.h === S.team ? phi(m / 14) : 1 - phi(m / 14); } return w; }
  function setGoals() {
    const rk = rankOf(S.team), pw = projWins(), goals = [];
    const target = Math.max(3, Math.round(pw));
    goals.push({ k: 'wins', n: target, t: `Win ${target}+ games` });
    if (rk <= 6) goals.push({ k: 'conf', t: 'Win the conference' });
    if (rk <= 14) goals.push({ k: 'playoff', t: 'Make the playoff' });
    else if (target <= 7) goals.push({ k: 'bowl', t: 'Reach a bowl (6 wins)' });
    S.ad = { goals, sec: S.ad ? S.ad.sec : 60, pre: rk };
  }
  function goalMet(g) { const T = TM(S.team), P = S.post || {}; return g.k === 'wins' ? T.w >= g.n : g.k === 'conf' ? (P.champs || []).includes(S.team) : g.k === 'playoff' ? (P.field || []).includes(S.team) : T.w >= 6; }

  // ---- postseason ----
  function startCCG() {
    S.phase = 'ccg'; const games = [];
    if (S.rec) { const c = S.rec.board.filter((p) => p.st === 'me'); c.forEach((p) => { p.signed = 1; }); if (c.length) S.news.unshift(`🖊️ Early signing period: all ${c.length} of your commits signed. They can't flip now.`); }
    for (const c of Object.keys(CONF)) { if (c === 'Independent') continue; const st = standings(c); if (st.length < 2) continue; games.push({ a: st[1], h: st[0], n: true, res: null, label: `${c} Championship` }); }
    S.post = { ccg: games, champs: [], field: [], rounds: [], bowl: null, champion: null };
    S.news.unshift('🏟️ Championship week: the top two in each conference meet for the title.');
  }
  function finishCCG() { S.post.champs = S.post.ccg.map((g) => (g.res[1] > g.res[0] ? g.h : g.a)); }
  function selectField() {
    const order = committee(); // the committee's final ranking picks the field
    const champs = S.post.champs.slice().sort((a, b) => order.indexOf(a) - order.indexOf(b)).slice(0, 5);
    const field = champs.slice(); for (const t of order) { if (field.length >= 12) break; if (!field.includes(t)) field.push(t); }
    field.sort((a, b) => order.indexOf(a) - order.indexOf(b));
    S.post.field = field; S.post.seed = {}; field.forEach((t, i) => { S.post.seed[t] = i + 1; });
    const f = field; // seeds 1-4 bye; 5v12, 6v11, 7v10, 8v9 at the higher seed
    S.post.rounds = [{ name: 'Playoff first round', games: [[f[7], f[8]], [f[4], f[11]], [f[5], f[10]], [f[6], f[9]]].map(([h, a]) => ({ a, h, n: false, res: null, label: `CFP first round · (${S.post.seed[a]}) at (${S.post.seed[h]})` })) }];
    S.phase = 'playoff';
    // bowls: everyone else with 6+ wins pairs off; your team gets a bowl if eligible and not in the field
    const T = TM(S.team);
    if (!field.includes(S.team) && T.w >= 6) {
      const pool = order.filter((t) => !field.includes(t) && t !== S.team && TM(t).w >= 6);
      const me = order.indexOf(S.team); pool.sort((a, b) => Math.abs(order.indexOf(a) - me) - Math.abs(order.indexOf(b) - me));
      const opp = pickOne(pool.slice(0, 4).length ? pool.slice(0, 4) : order.filter((t) => t !== S.team).slice(30, 40));
      const BOWLS = ['Citrus Bowl', 'Gator Bowl', 'Holiday Bowl', 'Las Vegas Bowl', 'Music City Bowl', 'Liberty Bowl', 'Alamo Bowl', 'Pinstripe Bowl', 'Sun Bowl', 'Armed Forces Bowl'];
      S.post.bowl = { a: opp, h: S.team, n: true, res: null, label: '🏈 ' + pickOne(BOWLS) };
    }
    S.news.unshift(`🎟️ Playoff field set: ${field.map((t, i) => `(${i + 1}) ${t}`).join(', ')}.`);
    if (S.inbox) selectionMail();
  }
  function nextRound() {
    const rs = S.post.rounds, last = rs[rs.length - 1], win = (g) => (g.res[1] > g.res[0] ? g.h : g.a), f = S.post.field, sd = S.post.seed;
    const W = last.games.map(win);
    if (rs.length === 1) rs.push({ name: 'Quarterfinals', games: [[f[0], W[0]], [f[1], W[3]], [f[2], W[2]], [f[3], W[1]]].map(([h, a]) => ({ a, h, n: true, res: null, label: `CFP quarterfinal · (${sd[a]}) vs (${sd[h]})` })) });
    else if (rs.length === 2) rs.push({ name: 'Semifinals', games: [[W[0], W[1]], [W[2], W[3]]].map(([h, a]) => ({ a, h, n: true, res: null, label: `CFP semifinal · (${sd[a]}) vs (${sd[h]})` })) });
    else if (rs.length === 3) rs.push({ name: 'National championship', games: [{ a: W[1], h: W[0], n: true, res: null, label: `🏆 National championship · (${sd[W[1]]}) vs (${sd[W[0]]})` }] });
    else { S.post.champion = W[0]; return false; }
    return true;
  }
  function currentGames() { // the games of the current step
    if (S.phase === 'regular') return S.sched[S.wi];
    if (S.phase === 'ccg') return S.post.ccg;
    if (S.phase === 'playoff') { const r = S.post.rounds[S.post.rounds.length - 1]; const g = r.games.slice(); if (S.post.bowl && !S.post.bowl.res && S.post.rounds.length === 1) g.push(S.post.bowl); return g; }
    return [];
  }
  function stepLabel() {
    if (S.phase === 'regular') return `Week ${Y.labels[S.wi] ?? S.wi}`;
    if (S.phase === 'ccg') return 'Championship week';
    if (S.phase === 'playoff') return S.post.rounds[S.post.rounds.length - 1].name + (S.post.bowl && S.post.rounds.length === 1 && !S.post.bowl.res ? ' · bowl season' : '');
    return '';
  }
  // ---- injuries ----
  function injuries(gm) {
    const out = [];
    const d = depth(), starters = new Set(SLOTS.map((s) => d[s].st).filter(Boolean).map((p) => p.id));
    for (const p of S.roster) {
      if (p.inj > 0) { p.inj--; if (!p.inj) { out.push(`✅ ${p.pos} ${p.n} is back from injury.`); p.injNote = ''; } continue; }
      if (!starters.has(p.id) || R() > 0.022 * injMult()) continue;
      const x = R(), wks = x < 0.6 ? 1 + Math.floor(R() * 2) : x < 0.9 ? 3 + Math.floor(R() * 3) : 20;
      const what = pickOne(['ankle', 'knee', 'hamstring', 'shoulder', 'concussion protocol', 'foot', 'hand']);
      p.inj = wks; p.injNew = 1; p.injYr = S.year; p.injNote = wks >= 20 ? `${what} (out for the season)` : `${what} (out ${wks} wk${wks > 1 ? 's' : ''})`;
      out.push(`🩹 ${p.pos} ${p.n}: ${p.injNote}.`);
    }
    for (const t of out) S.news.unshift(t);
    return out;
  }
  // ---- advancing ----
  function simOthers(games) { for (const g of games) if (!g.res) { const [a, h] = quickScore(g); record(g, a, h); } }
  function afterMyGame(gm) {
    const mine = gm.h === S.team ? 'h' : 'a', ps = gm.res, w = (mine === 'h' ? ps[1] > ps[0] : ps[0] > ps[1]);
    const opp = mine === 'h' ? gm.a : gm.h, my = mine === 'h' ? ps[1] : ps[0], th = mine === 'h' ? ps[0] : ps[1];
    S.news.unshift(`${w ? '✅ Win' : '❌ Loss'}: ${S.team} ${my}, ${opp} ${th}${gm.label ? ' · ' + gm.label.replace(/^🏈 |^🏆 /, '') : ''}.`);
    rivalryResult(gm, w); gameDayAfter(gm);
    injuries(gm);
  }
  function advance() { // finish the current step: sim everything not yet played, then move on
    const games = currentGames(); const mg = games.find((g) => g.a === S.team || g.h === S.team);
    if (mg && !mg.res) { if (isFbs(mg.a) && isFbs(mg.h)) quickSimMine(mg); else { const [a, h] = quickScore(mg); record(mg, a, h); afterMyGame(mg); } } // your FBS games always get a full play-by-play sim (and a box score)
    else if (!mg && S.phase === 'regular') { for (const p of S.roster) if (p.inj > 0) { p.inj--; if (!p.inj) p.injNote = ''; } }
    simOthers(games);
    const myRes = mg && mg.res ? (((mg.h === S.team) ? mg.res[1] > mg.res[0] : mg.res[0] > mg.res[1]) ? 'W' : 'L') : null;
    stampPoll();
    recWeek(myRes);
    progWeek(mg, myRes);
    if (S.phase === 'regular') { S.wi++; if (S.wi >= S.sched.length) startCCG(); }
    else if (S.phase === 'ccg') { finishCCG(); finalizeAwards(); selectField(); }
    else if (S.phase === 'playoff') { if (!nextRound()) endSeason(); }
    save();
  }
  function endSeason() {
    const T = TM(S.team), P = S.post, inField = P.field.includes(S.team), champ = P.champion === S.team, conf = P.champs.includes(S.team);
    let result = champ ? '🏆 National champions' : inField ? `Playoff (${P.seed[S.team]} seed)` : P.bowl ? `${P.bowl.label.replace('🏈 ', '')}: ${(P.bowl.res[1] > P.bowl.res[0]) ? 'won' : 'lost'}` : 'No bowl';
    if (inField && !champ) { const lost = P.rounds.find((r) => r.games.some((g) => (g.a === S.team || g.h === S.team) && ((g.h === S.team) ? g.res[1] < g.res[0] : g.res[0] < g.res[1]))); if (lost) result = `Playoff: lost in the ${lost.name.replace('Playoff ', '').toLowerCase()}`; }
    const met = S.ad.goals.map((g) => ({ ...g, ok: goalMet(g) }));
    let d = 6 * (T.w - S.ad.goals[0].n); for (const g of met.slice(1)) d += g.ok ? 12 : -8; if (conf) d += 8; if (inField) d += 8; if (champ) d += 25;
    const sec0 = S.ad.sec; S.ad.sec = clamp(Math.round(sec0 + d), 0, 100);
    S.hist.unshift({ year: S.year, team: S.team, w: T.w, l: T.l, cw: T.cw, cl: T.cl, rank: rankOf(S.team), result, conf, champion: P.champion });
    S.career.w += T.w; S.career.l += T.l; if (champ) S.career.titles++; if (conf) S.career.conf++; if (inField) S.career.playoffs++;
    careerRollup();
    S.phase = 'review'; S.review = { met, sec0, sec: S.ad.sec, result, champion: P.champion, fired: S.ad.sec < 15 };
    recordBook(); S.draftDec = draftDecisions();
    S.news.unshift(`🏁 ${S.year} final: ${S.team} ${T.w}-${T.l}. ${result}. National champion: ${P.champion}.`);
  }
  // ---- offseason ----
  function prestigeOf(t) { const T = TM(t); const r = t === S.team ? rating(t) : T.off - T.def; return clamp(50 + r * 0.6 + T.base * 0.5 + T.w * 1.5 + (P4.has(confOf(t)) ? 8 : 0) + clamp((nilOf(t) - 20) * 0.3, -6, 9), 15, 100); }
  const prestige = () => prestigeOf(S.team);
  const askRecruit = (p) => p.rank ? +(1.6 * Math.exp(-p.rank / 60) + 0.15).toFixed(2) : ({ 5: 1.2, 4: 0.35, 3: 0.06, 2: 0.01 })[p.stars];
  const askPortal = (p) => +(0.04 * Math.exp((p.ovr - 60) / 7.5)).toFixed(2);
  const money = (m) => m >= 1 ? '$' + m.toFixed(1) + 'M' : '$' + Math.round(m * 1000) + 'K';
  const spent = (ids, list, f) => ids.reduce((t, id) => t + f(list.find((x) => x.id === id)), 0);
  function startOffseason() {
    if (!S.prog) initProg();
    const gone = [], keep = [], rsd = [];
    for (const p of S.roster) { setupPlayer(p); if (!p.rs && (p.gp || 0) <= 4 && (p.cls === 1 || p.injYr === S.year)) { p.rs = true; p.rsYr = 1; if (p.ovr >= 70) rsd.push(p.n); } } // the 4-game redshirt rule
    for (const p of S.roster) {
      if (p.cls >= 4 && !p.rsYr) { const rd = projRound(p); gone.push({ p, why: rd ? `drafted (${rdTxt(rd)})` : 'graduated', dr: rd }); continue; }
      if (p.cls === 3 && !p.rsYr) { const d = (S.draftDec || []).find((x) => x.id === p.id); if (d && R() < d.pr) { gone.push({ p, why: `declared for the NFL Draft (projected ${rdTxt(d.rd)})`, dr: d.rd }); continue; } if (d) S.news.unshift(`🎉 ${p.pos} ${p.n} is coming back for his senior year!`); }
      keep.push(p);
    }
    const picks = runDraft(gone.filter((x) => x.dr).map((x) => x.p)); S.draftDec = null;
    // backups who aren't starting may hit the portal
    S.roster = keep; const d = depth(); const starters = new Set(SLOTS.map((s) => d[s].st).filter(Boolean).map((p) => p.id));
    for (const p of keep.slice()) { if (p.cls > 3) continue; const risk = (0.02 + Math.max(0, 60 - (p.m ?? 70)) / 120 + (p.tamper ? 0.25 : 0) + (p.promiseBroken ? 0.3 : 0) + (p.sad === S.year ? 0.25 : 0) + (!starters.has(p.id) && p.ovr >= 70 ? 0.05 : 0)) * (isAcad(S.team) ? 0.35 : 1 - Math.min(0.5, nilOf(S.team) / 100)) * (p.per ? (0.7 + p.per.amb / 30) * (1.25 - p.per.loy / 40) : 1); if (R() < risk) { gone.push({ p, why: p.m < 45 ? 'unhappy: entered the transfer portal' : p.tamper ? 'left for a bigger NIL offer' : 'entered the transfer portal' }); S.roster = S.roster.filter((x) => x !== p); } }
    const don = seasonDonations(); const staffMove = staffCarousel();
    const pr = prestige(), base = teamBaseOvr((rating(S.team) + TM(S.team).base) / 2);
    const portal = []; for (let i = 0; i < 24; i++) { const g = pickOne(FIELD); const rp = i < 18 ? realTransfer(g) : null; const c = rp ? rp.c : 2 + Math.floor(R() * 2); portal.push(mkPlayer(rp ? rp.n : fakeName(), g, c, clamp(base - 4 + gauss() * 6 + (R() < 0.2 ? 8 : 0), 60, 94), { tr: true, from: rp ? rp.t : '', h: rp ? rp.h : undefined, w: rp ? rp.w : undefined, num: rp ? String(rp.num || '') : undefined, rl: rp ? 1 : 0 })); }
    addBids(portal);
    let recruits;
    const R0 = S.rec;
    if (R0) { // late signing period: whoever on your board is still uncommitted, plus a few new names
      recruits = R0.board.filter((p) => p.st === 'open'); for (const x of makeBoard(pr, 45 - recruits.length, true)) recruits.push(x);
    } else recruits = makeBoard(pr, 45);
    S.offseason = { step: 'departures', draft: picks, match: [], gone: gone.map(({ p, why }) => ({ n: p.n, pos: p.pos, ovr: p.ovr, cls: clsText(p), why })), portal, recruits, pickedPortal: [], pickedRec: [], signed: [], portalSigned: [], prestige: Math.round(pr), pool: +(budget() - payroll()).toFixed(1), classes: null, don, staff: staffMove, rsd, raises: [], trips: Math.max(1, 3 + Math.round((sr('SD') - 60) / 10)), commits: R0 ? R0.board.filter((p) => p.st === 'me') : [], elsewhere: R0 ? R0.board.filter((p) => p.st === 'other').map((p) => [p.n, p.ct]) : [] };
    S.phase = 'offseason'; S.nextId = nextId; save();
  }
  function realTransfer(g) { // a real backup from a program near your level (who he is is real; the move is this dynasty's)
    const order = Object.keys(S.teams).filter((t) => t !== S.team && RR[t]).sort((a, b) => Math.abs(rating(a) - rating(S.team)) - Math.abs(rating(b) - rating(S.team)));
    const used = S.usedReal || (S.usedReal = []), age = S.year - Y.year;
    for (let k = 0; k < 6; k++) { const t = pickOne(order.slice(0, 40)); const L = RR[t].filter((p) => p[1] === g && p[6] !== 'S' && p[2] + age >= 1 && p[2] + age <= 3 && !used.includes(p[0]) && !S.roster.some((x) => x.n === p[0])); if (L.length) { const p = pickOne(L); used.push(p[0]); if (used.length > 3000) used.splice(0, 1000); return { n: p[0], c: Math.max(2, p[2] + age), t, h: p[4], w: p[5], num: p[3] }; } }
    return null;
  }
  function makeBoard(pr, n, fakeOnly) {
    const recruits = [];
    const real = !fakeOnly && S.year === Y.year && Y.recruits && Y.recruits.length ? Y.recruits : [];
    if (real.length) { // the real class of 2027: the board centers on recruits a program like yours can realistically get
      const ctr = clamp(Math.round((96 - pr) * 3.2), 0, real.length - 1); const pool = real.filter((r, i) => Math.abs(i - ctr) <= 45 || (i < 6 && pr >= 70));
      const pick = [], fw = (r) => Math.pow(footK(S.team, fakeHome(r[1]).hs), 3) + 0.002; // real recruits from your footprint come first
      const nReal = Math.min(Math.round(n * 0.55), pool.filter((r) => footK(S.team, fakeHome(r[1]).hs) >= 0.35).length + Math.round(n * (prestige() >= 82 ? 0.25 : 0.02)));
      while (pick.length < nReal && pool.length) { let x = R() * pool.reduce((a, r) => a + fw(r), 0), k = 0; for (; k < pool.length - 1; k++) { x -= fw(pool[k]); if (x <= 0) break; } pick.push(pool.splice(k, 1)[0]); }
      for (const [rk, nm, ps] of pick) { const rp = mkPlayer(nm, realPos(ps), 1, 64 + (realRating(rk) - 89) * 1.2 + gauss() * 1.5, { stars: rk <= 32 ? 5 : 4, rank: rk, real: 1 }); homeTown(rp); recruits.push(rp); }
    }
    while (recruits.length < n) { const i = recruits.length; const x = R() * 0.5 + pr / 200; const stars = x > 0.93 ? 5 : x > 0.72 ? 4 : x > 0.32 ? 3 : 2; const g = i === 0 && !real.length && !fakeOnly ? 'K' : needPos(); const ovr = { 5: 72, 4: 67, 3: 61, 2: 55 }[stars] + 0.2 * (teamBaseOvr(TM(S.team).base) - 74) + gauss() * 3; { const rp = mkPlayer(fakeName(), g, 1, ovr, { stars: real.length ? Math.min(stars, 3) : stars, hs: pickState(stOf(S.team)) }); homeTown(rp); recruits.push(rp); } }
    recruits.sort((a, b) => (a.rank || 999) - (b.rank || 999) || b.stars - a.stars || b.ovr - a.ovr);
    for (const r of recruits) r.classOf = classYr();
    return recruits;
  }
  // ---- in-season recruiting: a weekly board, recruiting hours, interest vs a rival school, commitments ----
  const nm = (t) => String(t).replace(/\.$/, '');
  const COST = { call: 5, offer: 0, nil: 10, visit: 15, promise: 0, scout: 5, lock: 5, unof: 8, home: 12 };
  const NEED_PR = { 5: 90, 4: 72, 3: 45, 2: 18 };
  function initRec() {
    const pr = prestige(), board = makeBoard(pr, 55);
    const order = Object.keys(S.teams).filter((t) => t !== S.team).sort((a, b) => prestigeOf(b) - prestigeOf(a));
    const win = { 5: [0, 15], 4: [0, 50], 3: [25, 100], 2: [60, order.length] };
    for (const p of board) {
      const [a, b] = win[p.stars], cands = order.slice(a, Math.max(a + 1, Math.min(b, order.length))), local = p.hs ? cands.filter((t) => proximity(t, p.hs) >= 2) : [];
      { // his top schools: programs at his level, with a pull toward ones near home
        const wt = cands.map((t) => (p.hs ? footK(t, p.hs) : 0.3) * Math.pow(prestigeOf(t) / 60, 2) * Math.pow(nilOf(t), p.stars >= 4 ? 1.3 : 0.4) * Math.exp(0.25 * recFit(p, t))), top = []; // blue-chips chase the big brands (NIL money tracks them)
        for (let k = 0; k < 3 && top.length < cands.length; k++) { let x = R() * wt.reduce((u, v, i) => u + (top.includes(cands[i]) ? 0 : v), 0); for (let i = 0; i < cands.length; i++) { if (top.includes(cands[i])) continue; x -= wt[i]; if (x <= 0) { top.push(cands[i]); break; } } }
        p.top = top; p.ct = top[0] || pickOne(cands);
      }
      p.mi = Math.round(clamp(25 + (pr - NEED_PR[p.stars]) * 0.5 + gauss() * 8 + (p.hs ? PROX_INT[proximity(S.team, p.hs)] * proxK() : 0), 0, 70)); p.ci = Math.round(clamp(30 + gauss() * 10, 5, 60));
      p.st = 'open'; p.off = false; p.vis = 0; p.wk = {}; p.pref = pickOne(['Playing time', 'NIL money', 'Winning', 'Big stage', 'Scheme fit']);
      { const k = p.pref === 'Scheme fit' ? 2 : 1; p.mi = Math.round(clamp(p.mi + 3 * k * recFit(p), 0, 75)); p.ci = Math.round(clamp(p.ci + 3 * k * recFit(p, p.ct), 5, 65)); }
    }
    const camp = S.prog && S.prog.camp; if (camp) { // summer camps pay off on the new board
      for (const p of board) { if (camp === 'elite' && (p.stars === 3 || p.stars === 4)) p.mi += 8; if (camp === 'satellite') p.mi += 4; }
      if (camp === 'ov') board.slice().sort((a, b) => b.stars - a.stars).slice(0, 6).forEach((p) => { p.mi += 12; });
      if (camp === 'satellite') board.slice(-3).forEach((p) => { p.ovr += 5; p.gem = 1; });
      S.prog.camp = null;
    }
    if (S.prog && S.prog.jday) { board.slice().sort((a, b) => b.stars - a.stars).slice(0, 10).forEach((p) => { p.mi += 10; scoutMore(p, 15); }); S.prog.jday = 0; } // junior day
    const seniors = S.roster.filter((x) => x.cls >= 4).length;
    S.rec = { board, used: 0, spots: clamp(seniors + 2 + Math.max(0, 101 - S.roster.length) - 6, CLASS_LO, CLASS_HI), offers: 0 }; // ~6 roster spots are saved for the transfer portal
  }
  const recCommits = () => (S.rec ? S.rec.board.filter((p) => p.st === 'me') : []);
  const thin = (pos) => S.roster.filter((x) => x.pos === pos && !x.inj).length < NEED[pos];
  function tryCommit(p) {
    if (p.st !== 'open' || !p.off || p.mi < 100) return;
    if (recCommits().length >= S.rec.spots) return;
    if (recCommits().filter((x) => x.pos === p.pos).length >= Math.max(1, Math.round(NEED[p.pos] * 0.32))) { p.full = 1; return; }
    p.st = 'me'; setCommit(p); S.news.unshift(`✍️ Commit! ${'★'.repeat(p.stars)} ${p.pos} ${p.n}${p.rank ? ' (No. ' + p.rank + ' nationally)' : ''} commits to ${nm(S.team)}.`);
  }
  function recAct(id, kind) {
    const p = S.rec.board.find((x) => x.id === id); if (!p || (p.st !== 'open' && !(p.st === 'me' && !p.signed && ['lock', 'visit', 'home'].includes(kind))) || p.wk[kind]) return 'Already done this week.';
    if (S.rec.used + COST[kind] > hours()) return 'Not enough recruiting hours left this week.';
    if (kind === 'offer') { if (p.off) return 'Already offered.'; if (S.rec.offers >= 60) return 'You are out of offers (60 a year).'; p.off = true; S.rec.offers++; p.mi += 6; }
    const eff = ({ 5: 0.8, 4: 0.9, 3: 1.15, 2: 1.4 })[p.stars]; // lower-rated prospects commit faster
    if (kind === 'promise') { if (!p.off) return 'Offer him first.'; if (p.promise) return 'Already promised.'; p.promise = 1; p.mi += p.pref === 'Playing time' ? 20 : 12; }
    if (kind === 'lock') { if (p.st !== 'me') return 'That is for your commits.'; p.cs = clamp((p.cs ?? 60) + 6 + Math.round(R() * 4), 0, 100); }
    if (kind === 'unof') { const hg = myHomeGame(); if (!hg || hg.res) return 'Game-day visits happen at your home games.'; if (p.uv) return 'He already came to a game this season.'; p.uv = 1; p.mi += Math.round(6 * eff) + (isGd(hg) ? 4 : 0); }
    if (kind === 'home') { if (!contactPeriod()) return 'In-home visits open in the December contact period (the last weeks of the season).'; if (p.ih) return 'You already visited his home.'; p.ih = 1; p.mi += Math.round((8 + (posRec(grpOf(p.pos)) - 65) / 4) * eff); if (p.st === 'me') p.cs = clamp((p.cs ?? 60) + 12, 0, 100); }
    if (kind === 'visit' && p.st === 'me' && !p.vis) { const hg = myHomeGame(); if (!hg || hg.res) return 'Visits happen at your home games.'; p.vis = 1; p.cs = clamp((p.cs ?? 60) + 15, 0, 100); p.wk.visit = 1; S.rec.used += COST.visit; save(); return ''; }
    if (kind === 'call') p.mi += Math.round((3 + Math.floor(R() * 4)) * eff);
    if (kind === 'nil' && isAcad(S.team)) { const fit = p.pref === 'NIL money' ? 0.3 : p.pref === 'Playing time' ? 1.3 : 1.1; p.mi += Math.round(7 * fit * eff); } // service pitch: a degree, leadership, a career after football
    else if (kind === 'nil') { const fit = p.pref === 'NIL money' ? 1.6 : 1; p.mi += Math.round((4 + Math.min(8, nilOf(S.team) / 6)) * fit * eff); }
    if (kind === 'visit') { const mg = currentGames().find((g) => g.a === S.team || g.h === S.team); if (!mg || mg.h !== S.team || mg.n || mg.res) return 'Visits happen at your home games: invite him before a home game.'; if (p.vis) return 'He already took his official visit.'; p.vis = 1; p.visW = true; p.mi += (S.prog ? (S.prog.fac.stadium - 3) * 2 : 0) + Math.round(10 * eff) + (p.pref === 'Big stage' ? 6 : 0) + (mg.label || rankOf(mg.a) <= 25 ? 4 : 0); }
    if (kind === 'scout') { if (know(p) >= 100) return 'You already know everything about him.'; scoutMore(p, 18 + (sr('SD') - 60) / 3); }
    if (kind === 'visit') scoutMore(p, 25); if (kind === 'offer') scoutMore(p, 5);
    if (p.k >= 70 && !p.krep) { p.krep = 1; scoutMail(p); }
    p.wk[kind] = 1; S.rec.used += COST[kind]; p.mi = Math.min(110, p.mi); tryCommit(p); save(); return '';
  }
  function recAuto() { // the staff offers the best realistic targets at thin spots, then works whoever is closest to committing
    const B = S.rec.board, need = Math.max(0, S.rec.spots - recCommits().length);
    const val = (p) => p.stars * 6 + (p.mi - p.ci);
    const cand = B.filter((p) => p.st === 'open' && !p.full && p.mi - p.ci > -35).sort((a, b) => val(b) - val(a));
    for (const p of cand) { if (B.filter((x) => x.off && x.st === 'open').length >= need + 6) break; if (!p.off) recAct(p.id, 'offer'); }
    const focus = B.filter((x) => x.st === 'open' && x.off && !x.full).sort((a, b) => val(b) - val(a)).slice(0, Math.max(6, Math.ceil(need * 0.6)));
    for (const kind of ['visit', 'nil', 'call']) for (const p of focus) recAct(p.id, kind);
    for (const p of B.filter((x) => x.st === 'me' && !x.signed && !isHard(x))) recAct(p.id, 'lock');
    recMsg = 'Your staff worked the phones.'; save();
  }
  function recWeek(res) { // after the week's games
    if (!S.rec) return;
    const losses = TM(S.team).l;
    for (const p of S.rec.board) {
      if (p.st === 'other') continue;
      if (p.off && p.st === 'open') p.mi += (posRec(grpOf(p.pos)) - 65) / 14;
      if (p.hs && p.st === 'open') p.mi += PROX_WK[proximity(S.team, p.hs)] * proxK(); // home pulls a little every week
      if (p.off) { scoutMore(p, 3 + (sr('SD') - 60) / 10); if (p.k >= 70 && !p.krep) { p.krep = 1; scoutMail(p); } }
      p.ci += Math.round((2 + R() * 5) * ({ 5: 1.25, 4: 1.1, 3: 0.85, 2: 0.6 })[p.stars]);
      if (p.st === 'me') { commitWeek(p, res); continue; }
      const wf = p.pref === 'Winning' ? 2 : 1;
      if (res === 'W') p.mi += 1.5 * wf + (p.visW ? 8 : 0); else if (res === 'L') p.mi -= 2 * wf;
      if (p.pref === 'Playing time' && thin(p.pos)) p.mi += 2;
      { const k = p.pref === 'Scheme fit' ? 2 : 1; if (p.off) p.mi += 0.5 * k * recFit(p); p.ci += Math.round(0.5 * k * recFit(p, p.ct)); }
      if (p.off && S.prog) p.mi += (S.prog.fac.recruit - 2) * 0.5;
      if (!Object.keys(p.wk).length && p.mi > 30) p.mi -= 1;
      p.visW = false; p.mi = Math.round(clamp(p.mi, 0, 110));
      tryCommit(p);
      if (p.st === 'open' && p.ci >= 100 && p.ci > p.mi) { p.st = 'other'; if (p.stars >= 4) S.news.unshift(`📭 ${'★'.repeat(p.stars)} ${p.pos} ${p.n} commits to ${nm(p.ct)}.`); }
    }
    for (const p of S.rec.board) p.wk = {};
    S.rec.used = 0;
  }
  function recNeeds() { // next season, by position: returning players (seniors leave), your commits and what's still needed
    const d = depth(), out = {}, leaving = (p) => p.cls >= 4 && !p.rsYr;
    for (const g of GROUPS) {
      const ret = S.roster.filter((x) => x.pos === g && !leaving(x)).length, com = S.rec ? S.rec.board.filter((x) => x.st === 'me' && x.pos === g).length : 0;
      const lostSt = SLOTS.filter((sl) => GROUP[sl] === g && d[sl] && d[sl].st && leaving(d[sl].st)).length;
      out[g] = { ret, com, lostSt, need: Math.max(0, NEED[g] - ret - com, lostSt - com) };
    }
    return out;
  }
  function needPos() { // recruit board leans toward thin position groups
    const w = FIELD.map((g) => [g, Math.max(0.6, NEED[g] / 3 + NEED[g] + 1 - S.roster.filter((x) => x.pos === g && x.cls < 4).length)]);
    let x = R() * w.reduce((t, [, v]) => t + v, 0); for (const [g, v] of w) { x -= v; if (x <= 0) return g; } return 'WR';
  }
  const openSpots = () => Math.max(0, ROSTER_MAX - S.roster.length);
  function chanceRecruit(p) { const need = { 5: 90, 4: 72, 3: 45, 2: 18 }[p.stars]; const groupNeed = NEED[p.pos] - S.roster.filter((x) => x.pos === p.pos).length; return clamp(0.45 + (S.offseason.prestige - need) / 45 + (groupNeed > 0 ? 0.08 : -0.06) + (p.hs ? PROX_CH[proximity(S.team, p.hs)] : 0), 0.03, 0.92); }
  function chancePortal(p) { const d = depth(); const slots = SLOTS.filter((s) => GROUP[s] === p.pos); const worst = Math.min(...slots.map((s) => (d[s].st ? d[s].st.ovr : 0))); return clamp(0.35 + (S.offseason.prestige - 60) / 90 + (p.ovr > worst ? 0.2 : -0.15) + (nilOf(S.team) - 20) / 120, 0.05, 0.92); }
  function poolLeft() { return budget() - payroll(); } // signings must fit under the budget
  function resolvePortal() { const O = S.offseason; for (const id of O.pickedPortal) { const p = O.portal.find((x) => x.id === id); if (S.roster.length < ROSTER_MAX && portalCost(p) <= poolLeft() + 0.02 && R() < portalChance(p)) { p.pay = portalCost(p); setupPlayer(p); revealNote(p); S.roster.push(p); O.portalSigned.push(p.n + ` (${p.pos}, ${p.ovr})`); } } O.step = 'recruiting'; }
  function resolveRecruiting() {
    const O = S.offseason; let spots = openSpots();
    let room = CLASS_HI;
    for (const p of O.commits || []) { if (spots <= 0 || room <= 0) { O.noRoom = (O.noRoom || 0) + 1; continue; } p.pay = askRecruit(p); setupPlayer(p); revealNote(p); p.fresh = 1; S.roster.push(p); O.signed.push(p); spots--; room--; }
    const tgt = O.pickedRec.map((id) => O.recruits.find((x) => x.id === id)).sort((a, b) => b.stars - a.stars);
    for (const p of tgt) { if (spots <= 0 || room <= 0) break; if (askRecruit(p) <= poolLeft() + 0.02 && R() < chanceRecruit(p)) { p.pay = askRecruit(p); setupPlayer(p); revealNote(p); p.fresh = 1; S.roster.push(p); O.signed.push(p); spots--; room--; } }
    // walk-ons and late signees fill any group that's short
    fillRoster(S.roster, teamBaseOvr(TM(S.team).base) - 4, true); // walk-ons join as freshmen
    if (S.year === Y.year && Y.recruits) { // everyone you didn't sign picks a school: weighted by program pull and NIL money
      const mine = new Set(O.signed.filter((p) => p.real).map((p) => p.n)); const fixed = new Map(O.elsewhere || []); const teams = Object.keys(S.teams).filter((t) => t !== S.team);
      const w0 = teams.map((t) => Math.pow(prestigeOf(t) / 50, 5) * nilOf(t) * (isAcad(t) ? 0.05 : 1)); const pts = {}, dest = [];
      for (const [rk, n, ps] of Y.recruits) { let t = S.team; const hh = fakeHome(n).hs, w = teams.map((tt, i) => w0[i] * (1 + 0.6 * proximity(tt, hh))); if (fixed.has(n)) t = fixed.get(n); else if (!mine.has(n)) { let x = R() * w.reduce((a, b) => a + b, 0); t = teams[teams.length - 1]; for (let i = 0; i < teams.length; i++) { x -= w[i]; if (x <= 0) { t = teams[i]; break; } } } pts[t] = (pts[t] || 0) + (201 - rk); if (rk <= 15) dest.push([rk, n, ps, t]); }
      const ord = Object.entries(pts).sort((a, b) => b[1] - a[1]);
      O.classes = { top: ord.slice(0, 15), dest, mine: pts[S.team] || 0, rankMine: ord.findIndex(([t]) => t === S.team) + 1 };
      S.classPts = pts;
      S.news.unshift(`📝 Signing day: No. 1 recruit ${Y.recruits[0][1]} picks ${dest[0][3]}.`);
    }
    S.rec = null; O.step = 'done';
  }
  function newSeason() {
    // player development
    for (const p of S.roster) { setupPlayer(p); const gain = (p.fresh ? 3 : { 1: 6, 2: 5, 3: 3, 4: 1 }[p.cls]) + (p.stars >= 4 ? 1 : 0) + (sr('PD') - 70) / 15 + (S.prog ? (S.prog.fac.weight - 3) * 0.25 : 0) + Math.round(gauss() * 2); p.ovr = devOvr(p, gain); if (p.rsYr && p.cls > 1 && p.injYr !== S.year) { p.rsYr = 0; p.rs = false; } /* undo old upperclass auto-redshirts */ if (p.rsYr) p.rsYr = 0; else if (p.fresh) p.fresh = 0; else if (p.cls < 4) p.cls++; p.gp = 0; p.susp = 0; p.tamper = 0; p.m = clamp(Math.round((p.m ?? 70) * 0.6 + 70 * 0.4), 5, 100); p.inj = 0; p.injNote = ''; p.tr = false; }
    // the rest of the country: regress toward each program's level, plus noise
    for (const [n, T] of Object.entries(S.teams)) { if (n === S.team) continue; const r = T.off - T.def, tgt = T.base + clamp((T.w - 6) * 0.25, -1.5, 1.5) + clamp((nilOf(n) - 25) * 0.06, -1.2, 1.6) + ((S.classPts && S.classPts[n]) || 0) / 2500; const nr = r + 0.4 * (tgt - r) + gauss() * 2.6; const dd = (nr - r) / 2; T.off += dd; T.def -= dd; }
    // your program: the coaching staff level moves with the roster; ratings come from the depth chart
    const me = TM(S.team); const st = myStrength(true); const r0 = st.off - st.def, pull = 0.15 * (me.base - r0) / 2; me.off = st.off + pull; me.def = st.def - pull;
    for (const T of Object.values(S.teams)) { T.w = T.l = T.cw = T.cl = T.pf = T.pa = 0; }
    S.classPts = null; S.boxes = {}; S.boxN = 0; S.lure = null; S.apPrev = null; apCache = null; if (S.contract) { S.contract.yrs = Math.max(0, S.contract.yrs - 1); if (!S.contract.yrs) { S.contract.yrs = 2; S.news.unshift('📝 Your contract ran out; the AD renewed it for two years.'); } } S.year++; S.wi = 0; S.phase = 'regular'; S.post = null; S.offseason = null; S.review = null;
    S.sched = S.year > Y.year ? SCHED.season(S.year) : buildSeason(false); S.schedV = 2; markConf();
    { const B = budget(), pr = payroll(); if (S.prog && pr > B * 0.95) { const k = B * 0.95 / pr; for (const p of S.roster) p.pay = +((p.pay || 0) * k).toFixed(2); S.news.unshift('💵 Payroll was over budget: every deal was restructured to fit.'); } }
    if (S.prog) { S.prog.fat = 10; S.prog.lobbied = false; S.prog.press = null; S.prog.event = null; academicsCheck(); }
    syncAll(); if (!S.tac) initTac(); autoDepth(); S.inbox = S.inbox || []; battles('Fall camp'); S.base = rosterAvgs(); setGoals(); initRec(); initAw(); S.nextId = nextId; seasonMail();
    S.news.unshift(`📅 The ${S.year} season begins. Preseason rank: ${rankOf(S.team) <= 25 ? '#' + rankOf(S.team) : 'unranked'}.`);
    save();
  }
  function takeJob(team) {
    const keepAd = S.ad.sec; S.team = team; S.roster = RR[team] ? realRoster(team, rating(team)) : fakeRoster(rating(team)); if (S.aw && S.aw.stars) delete S.aw.stars[team]; nextId = Math.max(nextId, S.nextId || 0); initTac(); autoDepth(); S.base = rosterAvgs(); const keepFund = S.prog ? S.prog.fund : 0; initProg(); S.prog.fund = Math.max(S.prog.fund, keepFund * 0.3);
    { const lu = S.lure && S.lure.team === team ? S.lure : null; if (S.contract) S.news.unshift(S.review && S.review.fired ? `💼 You collect a ${money(buyout())} buyout from your old school.` : `💼 ${team} pays your ${money(buyout())} buyout.`); initContract(lu ? lu.sal : 0); S.lure = null; }
    S.ad.sec = Math.max(55, Math.min(70, keepAd)); S.news.unshift(`✍️ ${S.coach} is the new head coach at ${team}${hcOf(team) ? `, replacing ${hcOf(team)}` : ''}.`);
  }
  function jobOffers(better) {
    const order = Object.keys(S.teams).sort((a, b) => rating(b) - rating(a)); const me = order.indexOf(S.team);
    const pool = better ? order.slice(Math.max(0, me - 40), Math.max(1, me - 8)) : order.slice(Math.min(order.length - 1, me + 15), Math.min(order.length, me + 60));
    const out = []; while (out.length < 3 && pool.length) { const t = pool.splice(Math.floor(R() * pool.length), 1)[0]; if (t !== S.team) out.push(t); }
    return out;
  }

  // ======== PROGRAM LIFE: practice & wear, staff, morale & redshirts, press, calendar, payroll, boosters & facilities, discipline ========
  const REV_CAP0 = 20.5; // $M: the House settlement's revenue-sharing cap for 2025-26, rising about 4% a year
  const revCap = () => +(REV_CAP0 * Math.pow(1.04, S.year - 2025)).toFixed(1);
  const POSV = { QB: 2.2, OT: 1.3, EDGE: 1.3, WR: 1.15, CB: 1.15, DT: 1.05, IOL: 0.95, S: 0.95, LB: 0.9, RB: 0.85, TE: 0.85, K: 0.3, P: 0.25 };
  const value = (p) => +(0.02 * Math.exp((p.ovr - 60) / 8) * (POSV[p.pos] || 1)).toFixed(2);
  const STAFF_ROLES = { OC: 'Offensive coordinator', DC: 'Defensive coordinator', RC: 'Recruiting coordinator', SD: 'Scouting director', SC: 'Strength & conditioning', PD: 'Player development' };
  const FAC = { weight: '🏋️ Weight room & training', stadium: '🏟️ Stadium & game day', recruit: '🏠 Recruiting lounge', academic: '📚 Academic center' };
  const staffSal = (r) => +(0.25 + Math.pow(Math.max(0, r - 55), 2) / 520).toFixed(2);
  const staffPool = () => +(6 + nilOf(S.team) * 0.2).toFixed(1);
  const staffCost = () => Object.values(S.prog.staff).reduce((t, c) => t + (c ? c.sal : 0), 0) + posCost();
  const sr = (k) => (S && S.prog && S.prog.staff[k] ? S.prog.staff[k].r : 65);
  const budget = () => isAcad(S.team) ? 0 : +(nilOf(S.team) + (S.prog ? S.prog.bonus : 0)).toFixed(1); // rev share + collective + booster bonus ($M a year)
  const payroll = () => S.roster.reduce((t, p) => t + (p.pay || 0), 0);
  const hours = () => Math.round(90 + (sr('RC') - 70));
  function mkCoach(role, r) { r = Math.round(clamp(r, 45, 97)); return { role, n: fakeName(), r, sal: staffSal(r), yrs: 0 }; }
  function setupPlayer(p) { if (p.m == null) p.m = 70 + Math.round(gauss() * 8); if (p.gpa == null) p.gpa = +clamp(2.9 + gauss() * 0.4, 1.7, 4).toFixed(2); if (p.gp == null) p.gp = 0; if (p.pay == null) p.pay = 0; }
  function scalePay() { // first-year contracts: about 85% of the budget, split by market value
    const tot = S.roster.reduce((t, p) => t + value(p), 0), k = tot ? budget() * 0.85 / tot : 0;
    for (const p of S.roster) p.pay = +(value(p) * Math.min(1.1, k)).toFixed(2);
  }
  function initProg() {
    const pr = prestige(), lvl = clamp(Math.round(1 + pr / 25), 1, 5), base = 62 + (pr - 50) * 0.35;
    S.prog = { fat: 10, prac: { int: 'balanced', focus: 'scout' }, staff: {}, boost: 60, fund: +(0.5 + nilOf(S.team) * 0.05).toFixed(1), bonus: 0, fac: { weight: lvl, stadium: lvl, recruit: lvl, academic: lvl }, press: null, event: null, camp: null, lobbied: false };
    for (const k of Object.keys(STAFF_ROLES)) S.prog.staff[k] = mkCoach(k, base + gauss() * 6);
    { const rs = realStaffFor(S.team); Object.assign(S.prog.staff, rs.roles); S.prog.pos = rs.pos; for (const k of Object.keys(STAFF_ROLES)) if (!rs.roles[k]) alumize(S.prog.staff[k], S.team, k); }
    for (const p of S.roster) setupPlayer(p);
    scalePay();
  }
  function teamMorale() { const L = S.roster.slice().sort((a, b) => b.ovr - a.ovr).slice(0, 44); return L.length ? L.reduce((t, p) => t + (p.m ?? 70), 0) / L.length : 70; }
  function myHomeGame() { if (S.phase !== 'regular' && !S.post) return null; const g = (currentGames() || []).find((x) => x.a === S.team || x.h === S.team); return g && g.h === S.team && !g.n ? g : null; }
  function progAdj() { // points this week's preparation, staff, morale, fatigue and home crowd add to your team
    if (!S.prog) return { off: 0, def: 0 };
    const P = S.prog, prep = { full: 1.0, balanced: 0.5, walk: 0 }[P.prac.int] + (P.prac.focus === 'scout' ? 0.6 : P.prac.focus === 'young' ? -0.3 : 0);
    const common = (prep + (teamMorale() - 65) / 15 - P.fat / 20 + (myHomeGame() ? (P.fac.stadium - 3) * 0.3 : 0)) / 2;
    const t = tacAdj(), lp = S.lure && S.lure.now ? 2 : 0; return { off: (sr('OC') - 70) / 8 + common + t.off - lp, def: -(sr('DC') - 70) / 8 - common + t.def + lp }; // an interim coach costs you
  }
  const injMult = () => (!S.prog ? 1 : ({ full: 1.6, balanced: 1, walk: 0.6 })[S.prog.prac.int] * (1 - (sr('SC') - 70) / 100) * (1 - 0.06 * (S.prog.fac.weight - 1)) * (1 + S.prog.fat / 100));
  const starterIds = () => { const d = depth(); return new Set(SLOTS.map((s) => d[s].st).filter(Boolean).map((p) => p.id)); };
  // ---- calendar ----
  const POST_DATES = { ccg: 'Sat, Dec 5 · early signing period Dec 2-4', r1: 'Dec 18-19', r2: 'Dec 31-Jan 1', r3: 'Jan 8-9', r4: 'Mon, Jan 19' };
  function dateLabel() {
    if (S.phase === 'regular') { const d = Y.dates && Y.dates[S.wi]; if (!d) return ''; const x = new Date(d + 'T12:00:00'); x.setFullYear(x.getFullYear() + S.year - Y.year); x.setDate(x.getDate() + ((6 - x.getDay() + 7) % 7)); return 'Sat ' + x.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
    if (S.phase === 'ccg') return POST_DATES.ccg;
    if (S.phase === 'playoff' && S.post) return POST_DATES['r' + S.post.rounds.length] || '';
    return '';
  }
  // ---- press conferences ----
  const PRESS = {
    loss: ['That was a tough one. What went wrong out there?', [['"That\'s on me. I have to coach better."', { m: 3, boo: -1, ad: 1 }], ['"We didn\'t execute. Nobody\'s job is safe this week."', { m: -4, boo: 2, ad: 1, rec: -1 }], ['"Credit to them. We\'ll watch the film and fix it."', { m: 1 }]]],
    win: ['Big win today. What\'s clicking?', [['"It\'s our players. They earned every bit of this."', { m: 3 }], ['"Recruits are watching. This is what we\'re building."', { rec: 3, m: -1 }], ['"We expected this. On to the next one."', { boo: 2, m: 1 }]]],
    hot: ['Some fans are calling for a change. Is your job in jeopardy?', [['"I\'m focused on Saturday. That\'s all."', { m: 1 }], ['"Judge me at the end of the season."', { ad: 2, boo: -2 }], ['"We need more support from the administration."', { ad: -5, boo: 3, rec: 1 }]]],
    rival: ['It\'s rivalry week. Any message for the other side?', [['"It\'s just another game on the schedule."', { m: -1, boo: -2 }], ['"This one means everything to our fans."', { boo: 4, m: 2 }], ['"We\'re taking that trophy home."', { m: 4, boo: 3, ad: -1 }]]],
    inj: ['You\'ve got some key players banged up. How do you handle it?', [['"Next man up. That\'s why we recruit depth."', { m: 2, rec: 1 }], ['"We\'ll be smart. Nobody plays before they\'re ready."', { m: 1, boo: -1 }], ['"Our training staff has to get these guys back."', { m: -2 }]]],
  };
  function makePress(res) {
    const nextG = (S.phase === 'regular' && S.sched[S.wi + 1]) ? myGame(S.sched[S.wi + 1]) : null;
    const rival = nextG && typeof trophyFor === 'function' ? trophyFor({ away: nextG.a, home: nextG.h, week: 1 }) : null;
    const key = S.ad.sec < 32 && res === 'L' ? 'hot' : rival ? 'rival' : S.roster.filter((p) => p.inj && starterIdsCache.has(p.id)).length >= 3 ? 'inj' : res === 'W' ? 'win' : 'loss';
    S.prog.press = { key, q: PRESS[key][0] + (rival ? ` (${rival.emoji} ${rival.name} next)` : '') };
  }
  let starterIdsCache = new Set();
  function answerPress(i) {
    const P = S.prog, opt = PRESS[P.press.key][1][i], e = opt[1];
    if (e.m) for (const p of S.roster) p.m = clamp(Math.round(p.m + e.m * 0.6), 5, 100);
    if (e.rec && S.rec) for (const p of S.rec.board) if (p.st === 'open') p.mi = clamp(p.mi + e.rec, 0, 110);
    if (e.boo) P.boost = clamp(P.boost + e.boo, 0, 100);
    if (e.ad) S.ad.sec = clamp(S.ad.sec + e.ad, 0, 100);
    S.news.unshift(`🎤 Press conference: ${opt[0]}`); P.press = null; save();
  }
  // ---- discipline, academics and tampering ----
  function makeEvent() {
    const P = S.prog, pool = S.roster.filter((p) => !p.inj && !p.susp && !p.inel);
    if (!pool.length || P.event) return;
    const x = R(), aca = 1 - 0.06 * (P.fac.academic - 1);
    if (x < 0.07 * aca) {
      const p = R() < 0.4 ? pickOne(pool.filter((q) => starterIdsCache.has(q.id)).concat(pool).slice(0, 60)) : pickOne(pool.filter((q) => !q.per || q.per.pro + q.per.tmp < 21).concat(pool.slice(0, 2)));
      const kind = pickOne(['missed curfew before the trip', 'skipped classes this week', 'was involved in a fight at a party', 'failed a team drug test']);
      P.event = { type: 'disc', pid: p.id, txt: `${p.pos} ${p.n} ${kind}.`, serious: /fight|drug/.test(kind), opts: ['🚫 Suspend him one game', '🤐 Handle it internally', ...(/fight|drug/.test(kind) ? ['🚪 Dismiss him from the team'] : [])] };
    } else if (x < 0.07 * aca + 0.05) {
      const p = pickOne(pool.filter((q) => q.gpa < 2.4).concat(pool.slice(0, 3)));
      P.event = { type: 'gpa', pid: p.id, txt: `${p.pos} ${p.n}'s GPA dipped to ${p.gpa.toFixed(2)}. He is at risk of being ineligible next season.`, opts: ['📖 Mandatory study hall', '👩‍🏫 Hire a tutor ($50K from the facilities fund)', '🙈 Let him figure it out'] };
    } else if (S.phase === 'regular' && S.wi >= 4 && x < 0.07 * aca + 0.05 + 0.06) {
      const cands = S.roster.filter((p) => p.ovr >= 76 && (p.pay || 0) < value(p) * 0.9 && !p.tamper);
      if (!cands.length) return;
      const p = cands.sort((a, b) => value(b) - value(a))[0], rival = pickOne(Object.keys(S.teams).filter((t) => t !== S.team && nilOf(t) >= nilOf(S.team)).concat([pickOne(Object.keys(S.teams))]));
      const offer = +(value(p) * (1.15 + R() * 0.3)).toFixed(2);
      P.event = { type: 'tamper', pid: p.id, offer, txt: `${p.pos} ${p.n}'s agent says ${rival} is quietly offering ${money(offer)} a year if he transfers. He makes ${money(p.pay || 0)} with you.`, opts: [`💵 Match it (${money(offer)})`, '🗣️ Sit down with him and his family', '🤷 Let it play out'] };
    }
  }
  function resolveEvent(i) {
    const P = S.prog, ev = P.event, p = byId(ev.pid); P.event = null;
    if (!p) return;
    if (ev.type === 'disc') {
      if (i === 0) { p.susp = 1; p.m = clamp(p.m - 10, 5, 100); for (const q of S.roster) q.m = clamp(q.m + 1, 5, 100); S.news.unshift(`🚫 ${p.pos} ${p.n} suspended one game.`); }
      else if (i === 1) { p.m = clamp(p.m + 4, 5, 100); if (R() < (ev.serious ? 0.55 : 0.25)) { S.ad.sec = clamp(S.ad.sec - 4, 0, 100); P.boost = clamp(P.boost - 3, 0, 100); S.news.unshift(`📰 The story about ${p.n} got out. The AD isn't happy it was handled quietly.`); } }
      else { S.roster = S.roster.filter((q) => q !== p); for (const q of S.roster) q.m = clamp(q.m + 2, 5, 100); S.ad.sec = clamp(S.ad.sec + 2, 0, 100); S.news.unshift(`🚪 ${p.pos} ${p.n} dismissed from the team.`); }
    } else if (ev.type === 'gpa') {
      if (i === 0) { p.gpa = +(p.gpa + 0.3).toFixed(2); p.m = clamp(p.m - 3, 5, 100); }
      else if (i === 1 && P.fund >= 0.05) { P.fund = +(P.fund - 0.05).toFixed(2); p.gpa = +(p.gpa + 0.45).toFixed(2); }
    } else if (ev.type === 'tamper') {
      if (i === 0) { p.pay = ev.offer; p.m = clamp(p.m + 6, 5, 100); S.news.unshift(`💵 You matched the offer: ${p.n} now makes ${money(ev.offer)}.`); }
      else if (i === 1) { p.m = clamp(p.m + 5, 5, 100); if (R() < 0.5) p.tamper = 1; }
      else { p.tamper = 1; p.m = clamp(p.m - 10, 5, 100); }
    }
    save();
  }
  // ---- the weekly cycle: runs after each step's games ----
  function progWeek(mg, res) {
    if (!S.prog) initProg();
    const P = S.prog;
    if (P.press) answerPress(2); // unanswered questions get the safe answer
    if (P.event) resolveEvent(1);
    const st = starterIds(); starterIdsCache = st;
    // fatigue and practice focus
    P.fat = clamp(P.fat + (mg ? ({ full: 9, balanced: 4, walk: -4 })[P.prac.int] : -15) - (4 + (sr('SC') - 70) / 10), 0, 100);
    if (S.tac) { const b = 9 + (P.prac.focus === 'fund' ? 6 : 0); S.tac.fo = Math.min(100, S.tac.fo + b + (sr('OC') - 70) / 10); S.tac.fd = Math.min(100, S.tac.fd + b + (sr('DC') - 70) / 10); }
    for (const p of S.roster) {
      if (P.prac.focus === 'young' && p.cls <= 2 && R() < 0.35) { if (p.ovr < (p.pa ?? 99)) p.ovr++; }
      if (P.prac.focus === 'fund' && st.has(p.id) && R() < 0.12) { if (p.ovr < (p.pa ?? 99)) p.ovr++; }
    }
    // games played (for the 4-game redshirt rule), suspensions, morale
    const d = depth(), best = {}; for (const s of SLOTS) { const x = d[s].st; if (x) best[x.pos] = Math.min(best[x.pos] ?? 99, x.ovr); }
    for (const p of S.roster) {
      if (mg && st.has(p.id)) p.gp = (p.gp || 0) + 1;
      if (p.susp && mg) p.susp--;
      let dm = res === 'W' ? 1 : res === 'L' ? -2 : 0;
      if (st.has(p.id)) dm += 0.75; else if (p.cls >= 2 && p.ovr >= (best[p.pos] ?? 99) - 2) dm -= 3;
      if (p.promise && !st.has(p.id) && S.phase === 'regular' && S.wi >= 6) { dm -= 5; if (!p.promiseBroken) { p.promiseBroken = 1; S.news.unshift(`😠 ${p.pos} ${p.n} says he was promised playing time.`); } }
      p.m = clamp(Math.round((p.m ?? 70) + dm * (p.per && p.per.tmp <= 7 ? 1.4 : p.per && p.per.tmp >= 15 ? 0.7 : 1)), 5, 100);
    }
    // boosters
    if (mg && res) { const tro = typeof trophyFor === 'function' ? trophyFor({ away: mg.a, home: mg.h, week: 1 }) : null; P.boost = clamp(P.boost + (res === 'W' ? 2 : -3) + (tro ? (res === 'W' ? 4 : -4) : 0), 0, 100); }
    if (mg && res) makePress(res);
    makeEvent(); syncAll(); inboxWeek(mg); poyMail(); lureCheck();
  }
  // ---- offseason pieces ----
  function staffCarousel() { // good assistants get poached after good seasons
    const out = [], T = TM(S.team);
    for (const [k, c] of Object.entries(S.prog.staff)) {
      if (!c) continue; c.yrs++; c.r = clamp(c.r + (R() < 0.5 ? 1 : 0), 45, 97);
      const pr = c.r >= 78 ? (c.r - 76) / 40 + (T.w >= 10 ? 0.12 : 0) : 0;
      if (R() < pr) { const job = pickOne(Object.keys(S.teams).filter((t) => t !== S.team)); out.push(`${STAFF_ROLES[k]} ${c.n} left to become the head coach at ${job}.`); treeAdd(c.n, k, job, c.r); S.prog.staff[k] = null; }
    }
    if (!S.prog.pos) S.prog.pos = realStaffFor(S.team).pos;
    for (const c of S.prog.pos.slice()) {
      c.yrs = (c.yrs || 0) + 1; if (R() < 0.5) c.r = Math.min(97, c.r + 1);
      const pp = c.r >= 76 ? (c.r - 74) / 45 + (T.w >= 10 ? 0.08 : 0) : 0.03;
      if (R() < pp) { const job = pickOne(Object.keys(S.teams).filter((t) => t !== S.team)); out.push(`${PGRP[c.grp]} coach ${c.n} left to become the ${['QB', 'RB', 'WR', 'TE', 'OL'].includes(c.grp) ? 'offensive' : 'defensive'} coordinator at ${job}.`); treeAdd(c.n, '', job, c.r, c.grp); S.prog.pos = S.prog.pos.filter((x) => x !== c); }
    }
    const pr = prestige(), market = [], key = { OC: 'OC', DC: 'DC', RC: 'RC', SC: 'SC' };
    for (const k of Object.keys(STAFF_ROLES)) {
      const n = S.prog.staff[k] ? 2 : 3, reals = key[k] ? marketReal(key[k], k === 'OC' || k === 'DC' ? 2 : 1) : [];
      for (const [t, e] of reals) { const c = realCoach(k, t, staffLvl(t) + (prestigeOf(t) < pr ? 2 : 0), e); c.title = `${e[1]}, ${t}`; market.push(c); }
      for (let i = reals.length; i < n; i++) market.push(mkCoach(k, 58 + (pr - 50) * 0.3 + gauss() * 9 + (R() < 0.15 ? 10 : 0))); // named after former players below
    }
    market.sort((a, b) => a.role.localeCompare(b.role) || b.r - a.r);
    treeMarket(market);
    for (const g of Object.keys(PGRP)) {
      const short = PWANT[g] - S.prog.pos.filter((c) => c.grp === g).length, n = short > 0 ? 3 : 1;
      const got = marketReal(g, n); for (const [t, e] of got) { const c = mkPosCoach(g, staffLvl(t) + 2, e, t); c.title = `${e[1]}, ${t}`; market.push(c); }
      for (let i = got.length; i < n; i++) market.push(mkPosCoach(g, staffLvl(S.team) - 2));
    }
    alumMarket(market);
    for (const t of out) S.news.unshift('👔 ' + t);
    return { left: out, market, hunt: huntList() };
  }
  function hireCoach(c) { if (c.grp) return hirePos(c); const cur = S.prog.staff[c.role]; const buy = cur ? +(cur.sal * 0.5).toFixed(2) : 0; if (staffCost() - (cur ? cur.sal : 0) + c.sal > staffPool() + 1e-9) return 'That salary doesn\'t fit your staff pool.'; if (buy > S.prog.fund + 1e-9) return 'You can\'t cover the buyout from the facilities fund.'; S.prog.fund = +(S.prog.fund - buy).toFixed(2); S.prog.staff[c.role] = c; S.offseason.staff.market = S.offseason.staff.market.filter((x) => x !== c); S.news.unshift(`✍️ Hired ${c.n}${c.from && c.from !== S.team ? ' from ' + c.from : ''} as ${STAFF_ROLES[c.role].toLowerCase()} (${c.r}).`); return ''; }
  function retentionList() { if (isAcad(S.team)) return []; return S.roster.filter((p) => p.ovr >= 74 && p.cls <= 3 && value(p) > (p.pay || 0) * 1.4).sort((a, b) => value(b) - value(a)).slice(0, 12); }
  function resolveRetention() {
    const O = S.offseason; const keep = new Set(O.raises || []);
    for (const p of retentionList()) { if (keep.has(p.id)) { p.pay = value(p); p.m = clamp(p.m + 8, 5, 100); } else if (R() < 0.35 + (p.tamper ? 0.25 : 0)) { S.roster = S.roster.filter((q) => q !== p); O.gone.push({ n: p.n, pos: p.pos, ovr: p.ovr, cls: clsText(p), why: 'entered the portal for a bigger NIL deal' }); O.retLost = (O.retLost || 0) + 1; } }
    O.pool = +(budget() - payroll()).toFixed(1);
  }
  const FAC_COST = (lvl) => +((lvl + 1) * 0.8 * (1 + nilOf(S.team) / 30)).toFixed(1);
  function upgrade(k) { const P = S.prog, c = FAC_COST(P.fac[k]); if (P.fac[k] >= 5) return 'Already top of the line.'; if (P.fund < c) return 'Not enough in the facilities fund.'; P.fund = +(P.fund - c).toFixed(1); P.fac[k]++; S.news.unshift(`🏗️ Upgraded ${FAC[k]} to level ${P.fac[k]}.`); save(); return ''; }
  function lobbyAD() { const P = S.prog; if (P.lobbied) return 'You already asked this year.'; P.lobbied = true; if (R() < S.ad.sec / 110) { const g = +(0.5 + nilOf(S.team) * 0.05).toFixed(1); P.fund = +(P.fund + g).toFixed(1); S.news.unshift(`🤝 The AD found ${money(g)} for facilities.`); return `The AD said yes: +${money(g)}.`; } S.ad.sec = clamp(S.ad.sec - 5, 0, 100); return 'The AD said no, and wasn\'t thrilled you asked.'; }
  const CAMPS = { elite: ['⭐ Elite camp', 0.3, 'Top prospects get a long look: 3- and 4-stars on next year\'s board start more interested.'], satellite: ['🚌 Satellite camp tour', 0.2, 'Every prospect starts a little warmer, and you find 3 under-the-radar gems.'], ov: ['🎉 Big official-visit weekend', 0.5, 'Your 6 best targets start much warmer.'], none: ['😴 Skip camps', 0, 'Save the money.'] };
  function seasonDonations() { const P = S.prog, T = TM(S.team); const don = +((P.boost / 100) * (0.15 * nilOf(S.team) + 1.5) + T.w * 0.15).toFixed(1); P.fund = +(P.fund + don * (isAcad(S.team) ? 1 : 0.6)).toFixed(1); P.bonus = isAcad(S.team) ? 0 : +(don * 0.4).toFixed(1); P.lastDon = don; return don; }
  function academicsCheck() {
    const out = [];
    for (const p of S.roster) { p.gpa = +clamp(p.gpa + gauss() * 0.15 + 0.03 * (S.prog.fac.academic - 3), 1.5, 4).toFixed(2); p.inel = 0;
      if (p.gpa < 2.0) { if (S.prog.fac.academic >= 4 && R() < 0.5) { p.gpa = 2.0; out.push(`📚 ${p.n} saved his eligibility in summer school.`); } else { p.inel = 1; out.push(`📕 ${p.pos} ${p.n} is academically ineligible this season.`); } } }
    for (const t of out) S.news.unshift(t);
  }

  // ==== Football Manager layer: attributes, potential, personality, scouting, schemes, inbox, conversations ====
  const ATTR_LAB = { SPD: 'Speed', STR: 'Strength', AGI: 'Agility', STA: 'Stamina', IQ: 'Football IQ', ARM: 'Arm strength', ACC: 'Accuracy', POC: 'Pocket presence', DEC: 'Decisions', VIS: 'Vision', ELU: 'Elusiveness', BTK: 'Break tackles', HND: 'Hands', RTE: 'Route running', REL: 'Release', BLK: 'Blocking', PBK: 'Pass blocking', RBK: 'Run blocking', TEC: 'Technique', PRS: 'Pass rush', BSH: 'Block shedding', TKL: 'Tackling', PUR: 'Pursuit', COV: 'Coverage', BAL: 'Ball skills', KPW: 'Kick power', KAC: 'Kick accuracy' };
  const POS_ATTR = { // attribute -> weight in the overall
    QB: { ACC: 3, DEC: 3, ARM: 2, POC: 2, IQ: 2, SPD: 1, AGI: 0.5, STA: 0.5 },
    RB: { VIS: 2.5, ELU: 2, BTK: 2, SPD: 2.5, AGI: 1.5, HND: 1, PBK: 0.5, STR: 1, STA: 0.5 },
    WR: { RTE: 2.5, HND: 2.5, SPD: 2.5, REL: 1.5, AGI: 1.5, IQ: 0.5, STA: 0.5 },
    TE: { BLK: 2, HND: 2, RTE: 1.5, STR: 1.5, SPD: 1, IQ: 0.5, STA: 0.5 },
    OT: { PBK: 3, RBK: 2, TEC: 2, STR: 2, AGI: 1, IQ: 0.5, STA: 0.5 },
    IOL: { RBK: 3, PBK: 2, TEC: 2, STR: 2.5, IQ: 0.5, AGI: 0.5, STA: 0.5 },
    EDGE: { PRS: 3, BSH: 2, SPD: 2, STR: 1.5, TKL: 1, AGI: 1, STA: 0.5 },
    DT: { BSH: 3, STR: 3, PRS: 1.5, TKL: 1, TEC: 1, STA: 0.5 },
    LB: { TKL: 2.5, PUR: 2, IQ: 2, COV: 1.5, BSH: 1, SPD: 1.5, STA: 0.5 },
    CB: { COV: 3, SPD: 2.5, BAL: 2, AGI: 2, IQ: 0.5, TKL: 0.5, STA: 0.5 },
    S: { COV: 2.5, TKL: 2, BAL: 1.5, IQ: 2, SPD: 1.5, AGI: 0.5, STA: 0.5 },
    K: { KPW: 3, KAC: 3, IQ: 0.5 }, P: { KPW: 3, KAC: 3, IQ: 0.5 },
  };
  const toAttr = (ovr) => 1 + (ovr - 40) * 19 / 59, toOvr = (a) => 40 + (a - 1) * 59 / 19;
  function ovrOf(p) { const W = POS_ATTR[p.pos]; let s = 0, w = 0; for (const [k, x] of Object.entries(W)) { s += x * (p.at[k] || 1); w += x; } return Math.round(toOvr(s / w)); }
  function fitAttrs(p, target) { // nudge attributes one point at a time until the overall matches
    const W = POS_ATTR[p.pos], keys = Object.keys(W);
    for (let n = 0; n < 400; n++) {
      const cur = ovrOf(p); if (cur === target) break; const up = cur < target;
      const cand = keys.filter((k) => (up ? p.at[k] < 20 : p.at[k] > 1)); if (!cand.length) break;
      const wt = cand.map((k) => W[k] * (up ? (21 - p.at[k]) * (k === 'SPD' && p.cls >= 3 ? 0.3 : 1) : p.at[k]));
      let x = R() * wt.reduce((a, b) => a + b, 0), pick = cand[0]; for (let i = 0; i < cand.length; i++) { x -= wt[i]; if (x <= 0) { pick = cand[i]; break; } }
      p.at[pick] += up ? 1 : -1;
    }
    p.ovr = ovrOf(p);
  }
  const MW = { QB: 215, RB: 210, WR: 192, TE: 245, OT: 310, IOL: 305, EDGE: 255, DT: 295, LB: 230, CB: 188, S: 200, K: 190, P: 205 };
  const MH = { QB: 75, RB: 70.5, WR: 73, TE: 76.5, OT: 77.5, IOL: 75.5, EDGE: 76, DT: 75, LB: 73.5, CB: 72, S: 72.5, K: 72, P: 74.5 };
  function genAttrs(p) {
    const t = toAttr(p.ovr); p.at = {};
    if (!p.w) p.w = Math.round(MW[p.pos] + gauss() * 12); if (!p.h) p.h = Math.round(MH[p.pos] + gauss() * 1.6);
    const dw = p.w - MW[p.pos], dh = p.h - MH[p.pos];
    const phys = { STR: dw / 16, SPD: -dw / 24, AGI: -dw / 28 - dh / 4, ARM: dh / 5, POC: dh / 6, BLK: dw / 20, PBK: dh / 4, BSH: dw / 22, COV: dh / 5, RTE: -dh / 6, ELU: -dw / 20 };
    for (const k of Object.keys(POS_ATTR[p.pos])) p.at[k] = clamp(Math.round(t + gauss() * 1.7 + (k === 'STR' && p.cls === 1 ? -1 : 0) + clamp(phys[k] || 0, -3, 3)), 1, 20);
    fitAttrs(p, p.ovr);
  }
  const PER_KEYS = { pro: 'Professionalism', amb: 'Ambition', loy: 'Loyalty', tmp: 'Temperament' };
  function genExtra(p) {
    if (!p.at || !POS_ATTR[p.pos] || Object.keys(POS_ATTR[p.pos]).some((k) => p.at[k] == null)) genAttrs(p);
    if (p.pa == null) p.pa = clamp(Math.round(p.ovr + ({ 1: 14, 2: 10, 3: 6, 4: 2 })[p.cls] + gauss() * 5 + (p.stars >= 4 ? 2 : 0)), p.ovr, 99);
    if (!p.per) { p.per = {}; for (const k of Object.keys(PER_KEYS)) p.per[k] = clamp(Math.round(11 + gauss() * 4.5), 1, 20); }
    if (p.sb == null) { p.sb = +(gauss() * 6).toFixed(1); p.pb = +(gauss() * 7).toFixed(1); }
  }
  function syncAttrs(p) { genExtra(p); if (ovrOf(p) !== p.ovr) fitAttrs(p, p.ovr); }
  function syncAll() { if (S && S.roster) { fixNums(); for (const p of S.roster) syncAttrs(p); } }
  function perLabel(p) {
    const q = p.per; if (!q) return 'Unknown';
    if (q.pro >= 16 && q.tmp >= 13) return 'Model professional'; if (q.pro >= 15) return 'Professional'; if (q.amb >= 16 && q.loy <= 8) return 'Mercenary';
    if (q.amb >= 16) return 'Driven'; if (q.loy >= 16) return 'Loyal'; if (q.tmp <= 6) return 'Volatile'; if (q.pro <= 6) return 'Casual'; if (q.amb <= 6) return 'Easygoing'; return 'Balanced';
  }
  function devOvr(p, gain) { // offseason growth toward his hidden potential, sped up by professionalism
    const pro = p.per ? p.per.pro : 11; let g = gain * (0.75 + pro / 40) + (p.push ? 1 : 0) + (S && S.prog ? (posTeach(grpOf(p.pos)) - 65) / 18 : 0); p.push = 0;
    const room = (p.pa ?? 99) - p.ovr; g = room <= 0 ? (R() < 0.3 ? 1 : 0) : Math.min(g, room + 1);
    return clamp(Math.round(p.ovr + g), 40, 99);
  }
  // ---- player types: what kind of player he is at his position, from his attributes, height and weight ----
  // [label, attribute weights, {h: per inch over the position norm, w: per pound}, what it means]
  const ARCH = {
    QB: [['Pocket passer', { ACC: 1, POC: 1, DEC: 0.6, SPD: -0.8 }, { h: 0.3 }, 'Wins from the pocket with accuracy and poise; not much of a runner.'], ['Dual threat', { SPD: 1, AGI: 0.6, ACC: 0.5 }, {}, 'Beats you with his arm and his legs.'], ['Gunslinger', { ARM: 1.2, DEC: -0.5, POC: 0.3 }, {}, 'Huge arm and fearless throws, with some risky decisions.'], ['Game manager', { DEC: 1, IQ: 0.8, ARM: -0.6 }, {}, 'Smart and careful: protects the ball and gets you into the right play.'], ['Scrambler', { SPD: 0.8, AGI: 1, ACC: -0.7 }, {}, 'Extends plays with his feet; the passing is still a work in progress.']],
    RB: [['Power back', { BTK: 1, STR: 1, SPD: -0.4 }, { w: 0.06 }, 'Runs through contact and finishes runs falling forward.'], ['Speed back', { SPD: 1.2, ELU: 0.4 }, { w: -0.04 }, 'Home-run hitter who turns the corner and outruns angles.'], ['Elusive back', { ELU: 1.1, AGI: 1, VIS: 0.3 }, {}, 'Makes the first man miss in a phone booth.'], ['Receiving back', { HND: 1.2, PBK: 0.6 }, {}, 'A weapon on third down: catches and protects.'], ['Workhorse', { VIS: 0.8, STA: 1, BTK: 0.5 }, {}, 'Durable every-down back with good vision.']],
    WR: [['Deep threat', { SPD: 1.2, REL: 0.6 }, {}, 'Takes the top off the defense.'], ['Possession receiver', { HND: 1.2, RTE: 0.6, SPD: -0.4 }, {}, 'Reliable hands, moves the chains.'], ['Slot receiver', { AGI: 1.1, RTE: 0.6 }, { h: -0.4 }, 'Quick in and out of breaks working the middle.'], ['Route technician', { RTE: 1.2, REL: 0.8 }, {}, 'Creates separation with precise routes.'], ['Contested catcher', { HND: 0.8, STA: 0.2 }, { h: 0.6, w: 0.03 }, 'Big frame that wins 50-50 balls and red-zone fades.']],
    TE: [['Blocking tight end', { BLK: 1.2, STR: 0.8, RTE: -0.4 }, { w: 0.04 }, 'An extra lineman in the run game.'], ['Receiving tight end', { HND: 1, RTE: 1, BLK: -0.4 }, {}, 'A big slot receiver who stretches the seam.'], ['Move tight end', { SPD: 1.1, HND: 0.5 }, { w: -0.03 }, 'Lines up everywhere and creates mismatches.'], ['Balanced tight end', { BLK: 0.6, HND: 0.6 }, {}, 'Does a bit of everything.']],
    OT: [['Pass protector', { PBK: 1.2, AGI: 0.7 }, { h: 0.3 }, 'Long, light-footed blindside protector.'], ['Road grader', { RBK: 1.2, STR: 0.9 }, { w: 0.03 }, 'Moves people in the run game.'], ['Technician', { TEC: 1.2, IQ: 0.6 }, {}, 'Sound hands and footwork; rarely beats himself.']],
    IOL: [['Mauler', { RBK: 1.1, STR: 1.1 }, { w: 0.03 }, 'Big, nasty run blocker.'], ['Pass protector', { PBK: 1.2, TEC: 0.4 }, {}, 'Anchors against bull rushes and keeps the pocket clean.'], ['Zone blocker', { AGI: 1.2, RBK: 0.5 }, { w: -0.03 }, 'Athletic enough to reach and climb to linebackers.'], ['Technician', { TEC: 1.1, IQ: 0.8 }, {}, 'Smart, sound and dependable.']],
    EDGE: [['Speed rusher', { SPD: 1.2, AGI: 0.6, PRS: 0.5, STR: -0.5 }, { w: -0.04 }, 'Wins around the corner with burst and bend.'], ['Power rusher', { STR: 1.1, PRS: 0.8 }, { w: 0.03 }, 'Bull rushes tackles into the quarterback.'], ['Run stuffer', { BSH: 1.2, TKL: 0.8, PRS: -0.4 }, { w: 0.03 }, 'Sets the edge and shuts down the run.'], ['Hybrid rusher', { SPD: 0.6, TKL: 0.6, AGI: 0.5 }, {}, 'Stands up, drops into coverage and rushes.']],
    DT: [['Nose tackle', { STR: 1.2, BSH: 0.8, PRS: -0.5 }, { w: 0.04 }, 'Eats double teams in the middle.'], ['Interior pass rusher', { PRS: 1.3, TEC: 0.4 }, { w: -0.03 }, 'A 3-technique who collapses the pocket.'], ['Run stuffer', { BSH: 1.1, TKL: 0.8 }, {}, 'Plugs gaps and makes tackles at the line.'], ['Penetrator', { TEC: 1, PRS: 0.6, STA: 0.3 }, {}, 'Quick first step into the backfield.']],
    LB: [['Run-and-chase', { SPD: 1.1, PUR: 1 }, {}, 'Sideline-to-sideline range.'], ['Thumper', { TKL: 1.1, BSH: 0.9 }, { w: 0.03 }, 'Downhill run stopper who fills gaps hard.'], ['Coverage linebacker', { COV: 1.2, SPD: 0.5 }, {}, 'Covers backs and tight ends.'], ['Field general', { IQ: 1.3, TKL: 0.4 }, {}, 'The quarterback of the defense.']],
    CB: [['Press corner', { COV: 0.8, SPD: 0.6 }, { h: 0.5 }, 'Long and physical at the line.'], ['Ballhawk', { BAL: 1.3, COV: 0.3 }, {}, 'Turns pass breakups into interceptions.'], ['Zone corner', { IQ: 1.1, COV: 0.6, SPD: -0.4 }, {}, 'Reads the quarterback and breaks on the ball.'], ['Slot corner', { AGI: 1.2, TKL: 0.4 }, { h: -0.4 }, 'Quick enough to mirror slot receivers.'], ['Speed corner', { SPD: 1.3 }, {}, 'Can run with anyone deep.']],
    S: [['Center fielder', { SPD: 1, COV: 0.8 }, {}, 'Single-high range over the top.'], ['Box safety', { TKL: 1.2, STR: 0.3, COV: -0.4 }, { w: 0.03 }, 'An enforcer who plays like a linebacker.'], ['Ballhawk', { BAL: 1.3, IQ: 0.4 }, {}, 'Always around the football.'], ['Hybrid safety', { COV: 0.6, TKL: 0.6, AGI: 0.4 }, {}, 'Covers the slot and plays the run.']],
    K: [['Big leg', { KPW: 1.3 }, {}, 'Range from 55 yards and touchbacks on kickoffs.'], ['Accurate kicker', { KAC: 1.3 }, {}, 'Automatic inside 45 yards.']],
    P: [['Big leg', { KPW: 1.3 }, {}, 'Booms it and flips field position.'], ['Directional punter', { KAC: 1.3 }, {}, 'Pins returners inside the 10.']],
  };
  function archOf(p) {
    const L = ARCH[p.pos]; if (!L) return null; genExtra(p);
    const keys = Object.keys(POS_ATTR[p.pos]), avg = keys.reduce((t, k) => t + (p.at[k] || 0), 0) / keys.length;
    const dh = (p.h || MH[p.pos]) - MH[p.pos], dw = (p.w || MW[p.pos]) - MW[p.pos];
    let best = null, bv = -1e9;
    for (const a of L) { let v = 0; for (const [k, w] of Object.entries(a[1])) v += w * ((p.at[k] ?? avg) - avg); v += (a[2].h || 0) * dh + (a[2].w || 0) * dw; if (v > bv) { bv = v; best = a; } }
    return { n: best[0], d: best[3] };
  }
  const archTxt = (p) => { const a = archOf(p); return a ? a.n : ''; };
  const archTag = (p) => { const a = archOf(p); return a ? ` <span class="arch" title="${esc(a.d)}">${esc(a.n)}</span>` : ''; };
  // ---- stars (FM-style ability and potential), scouting fog of war ----
  let refCache = [null, 0];
  function refLvl() { const key = S.roster.length + ':' + S.year + ':' + S.wi + ':' + S.phase; if (refCache[0] !== key) { const L = S.roster.map((p) => p.ovr).sort((a, b) => b - a).slice(0, 24); refCache = [key, L.reduce((t, x) => t + x, 0) / Math.max(1, L.length)]; } return refCache[1]; }
  const starsOf = (v) => clamp(Math.round((3.5 + (v - refLvl()) * 1.5 / 9) * 2) / 2, 0.5, 5); // FM-style: stars are relative to your own starters
  const starTxt = (n) => `<span class="stars" title="${n} stars">${'★'.repeat(Math.floor(n))}${n % 1 ? '½' : ''}</span>`;
  const isMine = (p) => !!(S && S.roster.includes(p));
  function know(p) { if (isMine(p)) return 100; if (p.k == null) p.k = Math.round(clamp((p.real ? 40 : p.tr ? 25 : 15) + (sr('SD') - 60) / 2, 5, 90)); return p.k; }
  function estOvr(p) { genExtra(p); const u = 1 - know(p) / 100, mid = p.ovr + p.sb * u; return { mid: clamp(Math.round(mid), 40, 99), lo: clamp(Math.round(mid - 9 * u), 40, 99), hi: clamp(Math.round(mid + 9 * u), 40, 99) }; }
  const ovrTxt = (p) => { const e = estOvr(p); return e.hi - e.lo <= 1 ? String(e.mid) : `${e.lo}–${e.hi}`; };
  function attrTxt(p, k) { const u = 1 - know(p) / 100, c = p.at[k] + p.sb * 19 / 59 * u; const lo = clamp(Math.round(c - 4 * u), 1, 20), hi = clamp(Math.round(c + 4 * u), 1, 20); return lo === hi ? String(lo) : `${lo}-${hi}`; }
  function paEst(p) { genExtra(p); const u = isMine(p) ? clamp(1 - (sr('PD') - 40) / 60, 0.15, 1) * 0.6 : 1 - know(p) / 100; return Math.max(p.ovr - (isMine(p) ? 0 : 99), p.pa + p.pb * u); }
  const caStars = (p) => starsOf(isMine(p) ? p.ovr : estOvr(p).mid), paStars = (p) => Math.max(caStars(p), starsOf(paEst(p) - (isMine(p) ? 0 : 8 * (1 - know(p) / 100))));
  const potTxt = (p) => starTxt(paStars(p)) + (!isMine(p) && know(p) < 60 ? '<span class="hint" title="Not scouted enough to be sure: could be higher">+?</span>' : '');
  function scoutMore(p, amt) { const k0 = know(p); p.k = clamp(Math.round(k0 + amt), 0, 100); return p.k - k0; }
  function revealNote(p) { // what your scouts got wrong shows up once he's yours
    const u = 1 - (p.k ?? 100) / 100, miss = Math.round(p.sb * u);
    if (Math.abs(miss) >= 4) S.news.unshift(miss > 0 ? `🔎 Scouting miss: ${p.pos} ${p.n} is a ${p.ovr}, not the ${p.ovr + miss} we thought.` : `💎 Hidden gem: ${p.pos} ${p.n} is a ${p.ovr}, better than the ${p.ovr + miss} our scouts saw.`);
    p.k = 100;
  }
  // ---- schemes, scheme fit and familiarity ----
  const OFF_S = {
    pro: { n: 'Pro Style', eng: 'balanced', d: 'Under center and shotgun, play action and a downhill run game. Rewards smart quarterbacks, blocking tight ends and a sound line.', key: { QB: ['DEC', 'ACC', 'POC'], TE: ['BLK', 'HND'], OT: ['PBK', 'RBK'], IOL: ['RBK', 'TEC'], RB: ['VIS', 'BTK'], WR: ['RTE', 'HND'] }, w: { TE: 1.3 } },
    spread: { n: 'Spread RPO', eng: 'spread', d: 'Space the field and put defenders in conflict. A mobile QB, quick receivers and a zone-blocking line.', key: { QB: ['SPD', 'DEC'], WR: ['SPD', 'AGI'], RB: ['ELU', 'SPD'], OT: ['AGI', 'PBK'], IOL: ['AGI', 'RBK'], TE: ['HND', 'SPD'] }, w: { SLOT: 1.2, TE: 0.7 } },
    air: { n: 'Air Raid', eng: 'airraid', d: 'Four wides, quick game and mesh all day. An accurate QB, great route runners and a pass-blocking line.', key: { QB: ['ACC', 'DEC'], WR: ['RTE', 'HND'], OT: ['PBK'], IOL: ['PBK'], RB: ['HND', 'ELU'], TE: ['HND', 'RTE'] }, w: { WR1: 1.3, WR2: 1.3, SLOT: 1.3, TE: 0.5, RB: 0.7 } },
    power: { n: 'Power Run', eng: 'power', d: 'Gap schemes, pulling guards and a bell-cow back. A big, physical line and a tackle-breaking running back.', key: { RB: ['BTK', 'STR'], OT: ['RBK', 'STR'], IOL: ['RBK', 'STR'], TE: ['BLK', 'STR'], QB: ['POC', 'DEC'], WR: ['HND'] }, w: { RB: 1.6, TE: 1.2, LG: 1.2, RG: 1.2, C: 1.1, SLOT: 0.6 } },
    option: { n: 'Triple Option', eng: 'option', d: 'Flexbone option football. A running QB with a high football IQ, tough backs and a line that gets to the second level.', key: { QB: ['SPD', 'IQ'], RB: ['VIS', 'SPD'], IOL: ['RBK', 'AGI'], OT: ['RBK', 'AGI'], WR: ['SPD'] }, w: { QB: 1.2, RB: 1.5, WR1: 0.6, WR2: 0.6, SLOT: 0.5 } },
    vert: { n: 'Vertical Passing', eng: 'vertical', d: 'Take shots downfield. A big arm with poise in the pocket, burners outside and a line that holds up on deep drops.', key: { QB: ['ARM', 'POC'], WR: ['SPD', 'REL'], OT: ['PBK', 'TEC'], IOL: ['PBK'], TE: ['RTE'] }, w: { WR1: 1.3, WR2: 1.3, OT: 1.1 } },
  };
  const DEF_S = {
    '43': { n: '4-3 Over', d: 'Four down linemen who win their gaps and linebackers who fill hard. Big, strong interior and sure tacklers.', key: { DT: ['BSH', 'STR'], EDGE: ['BSH', 'TKL'], LB: ['TKL', 'PUR'], S: ['TKL'], CB: ['COV'] }, w: { DT: 1.2, DT2: 1.2, LB2: 1.1, NB: 0.7 } },
    '34': { n: '3-4 Odd', d: 'Two-gapping nose tackle and outside linebackers who rush the passer. Needs speed off the edge and rangy linebackers.', key: { EDGE: ['PRS', 'SPD'], DT: ['STR', 'BSH'], LB: ['PUR', 'SPD'], S: ['COV'], CB: ['COV'] }, w: { EDGE: 1.25, EDGE2: 1.25, DT2: 0.8 } },
    nickel: { n: '4-2-5 Nickel', d: 'A fifth defensive back on the field every down to match spread offenses. Coverage everywhere, linebackers who can run.', key: { CB: ['COV', 'AGI'], S: ['COV', 'IQ'], LB: ['COV', 'SPD'], EDGE: ['PRS'] }, w: { NB: 1.4, LB2: 0.6, S: 1.1, S2: 1.1 } },
    press: { n: 'Press Man (Cover 1)', d: 'Get in their faces and win one-on-one, with a free safety over the top. Elite corners and a pass rush required; high risk, high reward.', key: { CB: ['COV', 'SPD', 'BAL'], S: ['SPD', 'BAL'], EDGE: ['PRS'], LB: ['COV'] }, w: { CB1: 1.35, CB2: 1.35, NB: 1.2, EDGE: 1.1, EDGE2: 1.1 } },
    '335': { n: '3-3-5 Tite', d: 'Three-man front with five defensive backs and safeties who play like linebackers. Fast linebackers and physical safeties.', key: { LB: ['PUR', 'SPD'], S: ['TKL', 'SPD'], DT: ['BSH'], EDGE: ['SPD'], CB: ['COV'] }, w: { S: 1.2, S2: 1.2, LB: 1.1, DT2: 0.7 } },
  };
  const ENG2OFF = { balanced: 'pro', spread: 'spread', airraid: 'air', power: 'power', option: 'option', vertical: 'vert' };
  function initTac() {
    let eng = 'balanced'; try { eng = E.styleKey(D.teams[S.team] || {}, NAT); } catch (e) {}
    S.tac = { off: ENG2OFF[eng] || 'pro', def: confOf(S.team) === 'Big 12' || eng === 'airraid' ? 'nickel' : '43', fo: 100, fd: 100 };
  }
  const offS = () => OFF_S[(S.tac || {}).off] || OFF_S.pro, defS = () => DEF_S[(S.tac || {}).def] || DEF_S['43'];
  function schemeOf(t) { // the schemes another program runs (from its real style); yours come from S.tac
    if (t === S.team && S.tac) return { off: S.tac.off, def: S.tac.def };
    let eng = 'balanced'; try { eng = E.styleKey(D.teams[t] || {}, NAT); } catch (e) {}
    return { off: ENG2OFF[eng] || 'pro', def: confOf(t) === 'Big 12' || eng === 'airraid' ? 'nickel' : eng === 'option' ? '335' : '43' };
  }
  function fitFor(p, sc) { // how well his best traits match what a scheme asks of his position
    if (!p.at || !POS_ATTR[p.pos]) return 0; const key = (OFFP.has(p.pos) ? OFF_S[sc.off] || OFF_S.pro : DEF_S[sc.def] || DEF_S['43']).key[p.pos]; if (!key) return 0;
    const all = Object.keys(POS_ATTR[p.pos]), avg = all.reduce((t, k) => t + p.at[k], 0) / all.length;
    return key.reduce((t, k) => t + (p.at[k] ?? avg), 0) / key.length - avg;
  }
  const recFit = (p, t) => { genExtra(p); return clamp(fitFor(p, schemeOf(t || S.team)), -3, 3); };
  const fitWord = (f) => f >= 1.8 ? '🟢 natural fit' : f >= 0.6 ? '🟢 good fit' : f > -0.6 ? '🟡 fits OK' : f > -1.8 ? '🟠 awkward fit' : '🔴 poor fit';
  const schemeName = (p, t) => { const sc = schemeOf(t || S.team); return OFFP.has(p.pos) ? (OFF_S[sc.off] || OFF_S.pro).n : (DEF_S[sc.def] || DEF_S['43']).n; };
  function fitPts(p) { // how well his best traits match what your scheme asks of his position
    if (!p.at) return 0; const off = OFFP.has(p.pos);
    const key = (off ? offS() : defS()).key[p.pos]; if (!key || !S.tac) return 0;
    const all = Object.keys(POS_ATTR[p.pos]), avg = all.reduce((t, k) => t + p.at[k], 0) / all.length;
    return key.reduce((t, k) => t + (p.at[k] ?? avg), 0) / key.length - avg;
  }
  const OFFP = new Set(['QB', 'RB', 'WR', 'TE', 'OT', 'IOL']);
  const slotVal = (p) => p.ovr + clamp(fitPts(p), -5, 5) * 0.9;
  const fitLab = (p) => { const f = fitPts(p); return f >= 1.8 ? ['🟢', 'Natural fit'] : f >= 0.6 ? ['🟢', 'Good fit'] : f > -0.6 ? ['🟡', 'Fits OK'] : f > -1.8 ? ['🟠', 'Awkward fit'] : ['🔴', 'Poor fit']; };
  const slotW = (s, base) => base * ((OFF_W[s] != null ? offS().w : defS().w)[s] || 1);
  function setScheme(side, k) {
    if (!S.tac) initTac(); const cur = side === 'off' ? S.tac.off : S.tac.def; if (cur === k) return;
    const fam = S.phase === 'offseason' ? 70 : 35;
    if (side === 'off') { S.tac.off = k; S.tac.fo = fam; } else { S.tac.def = k; S.tac.fd = fam; }
    S.news.unshift(`📋 New ${side === 'off' ? 'offense' : 'defense'}: ${side === 'off' ? OFF_S[k].n : DEF_S[k].n}. The players need time to learn it.`); save();
  }
  function tacAdj() { if (!S.tac) return { off: 0, def: 0 }; return { off: -(100 - S.tac.fo) / 100 * 4, def: (100 - S.tac.fd) / 100 * 4 }; }
  function engStyle(obj) { // make the game engine play your offense
    const k = offS().eng, N = NAT;
    if (k === 'option') obj.run_share = 0.8; else if (k === 'power') obj.run_share = 0.62;
    else if (k === 'balanced') { obj.run_share = 0.53; obj.pass_ypa = Math.min(obj.pass_ypa || N.ypa, N.ypa + 0.8); }
    else if (k === 'vertical') { obj.run_share = 0.46; obj.pass_ypa = Math.max(obj.pass_ypa || N.ypa, N.ypa + 0.7); obj.comp_pct = Math.min(obj.comp_pct || N.comp, N.comp + 1.5); }
    else if (k === 'airraid') { obj.run_share = 0.42; obj.comp_pct = Math.max(obj.comp_pct || N.comp, N.comp + 1.2); obj.pass_ypa = Math.min(obj.pass_ypa || N.ypa, N.ypa + 0.5); }
    else { obj.run_share = 0.47; obj.comp_pct = Math.min(obj.comp_pct || N.comp, N.comp + 0.8); obj.pass_ypa = Math.min(obj.pass_ypa || N.ypa, N.ypa + 0.5); }
    return obj;
  }
  // ---- inbox ----
  function mail(o) { S.inbox = S.inbox || []; S.mailN = (S.mailN || 0) + 1; S.inbox.unshift(Object.assign({ id: S.mailN, when: whenTxt(), read: false }, o)); if (S.inbox.length > 80) S.inbox.length = 80; }
  const whenTxt = () => `${S.year} · ${S.phase === 'offseason' ? 'Offseason' : stepLabel()}`;
  const unread = () => (S.inbox || []).filter((m) => !m.read).length + (S.prog && S.prog.press ? 1 : 0) + (S.prog && S.prog.event ? 1 : 0);
  const coachName = (k) => (S.prog && S.prog.staff[k] ? `${S.prog.staff[k].n} (${STAFF_ROLES[k]})` : STAFF_ROLES[k]);
  const ordinal = (n) => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
  function oppReport(g) {
    const opp = g.h === S.team ? g.a : g.h; if (!isFbs(opp)) return;
    const L = Object.keys(S.teams), T = TM(opp), oRk = L.slice().sort((a, b) => TM(b).off - TM(a).off).indexOf(opp) + 1, dRk = L.slice().sort((a, b) => TM(a).def - TM(b).def).indexOf(opp) + 1;
    let sty = 'balanced'; try { sty = E.STYLES[E.styleKey(D.teams[opp] || {}, NAT)].label; } catch (e) {}
    const m = (g.h === S.team ? 1 : -1) * expMargin(g), tip = dRk <= 25 ? 'Their defense is one of the best we\'ll see. Keep the scout team on it and protect the football.' : oRk <= 25 ? 'Their offense can score on anybody. A full-pads week to sharpen the defense might be worth the wear.' : m > 14 ? 'We should handle this one. A good week to rest legs or get the young guys reps.' : 'Even matchup. Scout-team work should pay off.';
    mail({ from: coachName(T.off - NAT.Loff > -(T.def - NAT.Ldef) ? 'DC' : 'OC'), ic: '📋', subj: `Scouting report: ${lab(opp)} (${recStr(opp)})`, body: `${hcOf(opp) ? hcOf(opp) + '\'s ' : ''}${opp} runs a ${sty.toLowerCase()} offense. Their offense ranks ${ordinal(oRk)} and their defense ${ordinal(dRk)} of ${L.length} by our numbers. We're ${m >= 0 ? 'favored by ' + m.toFixed(1) : m.toFixed(1).replace('-', '') + '-point underdogs'}. ${tip}`, cat: 'report' });
  }
  function inboxWeek(mg) {
    const nextG = S.phase === 'regular' && S.sched[S.wi + 1] ? myGame(S.sched[S.wi + 1]) : null; if (nextG) oppReport(nextG);
    const hurt = S.roster.filter((p) => p.injNew); if (hurt.length) { mail({ from: coachName('SC'), ic: '🩺', subj: `Medical report: ${hurt.length} new injur${hurt.length > 1 ? 'ies' : 'y'}`, body: hurt.map((p) => `${p.pos} ${p.n}: ${p.injNote}`).join('. ') + '.', cat: 'med' }); for (const p of hurt) p.injNew = 0; }
    const key = S.year * 100 + S.wi + (S.phase === 'regular' ? 0 : 50);
    const sad = S.roster.filter((p) => (p.m ?? 70) < 42 && p.ovr >= 68 && p.reqK !== S.year).sort((a, b) => b.ovr - a.ovr)[0];
    if (sad && R() < 0.6) { sad.reqK = S.year; const why = sad.per && sad.per.amb >= 14 ? 'He thinks he should be starting and wants to know where he stands.' : 'He has been down lately and wants to talk about his role.'; mail({ from: `${sad.pos} ${sad.n}`, ic: '🙋', subj: `${sad.n} wants a word`, body: why, act: { type: 'talk', pid: sad.id }, opts: ['💬 Sit down with him'] }); }
    const ask = S.roster.filter((p) => p.per && p.per.amb >= 14 && p.ovr >= 76 && value(p) > (p.pay || 0) * 1.6 && p.askK !== S.year)[0];
    if (ask && !isAcad(S.team) && R() < 0.12) { ask.askK = S.year; const amt = value(ask); mail({ from: `${ask.pos} ${ask.n}'s agent`, ic: '💼', subj: `${ask.n} wants a new NIL deal`, body: `He's playing at a ${ask.ovr} level and making ${money(ask.pay || 0)}. They're asking for ${money(amt)} a year. Your payroll is ${money(payroll())} of ${money(budget())}.`, act: { type: 'raise', pid: ask.id, amt }, opts: [`💵 Pay him ${money(amt)}`, '🙅 Not now'] }); }
    if (S.phase === 'regular') { const d = depth(); for (const g of FIELD) { const ss = SLOTS.filter((s) => GROUP[s] === g), sts = ss.map((s) => d[s].st).filter(Boolean); if (!sts.length) continue; const worst = sts.slice().sort((a, b) => slotVal(a) - slotVal(b))[0]; const bk = S.roster.filter((p) => p.pos === g && !sts.includes(p) && !p.inj && !p.susp && !p.inel).sort((a, b) => slotVal(b) - slotVal(a))[0]; if (bk && slotVal(bk) >= slotVal(worst) + 3 && bk.sugK !== key) { bk.sugK = key; const off = OFFP.has(g); mail({ from: coachName(off ? 'OC' : 'DC'), ic: '📈', subj: `${bk.n} has earned a look at ${g}`, body: `${bk.pos} ${bk.n} (${bk.ovr}, ${fitLab(bk)[1].toLowerCase()}) has outplayed ${worst.n} (${worst.ovr}, ${fitLab(worst)[1].toLowerCase()}) in practice. I'd start him.`, act: { type: 'promote', pid: bk.id, over: worst.id }, opts: ['✅ Start him', '✋ Keep the depth chart'] }); break; } } }
    if (S.phase === 'regular' && S.wi > 0 && S.wi % 4 === 0) { const v = S.ad.sec; mail({ from: 'Athletic director', ic: '🏛️', subj: 'Checking in', body: v >= 75 ? 'The board is thrilled with where the program is headed. Keep it up.' : v >= 50 ? 'We\'re on track. The goals we set in August still stand.' : v >= 30 ? 'I\'ll be honest: some people upstairs are getting restless. We need results.' : 'I\'m getting calls every day. If things don\'t turn around, I won\'t be able to protect you.', cat: 'ad' }); }
  }
  function mailAct(id, i) {
    const m = (S.inbox || []).find((x) => x.id === id); if (!m || !m.act || m.done) return '';
    const a = m.act, p = byId(a.pid); m.read = true;
    if (a.type === 'lure') {
      if (i === 0) { S.lure = { team: a.team, sal: a.sal }; m.done = 'You took the meeting: they want an answer after the regular season'; if (R() < 0.45) { S.lure.leak = 1; S.ad.sec = clamp(S.ad.sec - 6, 0, 100); for (const q of S.roster) q.m = clamp((q.m ?? 70) - 4, 5, 100); S.news.unshift(`📰 Report: ${S.coach} has met with ${a.team} about its opening.`); } }
      else { m.done = 'Not interested'; S.prog.boost = clamp(S.prog.boost + 4, 0, 100); S.ad.sec = clamp(S.ad.sec + 2, 0, 100); S.news.unshift(`🤝 ${S.coach} turns down ${a.team}: "I'm not going anywhere."`); }
      save(); return '';
    }
    if (a.type === 'talk') { view = a.pid; m.done = 'Opened'; return ''; }
    if (!p) { m.done = 'He is no longer on the team'; return ''; }
    if (a.type === 'raise') {
      if (i === 0) { if (payroll() - (p.pay || 0) + a.amt > budget() + 0.05) return 'That doesn\'t fit under your budget.'; p.pay = a.amt; p.m = clamp(p.m + 12, 5, 100); m.done = `Paid ${money(a.amt)}`; S.news.unshift(`💵 New deal: ${p.n} now makes ${money(a.amt)}.`); }
      else { p.m = clamp(p.m - 8, 5, 100); if (R() < 0.35) p.tamper = 1; m.done = 'Turned down'; }
    } else if (a.type === 'promote') {
      if (i === 0) { const o = S.order[p.pos], ia = o.indexOf(p.id), ib = o.indexOf(a.over); if (ia > ib && ib >= 0) { o.splice(ia, 1); o.splice(ib, 0, p.id); } p.m = clamp(p.m + 8, 5, 100); const q = byId(a.over); if (q) q.m = clamp(q.m - 6, 5, 100); m.done = 'Promoted'; }
      else { p.m = clamp(p.m - 4, 5, 100); m.done = 'Kept the depth chart'; }
    }
    save(); return '';
  }
  // ---- conversations ----
  const TALKS = { praise: '👏 Praise his recent play', role: '🧭 Explain his role on the team', pt: '⏱️ Promise more playing time', effort: '😤 Demand more effort', nil: '💰 Talk about his NIL deal' };
  function talk(pid, k) {
    const p = byId(pid); if (!p) return ''; genExtra(p);
    const wk = `${S.year}-${S.phase}-${S.wi}`; if (p.tk === wk) return `You've already talked with ${p.n} this week.`;
    p.tk = wk; const q = p.per, st = starterIds().has(p.id); let dm = 0, txt = '';
    const vol = q.tmp <= 7 ? 1.4 : q.tmp >= 15 ? 0.7 : 1;
    if (k === 'praise') { if (st) { dm = 6; txt = 'He looks motivated. 💪'; } else if (q.amb >= 14) { dm = -1; txt = 'He appreciates it, but says he\'d rather be on the field.'; } else { dm = 2; txt = 'He appreciates the encouragement.'; } }
    else if (k === 'role') { if (st) { dm = 2; txt = 'He knows he\'s the guy.'; } else if (q.loy >= 13) { dm = 5; txt = 'He says he\'ll be ready when his number is called.'; } else if (q.amb >= 14) { dm = -5; txt = 'He doesn\'t accept a backup role. 😠'; } else { dm = 1; txt = 'He accepts it.'; } }
    else if (k === 'pt') { if (p.promise) return 'You already promised him playing time.'; p.promise = 1; dm = 10; txt = st ? 'He\'s glad to hear he\'ll keep starting.' : 'He\'s delighted. If he isn\'t starting by midseason, he\'ll remember this.'; }
    else if (k === 'effort') { if (q.pro >= 14) { dm = 3; p.push = 1; txt = 'He takes it to heart and puts in extra work (a boost to his offseason development).'; } else if (q.tmp <= 7) { dm = -10; txt = 'He\'s furious with your comments. 😡'; } else { dm = -2; txt = 'He takes it on board, grudgingly.'; } }
    else if (k === 'nil' && isAcad(S.team)) { dm = 0; txt = 'He\'s a service member: no NIL deals or pay at an academy. He knew that when he signed up.'; }
    else if (k === 'nil') { const v = value(p); if ((p.pay || 0) >= v * 0.9) { dm = 2; txt = `He's happy with his deal (${money(p.pay || 0)}).`; } else if (payroll() - (p.pay || 0) + v <= budget() + 0.05) { p.pay = v; dm = 12; txt = `Deal done: he now makes ${money(v)}.`; S.news.unshift(`💵 New deal: ${p.n} now makes ${money(v)}.`); } else { dm = q.amb >= 14 ? -6 : -2; txt = `He wants ${money(v)}, and there's no room in your budget.`; } }
    p.m = clamp(Math.round((p.m ?? 70) + dm * vol), 5, 100); save();
    return `${p.n}: ${txt}`;
  }
  function scoutMail(p) { genExtra(p); const ks = Object.keys(POS_ATTR[p.pos]).sort((a, b) => p.at[b] - p.at[a]); mail({ from: coachName('SD'), ic: '🔍', subj: `Scouting report: ${'★'.repeat(p.stars || 0)} ${p.pos} ${p.n}`, body: `We now have him at ${ovrTxt(p)} overall with about ${paStars(p)}-star potential. Strengths: ${ks.slice(0, 2).map((k) => ATTR_LAB[k].toLowerCase()).join(' and ')}. Weakness: ${ATTR_LAB[ks[ks.length - 1]].toLowerCase()}. Personality: ${perLabel(p).toLowerCase()}. He'd be a ${fitLab(p)[1].toLowerCase()} in our scheme.`, act: { type: 'talk', pid: p.id }, opts: ['👤 View his profile'], cat: 'scout' }); }
  function welcomeMail() {
    mail({ from: 'Athletic director', ic: '🏛️', subj: `Welcome to ${S.team}`, body: `Glad to have you, Coach. Our expectations this year: ${S.ad.goals.map((g) => g.t.toLowerCase()).join(', ')}. Your staff will send you scouting reports, medical updates and depth chart suggestions here every week, and players will come to you when something's on their mind.`, cat: 'ad' });
    mail({ from: coachName('OC'), ic: '📋', subj: `We're running the ${offS().n} and ${defS().n}`, body: `That's what this roster was built for. If you want a different system, the Tactics tab has the options; just know the players need weeks to learn a new one.`, cat: 'report' });
  }
  function seasonMail() { mail({ from: 'Athletic director', ic: '🏛️', subj: `Expectations for ${S.year}`, body: `Here's what the board expects this season: ${S.ad.goals.map((g) => g.t.toLowerCase()).join(', ')}. Job security: ${S.ad.sec}/100.`, cat: 'ad' }); }

  // ==== Awards: season stats for every key player in the country, a weekly Player of the Year race,
  // position awards, All-Americans and all-conference teams (decided after championship week, like the real ones) ====
  const AW_SLOTS = ['QB', 'RB', 'WR1', 'WR2', 'SLOT', 'TE', 'LT', 'LG', 'C', 'RG', 'RT', 'EDGE', 'EDGE2', 'DT', 'LB', 'LB2', 'CB1', 'CB2', 'S', 'K', 'P'];
  const AWARDS = [['QB', 'Best Quarterback'], ['RB', 'Best Running Back'], ['WR', 'Best Receiver'], ['TE', 'Best Tight End'], ['OL', 'Best Offensive Lineman'], ['EDGE', 'Best Pass Rusher'], ['DT', 'Best Interior Lineman'], ['LB', 'Best Linebacker'], ['DB', 'Best Defensive Back'], ['K', 'Best Kicker'], ['P', 'Best Punter']];
  const AA_SLOTS = [['QB', 1], ['RB', 2], ['WR', 3], ['TE', 1], ['OL', 5], ['EDGE', 2], ['DT', 2], ['LB', 3], ['DB', 4], ['K', 1], ['P', 1]];
  const awGrp = (pos) => (pos === 'OT' || pos === 'IOL' ? 'OL' : pos === 'CB' || pos === 'S' ? 'DB' : pos);
  const pois = (l) => { let k = 0, p = Math.exp(-l), s = p; const u = R(); while (u > s && k < 15) { k++; p *= l / k; s += p; } return k; };
  const split = (n, ws) => { const out = ws.map(() => 0), tot = ws.reduce((a, b) => a + b, 0); for (let i = 0; i < n; i++) { let x = R() * tot; for (let j = 0; j < ws.length; j++) { x -= ws[j]; if (x <= 0) { out[j]++; break; } } } return out; };
  function awStar(t, slot, prev, used) { // keep last year's guy if he's still eligible, else the next real player, else a made-up one
    const base = teamBaseOvr(rating(t)), g = GROUP[slot], age = S.year - Y.year;
    if (prev && prev.cls < 4 && !(prev.q >= base + 7 && prev.cls === 3 && R() < 0.55)) return Object.assign({}, prev, { cls: prev.cls + 1, q: Math.min(99, prev.q + 2) });
    const rk6 = (x) => ({ S: 0, R: 1, B: 2 })[x] ?? 3; const L = (RR[t] || []).filter((p) => p[1] === g && p[2] + age <= 4 && p[2] + age >= 1 && !used.has(p[0])).sort((a, b) => (rk6(a[6]) - rk6(b[6])) || (b[7] > 0) - (a[7] > 0) || (b[2] - a[2]));
    const r = L[0];
    if (r) { let q = base + (({ S: 2, R: 0, B: -2 })[r[6]] ?? -4) + gauss() * 2 + bbBonus(r[7]) + (r[8] || 0) * 2.5; const pf = !age && pffOf(t, g, r[3]); if (pf) q = pffOvr(pf, q, base, r[7]); return { n: r[0], cls: r[2] + age, pos: g, q: Math.round(q) }; }
    return { n: fakeName(), cls: 1 + Math.floor(R() * 4), pos: g, q: Math.round(base - 1 + gauss() * 4) };
  }
  function initAw() {
    const old = S.aw && S.aw.stars || {}; const stars = {};
    for (const t of Object.keys(S.teams)) { if (t === S.team) continue; const used = new Set(), L = {}; for (const s of AW_SLOTS) { const p = awStar(t, s, old[t] && old[t][s], used); used.add(p.n); L[s] = p; } stars[t] = L; }
    S.aw = { stars, st: {}, final: null, pre: Object.fromEntries(Object.keys(S.teams).map((t) => [t, +rating(t).toFixed(1)])) };
  }
  // backup / third-string share of each slot's production (typical FBS rotations); blowouts empty the bench
  const AW_BK = { QB: 0, RB: 0.28, WR1: 0.14, WR2: 0.2, SLOT: 0.22, TE: 0.3, LT: 0.05, LG: 0.06, C: 0.04, RG: 0.06, RT: 0.05, EDGE: 0.28, EDGE2: 0.3, DT: 0.3, DT2: 0.32, LB: 0.14, LB2: 0.2, CB1: 0.08, CB2: 0.12, NB: 0.16, S: 0.08, S2: 0.12 };
  const AW_TH = { RB: 0.08, WR2: 0.05, SLOT: 0.06, TE: 0.07, EDGE: 0.08, EDGE2: 0.1, DT: 0.1, DT2: 0.12, LB2: 0.05, NB: 0.04 };
  function lineup(t) { // [slot, key, info, backup, third] for the players who get stats this game
    const inf = (p) => (p ? ['me|' + p.id, { n: p.n, pos: p.pos, cls: p.cls, q: p.ovr, pid: p.id }] : null);
    if (t === S.team) { const d = depth(); return SLOTS.filter((s) => d[s].st).map((s) => { const p = d[s].st, b = d[s].bk && d[s].bk.id !== p.id ? d[s].bk : null, c = d[s].th && d[s].th.id !== p.id && (!b || d[s].th.id !== b.id) ? d[s].th : null; return [s, ...inf(p), inf(b), inf(c)]; }); }
    const L = S.aw.stars[t]; return L ? AW_SLOTS.map((s) => [s, t + '|' + s, L[s], null, null]) : null;
  }
  function runShare(t) { if (t === S.team) { const m = { option: 0.78, power: 0.62, balanced: 0.53, vertical: 0.46, airraid: 0.42, spread: 0.48 }; return m[offS().eng] || 0.5; } const x = D.teams[t] && D.teams[t].run_share; return clamp(x || 0.5, 0.35, 0.8); }
  function teamStats(t, pf, pa) {
    const L = lineup(t); if (!L) return;
    const seen = new Set();
    const st = (k, info) => { const o = S.aw.st[k] || (S.aw.st[k] = { team: t, n: info.n, pos: info.pos, cls: info.cls, q: info.q, pid: info.pid, g: 0 }); if (!seen.has(k)) { seen.add(k); o.g++; } return o; };
    const m = Math.abs(pf - pa), bench = m >= 28 ? 1 : m >= 21 ? 0.5 : 0;
    const by = {}, tiers = {};
    for (const [s, k, info, b, c] of L) {
      by[s] = st(k, info); const T = [[by[s], 1]];
      let wb = b ? (AW_BK[s] || 0) : 0, wc = c ? (AW_TH[s] || 0) : 0;
      if (s === 'QB' && b) wb = m >= 35 ? 0.3 : m >= 24 ? 0.16 : 0;
      else { if (b && bench) wb = Math.max(wb, 0.12) + 0.14 * bench; if (c && bench) wc = Math.max(wc, 0.04) + 0.1 * bench; }
      if (b && wb > 0) T.push([st(b[0], b[1]), wb]); if (c && wc > 0) T.push([st(c[0], c[1]), wc]);
      T[0][1] = Math.max(0.3, 1 - T.slice(1).reduce((a, x) => a + x[1], 0)); tiers[s] = T;
    }
    const add = (o, f, v) => { if (o && v) o[f] = (o[f] || 0) + Math.round(v); };
    const addR = (o, f, v) => { if (!o || !v) return; const n = Math.floor(v) + (R() < v - Math.floor(v) ? 1 : 0); if (n) o[f] = (o[f] || 0) + n; }; // stochastic rounding: small shares still add up
    // a slot's production: counts (TDs, picks, sacks...) go to one player at a time; yards and volume are shared
    const INT = new Set(['ptd', 'int', 'rtd', 'rectd', 'sk', 'dint', 'tfl', 'pd', 'fgm', 'fga', 'pun', 'sa']);
    const give = (s, f, v) => { const T = tiers[s]; if (!T || !v) return; if (T.length === 1) return add(T[0][0], f, v);
      if (INT.has(f)) { const n = split(Math.round(v), T.map((x) => x[1])); T.forEach((x, i) => add(x[0], f, n[i])); }
      else { const tot = T.reduce((a, x) => a + x[1], 0); T.forEach((x) => addR(x[0], f, v * x[1] / tot)); } };
    // volume stats: split the attempts, then each player's yards follow his share of them (no yards without catches)
    const giveVol = (s, fs, cnt, vals) => { const T = tiers[s]; if (!T) return; const n = Math.round(cnt); if (!n) return; const k = T.length === 1 ? [n] : split(n, T.map((x) => x[1]));
      T.forEach((x, i) => { if (!k[i]) return; add(x[0], fs[0], k[i]); fs.slice(1).forEach((f, j) => add(x[0], f, vals[j] * k[i] / n)); }); };
    const qm = (o) => (o ? 1 + (o.q - 75) / 55 : 1);
    const rs = runShare(t), yds = Math.max(140, 250 + pf * 5 + gauss() * 45), passY = yds * (1 - rs * 0.8), rushY = yds - passY;
    const fgm = Math.min(pois(1.3), Math.floor(pf / 3)), tds = Math.max(0, Math.round((pf - 3 * fgm) / 7)), [ptd, rtd] = split(tds, [1 - rs + 0.08, rs]);
    const qb = by.QB; if (qb) { const ypa = 7.8 + (qb.q - 75) / 12, att = Math.max(8, Math.round(passY / ypa)); giveVol('QB', ['att', 'cmp', 'py'], att, [att * clamp(0.6 + (qb.q - 75) / 160, 0.45, 0.75), passY]); give('QB', 'ptd', ptd); give('QB', 'int', pois(clamp(0.85 - (qb.q - 75) / 70, 0.25, 1.4))); }
    const [rtdRB, rtdQB] = split(rtd, [0.62, 0.2]);
    if (by.RB) { const ry = rushY * 0.7 * qm(by.RB) * (0.8 + R() * 0.4); giveVol('RB', ['car', 'ry'], ry / (5 + (by.RB.q - 75) / 25), [ry]); give('RB', 'rtd', rtdRB); { const n = pois(2); giveVol('RB', ['rec', 'recy'], n, [n * (6 + R() * 4)]); } }
    if (qb) { give('QB', 'qry', Math.max(0, rushY * 0.14 + gauss() * 12)); give('QB', 'rtd', rtdQB); }
    const rec = ['WR1', 'WR2', 'SLOT', 'TE'].filter((s) => by[s]), ws = rec.map((s) => ({ WR1: 0.34, WR2: 0.24, SLOT: 0.18, TE: 0.13 })[s] * qm(by[s]));
    const rtds = split(ptd, ws.concat([0.15])), wsum = ws.reduce((a, b) => a + b, 0) || 1;
    rec.forEach((s, i) => { const y = passY * 0.85 * ws[i] / wsum * (0.8 + R() * 0.4); giveVol(s, ['rec', 'recy'], y / (11.5 + R() * 4), [y]); give(s, 'rectd', rtds[i]); });
    // defense: fewer points allowed = more sacks and picks
    const def = ['EDGE', 'EDGE2', 'DT', 'DT2', 'LB', 'LB2', 'CB1', 'CB2', 'NB', 'S', 'S2'].filter((s) => by[s]);
    const sk = split(pois(clamp(2.8 - pa / 16, 0.6, 3.6)), def.map((s) => ({ EDGE: 0.3, EDGE2: 0.22, DT: 0.14, DT2: 0.1, LB: 0.12, LB2: 0.07 })[s] * qm(by[s]) || 0.01));
    const it = split(pois(clamp(1.2 - pa / 45, 0.3, 1.4)), def.map((s) => ({ CB1: 0.27, CB2: 0.22, NB: 0.1, S: 0.22, S2: 0.12, LB: 0.07 })[s] * qm(by[s]) || 0.005));
    def.forEach((s, i) => { give(s, 'sk', sk[i]); give(s, 'dint', it[i]); give(s, 'tk', ({ LB: 7.5, LB2: 6, S: 5.5, S2: 4.5, CB1: 3.8, CB2: 3.5, NB: 3.5, EDGE: 3.5, EDGE2: 3, DT: 2.8, DT2: 2.2 })[s] * (0.7 + R() * 0.6) * (1 + (AW_BK[s] || 0))); give(s, 'tfl', pois(({ EDGE: 0.9, EDGE2: 0.7, DT: 0.7, DT2: 0.5, LB: 0.6, LB2: 0.4 })[s] || 0.15)); give(s, 'pd', pois(({ CB1: 0.9, CB2: 0.8, NB: 0.6, S: 0.5, S2: 0.4 })[s] || 0)); });
    if (by.K) { give('K', 'fgm', fgm); give('K', 'fga', fgm + pois(0.35)); }
    for (const s of ['LT', 'LG', 'C', 'RG', 'RT']) if (by[s]) { give(s, 'ry', rushY / 5); give(s, 'sa', pois(clamp(0.45 - (by[s].q - 75) / 100, 0.05, 1))); }
    if (by.P) give('P', 'pun', pois(4));
  }
  function awGame(gm) { const [ap, hp] = gm.res; for (const [t, pf, pa] of [[gm.h, hp, ap], [gm.a, ap, hp]]) if (isFbs(t)) teamStats(t, pf, pa); }
  function pv(o) { // production score for awards
    const v = (f) => o[f] || 0, g = awGrp(o.pos);
    if (g === 'QB') return v('py') / 22 + v('ptd') * 5 - v('int') * 4 + v('qry') / 12 + v('rtd') * 6;
    if (g === 'RB') return v('ry') / 10 + v('rtd') * 6 + v('recy') / 12;
    if (g === 'WR' || g === 'TE') return (v('recy') / 10 + v('rectd') * 6 + v('rec') * 0.3) * (g === 'TE' ? 1.35 : 1);
    if (g === 'OL') return (o.q - 70) * 4 + v('ry') / 40 - v('sa') * 3;
    if (g === 'EDGE' || g === 'DT') return (v('sk') * 8 + v('tfl') * 3 + v('tk') * 0.5) * (g === 'DT' ? 1.35 : 1);
    if (g === 'LB') return v('tk') * 0.8 + v('sk') * 6 + v('tfl') * 2 + v('dint') * 8;
    if (g === 'DB') return v('dint') * 10 + v('pd') * 3 + v('tk') * 0.5;
    if (g === 'K') return v('fgm') * 4 - (v('fga') - v('fgm')) * 4 + o.q * 0.2;
    return o.q + R();
  }
  const teamBoost = (t) => { const T = TM(t), rk = rankOf(t); return 1 + T.w / 18 + (rk <= 4 ? 0.3 : rk <= 12 ? 0.15 : 0); };
  function poyScore(o) { const g = awGrp(o.pos); const m = g === 'QB' ? 1.15 : g === 'RB' || g === 'WR' ? 1 : g === 'TE' ? 0.6 : ['EDGE', 'LB', 'DB', 'DT'].includes(g) ? 0.55 : 0; return pv(o) * m * teamBoost(o.team); }
  const awList = () => Object.entries(S.aw ? S.aw.st : {}).map(([k, o]) => Object.assign({ k }, o));
  function race(n) { return awList().filter((o) => o.g >= 2).map((o) => Object.assign(o, { sc: poyScore(o) })).sort((a, b) => b.sc - a.sc).slice(0, n); }
  function statTxt(o) {
    const v = (f) => o[f] || 0, g = awGrp(o.pos), c = (x) => Math.round(x).toLocaleString('en-US');
    if (g === 'QB') return `${c(v('cmp'))}/${c(v('att'))}, ${c(v('py'))} yds, ${v('ptd')} TD, ${v('int')} INT${v('qry') > 200 ? `, ${c(v('qry'))} rush yds` : ''}`;
    if (g === 'RB') return `${c(v('car'))} car, ${c(v('ry'))} yds, ${v('rtd')} TD`;
    if (g === 'WR' || g === 'TE') return `${v('rec')} rec, ${c(v('recy'))} yds, ${v('rectd')} TD`;
    if (g === 'OL') return `${o.g} starts, ${v('sa')} sacks allowed`;
    if (g === 'EDGE' || g === 'DT' || g === 'LB') return `${v('tk')} tkl, ${v('tfl')} TFL, ${v('sk')} sacks${v('dint') ? `, ${v('dint')} INT` : ''}`;
    if (g === 'DB') return `${v('dint')} INT, ${v('pd')} PD, ${v('tk')} tkl`;
    if (g === 'K') return `${v('fgm')}/${v('fga')} FG`;
    return `${v('pun')} punts`;
  }
  const who = (o) => `${o.pos} ${o.n}, ${o.team}`;
  function finalizeAwards() { // awards night, after championship week
    if (!S.aw || S.aw.final) return;
    const L = awList().filter((o) => o.g >= 3).map((o) => Object.assign(o, { v: pv(o) }));
    const best = (g, pool = L) => pool.filter((o) => awGrp(o.pos) === g).sort((a, b) => b.v - a.v);
    const poy = race(5), fresh = L.filter((o) => o.cls === 1).map((o) => Object.assign({}, o, { sc: poyScore(o) + pv(o) * 0.3 })).sort((a, b) => b.sc - a.sc)[0];
    const pos = Object.fromEntries(AWARDS.map(([g]) => [g, best(g)[0]]));
    const aa1 = [], aa2 = [], conf = [], myConf = confOf(S.team);
    for (const [g, n] of AA_SLOTS) { const b = best(g); aa1.push(...b.slice(0, n)); aa2.push(...b.slice(n, 2 * n)); conf.push(...best(g, L.filter((o) => confOf(o.team) === myConf)).slice(0, n)); }
    const coy = Object.keys(S.teams).map((t) => [t, TM(t).w - (6 + (S.aw.pre[t] || 0) / 4.5)]).sort((a, b) => b[1] - a[1])[0][0];
    const pick = (o) => o && { n: o.n, pos: o.pos, team: o.team, pid: o.pid, s: statTxt(o) };
    S.aw.final = { poy: poy.map(pick), fresh: pick(fresh), coy, pos: Object.fromEntries(Object.entries(pos).map(([g, o]) => [g, pick(o)])), aa1: aa1.map(pick), aa2: aa2.map(pick), conf: conf.map(pick), confName: myConf };
    // honors for your players
    const F = S.aw.final, mine = (o) => o && o.team === S.team && o.pid, honor = (o, t, sec) => { if (!mine(o)) return; const p = byId(o.pid); if (p) (p.hon = p.hon || []).push(`${S.year} ${t}`); S.ad.sec = clamp(S.ad.sec + sec, 0, 100); };
    honor(F.poy[0], 'Player of the Year 🏆', 6); honor(F.fresh, 'Freshman of the Year', 2);
    for (const [g, t] of AWARDS) honor(F.pos[g], t, 1);
    for (const o of F.aa1) honor(o, 'All-American (1st team)', 1); for (const o of F.aa2) honor(o, 'All-American (2nd team)', 0); for (const o of F.conf) honor(o, `All-${F.confName} (1st team)`, 0);
    { const o = F.poy[0]; if (mine(o)) { const p = byId(o.pid); if (p) retireNumber(p, `${S.year} Player of the Year`); } }
    for (const o of F.aa1) if (mine(o)) { const p = byId(o.pid); if (p && (p.hon || []).filter((x) => /All-American \(1st/.test(x)).length >= 2) retireNumber(p, 'two-time first-team All-American'); }
    const nMine = F.aa1.filter(mine).length + F.aa2.filter(mine).length;
    S.awHist = S.awHist || []; S.awHist.unshift({ y: S.year, poy: F.poy[0], fresh: F.fresh, coy, mine: [...F.aa1, ...F.aa2].filter(mine).map((o) => `${o.pos} ${o.n}`) });
    S.news.unshift(`🏆 Player of the Year: ${who(F.poy[0])}.${nMine ? ` ${S.team} has ${nMine} All-American${nMine > 1 ? 's' : ''}.` : ''}`);
    if (coy === S.team) { S.news.unshift(`🧢 ${S.coach} is the national Coach of the Year!`); S.ad.sec = clamp(S.ad.sec + 5, 0, 100); } else if (hcOf(coy)) S.news.unshift(`🧢 Coach of the Year: ${hcOf(coy)}, ${coy}.`);
    if (S.inbox) mail({ from: 'National awards committee', ic: '🏅', subj: `Awards night: ${F.poy[0].n} wins Player of the Year`, body: `Player of the Year: ${who(F.poy[0])} (${F.poy[0].s}). Runners-up: ${F.poy.slice(1, 4).map((o) => `${o.n} (${o.team})`).join(', ')}. Coach of the Year: ${coy === S.team ? 'you' : (hcOf(coy) ? hcOf(coy) + ' of ' + coy : 'the ' + coy + ' head coach')}. ${nMine ? `Your All-Americans: ${[...F.aa1, ...F.aa2].filter(mine).map((o) => o.n).join(', ')}.` : 'None of your players made an All-American team.'} Full results are on the Awards tab.`, cat: 'ad' });
  }
  function careerRollup() { // your players' season stats go into their career totals
    for (const p of S.roster) { const o = S.aw && S.aw.st['me|' + p.id]; if (!o) continue; p.car = p.car || {}; for (const [f, v] of Object.entries(o)) if (typeof v === 'number' && !['q', 'cls', 'pid'].includes(f)) p.car[f] = (p.car[f] || 0) + v; p.last = { y: S.year, s: statTxt(o), g: o.g }; }
  }
  function poyMail() { if (S.phase !== 'regular' || S.wi < 5 || S.wi % 3) return; const r = race(5), me = r.findIndex((o) => o.team === S.team); mail({ from: 'National media', ic: '📰', subj: `Player of the Year watch: ${r[0].n} leads`, body: r.map((o, i) => `${i + 1}. ${who(o)}: ${statTxt(o)}`).join('. ') + (me >= 0 ? `. Your ${r[me].pos} ${r[me].n} is in the race.` : '.'), cat: 'report' }); }
  function awardsTab() {
    if (!S.aw) initAw(); const F = S.aw.final;
    const row = (o, i) => `<div class="pl" style="display:block"><div style="display:flex;gap:6px">${i != null ? `<b>${i + 1}.</b>` : ''} ${o.team === S.team && o.pid ? `<a class="pf" data-pf="${o.pid}">${esc(o.n)}</a>` : esc(o.n)} <span class="hint">${esc(o.pos)} · ${esc(o.team)}${o.cls ? ' · ' + CLS[Math.min(4, o.cls)] : ''}</span></div><div class="hint">${esc(o.s || statTxt(o))}</div></div>`;
    let h = '';
    if (F) {
      h += `<div class="gm"><b>🏆 ${S.year} Player of the Year</b>${row(F.poy[0])}<p class="hint">Finalists: ${F.poy.slice(1).map((o) => `${esc(o.n)} (${esc(o.team)})`).join(', ')}. Freshman of the Year: ${F.fresh ? `${esc(F.fresh.n)} (${esc(F.fresh.team)})` : '—'}. Coach of the Year: ${F.coy === S.team ? '<b>you</b>' : (hcOf(F.coy) ? esc(hcOf(F.coy)) + ' (' + esc(F.coy) + ')' : 'the ' + esc(F.coy) + ' head coach')}.</p></div>
        <details class="sec" open><summary>🏅 Position awards</summary>${AWARDS.map(([g, t]) => F.pos[g] ? `<div class="h3" style="margin:8px 0 0">${t}</div>${row(F.pos[g])}` : '').join('')}</details>
        <details class="sec"><summary>⭐ All-American first team</summary>${F.aa1.map((o) => row(o)).join('')}</details>
        <details class="sec"><summary>⭐ All-American second team</summary>${F.aa2.map((o) => row(o)).join('')}</details>
        <details class="sec"><summary>🏟️ All-${esc(F.confName)} first team</summary>${F.conf.map((o) => row(o)).join('')}</details>`;
    } else {
      const r = race(10);
      h += `<div class="gm"><b>🏆 Player of the Year race</b><p class="hint">Voters reward big numbers on winning teams. Awards are handed out after championship week, before the bowls and playoff.</p>${r.length ? r.map((o, i) => row(o, i)).join('') : '<p class="hint">The race starts after week 2.</p>'}</div>`;
      const L = awList().filter((o) => o.g >= 2);
      h += `<details class="sec" open><summary>🏅 Position award leaders</summary>${AWARDS.map(([g, t]) => { const b = L.filter((o) => awGrp(o.pos) === g).sort((a, b) => pv(b) - pv(a))[0]; return b ? `<div class="h3" style="margin:8px 0 0">${t}</div>${row(b)}` : ''; }).join('')}</details>`;
    }
    const M = awList().filter((o) => o.team === S.team && o.g), lead = (f, lbl) => { const b = M.slice().sort((a, b) => (b[f] || 0) - (a[f] || 0))[0]; return b && b[f] ? `<div class="pl">${lbl}: ${b.pid ? `<a class="pf" data-pf="${b.pid}">${esc(b.n)}</a>` : esc(b.n)}<span class="o">${Math.round(b[f]).toLocaleString('en-US')}</span></div>` : ''; };
    h += `<details class="sec"><summary>📊 ${esc(S.team)} stat leaders</summary>${lead('py', 'Passing yards')}${lead('ptd', 'Passing TDs')}${lead('ry', 'Rushing yards')}${lead('recy', 'Receiving yards')}${lead('rectd', 'Receiving TDs')}${lead('tk', 'Tackles')}${lead('sk', 'Sacks')}${lead('dint', 'Interceptions')}${lead('fgm', 'Field goals')}${M.length ? '' : '<p class="hint">No games played yet.</p>'}</details>`;
    if (S.awHist && S.awHist.length) h += `<details class="sec"><summary>📜 Award history</summary><table><tr><th>Year</th><th>Player of the Year</th><th>Your All-Americans</th></tr>${S.awHist.map((x) => `<tr><td>${x.y}</td><td>${esc(x.poy.n)} <span class="hint">${esc(x.poy.pos)}, ${esc(x.poy.team)}</span></td><td>${x.mine.length ? x.mine.map(esc).join(', ') : '—'}${x.coy === S.team ? ' · 🧢 Coach of the Year' : ''}</td></tr>`).join('')}</table></details>`;
    return h + '<p class="hint">Stats come from each game\'s final score, both teams\' strength and every player\'s ratings. Award names are generic stand-ins for the real ones.</p>';
  }

  // ---- real coaching staffs: every program's 2026 coordinators and position coaches (Wikipedia season articles) ----
  const RS = Y.staff || {};
  const PGRP = { QB: 'Quarterbacks', RB: 'Running backs', WR: 'Wide receivers', TE: 'Tight ends', OL: 'Offensive line', DL: 'Defensive line', LB: 'Linebackers', DB: 'Defensive backs' };
  const PWANT = { QB: 1, RB: 1, WR: 1, TE: 1, OL: 1, DL: 2, LB: 1, DB: 2 };
  const grpOf = (pos) => ({ OT: 'OL', IOL: 'OL', EDGE: 'DL', DT: 'DL', CB: 'DB', S: 'DB' })[pos] || pos;
  const hcOf = (t) => (RS[t] && RS[t].hc) || '';
  const cid = () => (S.cid = (S.cid || 0) + 1);
  const staffLvl = (t) => 62 + (prestigeOf(t) - 50) * 0.35;

  // ---- alumni: former players (NFL draft picks, now 35-50) who can coach; your own alumni come cheaper ----
  const ALUM = Y.alumni || {};
  const OFFG = ['QB', 'RB', 'WR', 'TE', 'OL'], DEFG = ['DL', 'LB', 'DB'];
  const GLAB = { QB: 'quarterback', RB: 'running back', WR: 'receiver', TE: 'tight end', OL: 'offensive lineman', DL: 'defensive lineman', LB: 'linebacker', DB: 'defensive back' };
  function alumFind(team, want) { // want: a group (QB..DB) or a role (OC, DC, RC, SC, PD, SD)
    const used = S.alumUsed || (S.alumUsed = []), L = (ALUM[team] || []).filter((x) => !used.includes(x[0]) && x[4] + (S.year - Y.year) >= 35 && x[4] + (S.year - Y.year) <= 50);
    const ok = (x) => want === 'OC' ? OFFG.includes(x[1]) : want === 'DC' ? DEFG.includes(x[1]) : PGRP[want] ? x[1] === want : true;
    const pool = L.filter(ok); const side = PGRP[want] ? L.filter((x) => (OFFG.includes(want) ? OFFG : DEFG).includes(x[1])) : [];
    const pick = pool.length ? pickOne(pool.slice(0, 8)) : side.length ? pickOne(side.slice(0, 6)) : null;
    if (pick) { used.push(pick[0]); if (used.length > 2500) used.splice(0, 500); }
    return pick;
  }
  function alumize(c, team, want) { // put a former player's name on a coach; alumni of your school get a discount
    const a = alumFind(team, want); if (!a) return c;
    const age = a[4] + (S.year - Y.year), mine = team === S.team;
    c.n = a[0]; c.alum = team; c.age = age; c.real = 0; c.title = `former ${team} ${GLAB[a[1]]} (${a[2]} NFL Draft, round ${a[3]}) · age ${age}`;
    if (mine) { c.sal = +(c.sal * 0.75).toFixed(2); if (c.rec != null) c.rec = Math.min(97, c.rec + 6); c.mineAlum = 1; }
    return c;
  }
  function alumMarket(market) { // a couple of your own former players are always interested; alumni from elsewhere fill any gaps
    const keys = ['OC', 'DC', 'RC', ...Object.keys(PGRP)], pr = prestige();
    for (let i = 0; i < 2; i++) { const k = pickOne(keys), c = PGRP[k] ? mkPosCoach(k, staffLvl(S.team) - 3) : mkCoach(k, staffLvl(S.team) - 4 + gauss() * 5); if (alumize(c, S.team, k).alum) market.push(c); }
    const near = Object.keys(S.teams).filter((t) => t !== S.team && ALUM[t]).sort((a, b) => Math.abs(prestigeOf(a) - pr) - Math.abs(prestigeOf(b) - pr)).slice(0, 30);
    for (const c of market) if (!c.real && !c.alum && !c.tree) alumize(c, pickOne(near), c.grp || c.role);
    const all = Object.keys(ALUM).filter((t) => t !== S.team);
    for (let i = 0; i < 6; i++) { const t = R() < 0.6 ? pickOne(near) : pickOne(all), k = pickOne(keys.concat(['SC', 'PD', 'SD'])); const c = PGRP[k] ? mkPosCoach(k, staffLvl(t) - 3) : mkCoach(k, staffLvl(t) - 4 + gauss() * 5); if (alumize(c, t, k).alum) { c.fa = 1; market.push(c); } } // free agents: former players looking for their first big job
  }
  // ---- big game hunting: make a run at a bigger program's coordinator (you pay his buyout if he says yes) ----
  function huntList() {
    const pr = prestige(), have = new Set([...Object.values(S.prog.staff).filter(Boolean).map((c) => c.n), ...S.prog.pos.map((c) => c.n)]);
    const big = Object.keys(RS).filter((t) => t !== S.team && S.teams[t] && prestigeOf(t) >= pr + 4).sort((a, b) => prestigeOf(b) - prestigeOf(a)).slice(0, 25), out = [];
    for (let k = 0; k < 40 && out.length < 6 && big.length; k++) {
      const t = pickOne(big), role = out.filter((c) => c.role === 'OC').length <= out.filter((c) => c.role === 'DC').length ? 'OC' : 'DC';
      const e = (RS[t].st || []).find((x) => (x[2].includes(role) || x[2].includes('C' + role)) && !have.has(x[0]) && !out.some((o) => o.n === x[0])); if (!e) continue;
      const c = realCoach(role, t, staffLvl(t) + 4, e); c.title = `${e[1]}, ${t}`; c.sal = +(c.sal * 1.3).toFixed(2); c.buy = +(Math.max(0.4, c.sal * 1.5)).toFixed(2); c.ch = +clamp(0.55 + (pr - prestigeOf(t)) / 60 + (S.ad.sec >= 70 ? 0.05 : 0), 0.15, 0.65).toFixed(2); c.hunt = 1; out.push(c);
    }
    return out;
  }
  function hunt(i, big) {
    const O = S.offseason, P = S.prog, c = O.staff.hunt[i]; if (!c || c.tried) return '';
    if (big) { c.sal = +(c.sal * 1.4).toFixed(2); c.ch = Math.min(0.85, c.ch + 0.2); }
    const cur = P.staff[c.role], curBuy = cur ? +(cur.sal * 0.5).toFixed(2) : 0, cost = c.buy + curBuy;
    if (cost > P.fund + 1e-9) return `You'd need ${money(cost)} in the facilities fund for the buyouts (you have ${money(P.fund)}).`;
    if (staffCost() - (cur ? cur.sal : 0) + c.sal > staffPool() + 1e-9) { if (big) { c.sal = +(c.sal / 1.4).toFixed(2); c.ch -= 0.2; } return 'His salary doesn\'t fit your staff pool.'; }
    c.tried = 1;
    if (R() < c.ch) { P.fund = +(P.fund - cost).toFixed(2); P.staff[c.role] = c; c.yrs = 0; S.news.unshift(`🎯 Big hire! ${c.n} leaves ${c.from} to be your ${STAFF_ROLES[c.role].toLowerCase()}. Buyout paid: ${money(c.buy)}${curBuy ? ` (plus ${money(curBuy)} to let ${cur.n} go)` : ''}.`); return `${c.n} said yes!`; }
    return `${c.n} is staying at ${c.from}. You can still try someone else.`;
  }
  function promoteOpts(k) { // in-house candidates for a vacant coordinator or support job
    const P = S.prog, L = (P.pos || []).filter((c) => k === 'OC' ? OFFG.includes(c.grp) : k === 'DC' ? DEFG.includes(c.grp) : true);
    return L.sort((a, b) => (k === 'RC' ? b.rec - a.rec : b.r - a.r)).slice(0, 3);
  }
  function promote(k, id) {
    const P = S.prog, c = P.pos.find((x) => x.id === id); if (!c || P.staff[k]) return 'That job is already filled.';
    const r = Math.round(clamp((k === 'RC' ? c.rec : c.r) - 2 + gauss() * 2, 45, 95)), nc = mkCoach(k, r); nc.n = c.n; nc.sal = +(staffSal(r) * 0.85).toFixed(2); nc.real = c.real; nc.from = c.from; nc.alum = c.alum; nc.age = c.age; nc.title = `promoted from ${PGRP[c.grp].toLowerCase()} coach`;
    if (staffCost() - c.sal + nc.sal > staffPool() + 1e-9) return 'His raise doesn\'t fit your staff pool.';
    P.pos = P.pos.filter((x) => x !== c); P.staff[k] = nc;
    S.news.unshift(`⬆️ Promoted ${c.n} from ${PGRP[c.grp].toLowerCase()} coach to ${STAFF_ROLES[k].toLowerCase()} (${r}). His old job is open.`); return '';
  }
  function realCoach(role, team, base, e) { const c = mkCoach(role, base + gauss() * 6); c.n = e[0]; c.title = e[1]; c.real = 1; c.from = team; return c; }
  function mkPosCoach(g, base, e, team) {
    const r = Math.round(clamp(base + gauss() * 7, 45, 95)), rec = Math.round(clamp(base + gauss() * 9, 40, 97));
    return { id: cid(), grp: g, n: e ? e[0] : fakeName(), title: e ? e[1] : PGRP[g], r, rec, sal: +(0.2 + Math.pow(Math.max(0, r - 50), 2) / 2600).toFixed(2), yrs: 0, real: e ? 1 : 0, from: e ? team : '' };
  }
  function realStaffFor(team) { // the staff you inherit: real names wherever we have them
    const L = (RS[team] && RS[team].st) || [], base = staffLvl(team), has = (k) => L.find((s) => s[2].includes(k));
    const roles = {}, used = new Set();
    for (const [k, e] of [['OC', has('OC') || has('COC')], ['DC', has('DC') || has('CDC')], ['RC', has('RC') || has('AHC')], ['SC', has('SC')]]) if (e && !used.has(e[0])) { used.add(e[0]); roles[k] = realCoach(k, team, base + (k === 'OC' || k === 'DC' ? 3 : 0), e); }
    const pos = [];
    for (const g of Object.keys(PGRP)) {
      const c = L.filter((s) => s[2].includes(g) && !pos.some((p) => p.n === s[0])).slice(0, PWANT[g]);
      for (const e of c) pos.push(mkPosCoach(g, base, e, team));
      for (let i = c.length; i < PWANT[g]; i++) pos.push(S ? alumize(mkPosCoach(g, base - 4), team, g) : mkPosCoach(g, base - 4));
    }
    return { roles, pos };
  }
  const posTeach = (g) => { const L = ((S.prog && S.prog.pos) || []).filter((c) => c.grp === g); return L.length ? Math.max(...L.map((c) => c.r)) : 55; };
  const posRec = (g) => { const L = ((S.prog && S.prog.pos) || []).filter((c) => c.grp === g); return L.length ? Math.max(...L.map((c) => c.rec)) : 55; };
  const posCost = () => ((S.prog && S.prog.pos) || []).reduce((t, c) => t + c.sal, 0);
  function marketReal(key, n) { // real assistants elsewhere who would take the job
    const mine = new Set([...Object.values(S.prog.staff).filter(Boolean).map((c) => c.n), ...S.prog.pos.map((c) => c.n)]), out = [];
    const teams = Object.keys(RS).filter((t) => t !== S.team && S.teams[t]);
    for (let k = 0; k < 40 && out.length < n; k++) { const t = pickOne(teams), e = (RS[t].st || []).find((s) => s[2].includes(key) && !mine.has(s[0]) && !out.some((o) => o[1][0] === s[0])); if (e) out.push([t, e]); }
    return out;
  }
  function hirePos(c) {
    const P = S.prog, same = P.pos.filter((x) => x.grp === c.grp), out = same.length >= PWANT[c.grp] ? same.sort((a, b) => a.r - b.r)[0] : null, buy = out ? +(out.sal * 0.5).toFixed(2) : 0;
    if (staffCost() - (out ? out.sal : 0) + c.sal > staffPool() + 1e-9) return 'That salary doesn\'t fit your staff pool.';
    if (buy > P.fund + 1e-9) return 'You can\'t cover the buyout from the facilities fund.';
    P.fund = +(P.fund - buy).toFixed(2); if (out) P.pos = P.pos.filter((x) => x !== out); P.pos.push(c);
    S.offseason.staff.market = S.offseason.staff.market.filter((x) => x !== c);
    S.news.unshift(`✍️ Hired ${c.n}${c.from ? ' from ' + c.from : ''} to coach ${PGRP[c.grp].toLowerCase()} (teaching ${c.r}, recruiting ${c.rec})${out ? `, replacing ${out.n}` : ''}.`); return '';
  }
  function coachUI(key) { // coach profile
    const P = S.prog, [kind, id] = key.split(':'), c = kind === 'pos' ? P.pos.find((x) => x.id === +id) : P.staff[id];
    if (!c) { cview = null; return '<p class="hint">That coach is gone.</p>'; }
    const isPos = kind === 'pos', fx = isPos ? `Teaches ${PGRP[c.grp].toLowerCase()}: each offseason his players gain about ${((c.r - 65) / 18).toFixed(1)} overall ${c.r >= 65 ? 'more' : 'less'} than average, and offered recruits at his spots warm up a little ${c.rec >= 65 ? 'faster' : 'slower'} every week.`
      : ({ OC: 'Runs the offense: every point of rating above 70 adds about an eighth of a point to your offense each game.', DC: 'Runs the defense: every point above 70 takes about an eighth of a point off what you allow.', RC: `Runs recruiting: sets your weekly recruiting hours (${hours()}).`, SC: 'Strength & conditioning: fewer injuries and less fatigue.', PD: 'Player development: faster offseason growth for everyone.', SD: 'Scouting: how quickly the fog of war lifts on recruits and transfers.' })[id];
    const bar = (lab, v) => `<div class="arow"><span>${lab}</span><span class="av ${acol(Math.round((v - 40) / 3))}">${v}</span></div>`;
    return `<div class="gm"><div style="display:flex;justify-content:space-between;gap:8px"><div><div class="big">${esc(c.n)}</div><div class="hint">${esc(c.title || (isPos ? PGRP[c.grp] : STAFF_ROLES[id]))}${isPos ? '' : ' · ' + esc(STAFF_ROLES[id])}</div></div><button class="btn" data-cclose="1" style="padding:4px 10px">✕</button></div>
      <div class="attrs" style="margin-top:8px">${isPos ? bar('Teaching', c.r) + bar('Recruiting', c.rec) : bar(({ OC: 'Play-calling', DC: 'Play-calling', RC: 'Recruiting', SC: 'Conditioning', PD: 'Development', SD: 'Evaluation' })[id], c.r)}<div class="arow"><span>Salary</span><span>${money(c.sal)}</span></div><div class="arow"><span>Years on your staff</span><span>${c.yrs || 0}</span></div></div>
      <p class="hint">${esc(fx)}</p><p class="hint">${c.real ? `Real coach: on ${esc(c.from || S.team)}'s 2026 staff (source: Wikipedia). Ratings are our estimates.` : c.alum ? `Former player: ${esc(c.title || '')}. He has never coached here in real life; coaching ratings are our estimates.` : 'Fictional coach (no public staff listing for this spot).'}</p></div>`;
  }

  // ---- regional recruiting: every program has a home state; prospects favor schools near home ----
  const TEAM_ST = { 'Air Force': 'CO', Akron: 'OH', Alabama: 'AL', 'App. St.': 'NC', Arizona: 'AZ', 'Arizona St.': 'AZ', Arkansas: 'AR', 'Arkansas St.': 'AR', Army: 'NY', Auburn: 'AL', 'Ball St.': 'IN', Baylor: 'TX', 'Boise St.': 'ID', 'Boston Coll.': 'MA', BGSU: 'OH', Buffalo: 'NY', BYU: 'UT', California: 'CA', CMU: 'MI', Charlotte: 'NC', Cincinnati: 'OH', Clemson: 'SC', 'Coastal Caro.': 'SC', Colorado: 'CO', 'Colorado St.': 'CO', Delaware: 'DE', Duke: 'NC', ECU: 'NC', EMU: 'MI', FAU: 'FL', FIU: 'FL', Florida: 'FL', 'Florida St.': 'FL', 'Fresno St.': 'CA', 'Ga. Southern': 'GA', 'Georgia St.': 'GA', 'Ga. Tech': 'GA', Georgia: 'GA', Hawaii: 'HI', Houston: 'TX', Illinois: 'IL', Indiana: 'IN', Iowa: 'IA', 'Iowa St.': 'IA', 'Jax St.': 'AL', JMU: 'VA', Kansas: 'KS', 'Kansas St.': 'KS', 'Kennesaw': 'GA', 'Kent St.': 'OH', Kentucky: 'KY', Liberty: 'VA', Louisiana: 'LA', 'La. Tech': 'LA', ULM: 'LA', Louisville: 'KY', LSU: 'LA', Marshall: 'WV', Maryland: 'MD', UMass: 'MA', Memphis: 'TN', Miami: 'FL', 'Miami-OH': 'OH', Michigan: 'MI', 'Michigan St.': 'MI', MTSU: 'TN', Minnesota: 'MN', 'Miss. St.': 'MS', Missouri: 'MO', 'Missouri St.': 'MO', Navy: 'MD', 'NC St.': 'NC', Nebraska: 'NE', Nevada: 'NV', 'New Mexico': 'NM', 'N. Mex. St.': 'NM', 'N. Carolina': 'NC', 'N. Dakota St': 'ND', 'North Texas': 'TX', 'N. Illinois': 'IL', Northwestern: 'IL', 'Notre Dame': 'IN', Ohio: 'OH', 'Ohio St.': 'OH', Oklahoma: 'OK', 'Oklahoma St.': 'OK', ODU: 'VA', 'Ole Miss': 'MS', Oregon: 'OR', 'Oregon St.': 'OR', 'Penn St.': 'PA', Pittsburgh: 'PA', Purdue: 'IN', Rice: 'TX', Rutgers: 'NJ', 'Sac State': 'CA', 'Sam Houston': 'TX', 'San Diego St.': 'CA', 'San Jose St.': 'CA', SMU: 'TX', 'S. Alabama': 'AL', 'S. Carolina': 'SC', USF: 'FL', 'So. Miss': 'MS', Stanford: 'CA', Syracuse: 'NY', TCU: 'TX', Temple: 'PA', Tennessee: 'TN', Texas: 'TX', 'Texas A&M': 'TX', 'Texas St.': 'TX', 'Texas Tech': 'TX', Toledo: 'OH', Troy: 'AL', Tulane: 'LA', Tulsa: 'OK', UAB: 'AL', UCF: 'FL', UCLA: 'CA', UConn: 'CT', UNLV: 'NV', USC: 'CA', Utah: 'UT', 'Utah St.': 'UT', UTEP: 'TX', UTSA: 'TX', Vanderbilt: 'TN', Virginia: 'VA', 'Va. Tech': 'VA', 'Wake Forest': 'NC', Washington: 'WA', 'Wash. St.': 'WA', 'W. Virginia': 'WV', WKU: 'KY', WMU: 'MI', Wisconsin: 'WI', Wyoming: 'WY' };
  const REGIONS = { Southeast: ['GA', 'AL', 'SC', 'TN', 'MS'], Florida: ['FL'], Texas: ['TX'], 'Gulf South': ['LA', 'AR', 'OK'], 'Mid-Atlantic': ['VA', 'NC', 'MD', 'DE', 'WV', 'KY'], Northeast: ['PA', 'NJ', 'NY', 'MA', 'CT'], Midwest: ['OH', 'MI', 'IN', 'IL', 'WI', 'MN', 'IA', 'MO'], Plains: ['KS', 'NE', 'ND', 'CO', 'WY', 'NM'], West: ['CA', 'AZ', 'NV', 'UT', 'ID', 'HI'], Northwest: ['OR', 'WA'] };
  const NEAR = { Southeast: ['Florida', 'Mid-Atlantic', 'Gulf South'], Florida: ['Southeast'], Texas: ['Gulf South', 'Plains'], 'Gulf South': ['Texas', 'Southeast'], 'Mid-Atlantic': ['Southeast', 'Northeast', 'Midwest'], Northeast: ['Mid-Atlantic', 'Midwest'], Midwest: ['Northeast', 'Mid-Atlantic', 'Plains'], Plains: ['Midwest', 'Texas', 'West'], West: ['Northwest', 'Plains'], Northwest: ['West'] };
  const REG_OF = {}; for (const [r, L] of Object.entries(REGIONS)) for (const s of L) REG_OF[s] = r;
  // where FBS prospects come from (rough shares of a recruiting class by state)
  const ST_W = { TX: 13, FL: 12, GA: 9, CA: 9, AL: 4, LA: 4, OH: 4, NC: 3.5, SC: 2.5, TN: 2.5, MS: 2.5, VA: 2.5, PA: 2.5, MI: 2, MD: 2, NJ: 2, IL: 2, AZ: 1.5, OK: 1.5, KY: 1, IN: 1, MO: 1, AR: 1, WA: 1, NV: 1, UT: 1, NY: 1, CO: 0.8, KS: 0.6, MN: 0.6, WI: 0.6, IA: 0.5, NE: 0.4, OR: 0.6, MA: 0.5, CT: 0.3, WV: 0.3, DE: 0.2, NM: 0.3, ID: 0.2, HI: 0.4, ND: 0.1, WY: 0.1 };
  const stOf = (t) => TEAM_ST[t] || 'TX';
  // real high school football programs (well-known ones) by state: [school, city]
  const REAL_HS = { // real high school programs by state (state top-25 lists from MaxPreps, Nov 2026, plus well-known powers)
    TX: [['North Shore', 'Houston'], ['Duncanville', 'Duncanville'], ['DeSoto', 'DeSoto'], ['Allen', 'Allen'], ['Westlake', 'Austin'], ['Southlake Carroll', 'Southlake'], ['Aledo', 'Aledo'], ['Cedar Hill', 'Cedar Hill'], ['Lake Travis', 'Austin'], ['Katy', 'Katy'], ['Longview', 'Longview'], ['Denton Guyer', 'Denton'], ['Lufkin', 'Lufkin'], ['Mansfield Summit', 'Arlington'], ['North Crowley', 'Fort Worth'], ['Lewisville', 'Lewisville'], ['King', 'Houston'], ['Prosper', 'Prosper'], ['Argyle', 'Argyle'], ['Waxahachie', 'Waxahachie'], ['Anna', 'Anna'], ['Cornerstone Christian', 'San Antonio'], ['Martin', 'Arlington'], ['Summer Creek', 'Houston'], ['Liberty Christian', 'Argyle'], ['Atascocita', 'Humble'], ['All Saints', 'Fort Worth'], ['Ridge Point', 'Missouri City']],
    FL: [['IMG Academy', 'Bradenton'], ['St. Thomas Aquinas', 'Fort Lauderdale'], ['American Heritage', 'Plantation'], ['Miami Central', 'Miami'], ['Miami Northwestern', 'Miami'], ['Chaminade-Madonna', 'Hollywood'], ['Venice', 'Venice'], ['Lakeland', 'Lakeland'], ['Booker T. Washington', 'Miami'], ['Columbus', 'Miami'], ['Jones', 'Orlando'], ['Bishop Kenny', 'Jacksonville'], ['Raines', 'Jacksonville'], ['Cardinal Mooney', 'Sarasota'], ['Cardinal Newman', 'West Palm Beach'], ['West Boca Raton', 'Boca Raton'], ['Lake Mary', 'Lake Mary'], ['Bolles', 'Jacksonville'], ['Buchholz', 'Gainesville'], ['DeLand', 'DeLand'], ['West Broward', 'Pembroke Pines'], ['Vero Beach', 'Vero Beach'], ['Mandarin', 'Jacksonville'], ['The First Academy', 'Orlando'], ['Armwood', 'Seffner'], ['Nease', 'Ponte Vedra'], ['Archbishop McCarthy', 'Southwest Ranches'], ['Edgewater', 'Orlando'], ['Choctawhatchee', 'Fort Walton Beach']],
    GA: [['Buford', 'Buford'], ['Grayson', 'Loganville'], ['Mill Creek', 'Hoschton'], ['Carrollton', 'Carrollton'], ['Colquitt County', 'Moultrie'], ['Lowndes', 'Valdosta'], ['North Gwinnett', 'Suwanee'], ['Milton', 'Milton'], ['Collins Hill', 'Suwanee'], ['Thomas County Central', 'Thomasville'], ['North Oconee', 'Bogart'], ['Lee County', 'Leesburg'], ['Langston Hughes', 'Fairburn'], ['Douglas County', 'Douglasville'], ['Marist', 'Atlanta'], ['Coffee', 'Douglas'], ['Blessed Trinity', 'Roswell'], ['North Cobb', 'Kennesaw'], ['Roswell', 'Roswell'], ['Rabun Gap-Nacoochee', 'Rabun Gap'], ['Creekside', 'Fairburn'], ['Cartersville', 'Cartersville'], ['Gainesville', 'Gainesville'], ['Houston County', 'Warner Robins'], ['Hebron Christian', 'Dacula']],
    CA: [['Mater Dei', 'Santa Ana'], ['St. John Bosco', 'Bellflower'], ['Corona Centennial', 'Corona'], ['Mission Viejo', 'Mission Viejo'], ['De La Salle', 'Concord'], ['Sierra Canyon', 'Chatsworth'], ['Servite', 'Anaheim'], ['JSerra Catholic', 'San Juan Capistrano'], ['Folsom', 'Folsom'], ['Santa Margarita', 'Rancho Santa Margarita'], ['Orange Lutheran', 'Orange'], ['Archbishop Riordan', 'San Francisco'], ['Cathedral Catholic', 'San Diego'], ['Central East', 'Fresno'], ['Los Alamitos', 'Los Alamitos'], ['Mission Hills', 'San Marcos'], ['Carlsbad', 'Carlsbad'], ['San Clemente', 'San Clemente'], ['La Costa Canyon', 'Carlsbad'], ['Murrieta Valley', 'Murrieta'], ['Pittsburg', 'Pittsburg'], ['St. Mary\'s', 'Stockton'], ['Oak Ridge', 'El Dorado Hills']],
    AL: [['Hoover', 'Hoover'], ['Thompson', 'Alabaster'], ['Central', 'Phenix City'], ['Auburn', 'Auburn'], ['Clay-Chalkville', 'Pinson'], ['Pike Road', 'Pike Road'], ['Mountain Brook', 'Mountain Brook'], ['Prattville', 'Prattville'], ['Vestavia Hills', 'Vestavia Hills'], ['Hillcrest', 'Tuscaloosa'], ['Hewitt-Trussville', 'Trussville'], ['Opelika', 'Opelika'], ['Parker', 'Birmingham'], ['Spain Park', 'Hoover'], ['Enterprise', 'Enterprise'], ['Gulf Shores', 'Gulf Shores'], ['Saraland', 'Saraland'], ['Briarwood Christian', 'Birmingham'], ['Homewood', 'Homewood'], ['Benjamin Russell', 'Alexander City'], ['Florence', 'Florence'], ['Muscle Shoals', 'Muscle Shoals'], ['Oxford', 'Oxford'], ['Carver', 'Montgomery'], ['Orange Beach', 'Orange Beach'], ['Vigor', 'Prichard']],
    LA: [['John Curtis Christian', 'River Ridge'], ['Edna Karr', 'New Orleans'], ['Destrehan', 'Destrehan'], ['Catholic', 'Baton Rouge'], ['Acadiana', 'Lafayette'], ['Ruston', 'Ruston'], ['Neville', 'Monroe'], ['Zachary', 'Zachary'], ['St. Augustine', 'New Orleans'], ['Archbishop Rummel', 'Metairie'], ['St. Charles Catholic', 'LaPlace'], ['Ouachita Parish', 'Monroe'], ['Lafayette Christian Academy', 'Lafayette'], ['Alexandria', 'Alexandria'], ['Dunham', 'Baton Rouge'], ['Teurlings Catholic', 'Lafayette'], ['Evangel Christian Academy', 'Shreveport'], ['Sterlington', 'Sterlington'], ['Brother Martin', 'New Orleans'], ['Jesuit', 'New Orleans'], ['Archbishop Shaw', 'Marrero'], ['St. Thomas More', 'Lafayette'], ['West Monroe', 'West Monroe'], ['Southside', 'Youngsville']],
    OH: [['St. Edward', 'Lakewood'], ['St. Ignatius', 'Cleveland'], ['Archbishop Moeller', 'Cincinnati'], ['Massillon Washington', 'Massillon'], ['Pickerington Central', 'Pickerington'], ['Glenville', 'Cleveland'], ['Archbishop Hoban', 'Akron'], ['Elder', 'Cincinnati'], ['Olentangy Orange', 'Lewis Center'], ['Avon', 'Avon'], ['St. Xavier', 'Cincinnati'], ['Anderson', 'Cincinnati'], ['Bishop Watterson', 'Columbus'], ['Walsh Jesuit', 'Cuyahoga Falls'], ['Liberty Center', 'Liberty Center'], ['Shelby', 'Shelby'], ['Cuyahoga Valley Christian Academy', 'Cuyahoga Falls'], ['Big Walnut', 'Sunbury'], ['Kirtland', 'Kirtland'], ['Wadsworth', 'Wadsworth'], ['Middletown', 'Middletown'], ['Princeton', 'Cincinnati'], ['Wheelersburg', 'Wheelersburg'], ['Tippecanoe', 'Tipp City']],
    NC: [['Mallard Creek', 'Charlotte'], ['Charlotte Catholic', 'Charlotte'], ['Grimsley', 'Greensboro'], ['Hough', 'Cornelius'], ['Scotland', 'Laurinburg'], ['Rolesville', 'Rolesville'], ['Providence Day', 'Charlotte'], ['Weddington', 'Matthews'], ['West Charlotte', 'Charlotte'], ['Millbrook', 'Raleigh'], ['Clayton', 'Clayton'], ['Independence', 'Charlotte'], ['Cardinal Gibbons', 'Raleigh'], ['West Forsyth', 'Clemmons'], ['Myers Park', 'Charlotte'], ['Mooresville', 'Mooresville'], ['Crest', 'Shelby'], ['Hoggard', 'Wilmington'], ['Southeast Raleigh', 'Raleigh'], ['Watauga', 'Boone'], ['Reagan', 'Pfafftown'], ['Garner', 'Garner'], ['Sun Valley', 'Monroe'], ['Northern Guilford', 'Greensboro'], ['South Point', 'Belmont'], ['Middle Creek', 'Apex']],
    SC: [['Gaffney', 'Gaffney'], ['Dutch Fork', 'Irmo'], ['Northwestern', 'Rock Hill'], ['Byrnes', 'Duncan'], ['Summerville', 'Summerville'], ['South Pointe', 'Rock Hill'], ['Irmo', 'Irmo'], ['South Florence', 'Florence'], ['Oceanside Collegiate Academy', 'Mount Pleasant'], ['Indian Land', 'Indian Land'], ['Dorman', 'Roebuck'], ['Ridge View', 'Columbia'], ['Belton-Honea Path', 'Honea Path'], ['North Augusta', 'North Augusta'], ['Carolina Forest', 'Myrtle Beach'], ['James Island', 'Charleston'], ['White Knoll', 'Lexington'], ['Gray Collegiate Academy', 'West Columbia'], ['Loris', 'Loris'], ['Berkeley', 'Moncks Corner'], ['James F. Byrnes', 'Duncan'], ['A.C. Flora', 'Columbia'], ['T.L. Hanna', 'Anderson'], ['Sumter', 'Sumter'], ['Stratford', 'Goose Creek']],
    TN: [['Oakland', 'Murfreesboro'], ['Brentwood Academy', 'Brentwood'], ['Montgomery Bell Academy', 'Nashville'], ['Maryville', 'Maryville'], ['Ravenwood', 'Brentwood'], ['Whitehaven', 'Memphis'], ['Baylor', 'Chattanooga'], ['McCallie', 'Chattanooga'], ['Nashville Christian', 'Nashville'], ['Battle Ground Academy', 'Franklin'], ['Ensworth', 'Nashville'], ['Page', 'Franklin'], ['Alcoa', 'Alcoa'], ['Southwind', 'Memphis'], ['Blackman', 'Murfreesboro'], ['Franklin Road Academy', 'Nashville'], ['Knoxville Catholic', 'Knoxville'], ['Christ Presbyterian Academy', 'Nashville'], ['Boyd-Buchanan', 'Chattanooga'], ['Sevier County', 'Sevierville'], ['Briarcrest Christian', 'Eads'], ['South Pittsburg', 'South Pittsburg'], ['Huntingdon', 'Huntingdon']],
    MS: [['Madison Central', 'Madison'], ['Oxford', 'Oxford'], ['Starkville', 'Starkville'], ['Brandon', 'Brandon'], ['South Panola', 'Batesville'], ['Picayune', 'Picayune'], ['Gulfport', 'Gulfport'], ['Jackson Academy', 'Jackson'], ['Tupelo', 'Tupelo'], ['Madison-Ridgeland Academy', 'Madison'], ['Germantown', 'Madison'], ['Ocean Springs', 'Ocean Springs'], ['West Point', 'West Point'], ['Warren Central', 'Vicksburg'], ['Oak Grove', 'Hattiesburg'], ['Petal', 'Petal'], ['Columbia', 'Columbia'], ['D\'Iberville', 'D\'Iberville'], ['Parklane Academy', 'McComb'], ['Brookhaven', 'Brookhaven'], ['Northwest Rankin', 'Flowood'], ['Kosciusko', 'Kosciusko'], ['Horn Lake', 'Horn Lake'], ['Louisville', 'Louisville'], ['Jackson Prep', 'Flowood']],
    VA: [['Oscar Smith', 'Chesapeake'], ['Highland Springs', 'Highland Springs'], ['Stone Bridge', 'Ashburn'], ['Maury', 'Norfolk'], ['Freedom', 'Woodbridge'], ['Phoebus', 'Hampton'], ['Varina', 'Henrico'], ['Liberty Christian', 'Lynchburg'], ['Woodberry Forest', 'Woodberry Forest'], ['Benedictine', 'Goochland'], ['King\'s Fork', 'Suffolk'], ['James Madison', 'Vienna'], ['Dinwiddie', 'Dinwiddie'], ['Warwick', 'Newport News'], ['Colonial Forge', 'Stafford'], ['Green Run', 'Virginia Beach'], ['St. Michael the Archangel', 'Fredericksburg'], ['Battlefield', 'Haymarket'], ['North Stafford', 'Stafford'], ['Paul VI', 'Chantilly'], ['Glen Allen', 'Glen Allen'], ['Tuscarora', 'Leesburg'], ['Nansemond River', 'Suffolk'], ['Patriot', 'Nokesville'], ['Kettle Run', 'Nokesville']],
    PA: [['Pine-Richland', 'Gibsonia'], ['Central Catholic', 'Pittsburgh'], ['Imhotep Institute', 'Philadelphia'], ['Thomas Jefferson', 'Jefferson Hills'], ['Harrisburg', 'Harrisburg'], ['La Salle College', 'Wyndmoor'], ['Roman Catholic', 'Philadelphia'], ['St. Joseph\'s Prep', 'Philadelphia'], ['Malvern Prep', 'Malvern'], ['Avonworth', 'Pittsburgh'], ['Easton Area', 'Easton'], ['Peters Township', 'McMurray'], ['North Penn', 'Lansdale'], ['Southern Lehigh', 'Center Valley'], ['Northwestern Lehigh', 'New Tripoli'], ['Bishop McDevitt', 'Harrisburg'], ['Twin Valley', 'Elverson'], ['Cardinal O\'Hara', 'Springfield'], ['Imhotep Charter', 'Philadelphia'], ['Imani Christian Academy', 'Pittsburgh'], ['Clairton', 'Clairton'], ['Episcopal Academy', 'Newtown Square'], ['Farrell', 'Farrell'], ['Southern Columbia Area', 'Catawissa']],
    MI: [['Belleville', 'Belleville'], ['Cass Tech', 'Detroit'], ['Martin Luther King', 'Detroit'], ['Warren De La Salle', 'Warren'], ['Muskegon', 'Muskegon'], ['Detroit Catholic Central', 'Novi'], ['Clarkston', 'Clarkston'], ['DeWitt', 'DeWitt'], ['Orchard Lake St. Mary\'s', 'Orchard Lake'], ['Rockford', 'Rockford'], ['Hudsonville', 'Hudsonville'], ['East Kentwood', 'Kentwood'], ['De La Salle Collegiate', 'Warren'], ['Rochester Adams', 'Rochester Hills'], ['West Bloomfield', 'West Bloomfield'], ['Harper Woods', 'Harper Woods'], ['Romeo', 'Romeo'], ['Brother Rice', 'Bloomfield Hills'], ['Grand Blanc', 'Grand Blanc'], ['Byron Center', 'Byron Center'], ['King', 'Detroit'], ['Davison', 'Davison'], ['Grandville', 'Grandville'], ['Saline', 'Saline']],
    MD: [['St. Frances Academy', 'Baltimore'], ['DeMatha Catholic', 'Hyattsville'], ['Our Lady of Good Counsel', 'Olney'], ['Gilman', 'Baltimore'], ['Quince Orchard', 'Gaithersburg'], ['DeMatha', 'Hyattsville'], ['Archbishop Spalding', 'Severn'], ['Linganore', 'Frederick'], ['McDonogh', 'Owings Mills'], ['Bishop McNamara', 'Forestville'], ['Calvert Hall', 'Towson'], ['Loyola Blakefield', 'Towson'], ['Mount St. Joseph', 'Baltimore'], ['St. Mary\'s', 'Annapolis'], ['St. Mary\'s Ryken', 'Leonardtown'], ['Milford Mill Academy', 'Baltimore'], ['Oakdale', 'Ijamsville'], ['Wise', 'Upper Marlboro'], ['Dunbar', 'Baltimore'], ['Georgetown Prep', 'North Bethesda'], ['Fort Hill', 'Cumberland'], ['North Point', 'Waldorf'], ['Concordia Prep', 'Towson'], ['Flowers', 'Springdale'], ['Broadneck', 'Annapolis']],
    NJ: [['Bergen Catholic', 'Oradell'], ['Don Bosco Prep', 'Ramsey'], ['St. Joseph Regional', 'Montvale'], ['St. Peter\'s Prep', 'Jersey City'], ['Paramus Catholic', 'Paramus'], ['Washington Township', 'Sewell'], ['St. Augustine Prep', 'Richland'], ['DePaul Catholic', 'Wayne'], ['Seton Hall Prep', 'West Orange'], ['Winslow Township', 'Atco'], ['Atlantic City', 'Atlantic City'], ['Northern Valley Old Tappan', 'Old Tappan'], ['Rancocas Valley', 'Mount Holly'], ['Millville', 'Millville'], ['Delbarton', 'Morristown'], ['Ramapo', 'Franklin Lakes'], ['Northern Highlands', 'Allendale'], ['Red Bank Catholic', 'Red Bank'], ['Camden', 'Camden'], ['Pope John XXIII', 'Sparta'], ['Glassboro', 'Glassboro'], ['Lawrenceville School', 'Lawrenceville'], ['Shabazz', 'Newark'], ['Donovan Catholic', 'Toms River'], ['West Deptford', 'Westville']],
    IL: [['Loyola Academy', 'Wilmette'], ['Mount Carmel', 'Chicago'], ['Lincoln-Way East', 'Frankfort'], ['Nazareth Academy', 'La Grange Park'], ['Simeon', 'Chicago'], ['East St. Louis', 'East St. Louis'], ['Joliet Catholic', 'Joliet'], ['Marist', 'Chicago'], ['Downers Grove North', 'Downers Grove'], ['Batavia', 'Batavia'], ['York', 'Elmhurst'], ['Geneva', 'Geneva'], ['Fenwick', 'Oak Park'], ['St. Rita', 'Chicago'], ['Montini Catholic', 'Lombard'], ['Naperville Central', 'Naperville'], ['Lyons', 'La Grange'], ['Althoff Catholic', 'Belleville'], ['Brother Rice', 'Chicago'], ['St. Charles North', 'St. Charles'], ['Maine South', 'Park Ridge'], ['Normal Community', 'Normal'], ['Libertyville', 'Libertyville'], ['Cary-Grove', 'Cary'], ['Saint Ignatius College Prep', 'Chicago']],
    AZ: [['Chandler', 'Chandler'], ['Hamilton', 'Chandler'], ['Basha', 'Chandler'], ['Saguaro', 'Scottsdale'], ['Liberty', 'Peoria'], ['Higley', 'Gilbert'], ['Mountain View', 'Mesa'], ['Brophy College Prep', 'Phoenix'], ['Desert Edge', 'Goodyear'], ['Desert Mountain', 'Scottsdale'], ['Centennial', 'Peoria'], ['Red Mountain', 'Mesa'], ['Casteel', 'Queen Creek'], ['Williams Field', 'Gilbert'], ['Horizon', 'Scottsdale'], ['Mesa', 'Mesa'], ['Perry', 'Gilbert'], ['Pinnacle', 'Phoenix'], ['Salpointe Catholic', 'Tucson'], ['Marana', 'Tucson']],
    OK: [['Jenks', 'Jenks'], ['Union', 'Tulsa'], ['Bixby', 'Bixby'], ['Owasso', 'Owasso'], ['Carl Albert', 'Midwest City'], ['Stillwater', 'Stillwater'], ['Lincoln Christian', 'Tulsa'], ['Tuttle', 'Tuttle'], ['Elgin', 'Elgin'], ['Washington', 'Washington'], ['Heritage Hall', 'Oklahoma City'], ['Bishop McGuinness', 'Oklahoma City'], ['Broken Arrow', 'Broken Arrow'], ['Metro Christian', 'Tulsa'], ['Sand Springs', 'Sand Springs'], ['Newcastle', 'Newcastle']],
    KY: [['Male', 'Louisville'], ['Trinity', 'Louisville'], ['St. Xavier', 'Louisville'], ['Frederick Douglass', 'Lexington'], ['Bowling Green', 'Bowling Green']],
    IN: [['Center Grove', 'Greenwood'], ['Cathedral', 'Indianapolis'], ['Warren Central', 'Indianapolis'], ['Carmel', 'Carmel'], ['Ben Davis', 'Indianapolis']],
    MO: [['Christian Brothers College', 'St. Louis'], ['De Smet Jesuit', 'St. Louis'], ['Kirkwood', 'Kirkwood'], ['Liberty North', 'Liberty']],
    AR: [['Bryant', 'Bryant'], ['North Little Rock', 'North Little Rock'], ['Bentonville', 'Bentonville'], ['Fayetteville', 'Fayetteville'], ['Pulaski Academy', 'Little Rock']],
    WA: [['Eastside Catholic', 'Sammamish'], ['Kennedy Catholic', 'Burien'], ['Lake Stevens', 'Lake Stevens'], ['Graham-Kapowsin', 'Graham'], ['Bellevue', 'Bellevue']],
    NV: [['Bishop Gorman', 'Las Vegas'], ['Liberty', 'Henderson'], ['Arbor View', 'Las Vegas']],
    UT: [['Corner Canyon', 'Draper'], ['Skyridge', 'Lehi'], ['Lone Peak', 'Highland'], ['East', 'Salt Lake City'], ['Bingham', 'South Jordan']],
    NY: [['Christian Brothers Academy', 'Syracuse'], ['Canisius', 'Buffalo'], ['Iona Prep', 'New Rochelle'], ['Aquinas Institute', 'Rochester']],
    CO: [['Cherry Creek', 'Greenwood Village'], ['Valor Christian', 'Highlands Ranch'], ['Columbine', 'Littleton'], ['Pomona', 'Arvada']],
    KS: [['Derby', 'Derby'], ['Mill Valley', 'Shawnee'], ['Blue Valley Northwest', 'Overland Park']],
    MN: [['Eden Prairie', 'Eden Prairie'], ['Lakeville South', 'Lakeville'], ['Maple Grove', 'Maple Grove']],
    WI: [['Kimberly', 'Kimberly'], ['Muskego', 'Muskego'], ['Homestead', 'Mequon'], ['Arrowhead', 'Hartland']],
    IA: [['Southeast Polk', 'Pleasant Hill'], ['Ankeny', 'Ankeny'], ['Dowling Catholic', 'West Des Moines']],
    NE: [['Omaha Westside', 'Omaha'], ['Millard South', 'Omaha'], ['Lincoln Southeast', 'Lincoln']],
    OR: [['Central Catholic', 'Portland'], ['Lake Oswego', 'Lake Oswego'], ['Tualatin', 'Tualatin'], ['Sheldon', 'Eugene']],
    MA: [['Everett', 'Everett'], ['Xaverian Brothers', 'Westwood']],
    CT: [['Southington', 'Southington'], ['New Canaan', 'New Canaan'], ['Daniel Hand', 'Madison']],
    WV: [['Martinsburg', 'Martinsburg'], ['Huntington', 'Huntington'], ['Bridgeport', 'Bridgeport']],
    DE: [['Middletown', 'Middletown'], ['Salesianum', 'Wilmington'], ['Smyrna', 'Smyrna']],
    NM: [['Cleveland', 'Rio Rancho'], ['La Cueva', 'Albuquerque'], ['Las Cruces', 'Las Cruces']],
    ID: [['Rocky Mountain', 'Meridian'], ['Mountain View', 'Meridian'], ['Rigby', 'Rigby']],
    HI: [['Kahuku', 'Kahuku'], ['Saint Louis', 'Honolulu'], ['Punahou', 'Honolulu']],
    ND: [['Bismarck Century', 'Bismarck'], ['West Fargo Sheyenne', 'West Fargo']]
  };
  const hsLabel = (n) => (/(Academy|Prep|Institute|College|Collegiate|Catholic|Christian|Jesuit|Brothers|School|Charter)/.test(n) ? n : n + ' High');
  // made-up prospects get a hometown (a real city in their state) and a made-up high school
  const TOWNS = { TX: ['Katy', 'Allen', 'Duncanville', 'Cedar Hill', 'Lufkin', 'Aledo', 'Humble', 'DeSoto', 'Tyler', 'Lubbock', 'Round Rock', 'Odessa'], FL: ['Miami', 'Fort Lauderdale', 'Tampa', 'Jacksonville', 'Orlando', 'Bradenton', 'Lakeland', 'Pahokee', 'Tallahassee', 'Venice'], GA: ['Atlanta', 'Buford', 'Valdosta', 'Savannah', 'Macon', 'Carrollton', 'Rome', 'Columbus', 'Athens'], CA: ['Los Angeles', 'Mission Viejo', 'Bellflower', 'Sacramento', 'Fresno', 'San Diego', 'Corona', 'Concord', 'Bakersfield'], AL: ['Birmingham', 'Hoover', 'Mobile', 'Montgomery', 'Thompson', 'Huntsville', 'Auburn'], LA: ['New Orleans', 'Baton Rouge', 'Shreveport', 'Lafayette', 'Monroe', 'Lake Charles'], OH: ['Cincinnati', 'Cleveland', 'Columbus', 'Massillon', 'Canton', 'Toledo', 'Akron', 'Dayton'], NC: ['Charlotte', 'Raleigh', 'Greensboro', 'Durham', 'Wilmington', 'Fayetteville'], SC: ['Columbia', 'Greenville', 'Charleston', 'Spartanburg', 'Rock Hill'], TN: ['Nashville', 'Memphis', 'Knoxville', 'Chattanooga', 'Murfreesboro'], MS: ['Jackson', 'Tupelo', 'Hattiesburg', 'Starkville', 'Gulfport'], VA: ['Richmond', 'Norfolk', 'Virginia Beach', 'Chesapeake', 'Roanoke'], PA: ['Pittsburgh', 'Philadelphia', 'Harrisburg', 'Erie', 'Allentown'], MI: ['Detroit', 'Grand Rapids', 'Ann Arbor', 'Lansing', 'Saginaw'], MD: ['Baltimore', 'Upper Marlboro', 'Olney', 'Annapolis'], NJ: ['Newark', 'Paramus', 'Trenton', 'Camden', 'Bergen'], IL: ['Chicago', 'Naperville', 'Joliet', 'Peoria', 'Springfield'], AZ: ['Phoenix', 'Chandler', 'Scottsdale', 'Tucson', 'Mesa'], OK: ['Tulsa', 'Oklahoma City', 'Norman', 'Lawton', 'Owasso'], KY: ['Louisville', 'Lexington', 'Bowling Green'], IN: ['Indianapolis', 'Fort Wayne', 'Carmel', 'Evansville'], MO: ['St. Louis', 'Kansas City', 'Springfield', 'Columbia'], AR: ['Little Rock', 'Fayetteville', 'Bentonville', 'Pine Bluff'], WA: ['Seattle', 'Tacoma', 'Spokane', 'Kennewick'], NV: ['Las Vegas', 'Henderson', 'Reno'], UT: ['Salt Lake City', 'Provo', 'Orem', 'St. George'], NY: ['Buffalo', 'Rochester', 'Syracuse', 'New York'], CO: ['Denver', 'Colorado Springs', 'Aurora', 'Pueblo'], KS: ['Wichita', 'Topeka', 'Olathe'], MN: ['Minneapolis', 'Eden Prairie', 'Duluth'], WI: ['Milwaukee', 'Madison', 'Green Bay'], IA: ['Des Moines', 'Cedar Rapids', 'Ames'], NE: ['Omaha', 'Lincoln'], OR: ['Portland', 'Eugene', 'Salem'], MA: ['Boston', 'Worcester'], CT: ['Hartford', 'New Haven'], WV: ['Charleston', 'Huntington'], DE: ['Wilmington', 'Dover'], NM: ['Albuquerque', 'Las Cruces'], ID: ['Boise', 'Meridian'], HI: ['Honolulu', 'Kahuku'], ND: ['Fargo', 'Bismarck'], WY: ['Cheyenne', 'Casper'] };
  const HS_SUF = ['High School', 'High School', 'North High', 'South High', 'East High', 'West High', 'Central High', 'Catholic', 'Christian Academy', 'Prep', 'Memorial High', 'Academy'];
  const HS_NAME = ['Lincoln', 'Washington', 'Jefferson', 'Roosevelt', 'Westfield', 'Ridgeview', 'Oak Grove', 'Heritage', 'Lakeside', 'Northside', 'Southside', 'Eastwood', 'Valley View', 'Pine Ridge', 'St. Augustine', 'Bishop Kelly', 'Liberty', 'Summit', 'Cedar Creek', 'Riverside'];
  function homeTown(p) { if (p.real) { Object.assign(p, fakeHome(p.n)); return; } if (!p.hs) return; const L = REAL_HS[p.hs]; if (L) { const [sc, city] = pickOne(L); p.town = city; p.hsch = hsLabel(sc); return; } const T = TOWNS[p.hs] || ['Springfield']; p.town = pickOne(T); p.hsch = `${p.town} ${pickOne(HS_SUF)}`; }
  const fromTxt = (p) => (p.town ? `🏠 ${p.town}, ${p.hs} · ${p.hsch}${p.made ? ' (made up)' : ''}` : '');
  // real recruits get a made-up home (stable per name) that follows where top prospects usually come from
  const TOP_W = { FL: 14, GA: 13, TX: 12, CA: 11, AL: 6, LA: 6, OH: 3, NC: 3, TN: 3, MS: 3, SC: 2.5, MD: 2, NJ: 2, VA: 2, AZ: 2, IL: 1.2, MI: 1.2, PA: 1.2, WA: 1, NV: 1, UT: 1, OK: 1, AR: 1, KY: 0.8, MO: 0.8, IN: 0.6, MN: 0.5, OR: 0.5, CO: 0.5, KS: 0.4, HI: 0.5 };
  function seeded(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
  function fakeHome(name) { // deterministic: the same recruit always gets the same made-up hometown
    const r = seeded(name), pick = (L) => L[Math.floor(r() * L.length)];
    let x = r() * Object.values(TOP_W).reduce((a, b) => a + b, 0), st = 'TX'; for (const [k, w] of Object.entries(TOP_W)) { x -= w; if (x <= 0) { st = k; break; } }
    const town = pick(TOWNS[st] || ['Springfield']), hsch = r() < 0.45 ? `${pick(HS_NAME)} ${pick(HS_SUF)}` : `${town} ${pick(HS_SUF)}`;
    return { hs: st, town, hsch, made: 1 };
  }
  // ---- recruiting footprints: distance from campus, not broad regions. A program's net widens with prestige
  // (a mid-level program lives in its own state and its neighbors; blue bloods also raid FL/GA/TX/CA) ----
  const ST_LL = { AL: [32.8, -86.8], AR: [34.9, -92.4], AZ: [33.4, -111.9], CA: [35.5, -119.4], CO: [39.4, -105.3], CT: [41.6, -72.7], DE: [39.0, -75.5], FL: [28.2, -81.7], GA: [33.2, -83.6], HI: [21.3, -157.8], IA: [42.0, -93.5], ID: [43.9, -115.6], IL: [41.0, -88.5], IN: [39.9, -86.3], KS: [38.5, -97.0], KY: [37.8, -85.3], LA: [30.8, -91.6], MA: [42.3, -71.6], MD: [39.1, -76.8], MI: [42.8, -84.6], MN: [45.4, -93.5], MO: [38.5, -92.4], MS: [32.5, -89.7], NC: [35.6, -79.4], ND: [47.4, -100.5], NE: [41.0, -97.4], NJ: [40.2, -74.5], NM: [35.0, -106.4], NV: [36.6, -115.4], NY: [42.0, -75.5], OH: [40.2, -82.8], OK: [35.6, -97.0], OR: [44.6, -122.6], PA: [40.6, -77.5], SC: [33.9, -80.9], TN: [35.8, -86.4], TX: [31.0, -97.3], UT: [40.5, -111.8], VA: [37.6, -77.9], WA: [47.4, -122.0], WI: [43.6, -89.4], WV: [38.6, -80.6], WY: [42.8, -106.3] };
  function stDist(a, b) { // miles between state talent centers
    if (a === b) return 0; const A = ST_LL[a], B = ST_LL[b]; if (!A || !B) return 2000;
    const r = Math.PI / 180, x = Math.sin((B[0] - A[0]) * r / 2) ** 2 + Math.cos(A[0] * r) * Math.cos(B[0] * r) * Math.sin((B[1] - A[1]) * r / 2) ** 2;
    return 7918 * Math.asin(Math.sqrt(x));
  }
  const fpRadius = (t) => 200 + 7 * Math.max(0, prestigeOf(t) - 40); // ~340 mi for a mid-level program, ~600 for a blue blood
  function footK(t, st) { // 0-1ish: how much a program recruits a state (home state highest)
    const h = stOf(t), pr = prestigeOf(t);
    if (st === h) return 1.5;
    const hub = pr >= 82 && ['FL', 'GA', 'TX', 'CA'].includes(st) ? 0.12 * (pr - 80) / 20 : 0; // national brands still raid the big four
    return Math.exp(-Math.pow(stDist(h, st) / fpRadius(t), 2)) + hub + 0.015;
  }
  function footW(t, st) { const w = ST_W[st] || 0.1; return st === stOf(t) ? w * 4 + 3 : w * footK(t, st); } // share of a board from a state
  function pickState(home, team) { // where a made-up prospect on your board is from: your footprint
    const t = team || S.team, W = {}; for (const st of Object.keys(ST_W)) W[st] = footW(t, st);
    let x = R() * Object.values(W).reduce((a, b) => a + b, 0); for (const [st, w] of Object.entries(W)) { x -= w; if (x <= 0) return st; } return home || 'TX';
  }
  function proximity(team, st) { // 3 home state, 2 within ~300 miles, 1 within ~650, 0 far
    if (!st) return null; const h = stOf(team); if (h === st) return 3; const d = stDist(h, st); return d <= 300 ? 2 : d <= 650 ? 1 : 0;
  }
  const PROX_INT = [-8, 2, 8, 16], PROX_WK = [-0.6, 0.4, 1.2, 2], PROX_CH = [-0.1, 0.02, 0.08, 0.15];
  const proxK = () => clamp(1.3 - prestige() / 100, 0.5, 1); // national brands care less about distance
  const proxTag = (p) => { const x = proximity(S.team, p.hs); return x == null ? '' : x === 3 ? `📍 ${p.hs} · in-state` : x === 2 ? `📍 ${p.hs} · in your backyard` : x === 1 ? `📍 ${p.hs} · nearby` : `📍 ${p.hs} · far from home`; };

  // ==== REALISM: rivalries, game-day atmosphere, two sets of rankings, commitment strength and flips, class rankings,
  // position battles, the coach's contract, coaching tree, record book and draft day ====
  // ---- rivalries (trophy games and the big ones without a trophy) ----
  const RIVALRIES = [['Indiana', 'Purdue', '🪣', 'Old Oaken Bucket'], ['Minnesota', 'Wisconsin', '🪓', "Paul Bunyan's Axe"], ['Iowa', 'Nebraska', '🦸', 'Heroes Trophy'], ['Miss. St.', 'Ole Miss', '🥚', 'Golden Egg (Egg Bowl)'], ['Kentucky', 'Louisville', '🏆', "Governor's Cup"], ['Ga. Tech', 'Georgia', '🏆', "Governor's Cup"], ['Va. Tech', 'Virginia', '🏆', 'Commonwealth Cup'], ['Arizona', 'Arizona St.', '🏆', 'Territorial Cup'], ['UCLA', 'USC', '🔔', 'Victory Bell'], ['Illinois', 'Northwestern', '🎩', 'Land of Lincoln Trophy'], ['Nevada', 'UNLV', '💥', 'Fremont Cannon'], ['Arkansas', 'LSU', '👢', 'Golden Boot'], ['Michigan', 'Minnesota', '🏺', 'Little Brown Jug'], ['Iowa', 'Minnesota', '🐖', 'Floyd of Rosedale'], ['Indiana', 'Michigan St.', '🏆', 'Old Brass Spittoon'], ['Michigan', 'Michigan St.', '🪓', 'Paul Bunyan Trophy'], ['Michigan St.', 'Penn St.', '🏆', 'Land Grant Trophy'], ['Iowa', 'Iowa St.', '🏆', 'Cy-Hawk Trophy'], ['Nebraska', 'Wisconsin', '🏆', 'Freedom Trophy'], ['Michigan St.', 'Notre Dame', '📣', 'Megaphone Trophy'], ['Notre Dame', 'USC', '🏆', 'Jeweled Shillelagh'], ['Notre Dame', 'Stanford', '🏆', 'Legends Trophy'], ['Oklahoma', 'Texas', '🤠', 'Golden Hat'], ['SMU', 'TCU', '🍳', 'Iron Skillet'], ['Wash. St.', 'Washington', '🍎', 'Apple Cup'], ['California', 'Stanford', '🪓', 'Stanford Axe'], ['Akron', 'Kent St.', '🛞', 'Wagon Wheel'], ['Cincinnati', 'Miami-OH', '🔔', 'Victory Bell'], ['Marshall', 'Ohio', '🔔', 'Battle for the Bell'], ['Houston', 'Rice', '🪣', 'Bayou Bucket'], ['Colorado', 'Colorado St.', '🏆', 'Centennial Cup'], ['Hawaii', 'San Diego St.', '🏆', 'Old Oak Musket'], ['Kansas', 'Kansas St.', '🏆', "Governor's Cup"],
    ['Michigan', 'Ohio St.', '⚔️', 'The Game'], ['Alabama', 'Auburn', '⚔️', 'Iron Bowl'], ['Florida', 'Georgia', '⚔️', 'Florida-Georgia'], ['Florida', 'Florida St.', '⚔️', 'Sunshine Showdown'], ['Clemson', 'S. Carolina', '⚔️', 'Palmetto Bowl'], ['Texas', 'Texas A&M', '⚔️', 'Lone Star Showdown'], ['Army', 'Navy', '⚔️', 'Army-Navy'], ['Oregon', 'Oregon St.', '⚔️', 'Civil War'], ['Pittsburgh', 'W. Virginia', '⚔️', 'Backyard Brawl'], ['BYU', 'Utah', '⚔️', 'Holy War'], ['Alabama', 'Tennessee', '⚔️', 'Third Saturday in October'], ['N. Carolina', 'NC St.', '⚔️', 'Tobacco Road'], ['Duke', 'N. Carolina', '⚔️', 'Victory Bell'], ['Oklahoma', 'Oklahoma St.', '⚔️', 'Bedlam'], ['Auburn', 'Georgia', '⚔️', "Deep South's Oldest Rivalry"], ['Baylor', 'TCU', '⚔️', 'Revivalry'], ['Penn St.', 'Pittsburgh', '⚔️', 'Keystone Classic'], ['Miami', 'Florida St.', '⚔️', 'Miami-FSU'], ['Kansas', 'Missouri', '⚔️', 'Border War'], ['Colorado', 'Nebraska', '⚔️', 'Colorado-Nebraska'], ['Boise St.', 'Fresno St.', '🏆', 'Milk Can'], ['Utah St.', 'Wyoming', '🏆', 'Bridger\'s Rifle'], ['Memphis', 'UAB', '⚔️', 'Battle for the Bones']];
  function rivalOf(a, b) { const k = [a, b].sort().join('|'); const r = RIVALRIES.find((x) => [x[0], x[1]].sort().join('|') === k); return r ? { e: r[2], n: r[3] } : null; }
  function trophyFor(o) { const r = rivalOf(o.away, o.home); return r ? { emoji: r.e, name: r.n } : null; } // used by press conferences and boosters
  function rivalryResult(gm, won) { // series record under you, job security swings
    const opp = gm.h === S.team ? gm.a : gm.h, r = rivalOf(S.team, opp); if (!r) return;
    S.riv = S.riv || {}; const x = S.riv[opp] || (S.riv[opp] = { w: 0, l: 0, n: r.n, e: r.e }); won ? x.w++ : x.l++;
    S.ad.sec = clamp(S.ad.sec + (won ? 3 : -4), 0, 100);
    S.news.unshift(won ? `${r.e} ${r.n}: ${S.team} wins it! Series under ${S.coach}: ${x.w}-${x.l}.` : `${r.e} ${r.n}: lost to ${opp}. Series under ${S.coach}: ${x.w}-${x.l}. Fans won't forget this one.`);
  }
  // ---- game day: travel, time zones, weather, TV, the pregame show, attendance ----
  const tzOf = (st) => { if (st === 'HI') return -1; const L = ST_LL[st]; if (!L) return 2; return L[1] < -114 ? 0 : L[1] < -101 ? 1 : L[1] < -86.5 ? 2 : 3; };
  function travel(gm, t) { if (gm.n || gm.h === t || !TEAM_ST[t] || !TEAM_ST[gm.h]) return { mi: 0, tz: 0 }; const a = stOf(t), b = stOf(gm.h); return { mi: Math.round(stDist(a, b)), tz: Math.abs(tzOf(a) - tzOf(b)) }; }
  const travelPen = (gm, t) => { const z = travel(gm, t).tz; return z >= 3 ? 1.5 : z === 2 ? 1 : 0; };
  const DOMES = new Set(['Syracuse', 'UTSA', 'UNLV']);
  function wxFor(gm) {
    if (!gm || gm.n) return { txt: gm && gm.label ? '🏟️ Neutral site' : '', bad: 0 };
    if (DOMES.has(gm.h)) return { txt: '🏟️ Indoors', bad: 0 };
    const L = ST_LL[stOf(gm.h)] || [33, -90], d = S.phase === 'regular' && Y.dates && Y.dates[S.wi], mo = d ? +d.slice(5, 7) : 12, r = seeded(gm.a + gm.h + S.year + S.wi + S.phase);
    const t = Math.round(90 - (L[0] - 25) * 1.4 - Math.max(0, mo - 8) * (5 + (L[0] - 25) * 0.35) + (r() - 0.5) * 14), rain = r() < 0.2, wind = Math.round(3 + r() * 16);
    const snow = rain && t <= 33, bad = (rain ? 1 : 0) + (wind >= 16 ? 1 : 0) + (t <= 28 ? 1 : 0);
    return { t, rain, wind, bad, txt: `${snow ? '🌨️' : rain ? '🌧️' : t >= 85 ? '☀️' : '⛅'} ${t}°F${snow ? ', snow' : rain ? ', rain' : ''}${wind >= 12 ? `, wind ${wind} mph` : ''}` };
  }
  function gdGame() { // the pregame show goes to the week's biggest game
    const key = S.year + ':' + S.phase + ':' + S.wi; if (S.gd && S.gd.k === key) return S.gd.g;
    const L = (currentGames() || []).filter((g) => isFbs(g.a) && isFbs(g.h) && !g.res).map((g) => [g, rankOf(g.a) + rankOf(g.h) - (g.label ? 10 : 0) - (rivalOf(g.a, g.h) ? 6 : 0)]).filter(([g, v]) => rankOf(g.a) <= 25 && rankOf(g.h) <= 25).sort((a, b) => a[1] - b[1]);
    const g = L.length ? L[0][0].a + '@' + L[0][0].h : ''; S.gd = { k: key, g }; return g;
  }
  const isGd = (gm) => gm && gdGame() === gm.a + '@' + gm.h;
  function tvSlot(gm) {
    const ra = rankOf(gm.a), rh = rankOf(gm.h), hi = Math.min(ra, rh), lo = Math.max(ra, rh), r = seeded(gm.a + gm.h + S.year)();
    if (gm.label || isGd(gm) || lo <= 15 || (rivalOf(gm.a, gm.h) && hi <= 25)) return { s: 'Primetime · national TV', night: 1 };
    if (hi <= 10 || lo <= 25) return { s: r < 0.5 ? '3:30 ET · national TV' : 'Noon ET · national TV', night: 0 };
    if (P4.has(confOf(gm.h)) && P4.has(confOf(gm.a))) return { s: 'Conference network', night: r < 0.35 };
    return { s: r < 0.5 ? 'Streaming' : 'Regional TV', night: r < 0.5 };
  }
  // real crowds: each home team's 2025 average (NCAA) and stadium capacity, nudged by this year's matchup
  const ATT = Y.att || {};
  const capOf = (t) => (ATT[t] && ATT[t][1]) || Math.round((22000 + Math.pow(clamp(TM(t).base + 25, 0, 50) / 50, 1.6) * 83000) / 500) * 500;
  function crowd(gm) {
    if (gm.n || !TM(gm.h)) return null; const T = TM(gm.h), opp = gm.a, A = ATT[gm.h] || [0, 0, ''], cap = capOf(gm.h), base = A[0] || Math.round(cap * 0.72);
    const adj = (T.w - T.l) * 0.012 + (S.prog && gm.h === S.team ? (S.prog.boost - 60) / 400 : 0) + (rankOf(opp) <= 25 ? 0.05 : 0) + (rankOf(gm.h) <= 10 ? 0.03 : 0) + (isGd(gm) ? 0.05 : 0) + (rivalOf(gm.a, gm.h) ? 0.06 : 0) - (isFbs(opp) ? 0 : 0.07);
    const att = clamp(Math.round(base * (1 + adj)), Math.round(base * 0.6), Math.round(cap * 1.04)); // sellouts can top the listed capacity a little
    return { cap, att: Math.round(att / 100) * 100, avg: A[0], st: A[2] };
  }
  function gameDayLine(gm) {
    const tv = tvSlot(gm), wx = wxFor(gm), me = S.team, tr = travel(gm, me), rv = rivalOf(gm.a, gm.h), cr = crowd(gm), x = rv && S.riv && S.riv[gm.h === me ? gm.a : gm.h];
    return [rv ? `${rv.e} ${esc(rv.n)}${x ? ` (you're ${x.w}-${x.l})` : ''}` : '', `📺 ${tv.s}${tv.night ? ' · 🌙 night game' : ''}`, isGd(gm) ? '🎙️ The pregame show is here' : '', wx.txt, cr ? `🏟️ ${cr.att.toLocaleString('en-US')} expected${cr.st ? ' at ' + esc(cr.st) : ''} (${cr.cap.toLocaleString('en-US')} seats${cr.avg ? `; 2025 average ${cr.avg.toLocaleString('en-US')}` : ''})` : '', tr.mi ? `✈️ ${tr.mi.toLocaleString('en-US')} miles${tr.tz ? `, ${tr.tz} time zone${tr.tz > 1 ? 's' : ''}` : ''}` : ''].filter(Boolean).join(' · ');
  }
  function gameDayAfter(gm) { // ticket money for home games
    const cr = crowd(gm); if (!cr || gm.h !== S.team || !S.prog) return; const rev = +(cr.att * 0.000004).toFixed(2); S.prog.fund = +(S.prog.fund + rev).toFixed(2); S.lastGate = cr.att;
  }
  // ---- two sets of rankings: an AP-style poll every week, the committee's top 25 from late October ----
  let apCache = null;
  function apOrder() {
    const key = S.year + ':' + S.phase + ':' + S.wi + ':' + (S.post && S.post.rounds ? S.post.rounds.length : 0); if (apCache && apCache.k === key) return apCache.o;
    const prev = S.apPrev || {}, sc = (t) => pollScore(t) + (prev[t] ? (26 - prev[t]) * 0.2 : 0);
    const o = Object.keys(S.teams).sort((a, b) => sc(b) - sc(a)); apCache = { k: key, o }; return o;
  }
  function stampPoll() { apCache = null; const o = apOrder(); S.apPrev = {}; o.slice(0, 25).forEach((t, i) => { S.apPrev[t] = i + 1; }); apCache = null; }
  function sor(t) { // strength of record: who you beat and who you lost to
    let s = 0; const games = S.sched.flat().concat(S.post && S.post.ccg ? S.post.ccg : []);
    for (const g of games) { if (!g.res || (g.a !== t && g.h !== t)) continue; const opp = g.a === t ? g.h : g.a, won = g.h === t ? g.res[1] > g.res[0] : g.res[0] > g.res[1], or = isFbs(opp) ? rating(opp) : -25; s += won ? 2.2 + Math.max(0, or + 12) * 0.11 : -2.6 + Math.max(0, or + 12) * 0.07; }
    return s;
  }
  const cmteOut = () => S.phase !== 'regular' || S.wi >= 9;
  function committee() { const sc = (t) => rating(t) * 0.45 + sor(t) + (S.post && S.post.champs && S.post.champs.includes(t) ? 2.5 : 0); return Object.keys(S.teams).sort((a, b) => sc(b) - sc(a)); }
  function selectionMail() {
    const P = S.post, me = P.field.indexOf(S.team), C = committee(), out = C.filter((t) => !P.field.includes(t)).slice(0, 4);
    mail({ from: 'Playoff selection committee', ic: '📺', subj: me >= 0 ? `Selection day: you're the No. ${me + 1} seed!` : 'Selection day: the 12-team field', body: `The field: ${P.field.map((t, i) => `(${i + 1}) ${t}`).join(', ')}. First four out: ${out.join(', ')}. ${me >= 0 ? (me < 4 ? 'You earned a first-round bye.' : 'You play in the first round.') : P.bowl ? `You're headed to the ${P.bowl.label.replace('🏈 ', '')}.` : 'No bowl this year.'}`, cat: 'ad' });
  }
  // ---- commitments: soft vs hard, rivals trying to flip, contact periods ----
  const isHard = (p) => (p.cs ?? 60) >= 70;
  function setCommit(p) { p.cs = Math.round(clamp(40 + (p.mi - 100) * 3 + (p.vis ? 15 : 0) + (p.ih ? 8 : 0) + ((proximity(S.team, p.hs) ?? 0) === 3 ? 12 : 0) + gauss() * 6, 20, 95)); }
  function commitWeek(p, res) { // runs for your uncommitted-to-signing commits each week
    if (p.signed) return; const contact = Object.keys(p.wk).length > 0;
    p.cs = clamp(Math.round((p.cs ?? 60) + (contact ? 3 : -1) + (res === 'W' ? 1 : res === 'L' ? -2 : 0) - (S.lure && S.lure.leak ? 3 : 0)), 0, 100);
    if (p.ci >= 85 && !p.flipTry && !isHard(p)) { p.flipTry = 1; S.news.unshift(`🚨 ${nm(p.ct)} is making a hard push to flip your commit ${p.pos} ${p.n}.`); }
    const ch = p.ci >= 85 ? (isHard(p) ? 0.008 : 0.03 + (70 - p.cs) / 600) + (TM(S.team).l >= 5 ? 0.02 : 0) : 0;
    if (R() < ch) { p.st = 'other'; S.news.unshift(`💔 Flipped: ${p.pos} ${p.n} decommits and flips to ${nm(p.ct)}.`); }
  }
  const contactPeriod = () => (S.phase === 'regular' && S.wi >= S.sched.length - 4) || S.phase === 'ccg';
  // ---- recruiting class rankings and expert predictions ----
  const recPts = (p) => (p.rank ? 330 - p.rank * 0.8 : ({ 5: 250, 4: 170, 3: 100, 2: 45 })[p.stars] || 60);
  function classRanks() {
    const frac = S.phase === 'regular' ? 0.12 + 0.68 * (S.wi + 1) / S.sched.length : 0.85, pts = {};
    for (const t of Object.keys(S.teams)) { if (t === S.team) continue; const r = seeded(t + ':' + S.year), pr = prestigeOf(t), timing = 0.75 + r() * 0.5; pts[t] = Math.round((700 + Math.pow(Math.max(0, pr - 15) / 85, 1.5) * 3400) * (0.85 + r() * 0.3) * Math.min(1, frac * timing)); }
    for (const p of (S.rec ? S.rec.board : [])) if (p.st === 'other' && pts[p.ct] != null) pts[p.ct] += Math.round(recPts(p) * 0.5);
    pts[S.team] = Math.round(recCommits().reduce((t, p) => t + recPts(p), 0));
    const o = Object.entries(pts).sort((a, b) => b[1] - a[1]); return { o, mine: o.findIndex(([t]) => t === S.team) + 1, pts: pts[S.team] };
  }
  function predictions(p) { // four (made-up) recruiting analysts weigh in once a race heats up
    if (Math.max(p.mi, p.ci) < 50) return ''; const r = seeded(p.n + S.year + S.wi + S.phase), pYou = 1 / (1 + Math.exp(-(p.mi - p.ci) / 9));
    let you = 0; for (let i = 0; i < 4; i++) if (r() < pYou) you++;
    return you >= 3 ? `🔮 ${you} of 4 experts pick you` : you <= 1 ? `🔮 ${4 - you} of 4 experts pick ${nm(p.ct)}` : '🔮 experts split';
  }
  // ---- spring and fall camp position battles ----
  function battles(when) {
    const out = []; syncOrder();
    for (const g of FIELD) {
      const n = SLOTS.filter((s) => GROUP[s] === g).length, L = S.order[g].map(byId).filter((p) => p && !p.inj && !p.inel); if (L.length <= n) continue;
      const last = L[n - 1], ch = L.slice(n, n + 3).find((p) => slotVal(p) >= slotVal(last) - 3.5 + (p.cls === 1 ? 1 : 0)); if (!ch) continue;
      const perf = (p) => slotVal(p) + gauss() * 2.4 + (p.per ? (p.per.pro - 11) / 5 : 0) + (p.cls === 1 ? -0.5 : 0);
      const win = perf(ch) > perf(last) ? ch : last, lose = win === ch ? last : ch;
      if (win === ch) { const o = S.order[g]; o.splice(o.indexOf(ch.id), 1); o.splice(o.indexOf(last.id), 0, ch.id); }
      win.m = clamp((win.m ?? 70) + 5, 5, 100); lose.m = clamp((lose.m ?? 70) - (win === ch ? 9 : 4), 5, 100); if (win === ch && lose.per && lose.per.amb >= 13) lose.sad = S.year;
      out.push(`${g}: ${win.n}${win === ch ? ' wins the job over ' : ' holds off '}${lose.n}${win === ch && ch.cls === 1 ? ' (as a true freshman!)' : ''}`);
    }
    if (out.length) { mail({ from: coachName('OC'), ic: '🏈', subj: `${when}: ${out.length} position battle${out.length > 1 ? 's' : ''} settled`, body: out.join('. ') + '. Players who lost a job they wanted are unhappy, and some may look at the transfer portal.', cat: 'report' }); S.news.unshift(`🏈 ${when}: ${out[0]}${out.length > 1 ? ` (+${out.length - 1} more battles)` : ''}.`); }
    return out;
  }
  // ---- your contract, mid-season calls, extensions ----
  function initContract(sal) { const pr = prestige(); S.contract = { sal: sal || +(1.2 + Math.pow(pr / 100, 2.2) * 10).toFixed(1), yrs: 5 }; }
  const buyout = () => +(S.contract.sal * Math.max(1, S.contract.yrs) * 0.6).toFixed(1);
  function lureCheck() { // a bigger program calls during the season when you're winning
    if (S.lure || S.phase !== 'regular' || S.wi < 7 || S.ad.sec < 65 || (S.lureY === S.year)) return;
    const T = TM(S.team); if (T.w - T.l < 4 || R() > 0.3) return; S.lureY = S.year;
    const t = jobOffers(true)[0]; if (!t) return; const sal = +(Math.max(S.contract.sal * 1.4, 1.2 + Math.pow(prestigeOf(t) / 100, 2.2) * 10)).toFixed(1);
    mail({ from: `${t} athletic director (through your agent)`, ic: '📞', subj: `${t} wants to talk about its head coaching job`, body: `${t} is ready to offer about ${money(sal)} a year. They'd pay your ${money(buyout())} buyout. Taking the meeting during the season is risky: word may leak to your players, recruits and your own AD.`, act: { type: 'lure', team: t, sal }, opts: ['🤝 Take the meeting', '🙅 Not interested'] });
  }
  // ---- coaching tree ----
  function treeAdd(n, role, job, r, grp) { S.tree = S.tree || []; if (!S.tree.some((x) => x.n === n)) S.tree.push({ n, role, job, r, grp: grp || '', y: S.year }); }
  function treeMarket(market) { // former assistants sometimes want to come home
    for (const x of (S.tree || [])) { if (S.year - x.y < 2 || R() > 0.3) continue; const c = x.grp ? mkPosCoach(x.grp, x.r + 2) : mkCoach(x.role, x.r + 2); c.n = x.n; c.sal = +(c.sal * 0.85).toFixed(2); c.title = `🌳 your former ${x.grp ? PGRP[x.grp].toLowerCase() + ' coach' : STAFF_ROLES[x.role].toLowerCase()}, now at ${x.job}`; c.real = 0; c.tree = 1; market.unshift(c); }
  }
  // ---- record book, retired numbers, NFL alumni ----
  const RB_KEYS = { py: 'Passing yards', ptd: 'Passing TDs', ry: 'Rushing yards', rtd: 'Rushing TDs', recy: 'Receiving yards', rectd: 'Receiving TDs', tk: 'Tackles', sk: 'Sacks', dint: 'Interceptions', fgm: 'Field goals' };
  function recordBook() { // season and career bests since you arrived; only beating an earlier season counts as "broken"
    S.rb = S.rb || { s: {}, c: {} }; const broke = [], prior = JSON.parse(JSON.stringify(S.rb.s)), had = Object.keys(prior).length > 0;
    for (const p of S.roster) {
      const o = S.aw && S.aw.st['me|' + p.id];
      for (const k of Object.keys(RB_KEYS)) {
        const v = o ? o[k] || 0 : 0, cv = (p.car && p.car[k]) || 0;
        if (v > 0 && (!S.rb.s[k] || v > S.rb.s[k].v)) S.rb.s[k] = { v: Math.round(v), n: p.n, y: S.year, t: S.team };
        if (cv > 0 && (!S.rb.c[k] || cv > S.rb.c[k].v)) S.rb.c[k] = { v: Math.round(cv), n: p.n, y: S.year, t: S.team };
      }
    }
    if (had) for (const k of Object.keys(RB_KEYS)) { const a = prior[k], b = S.rb.s[k]; if (b && b.y === S.year && (!a || b.v > a.v)) broke.push(`${b.n} (${RB_KEYS[k].toLowerCase()}, ${b.v.toLocaleString('en-US')})`); }
    if (broke.length) S.news.unshift(`📖 Program records broken: ${broke.slice(0, 3).join(', ')}.`);
  }
  function retireNumber(p, why) { S.retired = S.retired || []; if (S.retired.some((x) => x.n === p.n)) return; S.retired.push({ n: p.n, num: p.num, pos: p.pos, y: S.year, why, t: S.team }); S.news.unshift(`👕 ${S.team} retires No. ${p.num || '?'} for ${p.pos} ${p.n} (${why}).`); }
  // ---- the NFL Draft ----
  const NFL = ['Arizona', 'Atlanta', 'Baltimore', 'Buffalo', 'Carolina', 'Chicago', 'Cincinnati', 'Cleveland', 'Dallas', 'Denver', 'Detroit', 'Green Bay', 'Houston', 'Indianapolis', 'Jacksonville', 'Kansas City', 'Las Vegas', 'Los Angeles (AFC)', 'Los Angeles (NFC)', 'Miami', 'Minnesota', 'New England', 'New Orleans', 'New York (AFC)', 'New York (NFC)', 'Philadelphia', 'Pittsburgh', 'San Francisco', 'Seattle', 'Tampa Bay', 'Tennessee', 'Washington'];
  const draftGrade = (p) => p.ovr + ({ QB: 2, OT: 1.5, EDGE: 1.5, CB: 1, WR: 1, DT: 0.5, S: 0, LB: 0, IOL: -0.5, TE: -0.5, RB: -1, K: -7, P: -8 })[p.pos] + (p.bb ? (p.bb <= 32 ? 3 : p.bb <= 100 ? 1.5 : 0.5) : 0) + (p.hon && p.hon.some((x) => x.startsWith(String(S.year)) && /All-American/.test(x)) ? 1 : 0);
  const projRound = (p) => { const g = draftGrade(p); return g >= 92 ? 1 : g >= 89 ? 2 : g >= 86.5 ? 3 : g >= 84.5 ? 4 : g >= 82.5 ? 5 : g >= 80.5 ? 6 : g >= 79 ? 7 : 0; };
  const rdTxt = (r) => r ? `${ordinal(r)} round` : 'undrafted';
  function draftDecisions() { // juniors with a real draft grade weigh going pro
    return S.roster.filter((p) => p.cls === 3 && !p.rsYr && projRound(p) >= 1 && projRound(p) <= 4).map((p) => ({ id: p.id, rd: projRound(p), pr: clamp(({ 1: 0.92, 2: 0.72, 3: 0.48, 4: 0.22 })[projRound(p)] - ((p.per ? p.per.loy : 11) - 11) / 40, 0.05, 0.97), talked: 0, nil: 0 }));
  }
  function runDraft(list) { // list: departing players who are draft-eligible; returns picks
    const picks = [];
    for (const p of list) { const rd = projRound(p); if (!rd) continue; const pick = (rd - 1) * 32 + 1 + Math.floor(R() * 32); picks.push({ n: p.n, pos: p.pos, rd, pick, team: pickOne(NFL), y: S.year + 1 }); }
    picks.sort((a, b) => a.pick - b.pick); S.nfl = (S.nfl || []).concat(picks.map((x) => Object.assign({ from: S.team }, x)));
    if (picks.length) S.news.unshift(`📺 NFL Draft: ${picks.length} ${S.team} player${picks.length > 1 ? 's' : ''} drafted${picks[0].rd === 1 ? `, led by ${picks[0].pos} ${picks[0].n} at No. ${picks[0].pick}` : ''}.`);
    return picks;
  }
  function legacyUI() {
    let h = '';
    const rb = S.rb || { s: {}, c: {} };
    if (Object.keys(rb.s).length) h += `<details class="sec"><summary>📖 Program record book (since you arrived)</summary><table><tr><th>Record</th><th>Season</th><th>Career</th></tr>${Object.entries(RB_KEYS).filter(([k]) => rb.s[k]).map(([k, t]) => `<tr><td>${t}</td><td>${rb.s[k].v.toLocaleString('en-US')} <span class="hint">${esc(rb.s[k].n)}, ${rb.s[k].y}</span></td><td>${rb.c[k] ? `${rb.c[k].v.toLocaleString('en-US')} <span class="hint">${esc(rb.c[k].n)}</span>` : '—'}</td></tr>`).join('')}</table></details>`;
    if (S.retired && S.retired.length) h += `<details class="sec"><summary>👕 Retired numbers</summary>${S.retired.map((x) => `<div class="pl">No. ${esc(x.num || '?')} · ${esc(x.pos)} ${esc(x.n)} <span class="hint">${esc(x.t)}, ${x.y} · ${esc(x.why)}</span></div>`).join('')}</details>`;
    if (S.nfl && S.nfl.length) h += `<details class="sec"><summary>🏈 Sent to the NFL (${S.nfl.length})</summary>${S.nfl.slice().reverse().map((x) => `<div class="pl">${x.y}: ${esc(x.pos)} ${esc(x.n)} <span class="hint">${esc(x.from)} · ${rdTxt(x.rd)}, pick ${x.pick}</span><span class="o">${esc(x.team)}</span></div>`).join('')}</details>`;
    if (S.riv && Object.keys(S.riv).length) h += `<details class="sec"><summary>⚔️ Rivalry records</summary>${Object.entries(S.riv).map(([t, x]) => `<div class="pl">${x.e} ${esc(x.n)} vs ${esc(t)}<span class="o">${x.w}-${x.l}</span></div>`).join('')}</details>`;
    if (S.tree && S.tree.length) h += `<details class="sec"><summary>🌳 Your coaching tree</summary>${S.tree.map((x) => `<div class="pl">${esc(x.n)} <span class="hint">your ${x.grp ? esc(PGRP[x.grp].toLowerCase()) + ' coach' : esc(STAFF_ROLES[x.role].toLowerCase())} until ${x.y}</span><span class="o">${esc(x.job)}${TM(x.job) ? ' ' + recStr(x.job) : ''}</span></div>`).join('')}</details>`;
    if (S.contract) h += `<details class="sec"><summary>📝 Your contract</summary><div class="pl">Salary<span class="o">${money(S.contract.sal)} a year</span></div><div class="pl">Years left<span class="o">${S.contract.yrs}</span></div><div class="pl">Buyout<span class="o">${money(buyout())}</span></div><p class="hint">Win big and your AD offers extensions; bigger programs call when you're winning (and pay your buyout).</p></details>`;
    return h;
  }
  function addBids(list) { const rich = Object.keys(S.teams).filter((t) => t !== S.team && !isAcad(t)).sort((a, b) => nilOf(b) - nilOf(a)).slice(0, 30); for (const p of list) if (R() < 0.3 && p.ovr >= 68) p.bid = { t: pickOne(rich), amt: +(askPortal(p) * (1.25 + R() * 0.5)).toFixed(2) }; }
  const matched = (p) => !!(S.offseason && (S.offseason.match || []).includes(p.id));
  const portalCost = (p) => (p.bid && matched(p) ? p.bid.amt : askPortal(p));
  const portalChance = (p) => chancePortal(p) * (p.bid && !matched(p) ? 0.45 : 1);
  function offRow(p, box, picked, line2) { // two-line pick row: checkbox, stars, position, name (opens his card), type, rating; details underneath
    return `<div class="pl offrow" style="display:block;padding:7px 0"><div style="display:flex;align-items:center;gap:7px"><input type="checkbox" data-${box}="${p.id}" ${picked ? 'checked' : ''} style="flex:0 0 auto;width:20px;height:20px">${p.stars ? `<span class="stars" style="flex:0 0 auto">${'★'.repeat(p.stars)}</span>` : ''}<b style="flex:0 0 auto">${esc(p.pos)}</b><a class="pf" data-pf="${p.id}" style="flex:1 1 auto;min-width:0;line-height:1.25">${esc(p.n)}</a><span style="flex:0 0 auto;white-space:nowrap;text-align:right"><b>${isMine(p) ? p.ovr : ovrTxt(p)}</b> ${potTxt(p)}</span></div><div class="hint" style="margin:3px 0 0 27px">${archTxt(p) ? `<span class="arch">${esc(archTxt(p))}</span> ` : ''}${line2}</div></div>`;
  }
  function portalRow(p) {
    const O = S.offseason;
    return offRow(p, 'pp', O.pickedPortal.includes(p.id), `${esc(clsText(p))}${p.from ? ' · from ' + esc(p.from) : ''} · ask <b>${money(portalCost(p))}</b> · <b>${Math.round(portalChance(p) * 100)}%</b> chance${know(p) < 100 && O.trips > 0 ? ` · <button type="button" class="scb" data-sc="${p.id}">🔍 Scout</button>` : ''}${p.bid ? `<br>💰 ${esc(p.bid.t)}'s collective bid ${money(p.bid.amt)} <button type="button" class="scb" data-pm="${p.id}">${matched(p) ? '✅ Bid matched' : '💵 Match the bid'}</button>` : ''}`);
  }
  function classUI(CR) { return `<details class="sec"><summary>📈 Class of ${classYr()} recruiting rankings</summary>${CR.o.slice(0, 15).map(([t, v], i) => `<div class="pl${t === S.team ? ' me' : ''}">${i + 1}. ${esc(t)}<span class="o">${v}</span></div>`).join('')}${CR.mine > 15 ? `<div class="pl me">${CR.mine}. ${esc(S.team)}<span class="o">${CR.pts}</span></div>` : ''}<p class="hint">Points: real top-200 recruits by national ranking, everyone else by stars. Other programs' classes fill in as the cycle goes; expert picks are made up.</p></details>`; }
  function cmteUI() { return `<table><tr><th>#</th><th>Team</th><th>Rec</th></tr>${committee().slice(0, 25).map((t, i) => `<tr class="${t === S.team ? 'me' : ''}"><td>${i + 1}</td><td>${esc(t)}</td><td>${recStr(t)}</td></tr>`).join('')}</table><p class="hint">The committee weighs who you beat and who you lost to, not just your record. Its final ranking picks the 12-team field.</p>`; }
  function commitBtns(p, homeNext) { return `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px;align-items:center"><span class="tag">${isHard(p) ? '🔒 hard commit' : '🤏 soft commit'} · ${p.cs ?? 60}</span><button data-ra="lock:${p.id}" ${p.wk.lock ? 'disabled' : ''}>📞 Keep him locked in 5h</button>${homeNext && !p.vis ? `<button data-ra="visit:${p.id}">🏟️ Official visit 15h</button>` : ''}${contactPeriod() && !p.ih ? `<button data-ra="home:${p.id}">🏠 In-home visit 12h</button>` : ''}</div>`; }
  function lureCard() { if (!S.lure || S.lure.now || S.lure.later || S.phase === 'regular') return ''; return `<div class="gm"><b>📞 ${esc(S.lure.team)} wants an answer</b><p class="hint">${money(S.lure.sal)} a year, and they pay your ${money(buyout())} buyout. Leaving before your postseason is over hurts: an interim coach takes your team, your players and commits take it hard, and boosters won't forget.</p><div class="row2"><button class="btn" data-lure="now">🚪 Leave now</button><button class="btn" data-lure="later">⏳ Decide after the season</button></div><button class="btn" data-lure="stay" style="width:100%;margin-top:6px">🙅 Stay, and say so publicly</button></div>`; }
  function lureAct(k) {
    const L = S.lure; if (!L) return;
    if (k === 'now') { L.now = 1; S.news.unshift(`🚪 ${S.coach} leaves for ${L.team} before the postseason. An interim coach takes over.`); for (const p of S.roster) p.m = clamp((p.m ?? 70) - 10, 5, 100); if (S.rec) for (const p of S.rec.board) if (p.st === 'me') p.cs = clamp((p.cs ?? 60) - 25, 0, 100); S.prog.boost = clamp(S.prog.boost - 15, 0, 100); }
    else if (k === 'later') L.later = 1;
    else { S.lure = null; S.prog.boost = clamp(S.prog.boost + 6, 0, 100); S.ad.sec = clamp(S.ad.sec + 4, 0, 100); S.news.unshift(`🤝 ${S.coach} is staying: "This is home."`); }
    save();
  }
  function springCard() { const O = S.offseason; return `<div class="gm"><b>🏈 Spring practice</b>${(O.springRep || []).length ? O.springRep.map((t) => `<div>• ${esc(t)}</div>`).join('') : '<p class="hint">No starting jobs changed hands this spring.</p>'}<p class="hint">There's no spring transfer window anymore (the NCAA moved football to one January window), so players who lost jobs stay for now, but they're likelier to leave next January.</p><button class="btn" id="dynJday" style="width:100%" ${S.prog.jday ? 'disabled' : ''}>${S.prog.jday ? '✅ Junior day booked: next year\'s top targets start warmer' : '🎓 Host a junior day (free): next year\'s top targets visit campus'}</button></div>`; }
  function reviewExtras() {
    const rv = S.review; let h = rv.msg ? `<p><b>${esc(rv.msg)}</b></p>` : '';
    if (S.contract && rv.sec >= 75 && !rv.extDone) h += `<div class="gm"><b>📝 Your AD wants to extend you</b><p class="hint">Now: ${money(S.contract.sal)} a year, ${S.contract.yrs} years left. Offer: ${money(+(S.contract.sal * 1.3).toFixed(1))} a year through ${S.year + 6}. It shows the program is committed to you (job security +8).</p><button class="btn primary" data-ext="1" style="width:100%">✍️ Sign the extension</button></div>`;
    else if (rv.extDone) h += '<p class="hint">✍️ Extension signed.</p>';
    const D = (S.draftDec || []).filter((d) => byId(d.id));
    if (D.length) h += `<div class="gm"><b>🎓 Draft decisions</b><p class="hint">Juniors with a draft grade are deciding whether to turn pro. Talk to them before the offseason starts.</p>${D.map((d) => { const p = byId(d.id); return `<div class="pl" style="flex-wrap:wrap">${esc(p.pos)} ${esc(p.n)} <span class="hint">${p.ovr} · projected ${rdTxt(d.rd)}</span><span class="o">${Math.round(d.pr * 100)}% leaving</span><div style="width:100%;display:flex;gap:4px;margin-top:4px"><button data-dpitch="${d.id}" ${d.talked ? 'disabled' : ''}>🗣️ Make your pitch</button><button data-dnil="${d.id}" ${d.nil ? 'disabled' : ''}>💵 Offer ${money(value(p) * 1.3)} to stay</button></div></div>`; }).join('')}</div>`;
    return h;
  }
  function reviewAct(kind, id) {
    const rv = S.review; rv.msg = '';
    if (kind === 'ext') { S.contract.sal = +(S.contract.sal * 1.3).toFixed(1); S.contract.yrs = 6; S.ad.sec = clamp(S.ad.sec + 8, 0, 100); rv.sec = S.ad.sec; rv.extDone = 1; S.news.unshift(`✍️ ${S.coach} signs an extension through ${S.year + 6}.`); }
    const d = (S.draftDec || []).find((x) => x.id === id), p = d && byId(id);
    if (kind === 'pitch' && d && !d.talked) { d.talked = 1; d.pr = clamp(d.pr - (0.1 + ((p.per ? p.per.loy : 11) - 11) / 60 + (S.ad.sec >= 60 ? 0.04 : 0)), 0.03, 0.97); }
    if (kind === 'nil' && d && !d.nil && isAcad(S.team)) rv.msg = 'Academies can\'t pay players. Talk to him about his service commitment instead.';
    else if (kind === 'nil' && d && !d.nil) { const v = +(value(p) * 1.3).toFixed(2); if (payroll() - (p.pay || 0) + v > budget() + 0.05) rv.msg = 'There\'s no room in your budget for that offer.'; else { p.pay = v; d.nil = 1; d.pr = clamp(d.pr - 0.22, 0.03, 0.97); } }
    save();
  }

  // ---- UI ----
  const css = `
  #dynBtn { width:100%; margin:0 0 12px; padding:12px; border-radius:10px; border:0; cursor:pointer; font:700 15px/1.2 inherit; color:#fff; background:linear-gradient(120deg,#1e3a6b,#2f5aa8 60%,#c9a227); box-shadow:0 4px 14px rgba(0,0,0,.15); }
  #dyn .row2 { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  #dyn .hdr { display:flex; gap:12px; align-items:center; flex-wrap:wrap; }
  #dyn .big { font:800 22px/1.1 inherit; }
  #dyn .chipD { width:16px; height:16px; border-radius:4px; display:inline-block; vertical-align:-2px; margin-right:6px; }
  #dyn .meter { height:12px; border-radius:6px; background:var(--line); overflow:hidden; }
  #dyn .meter > div { height:100%; }
  #dyn .gm { border:1px solid var(--line); border-radius:10px; padding:12px; margin:8px 0; }
  #dyn .gm .t { font-weight:700; font-size:16px; }
  #dyn details.sec { border-top:1px solid var(--line); padding-top:8px; margin-top:10px; }
  #dyn details.sec > summary { cursor:pointer; font-weight:600; }
  #dyn table td, #dyn table th { padding:4px 6px; border-bottom:1px solid var(--line); text-align:left; }
  #dyn table td.n { text-align:right; }
  #dyn .me { background:color-mix(in srgb, var(--accent) 14%, transparent); font-weight:700; }
  #dyn .w { color:var(--good); font-weight:700; } #dyn .l { color:var(--bad); font-weight:700; }
  #dyn .news li { margin:3px 0; }
  #dyn .grp { margin:8px 0; }
  #dyn .pl { display:flex; align-items:center; gap:6px; padding:3px 0; border-bottom:1px dotted var(--line); font-size:14px; }
  #dyn .pl .o { margin-left:auto; font-weight:700; font-variant-numeric:tabular-nums; }
  #dyn .pl button { border:1px solid var(--line); background:var(--panel); color:var(--fg); border-radius:6px; padding:2px 7px; cursor:pointer; }
  #dyn .tag { font-size:11px; padding:1px 6px; border-radius:9px; border:1px solid currentColor; }
  #dyn .inj { color:var(--bad); } #dyn .st1 { color:var(--good); }
  #dyn .pick { display:flex; gap:8px; align-items:center; padding:6px 0; border-bottom:1px dotted var(--line); font-size:14px; }
  #dyn .pick input { width:18px; height:18px; }
  #dyn .stars { color:#c9a227; letter-spacing:1px; }
  #dynBack { width:100%; margin-top:8px; }
  #dyn .savebar { display:flex; justify-content:space-between; align-items:center; gap:8px; margin:-4px 0 8px; } #dyn .savebar .btn { padding:5px 10px; font-size:13px; }
  #dyn .row3 { display:grid; grid-template-columns:1.3fr 1fr 1fr; gap:6px; margin-top:8px; } #dyn .btn.danger { border-color:var(--bad); color:var(--bad); }
  #dyn .tabs { display:flex; gap:5px; overflow-x:auto; margin:10px 0 8px; padding-bottom:4px; scrollbar-width:thin; }
  #dyn .tabs button { flex:0 0 auto; border:1px solid var(--line); background:var(--panel); color:var(--fg); border-radius:18px; padding:6px 11px; font:600 13px/1.2 inherit; cursor:pointer; }
  #dyn .tabs button.on { background:var(--fg); color:var(--bg); border-color:var(--fg); }
  #dyn .badge { background:var(--bad); color:#fff; border-radius:9px; padding:0 6px; font-size:11px; }
  #dyn .h3 { font-weight:700; margin:12px 0 4px; }
  #dyn a.pf { cursor:pointer; color:inherit; text-decoration:underline dotted; text-underline-offset:3px; }
  #dyn table.sq { width:100%; border-collapse:collapse; font-size:13px; }
  #dyn table.sq th { cursor:pointer; white-space:nowrap; } #dyn table.sq th.on { text-decoration:underline; }
  #dyn table.sq tr.st td { font-weight:600; } #dyn table.sq td { white-space:nowrap; padding:4px 4px; } #dyn table.sq td.nm { white-space:normal; min-width:110px; }
  #dyn .pgrid { display:grid; grid-template-columns:repeat(4,1fr); gap:6px; margin:10px 0; }
  #dyn .attrs { display:grid; grid-template-columns:1fr 1fr; column-gap:14px; }
  #dyn .arow { display:flex; justify-content:space-between; padding:3px 0; border-bottom:1px dotted var(--line); font-size:13px; }
  #dyn .av { font-weight:800; min-width:34px; text-align:center; border-radius:5px; padding:0 4px; font-variant-numeric:tabular-nums; }
  #dyn .a1 { color:#fff; background:#b3372e; } #dyn .a2 { color:#1f1e1d; background:#e8a33d; } #dyn .a3 { color:#fff; background:#5a9a52; } #dyn .a4 { color:#fff; background:#1e7a3c; }
  #dyn details.mail { border:1px solid var(--line); border-radius:8px; padding:8px 10px; margin:6px 0; }
  #dyn details.mail > summary { cursor:pointer; list-style:none; } #dyn details.mail.unread { border-left:4px solid var(--accent); }
  #dyn details.mail:not(.unread) b { font-weight:500; }
  #dyn .schemes { display:flex; flex-wrap:wrap; gap:5px; } #dyn .schemes button { border:1px solid var(--line); background:var(--panel); color:var(--fg); border-radius:8px; padding:6px 9px; cursor:pointer; font-size:13px; }
  #dyn .schemes button.on { background:var(--fg); color:var(--bg); }
  #dyn .btn.alert { border-color:var(--accent); }
  #dyn .scb { border:1px solid var(--line); background:var(--panel); border-radius:6px; padding:0 5px; cursor:pointer; }
  @media (max-width:430px) { #dyn .pgrid { grid-template-columns:1fr 1fr; } #dyn .attrs { grid-template-columns:1fr; } }
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  const setup = $('setup'); if (!setup) return;
  const btn = document.createElement('button'); btn.id = 'dynBtn'; btn.type = 'button'; btn.textContent = '🏆 Dynasty mode: coach a program season after season';
  setup.parentNode.insertBefore(btn, setup);
  const box = document.createElement('div'); box.className = 'card hidden'; box.id = 'dyn'; setup.parentNode.insertBefore(box, setup.nextSibling);
  btn.onclick = () => { migrateOld(); if (!S) { const L = slots(); if (L.length === 1) openSlot(L[0].id); } setup.classList.add('hidden'); btn.classList.add('hidden'); box.classList.remove('hidden'); render(); window.scrollTo(0, 0); };
  if (location.hash === '#dynasty') setTimeout(() => btn.click(), 0); // linked straight from the home page
  const backToSingle = () => { box.classList.add('hidden'); setup.classList.remove('hidden'); btn.classList.remove('hidden'); };

  let menuMsg = '', showMenu = false, newMode = false;
  function render() {
    if (showMenu || (!S && slots().length && !newMode)) return renderSaves();
    if (!S) return renderNew();
    renderGame();
    box.insertAdjacentHTML('afterbegin', `<div class="savebar"><span class="hint">${saveOk ? '💾 Saved on this device' : '⚠️ Not saved: this device is out of storage. Delete an old dynasty or download a backup.'}</span><button class="btn" id="dynMenu">📁 My dynasties</button></div>`);
    $('dynMenu').onclick = () => { save(); showMenu = true; menuMsg = ''; render(); window.scrollTo(0, 0); };
  }
  function renderSaves() {
    const L = slots(), ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' hr ago' : new Date(t).toLocaleDateString(); };
    box.innerHTML = `<div class="h2">📁 My dynasties</div><p class="hint" style="margin-top:0">Each dynasty saves on this device as you play. Download a backup to keep it safe or move it to another phone or computer.</p>${menuMsg ? `<p><b>${esc(menuMsg)}</b></p>` : ''}
      ${L.map((x) => `<div class="gm"><div style="display:flex;gap:8px;align-items:center"><span class="chipD" style="background:${(D.teams[x.team] || {}).color || '#666'}"></span><div style="flex:1"><b>${esc(x.team)}</b>${x.id === curId ? ' <span class="tag st1">Open</span>' : ''}<div class="hint">${esc(x.coach)} · ${x.year} · ${esc(x.step || '')}${x.rec ? ' · ' + esc(x.rec) : ''} · career ${esc(x.career || '0-0')}${x.titles ? ` · 🏆 ${x.titles}` : ''}</div><div class="hint">Saved ${ago(x.upd)}</div></div></div>
        <div class="row3"><button class="btn primary" data-open="${x.id}">▶️ ${x.id === curId ? 'Back to it' : 'Continue'}</button><button class="btn" data-bk="${x.id}">⬇️ Backup</button><button class="btn" data-del="${x.id}">🗑️ Delete</button></div></div>`).join('')}
      <button class="btn primary" id="dynNew" style="width:100%;margin-top:6px">➕ Start a new dynasty</button>
      <label class="btn" style="display:block;width:100%;margin-top:6px;text-align:center;box-sizing:border-box;cursor:pointer">📂 Load a backup file<input type="file" id="dynFile" accept=".json,application/json" style="display:none"></label>
      <button class="btn" id="dynBack" style="margin-top:6px">⬅️ Back to single games</button>`;
    box.querySelectorAll('[data-open]').forEach((b) => b.onclick = () => { if (b.dataset.open !== curId) { if (S) save(); if (!openSlot(b.dataset.open)) { menuMsg = 'That save could not be read.'; return render(); } } showMenu = false; render(); window.scrollTo(0, 0); });
    box.querySelectorAll('[data-bk]').forEach((b) => b.onclick = () => backup(b.dataset.bk));
    box.querySelectorAll('[data-del]').forEach((b) => b.onclick = () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '⚠️ Tap again'; b.classList.add('danger'); return; } const x = slots().find((y) => y.id === b.dataset.del); deleteSlot(b.dataset.del); menuMsg = x ? `Deleted the ${x.team} dynasty.` : ''; showMenu = !!S || slots().length > 0; render(); });
    $('dynNew').onclick = () => { if (S) save(); S = null; curId = null; showMenu = false; newMode = true; render(); window.scrollTo(0, 0); };
    $('dynFile').onchange = (e) => { const f = e.target.files[0]; if (!f) return; restore(f, (msg) => { menuMsg = msg; showMenu = !!msg && !S; render(); window.scrollTo(0, 0); }); };
    $('dynBack').onclick = () => { showMenu = false; backToSingle(); };
  }
  function renderGame() {
    if (!S.prog) { initProg(); save(); }
    if (S.prog && !('SD' in S.prog.staff)) S.prog.staff.SD = mkCoach('SD', 60);
    if (!S.inbox) S.inbox = [];
    if (S.prog && !S.prog.pos) { const rs = realStaffFor(S.team); S.prog.pos = rs.pos; save(); }
    if (!S.aw) { initAw(); save(); }
    if (!S.contract) { initContract(); save(); }
    { const L = [...(S.rec ? S.rec.board : []), ...(S.offseason ? S.offseason.recruits || [] : [])].filter((p) => !p.town && !p.tr); if (L.length) { for (const p of L) { if (!p.real && !p.hs) p.hs = pickState(stOf(S.team)); homeTown(p); } save(); } } // older saves: give every recruit a hometown and high school
    if (!S.tac || !S.roster[0].at) { syncAll(); if (!S.tac) initTac(); S.base = rosterAvgs(); save(); }
    if (S.roster && !S.roster.some((p) => p.pos === 'OT')) { nextId = Math.max(nextId, S.nextId || 0, ...S.roster.map((p) => p.id + 1)); fillRoster(S.roster, teamBaseOvr(TM(S.team).base)); syncOrder(); S.base = rosterAvgs(); S.nextId = nextId; save(); }
    if (S.phase === 'review') return renderReview();
    if (S.phase === 'offseason') return renderOffseason();
    renderHub();
  }
  function renderNew() {
    const names = Object.keys(D.teams).sort();
    const opt = names.map((n) => `<option value="${esc(n)}">${esc(n)} · ${esc(confOf(n))} · #${D.teams[n].rank}</option>`).join('');
    box.innerHTML = `<div class="h2">🏆 Start a dynasty</div>
      <p class="hint" style="margin-top:0">Take over any FBS program and coach it season after season. Play every game yourself or quick-sim it; the rest of the country plays out in the background with a weekly top 25, conference title games and a 12-team playoff. Manage injuries and your depth chart, keep your athletic director happy, then rebuild every offseason through graduation, the NFL Draft, the transfer portal and recruiting, with a real NIL budget to spend and the real 2027 recruiting class on your first board. Your dynasty saves on this device.</p>
      <label>🏫 Your program</label><select id="dynTeam">${opt}</select>
      <label style="margin-top:8px;display:block">🧢 Coach name</label><input id="dynCoach" maxlength="30" value="Coach" style="width:100%;padding:9px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--fg);font:inherit">
      <p class="hint" id="dynTeamInfo"></p>
      <button class="btn primary" id="dynGo" style="width:100%">🏁 Start the ${Y.year} season</button>
      ${slots().length ? '<button class="btn" id="dynSaves" style="width:100%;margin-top:6px">📁 My saved dynasties</button>' : ''}
      <button class="btn" id="dynBack">⬅️ Back to single games</button>`;
    { const sv = $('dynSaves'); if (sv) sv.onclick = () => { newMode = false; showMenu = true; render(); }; }
    const info = () => { const n = $('dynTeam').value, t = D.teams[n]; $('dynTeamInfo').textContent = `${n}: ${t.record} this season, No. ${t.rank} in the No Name Index. ${isAcad(n) ? 'Service academy: no NIL or revenue sharing (players are cadets and midshipmen).' : `NIL budget about ${money(nilOf(n))} a year (${nilSrc(n)}).`} ${t.roster ? 'Real depth chart to start.' : 'Starts with a generated roster (no depth chart on file).'}`; };
    $('dynTeam').value = 'Penn St.' in D.teams ? 'Penn St.' : names[0]; info(); $('dynTeam').onchange = info;
    $('dynGo').onclick = () => { curId = null; newMode = false; tab = 'home'; view = null; offTab = 'off'; newDynasty($('dynTeam').value, $('dynCoach').value.trim() || 'Coach'); markConf(); save(); render(); };
    $('dynBack').onclick = backToSingle;
  }
  function secMeter(v) { const c = v >= 60 ? 'var(--good)' : v >= 30 ? '#c9a227' : 'var(--bad)'; return `<div class="meter" title="Job security ${v}/100"><div style="width:${v}%;background:${c}"></div></div>`; }
  function gameLine(g) {
    const home = g.h === S.team, opp = home ? g.a : g.h, m = expMargin(g), mm = home ? m : -m;
    const wp = Math.round((home ? phi(m / 14) : 1 - phi(m / 14)) * 100);
    return { opp, home, txt: `${g.label ? g.label + ' · ' : ''}${g.n ? 'vs' : home ? 'vs' : 'at'} ${lab(opp)} ${isFbs(opp) ? '(' + recStr(opp) + ')' : '(FCS)'}`, proj: `${mm >= 0 ? 'Favored by ' + Math.abs(mm).toFixed(1) : 'Underdog by ' + Math.abs(mm).toFixed(1)} · ${wp}% to win` };
  }
  let recOpen = true, recMsg = '';
  // ---- FM-style dashboard: tabs, inbox, squad, player profiles, tactics ----
  let cview = null;
  let tab = 'home', view = null, talkMsg = '', mailMsg = '', offTab = 'off';
  const sq = { sort: 'pos', grp: 'All' };
  const TABS = [['home', '🏠', 'Home'], ['inbox', '📥', 'Inbox'], ['squad', '👥', 'Squad'], ['tactics', '📋', 'Tactics'], ['recruit', '🎯', 'Recruiting'], ['staff', '👔', 'Staff'], ['money', '💵', 'Finances'], ['awards', '🏅', 'Awards'], ['league', '🏆', 'League'], ['hist', '📜', 'History']];
  const OTABS = [['off', '🗓️', 'Offseason'], ['squad', '👥', 'Squad'], ['tactics', '📋', 'Tactics'], ['inbox', '📥', 'Inbox']];
  function findAny(id) { const O = S.offseason; return byId(id) || (S.rec && S.rec.board.find((p) => p.id === id)) || (O && [...(O.portal || []), ...(O.recruits || []), ...(O.commits || []), ...(O.signed || [])].find((p) => p.id === id)) || null; }
  function tabBar(list, cur, attr) { const n = unread(); return `<div class="tabs">${list.map(([k, ic, t]) => `<button data-${attr}="${k}" class="${cur === k ? 'on' : ''}">${ic} ${t}${k === 'inbox' && n ? ` <span class="badge">${n}</span>` : ''}</button>`).join('')}</div>`; }
  function hubHeader() {
    const T = TM(S.team), rk = rankOf(S.team), col = (D.teams[S.team] || {}).color || '#666';
    return `<div class="hdr"><div style="flex:1;min-width:200px"><div class="big"><span class="chipD" style="background:${col}"></span>${esc(S.team)}</div>
      <div class="hint">${esc(S.coach)} · ${S.year} season · ${esc(stepLabel())}${dateLabel() ? ' · ' + esc(dateLabel()) : ''} · ${esc(confOf(S.team))}</div></div>
      <div style="text-align:right"><div class="big">${T.w}-${T.l}</div><div class="hint">${rk <= 25 ? 'AP No. ' + rk : 'Unranked'}${cmteOut() ? (() => { const c = committee().indexOf(S.team) + 1; return c <= 25 ? ' · CFP No. ' + c : ''; })() : ''} · conf ${T.cw}-${T.cl}</div></div></div>`;
  }
  function renderHub() {
    markConf(); if (!S.rec) initRec();
    let h = hubHeader() + tabBar(TABS, view != null ? '' : tab, 'tab');
    if (view != null) h += profileUI(findAny(view));
    else if (cview) h += coachUI(cview);
    else h += ({ home: homeTab, inbox: inboxTab, squad: squadTab, tactics: tacticsTab, recruit: recTab, staff: () => staffUI(), money: () => budgetUI() + '<div class="h3">🏛️ Boosters & facilities</div>' + boostUI(), awards: awardsTab, league: leagueTab, hist: histTab })[tab]();
    h += `<button class="btn" id="dynBack">⬅️ Back to single games</button>`;
    box.innerHTML = h; wire();
  }
  function homeTab() {
    const games = currentGames(), mg = games.find((g) => g.a === S.team || g.h === S.team);
    let h = `<div><div class="hint">🎯 Athletic director's goals: ${S.ad.goals.map((g) => esc(g.t)).join(' · ')}</div><div class="hint">📋 ${esc(offS().n)} offense (${Math.round(S.tac.fo)}% learned) · ${esc(defS().n)} defense (${Math.round(S.tac.fd)}% learned)</div><div class="hint" style="margin:4px 0 2px">🔥 Job security: ${S.ad.sec}/100${S.ad.sec < 30 ? ' (hot seat)' : ''}</div>${secMeter(S.ad.sec)}</div>`;
    const n = unread();
    if (n) h += `<button class="btn alert" data-tab="inbox" style="width:100%;margin-top:10px;text-align:left">📥 ${n} new in your inbox${S.prog.press ? ' · 🎤 press conference waiting' : ''}${S.prog.event ? ' · ⚠️ a decision needs you' : ''}</button>`;
    h += lureCard();
    if (mg) {
      const L = gameLine(mg);
      h += `<div class="gm"><div class="hint">${esc(stepLabel())}</div><div class="t">${esc(L.txt)}</div><div class="hint">${esc(L.proj)}</div><div class="hint" style="margin-top:2px">${gameDayLine(mg)}</div>
        ${mg.res ? `<p>${resText(mg)}${boxBtn(mg)}</p><button class="btn primary" id="dynAdv" style="width:100%">⏭️ Finish ${esc(stepLabel().toLowerCase())}</button>` :
        `<div class="row2" style="margin-top:8px">${isFbs(L.opp) ? '<button class="btn primary" id="dynPlay">🎮 Coach this game</button>' : '<button class="btn primary" disabled title="FCS opponents can only be quick-simmed">🎮 Coach (FCS: sim only)</button>'}<button class="btn" id="dynSim">⚡ Quick sim</button></div>
        <p class="hint">Coaching uses the setup options below the dynasty card (coach mode, advanced mode, sound). Your depth chart, scheme and injuries carry into the game.</p>`}</div>`;
    } else {
      h += `<div class="gm"><div class="t">${S.phase === 'regular' ? '💤 Bye week' : S.phase === 'ccg' ? 'No title game for you this year' : S.post && S.post.field.includes(S.team) ? 'Season over' : 'Your season is over: watching the playoff'}</div>
        <button class="btn primary" id="dynAdv" style="width:100%;margin-top:8px">⏭️ ${S.phase === 'regular' ? 'Sim to next week' : 'Sim this round'}</button></div>`;
    }
    h += weekUI();
    if (S.phase === 'playoff' && S.post) h += `<details class="sec" open><summary>🎟️ Playoff bracket</summary>${bracket()}</details>`;
    h += `<div class="h3">📰 Latest news</div><ul class="news">${S.news.slice(0, 8).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    return h;
  }
  function pendingUI() {
    const P = S.prog; let h = '';
    if (P.press) h += `<div class="gm"><b>🎤 Press conference</b><p style="margin:4px 0">${esc(P.press.q)}</p>${PRESS[P.press.key][1].map((o, i) => `<button class="btn" data-press="${i}" style="width:100%;margin:3px 0;text-align:left">${esc(o[0])}</button>`).join('')}</div>`;
    if (P.event) h += `<div class="gm"><b>${P.event.type === 'tamper' ? '🕵️ Tampering alert' : P.event.type === 'gpa' ? '📚 Academic warning' : '⚠️ Discipline'}</b><p style="margin:4px 0">${esc(P.event.txt)}</p>${P.event.opts.map((o, i) => `<button class="btn" data-ev="${i}" style="width:100%;margin:3px 0;text-align:left">${esc(o)}</button>`).join('')}</div>`;
    return h;
  }
  function inboxTab() {
    const M = S.inbox || [];
    let h = pendingUI() + (mailMsg ? `<p><b>${esc(mailMsg)}</b></p>` : '');
    if (!M.length) return h + '<p class="hint">Nothing in your inbox yet. Staff reports, player requests and messages from the athletic director land here every week.</p>';
    h += `<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span class="hint">${M.filter((m) => !m.read).length} unread · ${M.length} messages</span><button class="btn" id="mailAll" style="padding:4px 10px">✔ Mark all read</button></div>`;
    return h + M.map((m) => `<details class="mail${m.read ? '' : ' unread'}" data-mid="${m.id}"><summary>${m.ic || '✉️'} <b>${esc(m.subj)}</b><div class="hint">${esc(m.from)} · ${esc(m.when)}</div></summary><p style="margin:6px 0">${esc(m.body)}</p>${m.act ? (m.done ? `<p class="hint">✔ ${esc(m.done)}</p>` : m.opts.map((o, i) => `<button class="btn" data-mail="${m.id}:${i}" style="margin:2px 4px 2px 0">${esc(o)}</button>`).join('')) : ''}</details>`).join('');
  }
  function statusIcons(p) { return `${p.inj ? ' 🩹' : ''}${p.susp ? ' 🚫' : ''}${p.inel ? ' 📕' : ''}${p.promise ? ' 🤝' : ''}${p.tamper ? ' 🕵️' : ''}`; }
  function squadTab() {
    syncAll(); const st = starterIds();
    let L = S.roster.slice();
    if (sq.grp === 'OFF') L = L.filter((p) => OFFP.has(p.pos)); else if (sq.grp === 'DEF') L = L.filter((p) => !OFFP.has(p.pos) && p.pos !== 'K' && p.pos !== 'P'); else if (sq.grp === 'ST') L = L.filter((p) => p.pos === 'K' || p.pos === 'P'); else if (sq.grp !== 'All') L = L.filter((p) => p.pos === sq.grp);
    const key = { pos: (p) => GROUPS.indexOf(p.pos) * 1000 - p.ovr - (st.has(p.id) ? 500 : 0), ovr: (p) => -p.ovr, pot: (p) => -paStars(p) * 100 - p.ovr, fit: (p) => -fitPts(p), mood: (p) => (p.m ?? 70), cls: (p) => -p.cls * 100 - p.ovr, pay: (p) => -(p.pay || 0) }[sq.sort];
    L.sort((a, b) => key(a) - key(b));
    const th = (k, t) => `<th data-sort="${k}" class="${sq.sort === k ? 'on' : ''}">${t}</th>`;
    const avg = S.roster.reduce((t, p) => t + p.ovr, 0) / S.roster.length;
    return `<div class="hint">${S.roster.length}/${ROSTER_MAX} players · average overall ${avg.toFixed(1)} · morale ${Math.round(teamMorale())} · payroll ${money(payroll())}. Tap a column to sort and a name to open his profile.</div>
      <select id="sqGrp" style="margin:8px 0;width:100%">${[['All', 'Whole roster'], ['OFF', 'Offense'], ['DEF', 'Defense'], ['ST', 'Specialists'], ...GROUPS.map((g) => [g, g])].map(([k, t]) => `<option value="${k}" ${sq.grp === k ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <div style="overflow-x:auto"><table class="sq"><tr>${th('pos', 'Pos')}<th>Name</th>${th('cls', 'Yr')}${th('ovr', 'OVR')}${th('pot', 'Pot')}${th('fit', 'Fit')}${th('mood', '😀')}</tr>
      ${L.map((p) => `<tr class="${st.has(p.id) ? 'st' : ''}"><td>${esc(p.pos)}</td><td class="nm"><a class="pf" data-pf="${p.id}">${esc(p.n)}</a>${statusIcons(p)}<div class="hint" style="font-size:11px;line-height:1.2">${esc(archTxt(p))}</div></td><td title="${esc(clsText(p))}">${CLS[p.cls]}${p.rs ? '*' : ''}</td><td class="n"><b>${p.ovr}</b></td><td>${starTxt(paStars(p))}</td><td title="${fitLab(p)[1]}">${fitLab(p)[0]}</td><td title="Morale ${p.m ?? 70}">${moodE(p.m)}</td></tr>`).join('')}</table></div>
      <p class="hint">Bold rows are starters. * = redshirt used. Stars compare each player with your own starters (3½ stars is starter level). Pot is your coaches' read on how good he can become (better player-development coaches read it better). Fit is how well his strengths match your schemes.</p>`;
  }
  const acol = (v) => v >= 16 ? 'a4' : v >= 11 ? 'a3' : v >= 6 ? 'a2' : 'a1';
  const perWord = (v) => v >= 15 ? 'High' : v <= 6 ? 'Low' : 'Average';
  function profileUI(p) {
    if (!p) { view = null; return '<p class="hint">That player is gone.</p>'; }
    genExtra(p); const mine = isMine(p), k = know(p), fl = fitLab(p), keyA = new Set(((OFFP.has(p.pos) ? offS() : defS()).key[p.pos]) || []);
    let h = `<div class="gm"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div><div class="big">${esc(p.n)}</div><div class="hint">${esc(p.pos)}${p.num ? ' · #' + esc(p.num) : ''}${p.h ? ` · ${Math.floor(p.h / 12)}'${p.h % 12}" ${p.w} lbs` : ''}${archTxt(p) ? ' · <b>' + esc(archTxt(p)) + '</b>' : ''}${p.from ? ' · from ' + esc(p.from) : ''}${isMine(p) && p.town ? ' · ' + esc(p.town) + ', ' + esc(p.hs) : ''} · ${mine ? esc(clsText(p)) + (p.fresh && !p.tr && p.classOf ? ` · class of ${p.classOf}` : '') : p.tr ? 'Transfer' : `High school recruit · class of ${p.classOf || classYr()}`}${p.stars ? ' · ' + '★'.repeat(p.stars) + ' recruit' : ''}${p.rank ? ' · No. ' + p.rank + ' nationally' : ''}</div></div><button class="btn" data-close="1" style="padding:4px 10px">✕</button></div>
      <div class="pgrid"><div><div class="hint">Overall</div><b style="font-size:20px">${mine ? p.ovr : ovrTxt(p)}</b></div><div><div class="hint">Ability</div>${starTxt(caStars(p))}</div><div><div class="hint">Potential</div>${potTxt(p)}</div><div><div class="hint">Scheme fit</div>${fl[0]} ${fl[1]}</div></div>
      ${p.town ? `<div class="h3">🏠 Background</div><div class="attrs"><div class="arow"><span>Hometown</span><span>${esc(p.town)}, ${esc(p.hs)}</span></div><div class="arow"><span>High school</span><span>${esc(p.hsch || '—')}</span></div>${p.hs && S.team ? `<div class="arow"><span>From campus</span><span>${esc(proxTag(p).replace(/^📍 \w+ · /, ''))}${(() => { const d = stDist(stOf(S.team), p.hs); return d > 0 ? ` (~${Math.round(d / 50) * 50} mi)` : ''; })()}</span></div>` : ''}${!mine && p.top && p.top.length ? `<div class="arow"><span>Top schools</span><span style="text-align:right">${esc(p.top.join(', '))}</span></div>` : ''}${!mine && p.ct && S.rec && S.rec.board.includes(p) ? `<div class="arow"><span>Leader</span><span>${p.st === 'me' ? 'you (committed)' : p.st === 'other' ? esc(nm(p.ct)) + ' (committed)' : esc(p.mi >= p.ci ? 'you' : nm(p.ct))}</span></div>` : ''}</div>${p.made ? '<p class="hint">Hometown and high school are made up for the game (real recruits are listed by name, position and ranking only).</p>' : ''}` : ''}
      ${archOf(p) ? `<p class="hint">🧬 <b>${esc(archOf(p).n)}</b>: ${esc(archOf(p).d)}</p>` : ''}${mine ? '' : `<p class="hint">🔍 Scouted ${k}%. ${k < 100 ? 'Ranges narrow as your scouts see more of him.' : ''}</p>`}
      ${p.pff != null ? `<p class="hint">🔒 PFF season grade ${p.pff} on ${p.pffSnaps} snaps (sets his starting rating in this private build).</p>` : ''}<div class="h3">Attributes</div><div class="attrs">${Object.keys(POS_ATTR[p.pos]).sort((a, b) => POS_ATTR[p.pos][b] - POS_ATTR[p.pos][a]).map((a) => { const t = mine ? String(p.at[a]) : attrTxt(p, a), v = +t.split('-')[0]; return `<div class="arow"><span>${keyA.has(a) ? '🔑 ' : ''}${ATTR_LAB[a]}</span><span class="av ${mine || k >= 100 ? acol(p.at[a]) : acol(v)}">${t}</span></div>`; }).join('')}</div>
      <p class="hint">Attributes run 1-20. 🔑 marks what your ${OFFP.has(p.pos) ? esc(offS().n) : esc(defS().n)} asks of a ${esc(p.pos)}.</p>
      <div class="h3">Personality: ${mine || k >= 60 ? esc(perLabel(p)) : 'unknown'}</div>${mine || k >= 60 ? `<div class="attrs">${Object.entries(PER_KEYS).map(([q, t]) => `<div class="arow"><span>${t}</span><span>${perWord(p.per[q])}</span></div>`).join('')}</div>` : '<p class="hint">Scout him to at least 60% to learn his personality.</p>'}`;
    if (mine) {
      { const o = S.aw && S.aw.st['me|' + p.id]; h += `<div class="h3">📊 Stats</div>${o && o.g ? `<p style="margin:2px 0">${S.year}: ${esc(statTxt(o))} <span class="hint">(${o.g} games)</span></p>` : `<p class="hint">No ${S.year} stats yet${p.last ? '' : ' (stats count for players on the depth chart)'}.</p>`}${p.last ? `<p class="hint" style="margin:2px 0">${p.last.y}: ${esc(p.last.s)}</p>` : ''}${p.car ? `<p class="hint" style="margin:2px 0">Career: ${esc(statTxt(Object.assign({ pos: p.pos, q: p.ovr }, p.car)))}</p>` : ''}${p.hon && p.hon.length ? `<p>🏅 ${p.hon.map(esc).join(' · ')}</p>` : ''}`; }
      h += `<div class="h3">Status</div><div class="attrs"><div class="arow"><span>Morale</span><span>${moodE(p.m)} ${p.m ?? 70}</span></div><div class="arow"><span>NIL deal</span><span>${money(p.pay || 0)} (worth ~${money(value(p))})</span></div><div class="arow"><span>GPA</span><span>${(p.gpa ?? 3).toFixed(2)}</span></div><div class="arow"><span>Games this year</span><span>${p.gp || 0}${!p.rs ? ' (redshirt open)' : ''}</span></div>${p.inj ? `<div class="arow"><span>Injury</span><span>${esc(p.injNote)}</span></div>` : ''}${p.promise ? '<div class="arow"><span>Promise</span><span>🤝 playing time</span></div>' : ''}</div>
        <div class="h3">💬 Talk to him</div>${talkMsg ? `<p><b>${esc(talkMsg)}</b></p>` : ''}<div style="display:flex;flex-wrap:wrap;gap:4px">${Object.entries(TALKS).map(([q, t]) => `<button class="btn" data-talk="${q}" style="padding:5px 9px">${t}</button>`).join('')}</div>
        <p class="hint">How he takes it depends on his personality, his role and his mood. One conversation per player per week.</p>`;
    } else if (S.rec && S.rec.board.includes(p) && p.st === 'open') {
      h += `<p class="hint">${p.town ? esc(fromTxt(p)) + '. ' : ''}${p.hs ? esc(proxTag(p)) + '. ' : ''}${p.top ? 'Top schools: ' + esc(p.top.join(', ')) + ' (and you). ' : ''}Interest: you ${p.mi} · ${esc(p.ct)} ${p.ci}. Wants: ${esc(p.pref)}. Scheme fit: ${fitWord(recFit(p))} in your ${esc(schemeName(p))}; ${fitWord(recFit(p, p.ct)).replace(/^\S+ /, '')} in ${esc(nm(p.ct))}'s ${esc(schemeName(p, p.ct))}${p.pref === 'Scheme fit' ? ' (this matters most to him)' : ''}.</p><button class="btn" data-ra="scout:${p.id}" ${p.wk.scout || k >= 100 ? 'disabled' : ''}>🔍 Send a scout (5h)</button>`;
    }
    return h + '</div>';
  }
  function tacticsTab() {
    if (!S.tac) initTac(); const st = starterIds();
    const fitCount = (off) => { const L = S.roster.filter((p) => st.has(p.id) && OFFP.has(p.pos) === off && p.pos !== 'K' && p.pos !== 'P'); const good = L.filter((p) => fitPts(p) >= 0.6).length, bad = L.filter((p) => fitPts(p) <= -0.6).length; return `${good} of ${L.length} starters fit well, ${bad} awkwardly`; };
    const pick = (side, list, cur, fam) => `<div class="gm"><b>${side === 'off' ? '🏈 Offense' : '🛡️ Defense'}: ${esc(list[cur].n)}</b><div class="hint" style="margin-top:4px">Familiarity ${Math.round(fam)}%</div>${meter2(fam)}<p class="hint">${esc(list[cur].d)} Right now: ${fitCount(side === 'off')}.</p>
      <div class="schemes">${Object.entries(list).map(([k, s]) => `<button data-sch="${side}:${k}" class="${k === cur ? 'on' : ''}">${esc(s.n)}</button>`).join('')}</div></div>`;
    const a = myStrength();
    return `<p class="hint">Pick systems that suit your players. A switch costs familiarity (down to 35% in season, 70% in the offseason), which costs points until the team learns it; practice on basics speeds that up. Your offense rates ${a.off.toFixed(1)} and defense ${a.def.toFixed(1)} this week.</p>` +
      pick('off', OFF_S, S.tac.off, S.tac.fo) + pick('def', DEF_S, S.tac.def, S.tac.fd) + `<div class="h3">📋 Depth chart</div>` + depthUI();
  }
  function recTab() { const CR = classRanks(); return `<div class="hint" style="margin-bottom:6px"><b>📈 Class rank: No. ${CR.mine}</b> (${CR.pts} pts) · <b>${recCommits().length}/${S.rec.spots} commits</b> · ${hours() - S.rec.used}h left this week · 🔍 your scouting director rates ${sr('SD')}</div>` + recUI() + classUI(CR); }
  function leagueTab() {
    return (boxV && S.boxes && S.boxes[boxV] ? `<div class="gm" id="dynBox"><div style="display:flex;justify-content:space-between;align-items:center"><b>▦ Box score</b><button class="btn" data-boxclose="1" style="padding:4px 10px">✕</button></div><div style="overflow-x:auto">${S.boxes[boxV]}</div></div>` : '') + `<details class="sec" open><summary>📅 Schedule & results</summary>${schedTable()}</details>` + (S.post && S.post.field && S.post.field.length ? `<details class="sec" open><summary>🎟️ Playoff bracket</summary>${bracket()}</details>` : '') +
      `<details class="sec"><summary>🗳️ AP-style poll</summary>${top25()}</details>${cmteOut() ? `<details class="sec"><summary>📋 Committee top 25</summary>${cmteUI()}</details>` : ''}<details class="sec"><summary>📊 ${esc(confOf(S.team))} standings</summary>${confTable(confOf(S.team))}</details><details class="sec"><summary>📰 All program news</summary><ul class="news">${S.news.slice(0, 40).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
  }
  function histTab() { return histUI() + legacyUI() + `<details class="sec"><summary>⚙️ Dynasty settings</summary><p class="hint">Saved on this device. Use 📁 My dynasties at the top to switch, back up or start another. Deleting removes only this dynasty.</p><button class="btn" id="dynBk">⬇️ Download a backup</button> <button class="btn" id="dynReset">🗑️ Delete this dynasty</button></details>`; }
  function wireFM() {
    box.querySelectorAll('[data-cv]').forEach((b) => b.onclick = () => { cview = b.dataset.cv; view = null; render(); window.scrollTo(0, 0); });
    box.querySelectorAll('[data-box]').forEach((b) => b.onclick = () => { boxV = b.dataset.box; tab = 'league'; view = null; cview = null; render(); const e = $('dynBox'); if (e) e.scrollIntoView({ block: 'start' }); });
    box.querySelectorAll('[data-boxclose]').forEach((b) => b.onclick = () => { boxV = null; render(); });
    box.querySelectorAll('[data-cclose]').forEach((b) => b.onclick = () => { cview = null; render(); });
    box.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { boxV = null; tab = b.dataset.tab; view = null; cview = null; talkMsg = ''; mailMsg = ''; render(); window.scrollTo(0, 0); });
    box.querySelectorAll('[data-otab]').forEach((b) => b.onclick = () => { offTab = b.dataset.otab; view = null; talkMsg = ''; render(); window.scrollTo(0, 0); });
    box.querySelectorAll('[data-pf]').forEach((b) => b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); view = +b.dataset.pf; talkMsg = ''; render(); window.scrollTo(0, 0); });
    box.querySelectorAll('[data-close]').forEach((b) => b.onclick = () => { view = null; talkMsg = ''; render(); });
    box.querySelectorAll('[data-talk]').forEach((b) => b.onclick = () => { talkMsg = talk(view, b.dataset.talk); render(); });
    box.querySelectorAll('[data-mail]').forEach((b) => b.onclick = () => { const [id, i] = b.dataset.mail.split(':').map(Number); mailMsg = mailAct(id, i); render(); });
    box.querySelectorAll('details.mail').forEach((d) => d.ontoggle = () => { if (d.open) { const m = S.inbox.find((x) => x.id === +d.dataset.mid); if (m && !m.read) { m.read = true; save(); d.classList.remove('unread'); } } });
    { const b = $('mailAll'); if (b) b.onclick = () => { for (const m of S.inbox) m.read = true; save(); render(); }; }
    box.querySelectorAll('[data-sch]').forEach((b) => b.onclick = () => { const [sd, k] = b.dataset.sch.split(':'); setScheme(sd, k); render(); });
    box.querySelectorAll('[data-sort]').forEach((b) => b.onclick = () => { sq.sort = b.dataset.sort; render(); });
    { const g = $('sqGrp'); if (g) g.onchange = () => { sq.grp = g.value; render(); }; }
  }
  function recUI() {
    const B = S.rec.board, mg = currentGames().find((g) => g.a === S.team || g.h === S.team), homeNext = mg && mg.h === S.team && !mg.n && !mg.res;
    const row = (p) => {
      const lead = p.mi >= p.ci ? 'you' : p.ct, pct = (v) => Math.max(0, Math.min(100, v));
      const btns = p.st === 'me' && !p.signed ? commitBtns(p, homeNext) : p.st !== 'open' ? '' : `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px">${p.off ? '' : `<button data-ra="offer:${p.id}">📩 Offer</button>`}<button data-ra="scout:${p.id}" ${p.wk.scout || know(p) >= 100 ? 'disabled' : ''}>🔍 Scout 5h</button><button data-ra="call:${p.id}" ${p.wk.call ? 'disabled' : ''}>📞 Call 5h</button><button data-ra="nil:${p.id}" ${p.wk.nil ? 'disabled' : ''}>${isAcad(S.team) ? '🎖️ Service pitch' : '💰 NIL pitch'} 10h</button>${homeNext && !p.vis ? `<button data-ra="visit:${p.id}">🏟️ Official visit 15h</button>` : ''}${homeNext && !p.uv ? `<button data-ra="unof:${p.id}">🎟️ Game-day visit 8h</button>` : ''}${contactPeriod() && !p.ih ? `<button data-ra="home:${p.id}">🏠 In-home visit 12h</button>` : ''}${p.off && !p.promise ? `<button data-ra="promise:${p.id}" title="Promise he'll start. Big boost, but if he isn't starting by midseason he'll be unhappy">🤝 Promise PT</button>` : ''}</div>`;
      return `<div class="pl${p.off && p.st === 'open' ? ' offd' : ''}" style="display:block;padding:6px 0"><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><span class="stars">${'★'.repeat(p.stars)}</span> <b>${esc(p.pos)}</b> <a class="pf" data-pf="${p.id}">${esc(p.n)}</a>${archTag(p)}${p.off && p.st === 'open' ? ' <span class="offtag">📩 OFFERED</span>' : ''}${p.rank ? ` <span class="hint">No. ${p.rank}</span>` : ''}<span class="o">${p.st === 'me' ? '✅ ' : ''}${ovrTxt(p)} ${potTxt(p)}</span></div>
        ${p.st === 'open' ? `<div class="hint">${p.town ? esc(fromTxt(p)) + ' · ' : ''}${p.top && p.top.length ? 'considering ' + esc([S.team, ...p.top.filter((t) => t !== S.team)].slice(0, 4).join(', ')) + ' · ' : ''}${p.hs ? esc(proxTag(p).replace(/^📍 \w+ · /, '📍 ')) + ' · ' : ''}🔍 ${know(p)}% scouted · wants: ${esc(p.pref)} · ${fitWord(recFit(p))} for you ${p.off ? '' : ' · no offer yet'}${p.vis ? ' · visited' : ''}${p.promise ? ' · 🤝 promised PT' : ''}${p.gem ? ' · 💎 camp find' : ''} · leader: ${esc(lead)}${predictions(p) ? ' · ' + predictions(p) : ''} · ask ${money(askRecruit(p))}${p.full ? ' · <b>your class is full at ' + esc(p.pos) + '</b>' : ''}</div>
        <div style="display:grid;grid-template-columns:52px 1fr 34px;gap:4px;align-items:center;font-size:11px"><span>You</span><div class="meter"><div style="width:${pct(p.mi)}%;background:var(--accent)"></div></div><span>${p.mi}</span><span>${esc(p.ct.length > 8 ? p.ct.slice(0, 8) + '…' : p.ct)}</span><div class="meter"><div style="width:${pct(p.ci)}%;background:var(--muted)"></div></div><span>${p.ci}</span></div>` : ''}${btns}</div>`;
    };
    const pf = S.rec.pf || '', sb = S.rec.sb || 'best', NS = recNeeds(), gi = (g) => GROUPS.indexOf(g);
    const SORTS = { best: (a, b) => (b.off - a.off) || (b.stars - a.stars) || ((a.rank || 999) - (b.rank || 999)) || (b.mi - a.mi),
      pos: (a, b) => gi(a.pos) - gi(b.pos) || (b.stars - a.stars) || ((a.rank || 999) - (b.rank || 999)),
      need: (a, b) => (NS[b.pos].need - NS[a.pos].need) || (b.stars - a.stars) || (b.mi - a.mi),
      stars: (a, b) => (b.stars - a.stars) || ((a.rank || 999) - (b.rank || 999)) || (b.mi - a.mi),
      interest: (a, b) => (b.mi - b.ci) - (a.mi - a.ci) || (b.mi - a.mi),
      near: (a, b) => (proximity(S.team, b.hs) ?? -1) - (proximity(S.team, a.hs) ?? -1) || (b.stars - a.stars) };
    const mine = B.filter((p) => p.st === 'me').sort(SORTS.pos), open = B.filter((p) => p.st === 'open' && (!pf || p.pos === pf)).sort(SORTS[sb] || SORTS.best), gone = B.filter((p) => p.st === 'other'); const offd = open.filter((p) => p.off), rest = open.filter((p) => !p.off);
    const needBox = `<details class="sec" open id="recNeeds"><summary class="h3">📋 Needs for next year</summary><p class="hint">Who's back next season at each spot (seniors leave), your commits, and how many you still need for a full depth chart. Tap a position to filter the board.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px">${GROUPS.map((g) => { const n = NS[g]; const hot = n.need >= 2 || n.lostSt; return `<button data-rpf="${g}" class="${pf === g ? 'on' : ''}" style="text-align:left;padding:6px 8px;border-radius:10px;border:1px solid ${hot ? 'var(--accent)' : 'var(--line)'};background:${pf === g ? 'rgba(62,224,255,.18)' : 'rgba(8,12,22,.6)'};color:var(--fg);font:inherit;font-size:12px;cursor:pointer"><b>${g}</b> ${n.need ? `<span style="color:${n.need >= 2 ? 'var(--bad)' : 'var(--accent)'}">need ${n.need}</span>` : '<span style="color:var(--good)">set</span>'}<br><span class="hint">${n.ret} back${n.com ? ` · ${n.com} commit${n.com > 1 ? 's' : ''}` : ''}${n.lostSt ? ` · losing ${n.lostSt} starter${n.lostSt > 1 ? 's' : ''}` : ''}</span></button>`; }).join('')}</div></details>`;
    const ctl = `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0"><select id="recPf" style="flex:1;min-width:120px"><option value="">All positions</option>${GROUPS.map((g) => `<option value="${g}" ${pf === g ? 'selected' : ''}>${g}${NS[g].need ? ' (need ' + NS[g].need + ')' : ''}</option>`).join('')}</select><select id="recSb" style="flex:1;min-width:140px">${[['best', 'Sort: best fit'], ['pos', 'Sort: position'], ['need', 'Sort: biggest need'], ['stars', 'Sort: stars'], ['interest', 'Sort: your lead'], ['near', 'Sort: closest to home']].map(([k, l]) => `<option value="${k}" ${sb === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`;
    return `<p class="hint">Most programs sign ${CLASS_LO}-${CLASS_HI} high schoolers a year; your class target is ${S.rec.spots} (a few roster spots stay open for transfers). Each week your staff has ${hours()} recruiting hours (your recruiting coordinator adds or costs hours). Offer a scholarship (needed to commit), call, make an NIL pitch, or bring him in for an official visit at a home game (a win that week helps). Your board comes from your recruiting footprint: mostly your state and the ones around it, wider for bigger programs. Prospects lean toward schools near home, so you start ahead with in-state kids and behind with ones from far away. Recruits commit at 100 interest; rival schools are recruiting them too, and wins and losses move everyone. ${S.year === Y.year && Y.recruits ? `Real names: the class of ${classYr()} Rivals/On3 top 200.` : `The class of ${classYr()} is made up (real names only for the class of ${Y.year + 1}).`}</p>${recMsg ? `<p><b>${esc(recMsg)}</b></p>` : ''}
      ${mine.length ? `<b>🤝 Class of ${classYr()} commits (${mine.length}/${S.rec.spots})</b>${mine.map(row).join('')}` : ''}<button class="btn" id="recAuto" style="width:100%;margin:6px 0">🧑‍💼 Let my staff spend the rest of this week's hours</button>${needBox}<b>🎯 Your class of ${classYr()} board${pf ? ' · ' + pf : ''}</b>${ctl}<div class="h3" style="color:#9fe9ff">📩 Offered (${offd.length})</div>${offd.map(row).join('') || `<p class="hint">${pf ? `No open ${pf} prospects with an offer.` : 'No offers out yet. Tap 📩 Offer on a prospect below: he can only commit once you offer.'}</p>`}<div class="h3">🔎 Not offered yet (${rest.length})</div>${rest.slice(0, 8).map(row).join('') || `<p class="hint">${pf ? `No other open ${pf} prospects.` : 'Everyone left on your board has an offer.'}</p>`}${rest.length > 8 ? `<details style="margin-top:6px"${S.rec.more ? ' open' : ''} id="recMore"><summary class="hint">More prospects (${rest.length - 8})</summary>${rest.slice(8).map(row).join('')}</details>` : ''}
      ${gone.length ? `<details style="margin-top:6px"><summary class="hint">Committed elsewhere (${gone.length})</summary>${gone.map((p) => `<div class="pl">${'★'.repeat(p.stars)} ${esc(p.pos)} <a class="pf" data-pf="${p.id}">${esc(p.n)}</a><span class="o">${esc(p.ct)}</span></div>`).join('')}</details>` : ''}
      <p class="hint">Offers left: ${60 - S.rec.offers}. Scholarships for this class: ${S.rec.spots}.</p>`;
  }
  const meter2 = (v, bad) => { const c = bad ? (v > 60 ? 'var(--bad)' : v > 30 ? '#c9a227' : 'var(--good)') : (v >= 60 ? 'var(--good)' : v >= 35 ? '#c9a227' : 'var(--bad)'); return `<div class="meter"><div style="width:${clamp(v, 0, 100)}%;background:${c}"></div></div>`; };
  const moodE = (m) => (m ?? 70) >= 75 ? '😀' : (m ?? 70) >= 55 ? '🙂' : (m ?? 70) >= 40 ? '😐' : '😠';
  function weekUI() {
    const P = S.prog; if (!P) return '';
    const seg = (k, v, label) => `<button data-pr="${k}:${v}" class="${P.prac[k] === v ? 'on' : ''}">${label}</button>`;
    const a = progAdj(), edge = (a.off - a.def) - ((sr('OC') - 70) / 8 + (sr('DC') - 70) / 8);
    let h = `<div class="gm"><b>🗓️ This week${dateLabel() ? ' · ' + esc(dateLabel()) : ''}</b>
      <div class="hint" style="margin-top:6px">🏈 Practice intensity</div><div class="seg">${seg('int', 'full', '💥 Full pads')}${seg('int', 'balanced', '⚖️ Balanced')}${seg('int', 'walk', '🚶 Walkthrough')}</div>
      <div class="hint" style="margin-top:6px">🎯 Practice focus</div><div class="seg">${seg('focus', 'scout', '📼 Scout team')}${seg('focus', 'fund', '🧱 Basics')}${seg('focus', 'young', '🌱 Young guys')}</div>
      <p class="hint">Full pads sharpen you up (+1 pt) but wear the team down and raise injury risk about 60%; walkthroughs rest legs. Scout team preps for this opponent (+0.6); basics slowly improve your starters; young-guy reps develop freshmen and sophomores but cost a little this week. Preparation, morale, fatigue and home crowd this week: <b>${edge >= 0 ? '+' : ''}${edge.toFixed(1)} pts</b>.</p>
      <div class="hint">😮‍💨 Team fatigue ${Math.round(P.fat)}/100</div>${meter2(P.fat, true)}<div class="hint" style="margin-top:4px">💪 Team morale ${Math.round(teamMorale())}/100</div>${meter2(teamMorale())}`;
    return h + '</div>';
  }
  function staffUI() {
    const P = S.prog;
    return `<p class="hint">Staff pool ${money(staffPool())} · spent ${money(staffCost())}. Coordinators move your offense and defense, the recruiting coordinator sets your weekly recruiting hours (${hours()}), strength & conditioning cuts injuries and fatigue, and player development speeds up offseason growth. Hire and fire in the offseason; good assistants get poached by other schools.</p>` +
      `<div class="pl">🧢 Head coach: <b>${esc(S.coach)}</b> (you)${hcOf(S.team) ? `<span class="hint" style="margin-left:6px">replaced ${esc(hcOf(S.team))}</span>` : ''}</div><div class="h3">Coordinators & support staff</div>` +
      Object.entries(STAFF_ROLES).map(([k, t]) => { const c = P.staff[k]; return `<div class="pl">${t}: ${c ? `<a class="pf" data-cv="role:${k}">${esc(c.n)}</a>${c.real ? ' <span class="tag" title="Real coach">real</span>' : ''}` : '<i>vacant</i>'}<span class="o">${c ? c.r : '—'}</span><span class="hint" style="margin-left:6px">${c ? money(c.sal) : ''}</span></div>`; }).join('') +
      `<div class="h3">Position coaches</div><p class="hint" style="margin-top:0">Teaching speeds up offseason development at their spots; recruiting warms up recruits at those positions every week.</p>` +
      Object.keys(PGRP).map((g) => (P.pos || []).filter((c) => c.grp === g).map((c) => `<div class="pl">${PGRP[g]}: <a class="pf" data-cv="pos:${c.id}">${esc(c.n)}</a>${c.real ? ' <span class="tag" title="Real coach">real</span>' : ''}<span class="o">${c.r}/${c.rec}</span><span class="hint" style="margin-left:6px">${money(c.sal)}</span></div>`).join('')).join('') +
      '<p class="hint">Real names: each school\'s 2026 staff from its Wikipedia season article (on-field coaches only). Tap a coach for his profile. Ratings are our estimates.</p>';
  }
  function budgetUI() {
    if (isAcad(S.team)) return `<p class="hint">🎖️ Service academy: cadets and midshipmen are service members, so there's no NIL money and no revenue sharing. Nobody on the roster is paid, transfers in are rare, and your pitch to recruits is a degree, leadership and a career after football. Booster money goes to facilities instead.</p><div class="pl"><b>Payroll</b><span class="o">${money(0)}</span></div>`;
    const B = budget(), rc = revCap(), rs = Math.min(B, rc), col = Math.max(0, B - rs), top = S.roster.slice().sort((a, b) => (b.pay || 0) - (a.pay || 0)).slice(0, 8);
    return `<p class="hint">Under the House settlement, schools can share up to ${money(rc)} a year directly with players; the rest of a roster budget comes from NIL collectives and boosters. Budget source: ${nilSrc(S.team)}.</p>
      <div class="pl">🏫 Revenue sharing<span class="o">${money(rs)}</span></div><div class="pl">🤝 Collective NIL<span class="o">${money(col)}</span></div>${S.prog.bonus ? `<div class="pl">🎁 Booster bonus this year<span class="o">${money(S.prog.bonus)}</span></div>` : ''}<div class="pl"><b>Payroll</b><span class="o">${money(payroll())} of ${money(B)}</span></div>
      <p class="hint" style="margin-top:6px">Highest paid (and what the market says they're worth):</p>${top.map((p) => `<div class="pl">${esc(p.pos)} ${esc(p.n)} <span class="hint">${p.ovr} · worth ~${money(value(p))}</span><span class="o">${money(p.pay || 0)}</span></div>`).join('')}`;
  }
  function boostUI() {
    const P = S.prog;
    return `<div class="hint">😊 Booster mood ${P.boost}/100</div>${meter2(P.boost)}<p class="hint">Wins, rivalry games and your press conferences move donors. After the season they give to the facilities fund (60%) and next year's NIL budget (40%). Facilities fund: <b>${money(P.fund)}</b>${P.lastDon ? ` · last year's donations ${money(P.lastDon)}` : ''}.</p>` +
      Object.entries(FAC).map(([k, t]) => `<div class="pl">${t}<span class="o">${'■'.repeat(P.fac[k])}${'□'.repeat(5 - P.fac[k])}</span></div>`).join('') + '<p class="hint">Upgrades happen in the spring (offseason).</p>';
  }
  function resText(g) { const home = g.h === S.team, my = home ? g.res[1] : g.res[0], th = home ? g.res[0] : g.res[1]; return `<span class="${my > th ? 'w' : 'l'}">${my > th ? 'W' : 'L'} ${my}-${th}</span>`; }
  const boxBtn = (g) => (g.bid && S.boxes && S.boxes[g.bid] ? ` <button class="scb" data-box="${g.bid}">▦ Box</button>` : '');
  let boxV = null;
  function schedTable() {
    let rows = '';
    S.sched.forEach((wk, i) => { const g = myGame(wk); if (!g) return; const L = gameLine(g); rows += `<tr class="${i === S.wi && S.phase === 'regular' ? 'me' : ''}"><td>${Y.labels[i] ?? i}</td><td>${esc((g.n ? 'vs ' : g.h === S.team ? 'vs ' : '@ ') + lab(L.opp))}${g.conf ? '' : ' <span class="hint">(non-conf)</span>'}</td><td>${g.res ? resText(g) + boxBtn(g) : '<span class="hint">' + esc(L.proj.split(' · ')[1]) + '</span>'}</td></tr>`; });
    if (S.post) { for (const g of [...(S.post.ccg || []), ...((S.post.rounds || []).flatMap((r) => r.games)), ...(S.post.bowl ? [S.post.bowl] : [])]) if (g.a === S.team || g.h === S.team) rows += `<tr><td>Post</td><td>${esc(g.label)} vs ${esc(lab(g.h === S.team ? g.a : g.h))}</td><td>${g.res ? resText(g) + boxBtn(g) : 'upcoming'}</td></tr>`; }
    return `<table><tr><th>Wk</th><th>Opponent</th><th>Result</th></tr>${rows}</table>`;
  }
  function top25() { return `<table><tr><th>#</th><th>Team</th><th>Rec</th><th class="n">Rating</th></tr>${top(25).map((t, i) => `<tr class="${t === S.team ? 'me' : ''}"><td>${i + 1}</td><td>${esc(t)}</td><td>${recStr(t)}</td><td class="n">${rating(t).toFixed(1)}</td></tr>`).join('')}</table><p class="hint">Ranked by rating plus wins and losses. Ratings move every week with how teams play against expectations.</p>`; }
  function confTable(c) { if (c === 'Independent') return '<p class="hint">Independents have no conference title to chase.</p>'; return `<table><tr><th>Team</th><th>Conf</th><th>All</th></tr>${standings(c).map((t) => `<tr class="${t === S.team ? 'me' : ''}"><td>${esc(lab(t))}</td><td>${TM(t).cw}-${TM(t).cl}</td><td>${recStr(t)}</td></tr>`).join('')}</table><p class="hint">Top two play for the title after the regular season.</p>`; }
  function bracket() {
    const P = S.post; let h = `<p class="hint">Seeds: ${P.field.map((t, i) => `(${i + 1}) ${esc(t)}`).join(' · ')}</p>`;
    for (const r of P.rounds) h += `<div class="grp"><b>${esc(r.name)}</b>${r.games.map((g) => `<div class="pl">${esc(g.a)} vs ${esc(g.h)}<span class="o">${g.res ? `${g.res[0]}-${g.res[1]}` : ''}</span></div>`).join('')}</div>`;
    if (P.bowl) h += `<div class="grp"><b>${esc(P.bowl.label)}</b><div class="pl">${esc(P.bowl.a)} vs ${esc(P.bowl.h)}<span class="o">${P.bowl.res ? `${P.bowl.res[0]}-${P.bowl.res[1]}` : ''}</span></div></div>`;
    return h;
  }
  function depthUI() {
    syncOrder(); const d = depth(); const starters = new Set(SLOTS.map((s) => d[s].st).filter(Boolean).map((p) => p.id));
    const st = myStrength();
    let h = `<p class="hint">Starters play; injured players sit until healthy and the next man up moves in. Use ▲▼ to set the order. Your offense rates ${st.off.toFixed(1)} and defense ${st.def.toFixed(1)} (points scored/allowed scale).</p><button class="btn" id="dynAuto">🔁 Auto-sort (overall and scheme fit)</button>`;
    for (const g of GROUPS) {
      const ids = S.order[g], st0 = ids.map(byId).filter((p) => p && starters.has(p.id));
      h += `<details class="grp"${S.openGrp === g ? ' open' : ''} data-grp="${g}"><summary><b>${g}</b> <span class="hint">${ids.length} players · ${st0.map((p) => esc(p.n.split(' ').slice(-1)[0]) + ' ' + p.ovr).join(', ')}</span></summary>` + ids.map((id, i) => { const p = byId(id); if (!p) return ''; return `<div class="pl">${starters.has(p.id) ? '<span class="tag st1">Starter</span>' : ''}${p.inj ? `<span class="tag inj">🩹 ${esc(p.injNote)}</span>` : ''}${p.susp ? '<span class="tag inj">🚫 suspended</span>' : ''}${p.inel ? '<span class="tag inj">📕 ineligible</span>' : ''}${!p.rs && !starters.has(p.id) && (p.gp || 0) <= 4 && S.phase !== 'offseason' ? `<span class="tag" title="Plays 4 games or fewer: keeps a year of eligibility">🎽 RS ${p.gp || 0}/4</span>` : ''} <span title="Morale ${p.m ?? 70}">${moodE(p.m)}</span> <a class="pf" data-pf="${p.id}">${esc(p.n)}</a> <span title="${fitLab(p)[1]}">${fitLab(p)[0]}</span> <span class="hint">${esc(archTxt(p))} · #${esc(p.num)} ${esc(clsText(p))}${p.stars ? ' ' + '★'.repeat(p.stars) : ''}</span><span class="o">${p.ovr}</span><button data-up="${g}:${i}">▲</button><button data-dn="${g}:${i}">▼</button></div>`; }).join('') + '</details>';
    }
    return h;
  }
  function histUI() {
    if (!S.hist.length) return '<p class="hint">Your first season is underway.</p>';
    return `<p><b>Career:</b> ${S.career.w}-${S.career.l} · ${S.career.titles} national title${S.career.titles === 1 ? '' : 's'} · ${S.career.conf} conference title${S.career.conf === 1 ? '' : 's'} · ${S.career.playoffs} playoff trip${S.career.playoffs === 1 ? '' : 's'}</p>
      <table><tr><th>Year</th><th>Team</th><th>Rec</th><th>Final</th><th>Postseason</th></tr>${S.hist.map((x) => `<tr><td>${x.year}</td><td>${esc(x.team)}</td><td>${x.w}-${x.l}</td><td>${x.rank <= 25 ? '#' + x.rank : '—'}</td><td>${esc(x.result)}${x.conf ? ' · 🏅 conf champs' : ''}</td></tr>`).join('')}</table>`;
  }
  function wire() {
    wireFM();
    const on = (id, f) => { const e = $(id); if (e) e.onclick = f; };
    on('dynBack', backToSingle);
    on('dynBk', () => backup(curId));
    on('dynReset', () => { if ($('dynReset').dataset.sure) { const t = S.team; deleteSlot(curId); menuMsg = `Deleted the ${t} dynasty.`; render(); } else { $('dynReset').dataset.sure = 1; $('dynReset').textContent = '⚠️ Tap again to delete for good'; } });
    on('dynAdv', () => { recMsg = ''; advance(); render(); });
    on('dynSim', () => { const g = currentGames().find((x) => x.a === S.team || x.h === S.team); quickSimMine(g); render(); });
    on('dynPlay', () => { const g = currentGames().find((x) => x.a === S.team || x.h === S.team); playMine(g); });
    on('dynAuto', () => { autoDepth(); save(); render(); openSec('Depth'); });
    const rm = $('recMore'); if (rm) rm.ontoggle = () => { S.rec.more = rm.open; };
    on('recAuto', () => { recAuto(); render(); openSec('Recruiting'); });
    box.querySelectorAll('[data-lure]').forEach((b) => b.onclick = () => { lureAct(b.dataset.lure); render(); });
    document.querySelectorAll('#dyn [data-rpf]').forEach((b) => b.onclick = () => { S.rec.pf = S.rec.pf === b.dataset.rpf ? '' : b.dataset.rpf; render(); });
    { const a = $('recPf'); if (a) a.onchange = () => { S.rec.pf = a.value; render(); }; const b = $('recSb'); if (b) b.onchange = () => { S.rec.sb = b.value; render(); }; }
    box.querySelectorAll('[data-pr]').forEach((b) => b.onclick = () => { const [k, v] = b.dataset.pr.split(':'); S.prog.prac[k] = v; save(); render(); });
    box.querySelectorAll('[data-press]').forEach((b) => b.onclick = () => { answerPress(+b.dataset.press); render(); });
    box.querySelectorAll('[data-ev]').forEach((b) => b.onclick = () => { resolveEvent(+b.dataset.ev); render(); });
    box.querySelectorAll('[data-ra]').forEach((b) => b.onclick = () => { const [k, id] = b.dataset.ra.split(':'); recMsg = recAct(+id, k); render(); openSec('Recruiting'); });
    box.querySelectorAll('[data-up],[data-dn]').forEach((b) => b.onclick = () => { const [g, i] = (b.dataset.up || b.dataset.dn).split(':'); S.openGrp = g; const k = +i, o = S.order[g], j = b.dataset.up ? k - 1 : k + 1; if (j < 0 || j >= o.length) return; [o[k], o[j]] = [o[j], o[k]]; save(); render(); openSec('Depth'); });
  }
  function openSec(word) { box.querySelectorAll('details.sec').forEach((d) => { if (d.querySelector('summary').textContent.includes(word)) d.open = true; }); }
  box.addEventListener('toggle', (e) => { const d = e.target; if (d.tagName === 'DETAILS' && d.classList.contains('sec') && d.querySelector('summary').textContent.includes('Recruiting')) recOpen = d.open; }, true);
  function saveBox(gm, html) { if (!html) return; S.boxes = S.boxes || {}; S.boxN = (S.boxN || 0) + 1; gm.bid = S.year + '-' + S.boxN; S.boxes[gm.bid] = html; }
  function quickSimMine(gm) { // full engine sim so the score reflects your roster and the matchup
    const ov = overrideTeams(gm); let g, bx = '';
    try { g = E.init(D, gm.h, gm.a, { neutral: gm.n, hfa: gm.n ? 0 : 2.5, seed: (R() * 1e9) | 0 }); E.simToEnd(g); if (window.NNIBoxHTML && isFbs(gm.a) && isFbs(gm.h)) bx = window.NNIBoxHTML(g); } finally { restoreTeams(ov); }
    if (!isFbs(gm.a) || !isFbs(gm.h)) { const [a, h] = quickScore(gm); record(gm, a, h); } else { record(gm, g.score.away, g.score.home); saveBox(gm, bx); }
    afterMyGame(gm); save();
  }
  function overrideTeams(gm) { const keep = {}; for (const t of [gm.a, gm.h]) { if (!D.teams[t]) continue; keep[t] = D.teams[t]; D.teams[t] = simTeamFor(t); } return keep; }
  function restoreTeams(keep) { for (const [t, v] of Object.entries(keep)) D.teams[t] = v; }
  // play it in the real sim: drive the single-game setup, then catch the final score
  let live = null;
  function playMine(gm) {
    const keep = overrideTeams(gm);
    live = { gm, keep, done: false };
    box.classList.add('hidden'); btn.classList.add('hidden'); setup.classList.remove('hidden');
    const anyB = $('mode').querySelector('[data-m="any"]'); if (anyB) anyB.click();
    $('away').value = gm.a; $('home').value = gm.h; $('neutral').checked = !!gm.n;
    ['away', 'home', 'neutral'].forEach((id) => $(id).dispatchEvent(new Event('change', { bubbles: true })));
    const side = gm.h === S.team ? 'home' : 'away';
    const sb = $('side').querySelector(`[data-s="${side}"]`); if (sb) sb.click();
    setup.classList.add('hidden');
    $('start').click();
    showReturn(true);
  }
  function showReturn(on) {
    let b = $('dynReturn');
    if (!b) { b = document.createElement('button'); b.id = 'dynReturn'; b.className = 'btn primary'; b.style.cssText = 'width:100%;margin-top:8px'; b.textContent = '🏆 Back to my dynasty'; const ag = $('again'); ag.parentNode.insertBefore(b, ag); b.onclick = finishLive; }
    b.classList.toggle('hidden', !on); const ag = $('again'); if (ag) ag.classList.toggle('hidden', on);
  }
  function finishLive() {
    if (!live) return;
    const fl = $('finalLine'), over = fl && !fl.classList.contains('hidden') && fl.textContent.trim();
    const gm = live.gm;
    restoreTeams(live.keep);
    if (over && !gm.res) { const bx = ($('box') || {}).innerHTML || ''; record(gm, +$('awayPts').textContent, +$('homePts').textContent); saveBox(gm, bx); afterMyGame(gm); save(); }
    else if (!over) S.news.unshift('⏸️ You left the game before the final whistle; it is still on the schedule.');
    live = null; showReturn(false);
    const ag = $('again'); if (ag) ag.click();
    setup.classList.add('hidden'); btn.classList.add('hidden'); box.classList.remove('hidden'); render(); window.scrollTo(0, 0);
  }
  // when the final whistle blows in a dynasty game, relabel the button
  const flEl = $('finalLine'); if (flEl) new MutationObserver(() => { if (!live) return; const b = $('dynReturn'); if (b && !flEl.classList.contains('hidden') && flEl.textContent.trim()) b.textContent = '🏆 Save the result and return to my dynasty'; }).observe(flEl, { attributes: true, attributeFilter: ['class'], childList: true, characterData: true, subtree: true });

  function renderReview() {
    const rv = S.review, T = S.hist[0];
    let h = `<div class="h2">🏁 ${S.year} season review</div><div class="big">${esc(S.team)} ${T.w}-${T.l}</div><p>${esc(rv.result)}${T.conf ? ' · 🏅 Conference champions' : ''} · Final rank: ${T.rank <= 25 ? '#' + T.rank : 'unranked'}</p>
      <p>🏆 National champion: <b>${esc(rv.champion)}</b></p>
      <div class="gm"><b>Athletic director's review</b>${rv.met.map((g) => `<div>${g.ok ? '✅' : '❌'} ${esc(g.t)}</div>`).join('')}
      <div class="hint" style="margin:6px 0 2px">Job security: ${rv.sec0} → ${rv.sec}</div>${secMeter(rv.sec)}</div>
      ${S.aw && S.aw.final ? (() => { const F = S.aw.final, hon = S.roster.filter((p) => (p.hon || []).some((x) => x.startsWith(String(S.year)))); return `<div class="gm"><b>🏅 Awards</b><div>🏆 Player of the Year: ${esc(F.poy[0].n)} (${esc(F.poy[0].pos)}, ${esc(F.poy[0].team)})</div>${F.coy === S.team ? '<div>🧢 You are the national Coach of the Year!</div>' : ''}${hon.length ? hon.map((p) => `<div>⭐ ${esc(p.pos)} ${esc(p.n)}: ${p.hon.filter((x) => x.startsWith(String(S.year))).map((x) => esc(x.slice(5))).join(', ')}</div>`).join('') : '<div class="hint">No All-Americans or award winners from your program this year.</div>'}</div>`; })() : ''}`;
    if (S.lure && S.lure.now) {
      h += `<div class="gm"><b>🚪 You agreed to leave for ${esc(S.lure.team)}</b><p class="hint">${money(S.lure.sal)} a year. Your old team finished the season with an interim coach.</p><button class="btn primary" data-job="${esc(S.lure.team)}" style="width:100%">✍️ Start at ${esc(S.lure.team)}</button></div>`;
    } else if (rv.fired) {
      const offers = rv.offers || (rv.offers = jobOffers(false)); save();
      h += `<p><b>You've been fired.</b> A few programs still want you:</p>${offers.map((t) => `<button class="btn" data-job="${esc(t)}" style="width:100%;margin:4px 0">✍️ Take the ${esc(t)} job (${esc(confOf(t))})</button>`).join('')}`;
    } else {
      if (rv.sec >= 80 && !rv.offers) { rv.offers = jobOffers(true); save(); }
      if (S.lure && S.lure.later) h += `<div class="gm"><b>📞 ${esc(S.lure.team)} is waiting for your answer</b><p class="hint">${money(S.lure.sal)} a year, and they pay your buyout.</p><button class="btn primary" data-job="${esc(S.lure.team)}" style="width:100%">✍️ Take the ${esc(S.lure.team)} job</button></div>`;
      if (rv.offers && rv.offers.length) h += `<details class="sec"><summary>📞 Other schools are calling</summary>${rv.offers.map((t) => `<button class="btn" data-job="${esc(t)}" style="width:100%;margin:4px 0">✍️ Leave for ${esc(t)} (${esc(confOf(t))})</button>`).join('')}<p class="hint">Leaving means a new roster and a fresh start with that program.</p></details>`;
      h += reviewExtras();
      h += `<button class="btn primary" id="dynOff" style="width:100%;margin-top:8px">➡️ Start the offseason</button>`;
    }
    box.innerHTML = h;
    box.querySelectorAll('[data-job]').forEach((b) => b.onclick = () => { takeJob(b.dataset.job); startOffseason(); render(); });
    const o = $('dynOff'); if (o) o.onclick = () => { startOffseason(); render(); };
    box.querySelectorAll('[data-ext]').forEach((b) => b.onclick = () => { reviewAct('ext'); render(); });
    box.querySelectorAll('[data-dpitch]').forEach((b) => b.onclick = () => { reviewAct('pitch', +b.dataset.dpitch); render(); });
    box.querySelectorAll('[data-dnil]').forEach((b) => b.onclick = () => { reviewAct('nil', +b.dataset.dnil); render(); });
  }
  let staffMsg = '', facMsg = '';
  function renderOffseason() {
    const bar = tabBar(OTABS, view != null ? '' : offTab, 'otab');
    if (view != null || offTab !== 'off') { box.innerHTML = `<div class="h2">🗓️ ${S.year} offseason · ${esc(S.team)}</div>` + bar + (view != null ? profileUI(findAny(view)) : ({ squad: squadTab, tactics: tacticsTab, inbox: inboxTab })[offTab]()); wire(); return; }
    renderOffSteps(); box.insertAdjacentHTML('afterbegin', bar); wireFM();
  }
  function renderOffSteps() {
    const O = S.offseason; let h = `<div class="h2">🗓️ ${S.year} offseason · ${esc(S.team)}</div><div class="hint" style="margin:-4px 0 6px">📅 ${({ departures: 'January', staff: 'January · coaching carousel', retention: 'January · contracts', portal: 'January transfer portal window (Jan 2-16)', recruiting: 'February · national signing day', done: 'February', facilities: 'March · spring practice', summer: 'June · camps and official visits' })[O.step] || ''}</div><p class="hint">Recruiting pull: ${O.prestige}/100 (from your rating, wins, conference and NIL money). Roster: ${S.roster.length}/${ROSTER_MAX}. Most programs sign ${CLASS_LO}-${CLASS_HI} high schoolers a year plus transfers.</p>${O.trips != null && (O.step === 'portal' || O.step === 'recruiting') ? `<p class="hint">🔍 Scouting trips left: <b>${O.trips}</b>. Tap 🔍 next to a player to see him up close (ratings show as ranges until you do). Tap info for his profile.</p>` : ''}<p class="hint">💰 NIL pool for new players: ${money(O.pool)} (your ${money(budget())} budget minus current payroll). Left: <b id="dynPool">${money(O.pool - (O.commits || []).reduce((t, p) => t + askRecruit(p), 0) - spent(O.pickedPortal, O.portal, portalCost) - spent(O.pickedRec, O.recruits, askRecruit))}</b>${(O.commits || []).length ? ' (after your in-season commits)' : ''}</p>`;
    if (O.step === 'departures') {
      h += `<div class="gm"><b>👋 Leaving the program</b>${O.gone.length ? O.gone.map((x) => `<div class="pl">${esc(x.pos)} ${esc(x.n)} <span class="hint">${esc(x.cls)} · ${esc(x.why)}</span><span class="o">${x.ovr}</span></div>`).join('') : '<p class="hint">Nobody. Everyone is back.</p>'}</div>
        ${O.draft && O.draft.length ? `<div class="gm"><b>📺 NFL Draft</b>${O.draft.map((x) => `<div class="pl">${rdTxt(x.rd)}, pick ${x.pick}: ${esc(x.pos)} ${esc(x.n)}<span class="o">${esc(x.team)}</span></div>`).join('')}</div>` : ''}
        ${O.rsd && O.rsd.length ? `<p class="hint">🎽 Redshirted (played 4 games or fewer and keep a year): ${O.rsd.slice(0, 12).map(esc).join(', ')}${O.rsd.length > 12 ? ` and ${O.rsd.length - 12} more` : ''}.</p>` : ''}
        <button class="btn primary" id="dynNext" style="width:100%">➡️ Coaching carousel</button>`;
    } else if (O.step === 'staff') {
      const P = S.prog;
      h += `<div class="gm"><b>👔 Coaching carousel</b>${O.staff.left.length ? O.staff.left.map((t) => `<div>👋 ${esc(t)}</div>`).join('') : '<p class="hint">Your whole staff is back.</p>'}
        <p class="hint">Staff pool ${money(staffPool())} · spent ${money(staffCost())} · facilities fund ${money(P.fund)} (it pays buyouts: half a replaced coach's salary).</p>
        ${Object.entries(STAFF_ROLES).map(([k, t]) => { const c = P.staff[k]; return `<div class="pl" style="flex-wrap:wrap">${t}: ${c ? esc(c.n) + (c.mineAlum ? ' <span class="tag">🎓 alum</span>' : '') : '<b>vacant</b>'}<span class="o">${c ? c.r : '—'}</span><span class="hint" style="margin-left:6px">${c ? money(c.sal) : ''}</span>${!c ? `<div style="width:100%;display:flex;flex-wrap:wrap;gap:4px;margin:4px 0">${promoteOpts(k).map((x) => `<button data-promo="${k}:${x.id}">⬆️ Promote ${esc(x.n)} <span class="hint">(${esc(PGRP[x.grp].toLowerCase())}, ${k === 'RC' ? 'rec ' + x.rec : x.r})</span></button>`).join('') || '<span class="hint">No in-house candidates.</span>'}</div>` : ''}</div>`; }).join('')}
        <div class="h3">Position coaches</div>${Object.keys(PGRP).map((g) => { const L = (P.pos || []).filter((c) => c.grp === g); return `<div class="pl">${PGRP[g]}: ${L.length ? L.map((c) => `${esc(c.n)} <span class="hint">(teach ${c.r}, rec ${c.rec})</span>`).join(', ') : '<b>vacant</b>'}</div>`; }).join('')}</div>
        ${(() => { if (!O.staff.hunt) O.staff.hunt = huntList(); const H = O.staff.hunt; return `<div class="gm"><b>🎯 Big game hunting</b><p class="hint">Make a run at a coordinator from a bigger program. If he says yes, the facilities fund pays his buyout (and half your current coordinator's salary to let him go). A big offer (40% more salary) improves your odds. One shot at each.</p>${H.length ? H.map((c, i) => `<div class="pl" style="flex-wrap:wrap">${esc(STAFF_ROLES[c.role])}: <b>${esc(c.n)}</b> <span class="hint">${esc(c.title)} · real coach</span><span class="o">${c.r}</span><div style="width:100%;display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:3px"><span class="hint">Salary ${money(c.sal)} · buyout ${money(c.buy)} · ~${Math.round(c.ch * 100)}% he says yes</span>${c.tried ? `<button disabled>${S.prog.staff[c.role] === c ? '✅ Hired' : '❌ Said no'}</button>` : `<span style="display:flex;gap:4px"><button data-hunt="${i}">🎯 Make a run</button><button data-hunt="${i}:big" title="Offer 40% more salary: much better odds">💰 Big offer</button></span>`}</div></div>`).join('') : '<p class="hint">You are the big school: nobody above you to raid.</p>'}</div>`; })()}
        <div class="gm"><b>📋 Coaches on the market</b>${staffMsg ? `<p><b>${esc(staffMsg)}</b></p>` : ''}<p class="hint">Real names are assistants on other programs' 2026 staffs; ratings are our estimates. Hiring a position coach replaces your weakest coach at that spot when it's full.</p><div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"><select id="mktF" style="flex:1;min-width:150px">${[['', 'All jobs'], ['coord', 'Coordinators (OC/DC)'], ...Object.entries(STAFF_ROLES), ...Object.entries(PGRP).map(([g, t]) => [g, t + ' coach']), ['alum', '🎓 Your alumni'], ['fp', '🏈 Former players'], ['real', '⭐ Real assistants']].map(([k, t]) => `<option value="${k}" ${(O.mf || '') === k ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select><input id="mktQ" type="search" placeholder="Search name or school" value="${esc(O.mq || '')}" style="flex:1;min-width:140px"></div>${O.staff.market.map((c, i) => `<div class="pl mkt" data-k="${c.grp || c.role}" data-al="${c.mineAlum ? 1 : 0}" data-fp="${c.alum ? 1 : 0}" data-rl="${c.real ? 1 : 0}" data-q="${esc((c.n + ' ' + (c.title || '') + ' ' + (c.from || '') + ' ' + (c.alum || '')).toLowerCase())}" style="flex-wrap:wrap">${esc(c.grp ? PGRP[c.grp] + ' coach' : STAFF_ROLES[c.role])}: ${esc(c.n)}${c.mineAlum ? ' <span class="tag">🎓 your alum · 25% off</span>' : c.alum ? ` <span class="tag">former player${c.fa ? ' · free agent' : ''}</span>` : ''} <span class="hint">${c.title && (c.real || c.tree || c.alum) ? esc(c.title) + ' · ' : ''}${money(c.sal)}</span><span class="o">${c.grp ? `${c.r}/${c.rec}` : c.r}</span><button data-hire="${i}">Hire</button></div>`).join('')}<p class="hint" id="mktNone" style="display:none">Nobody matches. Try another job or search.</p>
        <p class="hint">Former players: real NFL draft picks from each program who are 35-50 now (early-round picks, so mostly former all-conference players); none of them really coach there, and coaching ratings are our estimates. Your own alumni cost 25% less, and position coaches who played for you recruit a little better. Open spots you don't fill go to a former player of yours (rated about 55).</p></div>
        <button class="btn primary" id="dynNext" style="width:100%">➡️ Contracts and retention</button>`;
    } else if (O.step === 'retention') {
      const L = retentionList(), cost = L.filter((p) => O.raises.includes(p.id)).reduce((t, p) => t + value(p) - (p.pay || 0), 0);
      h += `<div class="gm"><b>💵 Retention</b><p class="hint">These players have outgrown their NIL deals. Pay them what they're worth or risk losing them to the portal (about a third leave). After raises you'll have <b>${money(O.pool - cost)}</b> for transfers and recruits.</p>${L.length ? L.map((p) => `<label class="pick"><input type="checkbox" data-rz="${p.id}" ${O.raises.includes(p.id) ? 'checked' : ''}> ${esc(p.pos)} <a class="pf" data-pf="${p.id}">${esc(p.n)}</a> <span class="hint">${p.ovr} · makes ${money(p.pay || 0)}${p.tamper ? ' · other schools are calling' : ''}</span><span style="margin-left:auto">pay <b>${money(value(p))}</b></span></label>`).join('') : '<p class="hint">Nobody is asking for a raise.</p>'}</div>
        <button class="btn primary" id="dynNext" style="width:100%">➡️ Open the portal window</button>`;
    } else if (O.step === 'portal') {
      h += `<div class="gm"><b>🔄 Transfer portal</b><p class="hint">Pick up to 8 players to pursue (most programs add 5 to 15 transfers a year). Your chance depends on your pull and whether they would start for you.</p>${O.portal.map((p) => portalRow(p)).join('')}</div>
        <button class="btn primary" id="dynNext" style="width:100%">✍️ Make the pitches</button>`;
    } else if (O.step === 'recruiting') {
      const open = openSpots();
      h += `<div class="gm"><b>🔄 Portal results</b><p>${O.portalSigned.length ? 'Signed: ' + O.portalSigned.map(esc).join(', ') : 'No portal additions this year.'}</p></div>
        ${(O.commits || []).length ? `<div class="gm"><b>🤝 Your commits (they sign first)</b>${O.commits.map((p) => `<div class="pl"><span class="stars">${'★'.repeat(p.stars)}</span> ${esc(p.pos)} <a class="pf" data-pf="${p.id}">${esc(p.n)}</a>${archTag(p)}${p.rank ? ` <span class="hint">No. ${p.rank}</span>` : ''}<span class="o">${p.ovr}</span></div>`).join('')}</div>` : ''}
        <div class="gm"><b>✍️ Late signing period: class of ${classYr()}</b><p class="hint">${Math.max(0, open - (O.commits || []).length)} scholarships left after your commits. Pick up to ${Math.min(30, Math.max(0, CLASS_HI - (O.commits || []).length) + 6)} recruits to chase; you can only sign as many as you have spots. Higher-star players need more pull.</p>${O.recruits.map((p) => offRow(p, 'rc', O.pickedRec.includes(p.id), `${p.rank ? `No. ${p.rank} nationally · ` : ''}${p.town ? esc(p.town) + ', ' + esc(p.hs) + ' · ' : ''}${p.hs ? esc(proxTag(p).replace(/^📍 \w+ · /, '📍 ')) + ' · ' : ''}ask <b>${money(askRecruit(p))}</b> · <b>${Math.round(chanceRecruit(p) * 100)}%</b> chance${know(p) < 100 && O.trips > 0 ? ` · <button type="button" class="scb" data-sc="${p.id}">🔍 Scout</button>` : ''}`)).join('')}</div>${O.recruits.some((p) => p.real) ? `<p class="hint">Real names and rankings: the class of ${Y.year + 1} Rivals/On3 top 200. Later classes are made up.</p>` : ''}
        <button class="btn primary" id="dynNext" style="width:100%">📝 National signing day</button>`;
    } else if (O.step === 'done') {
      h += `<div class="gm"><b>📝 Your class of ${classYr()}</b>${O.signed.length ? O.signed.map((p) => `<div class="pl"><span class="stars">${'★'.repeat(p.stars)}</span> ${esc(p.pos)} <a class="pf" data-pf="${p.id}">${esc(p.n)}</a>${archTag(p)}<span class="o">${p.ovr}</span></div>`).join('') : '<p class="hint">No signees from your board; walk-ons fill the gaps.</p>'}</div>
        ${O.classes ? `<div class="gm"><b>🏅 Class rankings</b> <span class="hint">(your class: No. ${O.classes.rankMine || '—'})</span>${O.classes.top.slice(0, 10).map(([t, v], i) => `<div class="pl${t === S.team ? ' me' : ''}">${i + 1}. ${esc(t)}<span class="o">${v}</span></div>`).join('')}<p class="hint" style="margin-top:8px">Where the top 15 signed (in this dynasty):</p>${O.classes.dest.map(([rk, n, ps, t]) => `<div class="pl">${rk}. ${esc(n)} <span class="hint">${esc(ps)}</span><span class="o">${esc(t)}</span></div>`).join('')}</div>` : ''}<p class="hint">Over the summer every returning player develops (freshmen the most), then the depth chart resets best-first.</p>
        <button class="btn primary" id="dynNext" style="width:100%">🌸 On to spring</button>`;
    } else if (O.step === 'facilities') {
      const P = S.prog;
      h += springCard() + `<div class="gm"><b>🏛️ Spring: boosters and facilities</b><p class="hint">Booster mood ${P.boost}/100. Donations after the season: ${money(O.don || 0)} (60% to facilities, 40% added to this year's NIL budget). Facilities fund: <b>${money(P.fund)}</b>.</p>${facMsg ? `<p><b>${esc(facMsg)}</b></p>` : ''}
        ${Object.entries(FAC).map(([k, t]) => `<div class="pl">${t} <span class="hint">${'■'.repeat(P.fac[k])}${'□'.repeat(5 - P.fac[k])}</span><span class="o">${P.fac[k] >= 5 ? 'max' : money(FAC_COST(P.fac[k]))}</span>${P.fac[k] < 5 ? `<button data-up2="${k}">Upgrade</button>` : ''}</div>`).join('')}
        <p class="hint">Weight room: fewer injuries, faster development. Stadium: bigger home-field edge and better official visits. Recruiting lounge: offered recruits warm up every week. Academic center: fewer incidents, better grades and summer-school saves.</p>
        <button class="btn" id="dynLobby" style="width:100%" ${P.lobbied ? 'disabled' : ''}>🗣️ Ask the AD for facilities money (risky if your job security is low)</button></div>
        <button class="btn primary" id="dynNext" style="width:100%">☀️ On to summer</button>`;
    } else if (O.step === 'summer') {
      h += `<div class="gm"><b>☀️ Summer camps and official visits</b><p class="hint">Pick one to jump-start next year's recruiting board. Costs come from the facilities fund (${money(S.prog.fund)}).</p>${Object.entries(CAMPS).map(([k, [t, c, d]]) => `<label class="pick"><input type="radio" name="camp" data-camp="${k}" ${(S.prog.camp || 'none') === k ? 'checked' : ''} ${c > S.prog.fund ? 'disabled' : ''}> ${t} <span class="hint">${d}</span><span style="margin-left:auto">${c ? money(c) : 'free'}</span></label>`).join('')}</div>
        <button class="btn primary" id="dynNext" style="width:100%">🏈 Start the ${S.year + 1} season</button>`;
    }
    box.innerHTML = h;
    const left = () => O.pool - (O.commits || []).reduce((t, p) => t + askRecruit(p), 0) - spent(O.pickedPortal, O.portal, portalCost) - spent(O.pickedRec, O.recruits, askRecruit); const showLeft = () => { const e = $('dynPool'); if (e) e.textContent = money(left()); };
    box.querySelectorAll('[data-pp]').forEach((c) => c.onchange = () => { const id = +c.dataset.pp; O.pickedPortal = O.pickedPortal.filter((x) => x !== id); if (c.checked) { const p = O.portal.find((x) => x.id === id); if (O.pickedPortal.length >= 8 || portalCost(p) > left() + 1e-9) { c.checked = false; return; } O.pickedPortal.push(id); } showLeft(); save(); });
    box.querySelectorAll('[data-rc]').forEach((c) => c.onchange = () => { const id = +c.dataset.rc, max = Math.min(30, Math.max(0, CLASS_HI - (O.commits || []).length) + 6); O.pickedRec = O.pickedRec.filter((x) => x !== id); if (c.checked) { const p = O.recruits.find((x) => x.id === id); if (O.pickedRec.length >= max || askRecruit(p) > left() + 1e-9) { c.checked = false; return; } O.pickedRec.push(id); } showLeft(); save(); });
    box.querySelectorAll('[data-pm]').forEach((b) => b.onclick = (e) => { e.preventDefault(); const id = +b.dataset.pm; O.match = O.match || []; O.match = O.match.includes(id) ? O.match.filter((x) => x !== id) : O.match.concat([id]); save(); render(); });
    box.querySelectorAll('[data-sc]').forEach((b) => b.onclick = (e) => { e.preventDefault(); const p = [...O.portal, ...O.recruits].find((x) => x.id === +b.dataset.sc); if (p && O.trips > 0) { scoutMore(p, 40); O.trips--; save(); render(); } });
    box.querySelectorAll('[data-hire]').forEach((b) => b.onclick = () => { staffMsg = hireCoach(O.staff.market[+b.dataset.hire]); save(); render(); });
    box.querySelectorAll('[data-hunt]').forEach((b) => b.onclick = () => { const [i, big] = b.dataset.hunt.split(':'); staffMsg = hunt(+i, !!big); save(); render(); });
    box.querySelectorAll('[data-promo]').forEach((b) => b.onclick = () => { const [k, id] = b.dataset.promo.split(':'); staffMsg = promote(k, +id); save(); render(); });
    { const f = $('mktF'), q = $('mktQ'); const apply = () => { O.mf = f.value; O.mq = q.value; const t = O.mq.trim().toLowerCase(); let n = 0;
        box.querySelectorAll('.mkt').forEach((r) => { const k = r.dataset.k, ok = (!O.mf || (O.mf === 'coord' ? ['OC', 'DC'].includes(k) : O.mf === 'alum' ? r.dataset.al === '1' : O.mf === 'fp' ? r.dataset.fp === '1' : O.mf === 'real' ? r.dataset.rl === '1' : k === O.mf)) && (!t || r.dataset.q.includes(t)); r.style.display = ok ? '' : 'none'; if (ok) n++; });
        const e = $('mktNone'); if (e) e.style.display = n ? 'none' : ''; };
      if (f && q) { f.onchange = apply; q.oninput = apply; apply(); } }
    box.querySelectorAll('[data-rz]').forEach((c) => c.onchange = () => { const id = +c.dataset.rz; O.raises = O.raises.filter((x) => x !== id); if (c.checked) O.raises.push(id); save(); render(); });
    box.querySelectorAll('[data-up2]').forEach((b) => b.onclick = () => { facMsg = upgrade(b.dataset.up2); render(); });
    box.querySelectorAll('[data-camp]').forEach((c) => c.onchange = () => { S.prog.camp = c.dataset.camp === 'none' ? null : c.dataset.camp; save(); });
    { const jd = $('dynJday'); if (jd) jd.onclick = () => { S.prog.jday = 1; save(); render(); }; }
    { const lb = $('dynLobby'); if (lb) lb.onclick = () => { facMsg = lobbyAD(); save(); render(); }; }
    $('dynNext').onclick = () => { const st = O.step; staffMsg = ''; facMsg = '';
      if (st === 'departures') O.step = 'staff';
      else if (st === 'staff') { for (const k of Object.keys(STAFF_ROLES)) if (!S.prog.staff[k]) S.prog.staff[k] = alumize(mkCoach(k, 55), S.team, k); for (const g of Object.keys(PGRP)) for (let i = S.prog.pos.filter((c) => c.grp === g).length; i < PWANT[g]; i++) S.prog.pos.push(alumize(mkPosCoach(g, 55), S.team, g)); O.step = 'retention'; }
      else if (st === 'retention') { resolveRetention(); O.step = 'portal'; }
      else if (st === 'portal') resolvePortal();
      else if (st === 'recruiting') resolveRecruiting();
      else if (st === 'done') { O.step = 'facilities'; O.springRep = battles('Spring practice'); }
      else if (st === 'facilities') O.step = 'summer';
      else { const c = S.prog.camp; if (c && CAMPS[c][1]) S.prog.fund = +(S.prog.fund - CAMPS[c][1]).toFixed(2); newSeason(); }
      save(); render(); window.scrollTo(0, 0); };
  }
  // testing hook
  window.NNIDynasty = { state: () => S, race, finalizeAwards, pv, setTab: (t) => { tab = t; view = null; }, setOffTab: (t) => { offTab = t; view = null; }, openProfile: (id) => { view = id; }, talk, mailAct, setScheme, ovrOf, syncAll, know, paStars, fitPts, slotVal, estOvr, answerPress, resolveEvent, resolveRetention, hireCoach, upgrade, lobbyAD, progAdj, teamMorale, budget, payroll, retentionList, mkCoach, advance, newDynasty: (t, c) => { newDynasty(t, c); markConf(); }, startOffseason, newSeason, resolvePortal, resolveRecruiting, render, quickSimMine, currentGames, endSeasonForTest: () => S.phase, archOf, committee, apOrder, classRanks, battles, lureAct, reviewAct, mailAct2: mailAct };
})();
