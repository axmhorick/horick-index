// name the pass concept of every charted snap and the shape of every route code, with the Film Room's own code
// usage: node concepts_dump.js <plain film.html> <games dir> <out.json>   (all in a temp folder, never committed)
const fs = require('fs'), [film, dir, out] = process.argv.slice(2), F = fs.readFileSync(film, 'utf8');
const cut = (a, b) => { const i = F.indexOf(a), j = F.indexOf(b, i); if (i < 0 || j < 0) throw new Error('missing ' + a); return F.slice(i, j); };
const i = F.indexOf('function passCon(P)'), j = F.indexOf('\n}', i) + 2;
const con = F.slice(F.indexOf('const RSHORT'), j);
const code = [cut('const ROUTES = ', '\n'), cut('const ROUTE_NAME', '\nfunction covFam'), con, 'return { passCon, routeLabel, routeGeom, isBlock };'].join('\n');
const E = new Function(code)(), R = {}, C = {};
for (const f of fs.readdirSync(dir)) { const G = JSON.parse(fs.readFileSync(dir + '/' + f)); C[G.id] = G.plays.map((P) => { for (const c of Object.values(P.rt || {})) if (!R[c]) R[c] = E.isBlock(c) ? 0 : [E.routeLabel(c), ...E.routeGeom(c)]; return P.rp === 'P' ? E.passCon(P) : ''; }); }
fs.writeFileSync(out, JSON.stringify({ R, C })); console.log(Object.keys(C).length, 'games', Object.keys(R).length, 'route codes');
