/*TACT*/
// 🏈 Real-life tactics and team identity for the Game Sim (Dec 14): pre-snap motion and post-snap disguise, D-line wear and
// rotation, situational packages (jumbo, four-minute, two-minute with spikes, goal-line D, dime), fakes, FG blocks and icing,
// rugby punts, a data-driven halftime take-away, each opponent's real head-coach tendencies this season (4th-down tries and
// pace from cfbstats; blitz and motion rates from PFF in the private build), stadium effects (altitude, turf, cold) and
// rivalry trophies on the line.
const NNITACT = (() => {
  const E = SimEngine, $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const other = (s) => (s === 'home' ? 'away' : 'home');
  const TD = {"Army":{"f4":2.5,"ppg":62.2},"UTSA":{"f4":1.69,"ppg":68.0},"Boise St.":{"f4":1.92,"ppg":69.7},"Notre Dame":{"f4":2.08,"ppg":66.8},"Buffalo":{"f4":1.46,"ppg":68.8},"JMU":{"f4":1.58,"ppg":70.0},"Wake Forest":{"f4":1.46,"ppg":65.5},"Tulsa":{"f4":2.5,"ppg":65.2},"Penn St.":{"f4":2.17,"ppg":65.4},"Miami-OH":{"f4":1.42,"ppg":60.2},"Minnesota":{"f4":1.42,"ppg":60.8},"Air Force":{"f4":3.08,"ppg":72.2},"Alabama":{"f4":0.83,"ppg":63.8},"Georgia":{"f4":0.77,"ppg":63.8},"Maryland":{"f4":1.92,"ppg":63.6},"Ga. Southern":{"f4":1.23,"ppg":66.0},"Texas Tech":{"f4":1.46,"ppg":67.5},"Tennessee":{"f4":1.83,"ppg":69.8},"New Mexico":{"f4":2.38,"ppg":64.7},"S. Alabama":{"f4":3.08,"ppg":69.6},"USC":{"f4":2.0,"ppg":68.4},"Houston":{"f4":1.75,"ppg":71.5},"Washington":{"f4":1.25,"ppg":64.7},"CMU":{"f4":2.92,"ppg":63.8},"Ohio St.":{"f4":2.17,"ppg":68.2},"Auburn":{"f4":1.92,"ppg":68.3},"Virginia":{"f4":2.83,"ppg":66.9},"Navy":{"f4":2.58,"ppg":66.3},"Louisiana":{"f4":1.17,"ppg":63.2},"Iowa":{"f4":0.92,"ppg":63.9},"NC St.":{"f4":1.58,"ppg":67.9},"N. Dakota St":{"f4":2.08,"ppg":64.5},"Georgia St.":{"f4":2.0,"ppg":68.8},"Va. Tech":{"f4":2.42,"ppg":70.7},"Wyoming":{"f4":1.75,"ppg":58.2},"Colorado St.":{"f4":2.83,"ppg":66.8},"FAU":{"f4":3.67,"ppg":77.2},"Arkansas St.":{"f4":1.5,"ppg":61.6},"Wisconsin":{"f4":1.5,"ppg":59.2},"Ball St.":{"f4":1.92,"ppg":64.2},"Syracuse":{"f4":2.92,"ppg":78.2},"SMU":{"f4":2.5,"ppg":68.6},"Texas St.":{"f4":2.08,"ppg":75.2},"App. St.":{"f4":1.67,"ppg":67.1},"Clemson":{"f4":1.67,"ppg":69.8},"Ohio":{"f4":1.67,"ppg":62.9},"LSU":{"f4":2.25,"ppg":78.2},"Duke":{"f4":1.83,"ppg":65.8},"Rice":{"f4":3.25,"ppg":63.7},"BYU":{"f4":1.42,"ppg":63.9},"Indiana":{"f4":1.31,"ppg":60.7},"ULM":{"f4":2.42,"ppg":65.8},"Delaware":{"f4":2.58,"ppg":67.3},"Arizona St.":{"f4":3.17,"ppg":71.4},"Kansas":{"f4":2.92,"ppg":74.1},"Michigan St.":{"f4":2.33,"ppg":65.2},"Ole Miss":{"f4":1.17,"ppg":70.8},"Northwestern":{"f4":1.17,"ppg":64.0},"Jax St.":{"f4":1.77,"ppg":61.8},"Oregon":{"f4":1.92,"ppg":69.3},"MTSU":{"f4":1.5,"ppg":62.2},"Texas":{"f4":1.54,"ppg":65.4},"N. Carolina":{"f4":1.83,"ppg":63.3},"Rutgers":{"f4":2.92,"ppg":61.3},"S. Carolina":{"f4":2.0,"ppg":67.9},"Missouri":{"f4":1.08,"ppg":64.2},"Baylor":{"f4":2.33,"ppg":73.7},"ECU":{"f4":2.33,"ppg":70.2},"UTEP":{"f4":2.33,"ppg":57.2},"Oklahoma":{"f4":1.25,"ppg":67.3},"Temple":{"f4":1.25,"ppg":57.9},"Stanford":{"f4":2.83,"ppg":66.8},"Florida":{"f4":1.75,"ppg":67.2},"Miami":{"f4":1.62,"ppg":70.0},"Hawaii":{"f4":1.92,"ppg":70.8},"Iowa St.":{"f4":1.92,"ppg":63.5},"Kentucky":{"f4":1.92,"ppg":63.9},"Oregon St.":{"f4":1.92,"ppg":69.8},"Wash. St.":{"f4":1.92,"ppg":66.5},"EMU":{"f4":2.08,"ppg":64.8},"W. Virginia":{"f4":2.08,"ppg":75.2},"Purdue":{"f4":2.25,"ppg":65.5},"Vanderbilt":{"f4":2.58,"ppg":63.3},"FIU":{"f4":2.75,"ppg":67.2},"WKU":{"f4":2.67,"ppg":74.5},"USF":{"f4":2.17,"ppg":63.9},"UMass":{"f4":1.67,"ppg":60.9},"Coastal Caro.":{"f4":1.5,"ppg":64.3},"San Jose St.":{"f4":1.38,"ppg":63.9},"Memphis":{"f4":1.0,"ppg":70.4},"Arkansas":{"f4":2.25,"ppg":69.2},"North Texas":{"f4":2.08,"ppg":70.5},"Sac State":{"f4":1.92,"ppg":61.6},"Nevada":{"f4":1.75,"ppg":61.9},"Michigan":{"f4":1.42,"ppg":59.6},"Oklahoma St.":{"f4":1.42,"ppg":72.9},"Troy":{"f4":3.08,"ppg":66.8},"UNLV":{"f4":2.0,"ppg":65.1},"Tulane":{"f4":1.83,"ppg":62.2},"WMU":{"f4":1.83,"ppg":62.6},"So. Miss":{"f4":2.58,"ppg":69.7},"TCU":{"f4":1.5,"ppg":67.8},"Kennesaw":{"f4":1.5,"ppg":64.8},"Florida St.":{"f4":2.08,"ppg":64.6},"Nebraska":{"f4":2.08,"ppg":71.2},"Arizona":{"f4":1.33,"ppg":67.0},"San Diego St.":{"f4":1.62,"ppg":62.5},"Fresno St.":{"f4":1.17,"ppg":62.2},"Ga. Tech":{"f4":2.17,"ppg":62.9},"N. Illinois":{"f4":2.17,"ppg":64.0},"N. Mex. St.":{"f4":2.0,"ppg":64.4},"UConn":{"f4":1.83,"ppg":65.4},"La. Tech":{"f4":1.69,"ppg":65.6},"Kent St.":{"f4":2.5,"ppg":61.0},"Cincinnati":{"f4":2.08,"ppg":66.8},"Colorado":{"f4":2.08,"ppg":68.1},"Texas A&M":{"f4":2.08,"ppg":65.6},"UAB":{"f4":1.67,"ppg":66.1},"UCLA":{"f4":1.54,"ppg":65.8},"Utah":{"f4":1.54,"ppg":69.6},"Toledo":{"f4":2.0,"ppg":70.6},"Illinois":{"f4":1.75,"ppg":62.0},"Pittsburgh":{"f4":2.0,"ppg":69.3},"Liberty":{"f4":1.23,"ppg":63.0},"Miss. St.":{"f4":2.08,"ppg":66.0},"Marshall":{"f4":1.17,"ppg":69.0},"UCF":{"f4":1.92,"ppg":63.2},"Missouri St.":{"f4":2.0,"ppg":63.8},"BGSU":{"f4":1.0,"ppg":57.7},"California":{"f4":2.42,"ppg":69.9},"Boston Coll.":{"f4":2.25,"ppg":61.9},"Utah St.":{"f4":1.42,"ppg":63.7},"Charlotte":{"f4":2.0,"ppg":59.4},"Akron":{"f4":1.17,"ppg":62.7},"Kansas St.":{"f4":1.5,"ppg":68.0},"ODU":{"f4":1.58,"ppg":66.1},"Louisville":{"f4":0.5,"ppg":65.4},"Sam Houston":{"f4":1.25,"ppg":62.6}};
  const RIV = [['Indiana', 'Purdue', '🪣', 'Old Oaken Bucket'], ['Minnesota', 'Wisconsin', '🪓', "Paul Bunyan's Axe"], ['Iowa', 'Nebraska', '🦸', 'Heroes Trophy'], ['Miss. St.', 'Ole Miss', '🥚', 'Golden Egg (Egg Bowl)'], ['Kentucky', 'Louisville', '🏆', "Governor's Cup"], ['Ga. Tech', 'Georgia', '🏆', "Governor's Cup"], ['Va. Tech', 'Virginia', '🏆', 'Commonwealth Cup'], ['Arizona', 'Arizona St.', '🏆', 'Territorial Cup'], ['UCLA', 'USC', '🔔', 'Victory Bell'], ['Illinois', 'Northwestern', '🎩', 'Land of Lincoln Trophy'], ['Nevada', 'UNLV', '💥', 'Fremont Cannon'], ['Arkansas', 'LSU', '👢', 'Golden Boot'], ['Michigan', 'Minnesota', '🏺', 'Little Brown Jug'], ['Iowa', 'Minnesota', '🐖', 'Floyd of Rosedale'], ['Indiana', 'Michigan St.', '🏆', 'Old Brass Spittoon'], ['Michigan', 'Michigan St.', '🪓', 'Paul Bunyan Trophy'], ['Michigan St.', 'Penn St.', '🏆', 'Land Grant Trophy'], ['Iowa', 'Iowa St.', '🏆', 'Cy-Hawk Trophy'], ['Nebraska', 'Wisconsin', '🏆', 'Freedom Trophy'], ['Michigan St.', 'Notre Dame', '📣', 'Megaphone Trophy'], ['Notre Dame', 'USC', '🏆', 'Jeweled Shillelagh'], ['Notre Dame', 'Stanford', '🏆', 'Legends Trophy'], ['Oklahoma', 'Texas', '🤠', 'Golden Hat'], ['SMU', 'TCU', '🍳', 'Iron Skillet'], ['Wash. St.', 'Washington', '🍎', 'Apple Cup'], ['California', 'Stanford', '🪓', 'Stanford Axe'], ['Akron', 'Kent St.', '🛞', 'Wagon Wheel'], ['Cincinnati', 'Miami-OH', '🔔', 'Victory Bell'], ['Marshall', 'Ohio', '🔔', 'Battle for the Bell'], ['Houston', 'Rice', '🪣', 'Bayou Bucket'], ['Colorado', 'Colorado St.', '🏆', 'Centennial Cup'], ['Hawaii', 'San Diego St.', '🏆', 'Old Oak Musket'], ['Kansas', 'Kansas St.', '🏆', "Governor's Cup"],
    ['Michigan', 'Ohio St.', '⚔️', 'The Game'], ['Alabama', 'Auburn', '⚔️', 'Iron Bowl'], ['Florida', 'Georgia', '⚔️', 'Florida-Georgia'], ['Florida', 'Florida St.', '⚔️', 'Sunshine Showdown'], ['Clemson', 'S. Carolina', '⚔️', 'Palmetto Bowl'], ['Texas', 'Texas A&M', '⚔️', 'Lone Star Showdown'], ['Army', 'Navy', '⚔️', 'Army-Navy'], ['Oregon', 'Oregon St.', '⚔️', 'Civil War'], ['Pittsburgh', 'W. Virginia', '⚔️', 'Backyard Brawl'], ['BYU', 'Utah', '⚔️', 'Holy War'], ['Alabama', 'Tennessee', '⚔️', 'Third Saturday in October'], ['N. Carolina', 'NC St.', '⚔️', 'Tobacco Road'], ['Duke', 'N. Carolina', '⚔️', 'Victory Bell'], ['Oklahoma', 'Oklahoma St.', '⚔️', 'Bedlam'], ['Auburn', 'Georgia', '⚔️', "Deep South's Oldest Rivalry"], ['Baylor', 'TCU', '⚔️', 'Revivalry'], ['Penn St.', 'Pittsburgh', '⚔️', 'Keystone Classic'], ['Miami', 'Florida St.', '⚔️', 'Miami-FSU'], ['Kansas', 'Missouri', '⚔️', 'Border War'], ['Colorado', 'Nebraska', '⚔️', 'Colorado-Nebraska'], ['Boise St.', 'Fresno St.', '🏆', 'Milk Can'], ['Utah St.', 'Wyoming', '🏆', 'Bridger\'s Rifle'], ['Memphis', 'UAB', '⚔️', 'Battle for the Bones']];
  // ---------- stadiums: altitude (feet), artificial turf, cold-weather homes ----------
  const ALT = { 'Wyoming': 7220, 'Air Force': 6621, 'Colorado': 5360, 'New Mexico': 5100, 'Colorado St.': 5000, 'Utah St.': 4700, 'Utah': 4650, 'BYU': 4550, 'Nevada': 4500, 'N. Mex. St.': 3900, 'UTEP': 3700 };
  const TURF = new Set(['Boise St.', 'EMU', 'Coastal Caro.', 'Ohio St.', 'Michigan', 'Wisconsin', 'Minnesota', 'Nebraska', 'Illinois', 'Rutgers', 'Kansas', 'Kansas St.', 'Syracuse', 'Washington', 'Oregon', 'Utah', 'Air Force', 'Army', 'Navy', 'Indiana', 'Iowa St.', 'Texas Tech', 'Baylor', 'Houston', 'SMU', 'Memphis', 'Temple', 'Buffalo', 'Akron', 'Kent St.', 'BGSU', 'Toledo', 'Ball St.', 'N. Illinois', 'CMU', 'WMU', 'Ohio', 'Miami-OH', 'UMass', 'UConn', 'Liberty', 'Hawaii', 'Wyoming', 'New Mexico', 'Nevada', 'Utah St.', 'San Jose St.', 'Fresno St.', 'Boston Coll.', 'Pittsburgh', 'W. Virginia', 'Cincinnati', 'Louisville', 'UCF', 'Charlotte', 'ECU', 'Tulsa', 'UTSA', 'North Texas', 'Rice', 'Marshall', 'App. St.', 'Ga. Southern', 'Georgia St.', 'Troy', 'S. Alabama', 'Arkansas St.', 'ULM', 'Louisiana', 'Texas St.', 'Sam Houston', 'Jax St.', 'Kennesaw', 'Delaware', 'Missouri St.', 'N. Dakota St']);
  const COLDS = new Set(['Wisconsin', 'Minnesota', 'Iowa', 'Iowa St.', 'Michigan', 'Michigan St.', 'Ohio St.', 'Penn St.', 'Nebraska', 'Northwestern', 'Illinois', 'Indiana', 'Purdue', 'Rutgers', 'Boston Coll.', 'Pittsburgh', 'Buffalo', 'Army', 'UConn', 'UMass', 'Kent St.', 'Akron', 'BGSU', 'Toledo', 'N. Illinois', 'CMU', 'WMU', 'EMU', 'Ball St.', 'Miami-OH', 'Ohio', 'Colorado', 'Colorado St.', 'Utah', 'Utah St.', 'Wyoming', 'Air Force', 'Boise St.', 'Washington', 'Wash. St.', 'Kansas', 'Kansas St.', 'N. Dakota St', 'Syracuse', 'W. Virginia', 'Navy', 'Maryland', 'Nevada', 'BYU', 'Oregon St.', 'Oregon', 'Missouri']);
  const WARM = (t) => !COLDS.has(t);
  const rivalOf = (a, b) => { const k = [a, b].sort().join('|'); const r = RIV.find((x) => [x[0], x[1]].sort().join('|') === k); return r ? { e: r[2], n: r[3] } : null; };

  // ---------- real head-coach tendencies (this season) ----------
  const rankBy = (k, desc) => { const L = Object.entries(TD).sort((a, b) => (desc ? b[1][k] - a[1][k] : a[1][k] - b[1][k])); const o = {}; L.forEach(([t], i) => { o[t] = i + 1; }); return o; };
  const RK4 = rankBy('f4', true), RKP = rankBy('ppg', true), NT = Object.keys(TD).length;
  const PTEND = () => (typeof window !== 'undefined' && window.__TEND__) || null; // private build: PFF charting
  function coachOf(name) {
    const t = TD[name] || { f4: 1.9, ppg: 66 }, P = PTEND() && PTEND()[name];
    const fourth = t.f4 >= 2.45 ? 'aggr' : t.f4 <= 1.4 ? 'safe' : 'normal';
    const tempo = t.ppg >= 72 ? 'quick' : t.ppg <= 62 ? 'deliberate' : 'normal';
    let blitz = 'normal', bl = null, mo = null;
    if (P && P.def) { let n = 0, b = 0; for (const k in P.def) { const x = P.def[k]; if (x && x.n) { n += x.n; b += x.n * (x.blitz || 0); } } if (n) { bl = b / n; blitz = bl >= 0.3 ? 'high' : bl <= 0.17 ? 'low' : 'normal'; } }
    if (P && P.motion != null) mo = P.motion;
    const fake = t.f4 >= 2.6 ? 'gutsy' : t.f4 >= 1.6 ? 'normal' : 'never';
    return { f4: t.f4, ppg: t.ppg, r4: RK4[name] || 0, rp: RKP[name] || 0, fourth, tempo, blitz, bl, mo, fake, two: fourth === 'aggr' ? 'aggr' : fourth === 'safe' ? 'kick' : 'chart' };
  }
  function coachLine(name) {
    const c = coachOf(name), w4 = c.fourth === 'aggr' ? 'aggressive on 4th down' : c.fourth === 'safe' ? 'conservative on 4th down' : 'by-the-book on 4th down';
    const wp = c.tempo === 'quick' ? 'plays fast' : c.tempo === 'deliberate' ? 'plays slow and shortens games' : 'average pace';
    return `${w4} (${c.f4.toFixed(1)} tries a game, #${c.r4} of ${NT}) · ${wp} (${c.ppg.toFixed(0)} plays a game, #${c.rp})${c.bl != null ? ` · blitzes ${Math.round(c.bl * 100)}% of snaps (PFF)` : ''}${c.mo != null ? ` · motion on ${Math.round(c.mo * 100)}%` : ''}`;
  }

  // ---------- packages ----------
  const OPK = { auto: ['🤖 Auto', 'Your coordinator picks the package by the situation.'], jumbo: ['🧱 Jumbo (goal line / short yardage)', 'Extra linemen and tight ends: runs hit harder on short yardage, but only play action works through the air.'], four: ['🐢 Four-minute', 'Ahead late: safe runs, stay in bounds, no turnovers, bleed the clock.'], two: ['⏱️ Two-minute', 'Sideline throws that stop the clock, a little less yardage per catch.'] };
  const DPK = { auto: ['🤖 Auto', 'Your coordinator matches their personnel.'], goal: ['🧱 Goal-line D', 'Six or seven linemen: stuffs short-yardage runs, gives up easy throws if they pass.'], dime: ['🛡️ Dime (prevent the sidelines)', 'Six defensive backs: takes away the big pass, soft against the run.'] };
  const ROT = { rotate: ['🔄 Rotate the D-line', 'Backups take snaps: fresher legs late, a little weaker every snap.'], normal: ['⚖️ Normal rotation', 'The usual 8-man rotation.'], ride: ['🐎 Ride the starters', 'Your best linemen every snap: stronger now, gassed later.'] };
  const PUNT = { auto: '🤖 Punt: auto', distance: '🚀 Max distance', directional: '↗️ Directional (kill the return)', rugby: '🏉 Rugby punt (roll it, no return)', pin: '📌 Pin it inside the 10' };
  const late = (g) => g.qtr >= 4 && g.clock <= 360;
  function autoO(g, side) {
    const lead = g.score[side] - g.score[other(side)];
    if ((g.qtr === 4 || g.ot) && lead < 0 && g.clock <= 240) return 'two';
    if (g.qtr === 2 && g.clock <= 120) return 'two';
    if (late(g) && lead > 0) return 'four';
    if ((g.togo <= 1 || (g.ball >= 97 && g.togo <= 3)) && g.rng() < ({ power: 0.85, option: 0.75 }[g[side].style] || 0.55)) return 'jumbo';
    return 'auto';
  }
  function autoD(g, side) {
    const lead = g.score[side] - g.score[other(side)];
    if ((g.togo <= 1 || (g.ball >= 97 && g.togo <= 3)) && g.rng() < 0.7) return 'goal';
    if ((g.qtr === 4 || g.qtr === 2) && g.clock <= 120 && lead > 0 && lead <= 8 && g.togo >= 6) return 'dime';
    return 'auto';
  }

  // ---------- state ----------
  function attach(g, me) {
    if (g._tact) return g._tact;
    const T = g._tact = { me: me || 'watch', wear: { home: 12, away: 12 }, rot: { home: 'normal', away: 'normal' }, motion: { home: false, away: false }, disg: { home: false, away: false },
      opk: { home: 'auto', away: 'auto' }, dpk: { home: 'auto', away: 'auto' }, silent: false, take: {}, to: { home: 3, away: 3 }, half: 1, notes: [], ht: null, fgD: null, last: null, live: {} };
    for (const s of ['home', 'away']) {
      const c = coachOf(g[s].name); T[s] = c;
      if (s !== T.me) { // the other sideline coaches like its real head coach this season
        g[s].plan = Object.assign({ fourth: c.fourth, two: c.two, tempo: c.tempo, blitz: c.blitz }, g[s].plan || {});
        g[s].stp = Object.assign({ fake: c.fake, fg: (g[s].st || 0) >= 1.5 ? 'long' : (g[s].st || 0) <= -1.5 ? 'safe' : undefined, onside: c.fourth === 'aggr' ? 'gambler' : undefined }, g[s].stp || {});
        T.rot[s] = (g[s].def || 26) <= (g.nat.Ldef || 25.6) - 4 ? 'rotate' : 'normal';
      }
      g[s].stp = g[s].stp || {};
    }
    const H = g.home.name, A = g.away.name;
    T.alt = g.neutral ? 0 : ALT[H] || 0; T.altVis = T.alt >= 4000 && (ALT[A] || 0) < 3000 ? 'away' : null;
    T.turf = !g.neutral && TURF.has(H); g._turfInj = T.turf ? 1.12 : 1;
    const mo = new Date().getMonth() + 1, temp = g._fx && g._fx.temp != null ? g._fx.temp : null;
    T.cold = !g.neutral && COLDS.has(H) && WARM(A) && (temp != null ? temp <= 38 : mo >= 11 || mo <= 1) ? (temp != null ? temp : 30) : null;
    T.riv = rivalOf(H, A); T.dog = T.riv ? (g.home.rating + (g.neutral ? 0 : 2.5) >= g.away.rating ? 'away' : 'home') : null;
    if (T.riv && g._crew && g._crew.m) g._crew.m = +(g._crew.m * 1.1).toFixed(2);
    const L = [];
    if (T.riv) L.push(`${T.riv.e} ${T.riv.n} is on the line. Throw out the records: the underdog plays a little above itself, and the officials will be busy.`);
    if (T.alt >= 4000) L.push(`🏔️ ${T.alt.toLocaleString()} feet above sea level.${T.altVis ? ` ${g.away.name}'s linemen will tire faster in the thin air.` : ''}`);
    if (T.turf) L.push('🟩 Artificial turf: a faster track, and a few more lower-body injuries.');
    if (T.cold != null) L.push(`🥶 ${Math.round(T.cold)}°F for a warm-weather visitor: cold hands mean more fumbles and a few more drops.`);
    for (const s of ['home', 'away']) if (s !== T.me) L.push(`🧢 ${g[s].name}'s sideline: ${coachLine(g[s].name)}.`);
    for (const t of L) g.log.push({ q: g.qtr, clock: g.clock, type: 'info', text: t });
    T.intro = L;
    // clock: four-minute, two-minute, spikes
    const prevCH = g.clockHook;
    g.clockHook = function (gg, side, e, secs) {
      if (prevCH) secs = prevCH(gg, side, e, secs);
      const pk = T.live[side] && T.live[side].opk;
      if (pk === 'four' && (e.res === 'run' || e.res === 'comp')) secs = Math.max(secs, 40);
      if (pk === 'two' && e.res === 'comp' && gg.rng() < 0.55) { secs = Math.min(secs, 9); e.text += ' Out of bounds, clock stops.'; }
      T.last = { side, secs, q: gg.qtr, res: e.res };
      return secs;
    };
    return T;
  }

  // per-snap effects, merged into the engine's play multipliers
  function bx(g, play, def) {
    const T = g._tact; if (!T || !g.poss || !play || g.ko || g.pat) return null;
    const K = E.OFF_PLAYS[play]; if (!K || K.kind === 'st') return null;
    const off = g.poss, dfs = other(off), r = g.rng, isPass = K.kind === 'pass', isRun = !isPass;
    const m = { comp: 0, deep: 0, pym: 1, rym: 1, bigm: 1, intm: 1, fum: 1 }, N = [];
    const human = (s) => s === T.me;
    // packages for this snap
    const opk = human(off) && T.opk[off] !== 'auto' ? T.opk[off] : autoO(g, off), dpk = human(dfs) && T.dpk[dfs] !== 'auto' ? T.dpk[dfs] : autoD(g, dfs);
    T.live[off] = { opk }; T.live[dfs] = Object.assign(T.live[dfs] || {}, { dpk });
    const short = g.togo <= 2 || g.ball >= 97;
    // fakes: the defense is set up for a punt or kick
    if (g.fakeNote) {
      const alert = T[dfs] && T[dfs].fourth === 'aggr' ? 0.3 : 0.2;
      if (r() < alert) { m.rym *= 0.7; m.comp -= 0.1; N.push('🎩 They sniffed out the fake.'); } else { m.rym *= 1.35; m.pym *= 1.25; m.comp += 0.12; N.push('🎩 The fake caught them in return formation.'); }
    }
    // pre-snap motion and post-snap disguise
    const mo = human(off) ? T.motion[off] : r() < (T[off].mo != null ? T[off].mo : ({ spread: 0.5, airraid: 0.45, option: 0.55, vertical: 0.4 }[g[off].style] || 0.4));
    const dz = human(dfs) ? T.disg[dfs] : r() < (T[dfs].blitz === 'high' ? 0.4 : 0.28);
    const man = def === 'blitz' || def === 'run_stop';
    if (mo) { if (man) { m.comp += 0.025; m.rym *= 1.03; m.bigm *= 1.06; N.push('🔁 A defender ran with the motion: man coverage, and the offense knew it.'); } else { m.comp += 0.008; N.push('🔁 Nobody travelled with the motion: zone.'); } }
    if (dz) {
      const k = mo ? 0.5 : 1; // motion makes defenses declare
      if (isPass) { m.comp -= 0.02 * k; m.intm *= 1 + 0.12 * k; if (r() < 0.06) { m.bigm *= 1.7; N.push('🎭 The safety rotation was late: a busted coverage.'); } else N.push(`🎭 Two-high rotated to one-high at the snap${mo ? ' (the motion tipped part of it)' : ''}.`); }
      else m.rym *= 1.03;
    }
    // D-line legs
    const w = T.wear[dfs], d = Math.max(-0.15, Math.min(0.6, (w - 15) / 100)) * (g._gd ? 0.6 : 1);
    m.rym *= 1 + 0.15 * d; m.pym *= 1 + 0.05 * d; m.bigm *= 1 + 0.2 * d; m.comp += 0.03 * d;
    if (T.rot[dfs] === 'rotate') { m.rym *= 1.012; m.comp += 0.004; } else if (T.rot[dfs] === 'ride') { m.rym *= 0.99; m.comp -= 0.003; }
    // personnel packages
    if (opk === 'jumbo') { if (isRun) m.rym *= short ? 1.1 : 0.97; else if (play === 'play_action') { m.comp += 0.03; m.bigm *= 1.1; } else m.comp -= 0.04; }
    if (opk === 'four') { if (isRun) m.fum *= 0.85; else { m.intm *= 0.85; m.bigm *= 0.9; } }
    if (opk === 'two' && isPass) { m.pym *= 0.97; m.comp += 0.01; }
    if (dpk === 'goal') { if (isRun) m.rym *= short ? 0.86 : 0.92; else { m.comp += short ? 0.05 : 0.08; m.bigm *= short ? 1.25 : 1.4; } }
    if (dpk === 'dime') { if (isPass) { m.comp -= 0.03; m.bigm *= 0.8; } else m.rym *= 1.15; }
    // stadium
    if (T.altVis === off && g.qtr >= 3) { m.rym *= 0.985; m.pym *= 0.985; }
    if (T.cold != null && off === 'away') { m.fum *= 1.12; m.comp -= 0.01; }
    if (T.turf) m.bigm *= 1.03;
    if (T.silent && off === T.me && off === 'away') m.comp -= 0.008;
    // rivalry: the underdog plays up
    if (T.riv && off === T.dog) { m.rym *= 1.02; m.pym *= 1.02; }
    // halftime: take away their best play
    if (g.qtr >= 3 && T.take[dfs]) { if (play === T.take[dfs]) { m.rym *= 0.88; m.pym *= 0.88; m.comp -= 0.03; N.push(`🧠 ${g[dfs].name} took away the ${(E.OFF_PLAYS[play] || {}).label || play.replace('_', ' ')} at the half.`); } else { m.rym *= 1.02; m.pym *= 1.02; } }
    T.notes = N; T.snapPk = { opk, dpk, mo, dz };
    return m;
  }

  // after each snap: D-line wear and recovery, halftime reset
  function after(g, e) {
    const T = g._tact; if (!T || !e) return;
    if (g.qtr >= 3 && T.half === 1) { T.half = 2; for (const s of ['home', 'away']) T.wear[s] *= 0.4; T.to = { home: 3, away: 3 }; }
    if (!e.offKey || !e.side || !E.OFF_PLAYS[e.offKey] || E.OFF_PLAYS[e.offKey].kind === 'st') return;
    const off = e.side, dfs = other(off);
    const tp = (g.tempo && (g.tempo[off] === 'fast' || g.tempo[off] === 'nohud')) || (g[off].plan && ['fast', 'quick'].includes(g[off].plan.tempo)) ? 1.3 : (g[off].plan && ['slow', 'deliberate'].includes(g[off].plan.tempo)) ? 0.85 : 1;
    const alt = T.altVis === dfs ? 1 + (T.alt - 3000) / 8000 : 1, rot = { rotate: 0.6, normal: 0.85, ride: 1.2 }[T.rot[dfs]] || 0.85;
    T.wear[dfs] = Math.min(100, T.wear[dfs] + 2.3 * tp * alt * rot * (1 - T.wear[dfs] / 110));
    T.wear[off] = T.wear[off] * 0.9;
    T.lastNotes = T.notes.slice(); T.notes = [];
  }

  // halftime: success rate by play type, and a data-driven take-away for each side
  function succ(e) { const y = e.yards || 0, t = e.togo || 10; if (e.res === 'int' || e.res === 'fumble') return 0; return e.down === 1 ? y >= 0.4 * t : e.down === 2 ? y >= 0.6 * t : y >= t; }
  function firstHalf(g, side) {
    const o = {};
    for (const e of g.log) { if (e.side !== side || !e.offKey || !e.down || e.q > 2 || !E.OFF_PLAYS[e.offKey] || E.OFF_PLAYS[e.offKey].kind === 'st' || e.fake) continue; const x = o[e.offKey] || (o[e.offKey] = { n: 0, s: 0, y: 0 }); x.n++; x.s += succ(e) ? 1 : 0; x.y += e.yards || 0; }
    return o;
  }
  const bestOf = (o) => { let b = null, bs = -1; for (const [k, x] of Object.entries(o)) { if (x.n < 3) continue; const sc = x.s / x.n + x.n / 100; if (sc > bs) { bs = sc; b = k; } } return b; };
  function htTable(g, side) {
    const o = firstHalf(g, side), rows = Object.entries(o).sort((a, b) => b[1].n - a[1].n);
    if (!rows.length) return '<div class="hint">No snaps yet.</div>';
    return `<table class="tact-ht"><tr><th></th><th>Calls</th><th>Success</th><th>Yds/play</th></tr>${rows.map(([k, x]) => `<tr><td>${esc(E.OFF_PLAYS[k].label)}</td><td>${x.n}</td><td>${Math.round(100 * x.s / x.n)}%</td><td>${(x.y / x.n).toFixed(1)}</td></tr>`).join('')}</table>`;
  }

  // ---------- UI ----------
  let cur = null;
  const sel = (id, obj, v, lab) => `<select id="${id}" class="tact-sel" aria-label="${lab}">${Object.entries(obj).map(([k, x]) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(Array.isArray(x) ? x[0] : x)}</option>`).join('')}</select>`;
  const chip = (id, on, txt, tip) => `<button type="button" class="tact-chip${on ? ' on' : ''}" data-tact="${id}" title="${esc(tip)}">${txt}</button>`;
  const legs = (w) => Math.round(100 - w);
  function bar() {
    if (!cur) return; const g = cur.g, T = g._tact, me = T && T.me; if (!T || !me || me === 'watch' || g.over) { const b = $('tactBar'); if (b) b.innerHTML = ''; return; }
    let b = $('tactBar'); if (!b) { const c = $('calls'); if (!c) return; b = document.createElement('div'); b.id = 'tactBar'; c.parentNode.insertBefore(b, c); }
    const opp = other(me), onO = g.poss === me, st = g.ko || g.pat;
    const ctx = [];
    if (T.riv) ctx.push(`<span class="tact-tag">${T.riv.e} ${esc(T.riv.n)}</span>`);
    if (T.alt >= 4000) ctx.push(`<span class="tact-tag">🏔️ ${T.alt.toLocaleString()} ft</span>`);
    if (T.turf) ctx.push('<span class="tact-tag">🟩 Turf</span>');
    if (T.cold != null) ctx.push(`<span class="tact-tag">🥶 ${Math.round(T.cold)}°F</span>`);
    ctx.push(`<span class="tact-tag" title="How fresh each defensive line is. Long drives and fast tempo wear it down; your own offense's drives let it rest.">💪 D-line legs: you ${legs(T.wear[me])}% · them ${legs(T.wear[opp])}%</span>`);
    let h = `<div class="tact-row">${ctx.join('')}</div>`;
    if (!st && g.poss) {
      if (onO) {
        h += `<div class="tact-row">${chip('motion', T.motion[me], '🔁 Motion', 'Send a man in motion before the snap. If a defender runs with him, it’s man coverage: a small edge, more against man and blitzes.')}${sel('tactOpk', OPK, T.opk[me], 'Offensive package')}`;
        if (me === 'away' && !g.neutral) h += chip('silent', T.silent, '🤫 Silent count', 'Snap on the center’s head bob instead of a cadence: far fewer false starts in a loud stadium, a hair worse timing.');
        if (!g.adv && T.last && T.last.side === me && T.last.q === g.qtr && ['run', 'comp'].includes(T.last.res) && T.last.secs > 12 && g.down < 4 && (g.qtr === 2 || g.qtr >= 4) && g.clock <= 150) h += `<button type="button" class="tact-chip" data-tact="spike" title="Spike it: lose a down, save the time the clock would have run while you lined up.">⏱️ Spike it (save ~${T.last.secs - 9}s)</button>`;
        h += '</div>';
        if (g.down === 4 && g.ball <= 62) h += `<div class="tact-row">${sel('tactPunt', PUNT, g[me].stp.punt || 'auto', 'Punt style')}<span class="hint">Fakes are under the play buttons.</span></div>`;
      } else {
        h += `<div class="tact-row">${chip('disg', T.disg[me], '🎭 Disguise', 'Show two deep safeties and rotate at the snap: more picks and confused quarterbacks, but now and then a blown coverage. Motion tips part of it.')}${sel('tactDpk', DPK, T.dpk[me], 'Defensive package')}${sel('tactRot', ROT, T.rot[me], 'D-line rotation')}</div>`;
        const dist = 117 - g.ball;
        if (g.down === 4 && dist <= 58) {
          const tl = g.timeouts ? g.timeouts[me] : T.to[me], iced = T.fgD && T.fgD.ice;
          h += `<div class="tact-row">${chip('block', T.fgD && T.fgD.block, '🙌 Go for the FG block', 'Overload one side if they kick: a better shot at a block, and the protection may hold anyway. If they fake it, you are exposed.')}${iced ? '<span class="tact-tag">🧊 Kicker iced</span>' : `<button type="button" class="tact-chip" data-tact="ice" ${tl > 0 ? '' : 'disabled'} title="Call timeout right before the kick. Studies find icing barely matters; it costs you a timeout.">🧊 Ice the kicker (${tl} timeout${tl === 1 ? '' : 's'})</button>`}</div>`;
        }
      }
    }
    const N = T.lastNotes || [];
    if (N.length) h += `<div class="tact-note">${N.map(esc).join(' ')}</div>`;
    b.innerHTML = h;
    fakes();
  }
  function fakes() { // fake punt / fake field goal buttons next to the punt and kick buttons
    const g = cur && cur.g, T = g && g._tact, c = $('calls'); if (!c || !T) return;
    const has = c.querySelector('.tact-fake'), want = g.poss === T.me && g.down === 4 && !g.ko && !g.pat && c.querySelector('[data-o="punt"], [data-o="field_goal"]');
    if (!want) { if (has) has.parentNode.remove(); return; } if (has) return;
    const w = document.createElement('div'); w.className = 'tact-fakes';
    const pu = c.querySelector('[data-o="punt"]'), fg = c.querySelector('[data-o="field_goal"]');
    w.innerHTML = (pu ? '<button class="btn tact-fake" data-o="outside_run" data-fk="1">🎩 Fake punt: run</button><button class="btn tact-fake" data-o="short_pass" data-fk="1">🎩 Fake punt: pass</button>' : '') + (fg ? '<button class="btn tact-fake" data-o="short_pass" data-fk="2">🎩 Fake FG: holder throws</button>' : '');
    (fg || pu).parentNode.appendChild(w);
  }
  document.addEventListener('click', (ev) => {
    const g = cur && cur.g, T = g && g._tact; if (!T) return;
    const t = ev.target.closest('[data-tact]'); if (!t) return;
    const k = t.dataset.tact, me = T.me;
    if (k === 'motion') T.motion[me] = !T.motion[me];
    if (k === 'disg') T.disg[me] = !T.disg[me];
    if (k === 'silent') T.silent = !T.silent;
    if (k === 'block') { T.fgD = Object.assign({}, T.fgD || {}, { block: !(T.fgD && T.fgD.block) }); }
    if (k === 'ice') { if (g.timeouts && g.timeouts[me] > 0) g.timeouts[me]--; else if (T.to[me] > 0) T.to[me]--; else return; T.fgD = Object.assign({}, T.fgD || {}, { ice: true }); g.log.push({ q: g.qtr, clock: g.clock, type: 'info', text: `🧊 ${g[me].name} calls timeout to ice the kicker.` }); if (window.__nniRefresh) window.__nniRefresh(); }
    if (k === 'spike' && T.last) { const save = Math.max(0, T.last.secs - 9); if (g.qtr === T.last.q && g.down < 4) { g.clock = Math.min(900, g.clock + save) - 1; g.down += 1; g.log.push({ q: g.qtr, clock: g.clock, type: 'info', side: me, text: `⏱️ ${g[me].name} spikes it to stop the clock. ${['', '1st', '2nd', '3rd', '4th'][g.down]} & ${g.togo}.` }); T.last = null; if (window.__nniRefresh) window.__nniRefresh(); } }
    bar();
  });
  document.addEventListener('click', (ev) => { // capture: mark the fake before the game's own handler snaps it
    const g = cur && cur.g, fk = ev.target.closest && ev.target.closest('.tact-fake'); if (g && g._tact && fk) g.fakeNote = +fk.dataset.fk;
  }, true);
  document.addEventListener('change', (ev) => {
    const g = cur && cur.g, T = g && g._tact; if (!T) return; const me = T.me, id = ev.target.id;
    if (id === 'tactOpk') T.opk[me] = ev.target.value; if (id === 'tactDpk') T.dpk[me] = ev.target.value; if (id === 'tactRot') T.rot[me] = ev.target.value;
    if (id === 'tactPunt') { const v = ev.target.value; g[me].stp = Object.assign({}, g[me].stp); if (v === 'auto') delete g[me].stp.punt; else g[me].stp.punt = v; }
  });
  // halftime card (Game Day mode): success rates by play type and a take-away call
  function halftimeUI() {
    const p = $('gdPanel'), g = cur && cur.g, T = g && g._tact; if (!p || !T) return; const card = p.querySelector('.gd-half'); if (!card || card.querySelector('.tact-htw')) return;
    const me = T.me, opp = other(me), best = bestOf(firstHalf(g, opp)), o = firstHalf(g, opp);
    const w = document.createElement('div'); w.className = 'tact-htw';
    w.innerHTML = `<details open><summary>📊 First half by play type</summary><div class="tact-ht2"><div><b>${esc(g[me].name)}</b>${htTable(g, me)}</div><div><b>${esc(g[opp].name)}</b>${htTable(g, opp)}</div></div></details>
      <label>🎯 Take away one of their plays</label><select id="tactTake"><option value="">None</option>${Object.keys(o).map((k) => `<option value="${k}"${k === best ? ' selected' : ''}>${esc(E.OFF_PLAYS[k].label)} (${Math.round(100 * o[k].s / o[k].n)}% success)</option>`).join('')}</select><div class="hint">Commit to stopping it: that play loses about 12% in the second half, everything else gains a little.</div>`;
    const btn = card.querySelector('[data-gdh]'); card.insertBefore(w, btn || null);
  }
  document.addEventListener('click', (ev) => {
    if (!ev.target.closest('[data-gdh]')) return; const g = cur && cur.g, T = g && g._tact; if (!T) return;
    const v = ($('tactTake') || {}).value; if (v) T.take[T.me] = v;
    const theirs = bestOf(firstHalf(g, T.me)); if (theirs) { T.take[other(T.me)] = theirs; g.log.push({ q: g.qtr, clock: g.clock, type: 'info', text: `🎯 ${g[other(T.me)].name} will sell out to stop your ${E.OFF_PLAYS[theirs].label.toLowerCase()} in the second half.` }); }
  }, true);
  // AI halftime when Game Day mode is off: both sidelines take away the other's best play
  function aiHalf(g) { const T = g._tact; if (!T || T.htDone || g.qtr < 3) return; T.htDone = true; for (const s of ['home', 'away']) if (s !== T.me && !T.take[s]) { const b = bestOf(firstHalf(g, other(s))); if (b) T.take[s] = b; } }

  // ---------- engine wiring ----------
  const prevBX = globalThis.NNIPRO_BX;
  globalThis.NNIPRO_BX = function (g, play, def) {
    let a = null; if (typeof prevBX === 'function') { try { a = prevBX(g, play, def); } catch (e) { a = null; } }
    let b = null; try { b = bx(g, play, def); } catch (e) { console.error(e); }
    if (!a) return b; if (!b) return a;
    const o = Object.assign({}, a); for (const k of ['comp', 'deep']) o[k] = (a[k] || 0) + (b[k] || 0); for (const k of ['pym', 'rym', 'bigm', 'intm', 'fum']) o[k] = (a[k] || 1) * (b[k] || 1); return o;
  };
  const baseSnap = E.snap;
  E.snap = function (g, play, defCall) {
    const T = g && g._tact; if (!T || g.over) return baseSnap.apply(this, arguments);
    const kick = play === 'field_goal' && T.fgD && g.poss !== T.me, dist = 117 - g.ball;
    let wx0, L0, touched = false;
    if (play === 'field_goal' && g.poss === T.me && dist >= 40 && ((g.qtr === 2 || g.qtr >= 4) && g.clock <= 120) && g.rng() < 0.5) { T.fgD = { ice: true }; g.log.push({ q: g.qtr, clock: g.clock, type: 'info', text: `🧊 ${g[other(T.me)].name} calls timeout to ice your kicker.` }); }
    const kickAny = play === 'field_goal' && T.fgD;
    if (kickAny && !kick && T.fgD.ice) { wx0 = g._wx; g._wx = Object.assign({}, g._wx || {}, { fg: ((g._wx && g._wx.fg) || 1) * 0.97 }); touched = true; }
    if (kick) { const f = (T.fgD.ice && dist >= 40 ? 0.97 : 1) * (T.fgD.block ? 0.965 : 1); wx0 = g._wx; g._wx = Object.assign({}, g._wx || {}, { fg: ((g._wx && g._wx.fg) || 1) * f }); touched = true; }
    if (T.silent && g.poss === T.me && T.me === 'away' && g._fx) { L0 = g._fx.loud; g._fx.loud = (L0 || 1) * 0.6; }
    let e; try { e = baseSnap.apply(this, arguments); } finally { if (touched) g._wx = wx0; if (L0 !== undefined) g._fx.loud = L0; }
    if (kick && T.fgD.block && e && /NO GOOD/.test(e.text || '') && g.rng() < 0.45) { e.text = e.text.replace('is NO GOOD.', 'is BLOCKED!'); e.blocked = 1; }
    T.fgD = null; // block / ice are armed for one snap
    try { after(g, e); aiHalf(g); } catch (err) { console.error(err); }
    return e;
  };
  window.addEventListener('nni:start', (ev) => { const d = ev.detail || {}; if (!d.g) return; attach(d.g, d.me); cur = { g: d.g, me: d.me }; requestAnimationFrame(bar); });
  window.addEventListener('nni:after', (ev) => { const d = ev.detail || {}; if (!d.g) return; if (!d.g._tact) attach(d.g, d.me); cur = { g: d.g, me: d.me }; requestAnimationFrame(() => { bar(); halftimeUI(); }); });
  if (typeof MutationObserver !== 'undefined') { let mo = null; const hook = () => { const c = $('calls'), p = $('gdPanel'); if (!mo && c) { mo = new MutationObserver(() => { fakes(); halftimeUI(); }); mo.observe(c, { childList: true }); } if (p && !p._tactObs) { p._tactObs = 1; new MutationObserver(halftimeUI).observe(p, { childList: true }); } }; document.addEventListener('DOMContentLoaded', hook); setTimeout(hook, 500); window.addEventListener('nni:start', () => setTimeout(hook, 50)); }
  return { attach, bx, after, coachOf, coachLine, rivalOf, firstHalf, bestOf };
})();
/*/TACT*/
