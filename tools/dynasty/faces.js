  // ---- 🙂 drawn faces (Dec 9): a cartoon face for every player, drawn in SVG from a seed, so it never changes ----
  // Skin tone and hair lean on the name and where he's from: a national FBS baseline, shifted by his home state (and
  // big-city hometowns), his first name and his surname. It's a probability, not a rule: any player can get any look.
  // Real players only have a name and a school, so theirs use the name and a weaker pull from the school's state.
  const FC = (() => {
    const BASE = { b: 0.47, w: 0.41, h: 0.05, p: 0.04, a: 0.03 }; // FBS rosters, roughly
    const ST = { // multipliers [b, w, h, p, a] by home state
      FL: [1.3, 0.8, 1.6, 0.6, 0.8], GA: [1.45, 0.75, 0.6, 0.5, 0.8], AL: [1.4, 0.85, 0.4, 0.4, 0.5], MS: [1.6, 0.7, 0.3, 0.4, 0.4], LA: [1.5, 0.75, 0.5, 0.4, 0.6],
      SC: [1.4, 0.85, 0.4, 0.4, 0.5], NC: [1.2, 0.95, 0.7, 0.4, 0.8], TN: [1.1, 1.05, 0.5, 0.4, 0.6], AR: [1.1, 1.1, 0.6, 0.6, 0.5], TX: [1.05, 0.85, 2.0, 0.8, 1],
      CA: [0.85, 0.8, 2.2, 2.5, 2.5], AZ: [0.6, 1, 2.2, 1.5, 1], NM: [0.4, 0.8, 3.5, 0.6, 0.6], NV: [0.9, 0.9, 1.6, 1.5, 1.3], HI: [0.2, 0.4, 0.6, 12, 4], UT: [0.3, 1.5, 1, 6, 1],
      WA: [0.6, 1.2, 1, 2, 2], OR: [0.5, 1.4, 1, 1.5, 1.2], ID: [0.3, 1.8, 0.8, 0.5, 0.5], MT: [0.2, 2, 0.4, 0.4, 0.3], WY: [0.2, 2, 0.6, 0.3, 0.3], CO: [0.5, 1.5, 1.4, 0.6, 0.8],
      PA: [0.8, 1.35, 0.6, 0.3, 0.8], OH: [0.9, 1.25, 0.4, 0.3, 0.6], MI: [1, 1.2, 0.5, 0.3, 0.7], IN: [0.8, 1.4, 0.5, 0.3, 0.5], IL: [1.05, 1.05, 1, 0.3, 1], WI: [0.6, 1.6, 0.5, 0.3, 0.5],
      MN: [0.6, 1.6, 0.4, 0.3, 0.9], IA: [0.5, 1.7, 0.5, 0.3, 0.5], NE: [0.5, 1.7, 0.6, 0.4, 0.5], KS: [0.7, 1.4, 0.8, 0.4, 0.5], MO: [0.95, 1.25, 0.5, 0.3, 0.5], OK: [0.8, 1.3, 0.8, 0.4, 0.5],
      KY: [0.8, 1.4, 0.3, 0.2, 0.4], WV: [0.4, 1.9, 0.2, 0.2, 0.3], VA: [1.15, 1, 0.6, 0.4, 1], MD: [1.4, 0.85, 0.7, 0.3, 1], DC: [2, 0.5, 0.6, 0.3, 0.8], DE: [1.2, 1, 0.6, 0.3, 0.6],
      NJ: [1.05, 1, 1.3, 0.3, 1.5], NY: [1, 1, 1.3, 0.3, 1.5], CT: [0.9, 1.2, 1.1, 0.3, 1], MA: [0.8, 1.3, 1, 0.3, 1.2], ND: [0.3, 1.9, 0.4, 0.3, 0.3], SD: [0.3, 1.9, 0.4, 0.3, 0.3],
    };
    const METRO = /miami|fort lauderdale|atlanta|houston|new orleans|detroit|baltimore|memphis|birmingham|jacksonville|chicago|philadelphia|cleveland|st\. louis|dallas|oakland|washington|richmond|charlotte|tampa|orlando|montgomery|jackson|baton rouge|shreveport|mobile|columbia|savannah|macon|norfolk|newark|gary|flint|milwaukee|cincinnati|columbus|pittsburgh|compton|inglewood|long beach|durham|greensboro|raleigh|nashville|little rock|tallahassee|gainesville|pompano|hollywood|lauderhill|miramar|opa-locka|homestead|riviera beach|belle glade|pahokee/i;
    const FN_B = new Set('dante deandre andre darius malik jamal tyrone terrell marquis marquise demetrius quinton kendrick jaylen jalen jaylin jayden javon jamir jamari jakobe kobe tavion trevon travon devonte devonta devin deion desmond dorian darnell cedric reginald jermaine lamar lamarcus deshawn dashawn rashad rashawn shamar tremaine tre treyveon keyshawn keon kenyon khalil kareem amari ahmad ahmir zion isaiah elijah josiah jeremiah tyreek tyquan tyshawn xavier darrell dwayne cortez damarion demarcus demario jaquan jamarcus jahmir jaheim jahiem kamari kamarion kentrell kevontae ladarius marquez maurice nehemiah omarion quandre raheem rodrick shedeur shilo terrance terrence travis tydarius ty\'shun zamir zay zaire jabari javion jordyn kaden kadarius jaden nate'.split(' '));
    const FN_W = new Set('tyler cody hunter colton brady connor conner garrett logan wyatt cole jake luke blake chase tanner bryce carson cooper brody drew dalton dawson grant hayden jackson jace kyle mason owen parker ryan sawyer seth trevor tucker weston zach zachary brock bo beau clay cade caden colby colt collin dillon dylan ethan evan gavin graham griffin harrison hudson jared jesse josh joshua kade kaleb landon levi lincoln max nolan reid riley ross shane spencer travis ty wade will austin brett chad derek gage hank jack jett kellen knox maddox matt rhett ridge stetson tate thatcher toby'.split(' '));
    const SUR_H = new Set('garcia rodriguez martinez hernandez lopez gonzalez gonzales perez sanchez ramirez torres flores rivera gomez diaz cruz reyes morales ortiz gutierrez chavez ramos ruiz alvarez mendoza vasquez vazquez castillo jimenez moreno romero herrera medina aguilar vargas guerrero castro delgado salazar soto fuentes nunez rojas cortez espinoza silva sandoval contreras dominguez guzman mejia acosta navarro estrada figueroa valdez lara padilla rios campos maldonado cabrera ibarra velasquez pena trevino villarreal arroyo zamora'.split(' '));
    const SUR_A = new Set('nguyen tran pham le vu hoang kim park choi chen wang zhang liu huang yang wu lin tanaka nakamura yamamoto watanabe sato takahashi patel shah singh'.split(' '));
    const POLY = (s) => /'/.test(s) || /^(tu|fa|ma|sa|ta|fi|le|pe|va|ve|to|fo|ka|ki|lu|po|si|ti|mo|ah|au|ia|ua|io|fe)[a-z]*$/i.test(s) && s.length >= 5 && (s.match(/[aeiou]/gi) || []).length / s.length >= 0.5 && /[aeiou]$/i.test(s);
    const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
    const rngOf = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    function group(name, st, town, weak) {
      const w = Object.assign({}, BASE), K = ['b', 'w', 'h', 'p', 'a'];
      const m = ST[st]; if (m) K.forEach((k, i) => { w[k] *= weak ? Math.sqrt(m[i]) : m[i]; });
      if (town && METRO.test(town)) w.b *= 1.5;
      const parts = String(name || '').toLowerCase().replace(/ (jr\.?|sr\.?|ii|iii|iv|v)$/, '').split(/\s+/), fn = parts[0] || '', ln = parts[parts.length - 1] || '';
      const fn0 = fn.replace(/[^a-z']/g, '');
      if (FN_B.has(fn0)) w.b *= 3.5; else if (/^(de|da|ja|ke|la|tre|ta|za|qu|ty|kei|jah|ka)[a-z]+/.test(fn0) && /(quan|von|vion|rius|ious|shawn|shun|ell|aire|ari|ion|mir|kwon|darius)$/.test(fn0)) w.b *= 2.5;
      if (FN_W.has(fn0)) w.w *= 3.5;
      if (/^(jos[eé]|juan|luis|carlos|miguel|diego|alejandro|javier|jesus|angel|mateo|santiago|eduardo|fernando|ricardo|adrian|marco)$/.test(fn0)) w.h *= 4;
      if (SUR_H.has(ln)) w.h *= 12; if (SUR_A.has(ln)) w.a *= 15; if (POLY(ln) || POLY(fn0)) w.p *= 15;
      if (/^(washington|jefferson|jackson|jenkins|robinson|coleman|harris|williams|johnson|booker|banks|mosley|dorsey|freeman)$/.test(ln)) w.b *= 1.6;
      if (/(one|oni|ini|elli|etti|ucci|uzzi|ano|ino|ski|sky|wicz|berg|stein|mann|ler|zer|ner|dt|ck|hoff|baugh|ington|worth|ley)$/.test(ln) && !/^(jackson|johnson|robinson|harrison|jefferson|washington|wesley|bradley|stanley|ashley|hensley|mosley|bentley)$/.test(ln)) w.w *= 1.8;
      if (/^(schmidt|mueller|miller|yoder|kowalski|novak|olson|larson|hansen|peterson|anderson|nelson|carlson|o'\w+|mc\w+|mac\w+|\w+ski|\w+son)$/.test(ln) && !/^(jackson|johnson|robinson|harrison|jefferson|peterson)$/.test(ln)) w.w *= 1.5;
      return w;
    }
    const TONE = { b: ['#4a2f22', '#5a3a29', '#6b4430', '#7a4e34', '#8d5b3d', '#9a6646'], w: ['#f6dccb', '#f3d6c1', '#efcfb5', '#eac4a8', '#e8bf9f', '#dcb08d'], h: ['#ddb08a', '#d4a27c', '#c99570', '#b98260', '#a97352'], p: ['#c08a64', '#b98060', '#a8724e', '#9a6646'], a: ['#f0d7bd', '#efd2b2', '#e5c29e', '#d9b28c'] };
    const HAIRC = { b: ['#0d0b0a', '#141010', '#1c1512'], w: ['#2a1d15', '#3b2a1e', '#5a3d26', '#7a5634', '#a9825a', '#d0b17a', '#8c5a2b'], h: ['#0d0b0a', '#141010', '#2a1d15', '#3b2a1e'], p: ['#0d0b0a', '#141010'], a: ['#0d0b0a', '#141010', '#1c1512'] };
    const STYLE = { b: ['fade', 'fade', 'buzz', 'twists', 'locs', 'afro', 'braids', 'bald', 'fade'], w: ['short', 'short', 'crew', 'messy', 'buzz', 'side', 'mullet', 'crew'], h: ['fade', 'short', 'buzz', 'side', 'curly'], p: ['curly', 'buzz', 'long', 'fade', 'curly'], a: ['short', 'side', 'buzz', 'fade'] };
    const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16), c = (x) => Math.max(0, Math.min(255, Math.round(x * f))); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(c).map((x) => x.toString(16).padStart(2, '0')).join(''); };
    function pick(r, w) { const tot = Object.values(w).reduce((a, b) => a + b, 0); let x = r() * tot; for (const [k, v] of Object.entries(w)) { x -= v; if (x <= 0) return k; } return 'w'; }
    function look(o) { // o: { key, name, st, town, weak, cls }
      const r = rngOf(hash(o.key || o.name || 'x')), g = pick(r, group(o.name, o.st, o.town, o.weak)), L = (a) => a[Math.floor(r() * a.length)];
      return { g, skin: L(TONE[g]), hair: L(HAIRC[g]), style: L(STYLE[g]), headW: 19 + r() * 4, headH: 24 + r() * 3.5, jaw: r(), brow: r(), eye: 2.2 + r() * 0.9, nose: r(), smile: r() - 0.35,
        beard: ((bR) => bR < (g === 'a' ? 0.12 : 0.34) ? L(['stubble', 'goatee', 'beard', 'mustache', 'stubble']) : '')(r()), ears: r() }; // same draw every year: the face never changes
    }
    function svg(o, size, jersey, num) {
      const f = look(o), s = f.skin, d = shade(s, 0.82), hc = f.hair, cx = 50, cy = 47, W = f.headW, H = f.headH, top = cy - H;
      const J = /^#[0-9a-f]{6}$/i.test(jersey || '') ? jersey : '#6b7280', light = ((n) => 0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255))(parseInt(J.slice(1), 16)) > 165 ? '#111' : '#fff';
      let hair = '';
      if (f.style === 'bald') hair = '';
      else if (f.style === 'buzz') hair = `<path d="M${cx - W} ${cy - 4} Q${cx - W} ${top - 1} ${cx} ${top - 2} Q${cx + W} ${top - 1} ${cx + W} ${cy - 4} Q${cx + W - 3} ${top + 8} ${cx} ${top + 6} Q${cx - W + 3} ${top + 8} ${cx - W} ${cy - 4}Z" fill="${hc}" opacity=".55"/>`;
      else if (f.style === 'fade') hair = `<path d="M${cx - W + 1} ${cy - 6} Q${cx - W} ${top - 4} ${cx} ${top - 5} Q${cx + W} ${top - 4} ${cx + W - 1} ${cy - 6} Q${cx + W - 4} ${top + 7} ${cx} ${top + 5} Q${cx - W + 4} ${top + 7} ${cx - W + 1} ${cy - 6}Z" fill="${hc}"/><path d="M${cx - W} ${cy - 6} L${cx - W} ${cy + 2} M${cx + W} ${cy - 6} L${cx + W} ${cy + 2}" stroke="${hc}" stroke-width="2" opacity=".35"/>`;
      else if (f.style === 'afro') hair = `<ellipse cx="${cx}" cy="${top + 6}" rx="${W + 7}" ry="${H * 0.62}" fill="${hc}"/>`;
      else if (f.style === 'twists' || f.style === 'locs') { let t = `<path d="M${cx - W - 1} ${cy - 2} Q${cx - W - 2} ${top - 6} ${cx} ${top - 7} Q${cx + W + 2} ${top - 6} ${cx + W + 1} ${cy - 2} Q${cx} ${top + 4} ${cx - W - 1} ${cy - 2}Z" fill="${hc}"/>`; const n = f.style === 'locs' ? 9 : 11, len = f.style === 'locs' ? 22 : 9; for (let i = 0; i < n; i++) { const x = cx - W - 2 + (2 * W + 4) * i / (n - 1); t += `<path d="M${x.toFixed(1)} ${top + 2} q${(i % 2 ? 2 : -2)} ${len / 2} 0 ${len}" stroke="${hc}" stroke-width="${f.style === 'locs' ? 3.2 : 4}" stroke-linecap="round" fill="none"/>`; } hair = t; }
      else if (f.style === 'braids') { let t = `<path d="M${cx - W} ${cy - 4} Q${cx - W} ${top - 3} ${cx} ${top - 3} Q${cx + W} ${top - 3} ${cx + W} ${cy - 4} Q${cx} ${top + 6} ${cx - W} ${cy - 4}Z" fill="${hc}"/>`; for (let i = -3; i <= 3; i++) t += `<path d="M${cx + i * 5} ${top - 2} L${cx + i * 6.4} ${cy - 8}" stroke="${shade(hc, 1.8)}" stroke-width=".8" opacity=".6"/>`; hair = t; }
      else if (f.style === 'curly' || f.style === 'long') { let t = `<path d="M${cx - W - 2} ${cy + (f.style === 'long' ? 14 : -2)} Q${cx - W - 5} ${top - 7} ${cx} ${top - 8} Q${cx + W + 5} ${top - 7} ${cx + W + 2} ${cy + (f.style === 'long' ? 14 : -2)} L${cx + W - 1} ${cy - 6} Q${cx} ${top + 6} ${cx - W + 1} ${cy - 6}Z" fill="${hc}"/>`; for (let i = 0; i < 7; i++) t += `<circle cx="${cx - W + (2 * W) * i / 6}" cy="${top - 3 + (i % 2) * 2}" r="4" fill="${hc}"/>`; hair = t; }
      else if (f.style === 'mullet') hair = `<path d="M${cx - W - 1} ${cy + 12} Q${cx - W - 3} ${top - 5} ${cx} ${top - 6} Q${cx + W + 3} ${top - 5} ${cx + W + 1} ${cy + 12} L${cx + W - 1} ${cy - 6} Q${cx + 2} ${top + 4} ${cx - W + 1} ${cy - 6}Z" fill="${hc}"/>`;
      else if (f.style === 'side') hair = `<path d="M${cx - W - 1} ${cy - 5} Q${cx - W - 2} ${top - 6} ${cx + 4} ${top - 7} Q${cx + W + 3} ${top - 5} ${cx + W + 1} ${cy - 5} Q${cx + 6} ${top + 4} ${cx - 4} ${top + 7} Q${cx - W + 3} ${top + 6} ${cx - W - 1} ${cy - 5}Z" fill="${hc}"/>`;
      else if (f.style === 'messy') { let t = `<path d="M${cx - W - 1} ${cy - 4} Q${cx - W - 3} ${top - 6} ${cx} ${top - 7} Q${cx + W + 3} ${top - 6} ${cx + W + 1} ${cy - 4} Q${cx} ${top + 5} ${cx - W - 1} ${cy - 4}Z" fill="${hc}"/>`; for (let i = 0; i < 5; i++) t += `<ellipse cx="${cx - W + 6 + i * (2 * W - 12) / 4}" cy="${top - 4 + (i % 2) * 1.5}" rx="5" ry="3.5" fill="${hc}"/>`; hair = t; }
      else hair = `<path d="M${cx - W} ${cy - 5} Q${cx - W - 1} ${top - 4} ${cx} ${top - 5} Q${cx + W + 1} ${top - 4} ${cx + W} ${cy - 5} Q${cx} ${top + 5} ${cx - W} ${cy - 5}Z" fill="${hc}"/>`; // short / crew
      const back = f.style === 'afro' || f.style === 'locs' || f.style === 'long' || f.style === 'mullet' ? hair : '', front = back ? (f.style === 'afro' ? `<path d="M${cx - W} ${cy - 6} Q${cx} ${top + 2} ${cx + W} ${cy - 6} Q${cx + W} ${top - 2} ${cx} ${top - 3} Q${cx - W} ${top - 2} ${cx - W} ${cy - 6}Z" fill="${hc}"/>` : '') : hair;
      const ey = cy - 2, ex = W * 0.42, er = f.eye, by = ey - 5 - f.brow * 1.5, my = cy + H * 0.52, sm = f.smile * 4;
      const beard = f.beard === 'beard' ? `<path d="M${cx - W + 1} ${cy + 3} Q${cx - W + 2} ${cy + H + 3} ${cx} ${cy + H + 4} Q${cx + W - 2} ${cy + H + 3} ${cx + W - 1} ${cy + 3} Q${cx + W - 5} ${my + 6} ${cx} ${my + 5} Q${cx - W + 5} ${my + 6} ${cx - W + 1} ${cy + 3}Z" fill="${hc}" opacity=".9"/>`
        : f.beard === 'goatee' ? `<path d="M${cx - 6} ${my + 3} Q${cx} ${cy + H + 4} ${cx + 6} ${my + 3} Q${cx} ${my + 7} ${cx - 6} ${my + 3}Z" fill="${hc}"/>`
        : f.beard === 'mustache' ? `<path d="M${cx - 8} ${my - 2} Q${cx} ${my - 6} ${cx + 8} ${my - 2} Q${cx} ${my - 3} ${cx - 8} ${my - 2}Z" fill="${hc}"/>`
        : f.beard === 'stubble' ? `<path d="M${cx - W + 2} ${cy + 5} Q${cx} ${cy + H + 5} ${cx + W - 2} ${cy + 5}" fill="none" stroke="${hc}" stroke-width="5" opacity=".22"/>` : '';
      const jx = jersey === '' ? '' : `<path d="M6 100 Q10 78 32 72 L50 80 L68 72 Q90 78 94 100Z" fill="${J}"/><path d="M38 73 L50 82 L62 73" fill="none" stroke="${shade(J, 0.7)}" stroke-width="3"/>${num ? `<text x="50" y="97" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="13" fill="${light}">${String(num).slice(0, 2)}</text>` : ''}`;
      return `<svg class="fc" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${back}<rect x="${cx - 7}" y="${cy + H - 6}" width="14" height="14" fill="${d}"/>${jx}`
        + `<ellipse cx="${cx - W + 0.5}" cy="${cy}" rx="3.5" ry="5.5" fill="${d}"/><ellipse cx="${cx + W - 0.5}" cy="${cy}" rx="3.5" ry="5.5" fill="${d}"/>`
        + `<path d="M${cx - W} ${cy - 4} Q${cx - W} ${top} ${cx} ${top} Q${cx + W} ${top} ${cx + W} ${cy - 4} Q${cx + W} ${cy + H * (0.55 + f.jaw * 0.12)} ${cx} ${cy + H} Q${cx - W} ${cy + H * (0.55 + f.jaw * 0.12)} ${cx - W} ${cy - 4}Z" fill="${s}"/>`
        + front + beard
        + `<path d="M${cx - ex - 4} ${by} q4 -${1.5 + f.brow} 8 0 M${cx + ex - 4} ${by} q4 -${1.5 + f.brow} 8 0" stroke="${f.style === 'bald' && f.g === 'w' ? shade(s, 0.55) : hc}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
        + `<ellipse cx="${cx - ex}" cy="${ey}" rx="${er + 1}" ry="${er * 0.75}" fill="#fff"/><ellipse cx="${cx + ex}" cy="${ey}" rx="${er + 1}" ry="${er * 0.75}" fill="#fff"/><circle cx="${cx - ex}" cy="${ey}" r="${er * 0.6}" fill="#221a14"/><circle cx="${cx + ex}" cy="${ey}" r="${er * 0.6}" fill="#221a14"/>`
        + `<path d="M${cx - 1} ${ey + 3} Q${cx - 4 - f.nose * 2} ${cy + 9} ${cx - 3} ${cy + 10} Q${cx} ${cy + 11.5} ${cx + 3} ${cy + 10}" fill="none" stroke="${shade(s, 0.62)}" stroke-width="1.5" stroke-linecap="round"/>`
        + `<path d="M${cx - 6} ${my} Q${cx} ${my + sm} ${cx + 6} ${my}" fill="none" stroke="${shade(s, 0.5)}" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    }
    return { svg, look, group };
  })();
  function faceOf(p, size) { // the face for a player object (your roster, recruits, portal) at a given pixel size
    if (!p) return ''; const real = p.rl || p.real || (p.from && !p.town);
    const team = isMine(p) ? S.team : p.from || null, col = team && D.teams[team] ? D.teams[team].color : '#5b6472'; // recruits wear a gray high school jersey
    if (!p.fk) { p.fk = p.n + '|' + p.id; p.fst = p.hs || (real ? stOf(isMine(p) ? S.team : p.from || S.team) : ''); } // drawn once, kept for good (transfers keep their face)
    return FC.svg({ key: p.fk, name: p.n, st: p.fst, town: p.town, weak: !p.hs, cls: p.cls }, size, col || '#5b6472', isMine(p) ? p.num : '');
  }
  function facesDecorate(root) { // a small face before every player link in the dynasty screens
    (root || box).querySelectorAll('a[data-pf]').forEach((a) => { if (a.previousElementSibling && a.previousElementSibling.classList && a.previousElementSibling.classList.contains('fcw')) return; const p = findAny(+a.dataset.pf); if (!p) return; a.insertAdjacentHTML('beforebegin', `<span class="fcw">${faceOf(p, 24)}</span>`); });
  }
