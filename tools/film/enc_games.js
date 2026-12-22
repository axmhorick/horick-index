// Encrypt Film Room game files: gzip JSON, AES-256-GCM with the private-site key (PBKDF2-SHA256 600k, shared salt).
// usage: PASS=... SALT=... node enc_games.js <indir> <outdir>
const fs = require('fs'), zlib = require('zlib'), path = require('path'), { webcrypto: c } = require('crypto');
(async () => {
  const [inp, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const base = await c.subtle.importKey('raw', new TextEncoder().encode(process.env.PASS), 'PBKDF2', false, ['deriveKey']);
  const key = await c.subtle.deriveKey({ name: 'PBKDF2', salt: Buffer.from(process.env.SALT, 'base64'), iterations: 600000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  let n = 0, bytes = 0;
  for (const f of fs.readdirSync(inp)) {
    if (!f.endsWith('.json')) continue;
    const gz = zlib.gzipSync(fs.readFileSync(path.join(inp, f)), { level: 9 });
    const iv = c.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, gz));
    const buf = Buffer.concat([Buffer.from(iv), Buffer.from(ct)]);
    fs.writeFileSync(path.join(out, f.replace('.json', '.bin')), buf); n++; bytes += buf.length;
  }
  console.log(n, 'games', (bytes / 1e6).toFixed(1) + ' MB');
})();
