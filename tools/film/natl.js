// national shares by situation → out/natl.json (goes only into the encrypted page)
const fs = require('fs'), s = fs.readFileSync('film_tpl.html', 'utf8'), cut = (a, b) => s.slice(s.indexOf(a), s.indexOf(b));
(0, eval)(cut('const SITS = [', 'const COVOPTS').replace(/^const /gm, 'var ') + cut('const RCN =', 'const NATL').replace(/^const /gm, 'var '));
const C = {}; for (const f of fs.readdirSync('out/games')) for (const P of JSON.parse(fs.readFileSync('out/games/' + f)).plays) { const o = playO(P), d = P.rp === 'P' && covX(P); for (const [k] of SITS.slice(1, 12)) if (sitOk(k, P)) { const c = (C[k] = C[k] || { O: {}, D: {} }); if (o) c.O[o] = (c.O[o] || 0) + 1; if (d) c.D[d] = (c.D[d] || 0) + 1; } }
for (const k in C) for (const x of 'OD') { const t = Object.values(C[k][x]).reduce((a, b) => a + b, 0); for (const c in C[k][x]) C[k][x][c] = +(C[k][x][c] / t).toFixed(4); }
fs.writeFileSync('out/natl.json', JSON.stringify(C)); console.log(Object.entries(C['1d'].O).sort((a, b) => b[1] - a[1]).map((x) => x.join(' ')).join(', ')); console.log(Object.entries(C['1d'].D).sort((a, b) => b[1] - a[1]).map((x) => x.join(' ')).join(', '), JSON.stringify(C).length);
