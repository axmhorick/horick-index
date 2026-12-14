#!/usr/bin/env python3
"""Split the public game sim so Dynasty mode loads only when it's opened (Dec 14, 2026).

The Dynasty data (/*DYN-DATA*/) and code (/*DY*/) are about 60% of sim.html. `split` moves both into sim_dyn.js and
leaves a small loader in sim.html: a stand-in Dynasty button that loads the file on first tap (or right away for
links to #dynasty), and a background prefetch a few seconds after the page settles so the tap is usually instant.
`join` puts them back, so every sim patch can keep working on one full page:

  python3 tools/split_sim.py join  sim.html sim_dyn.js     # before applying patches (no-op if already joined)
  python3 tools/split_sim.py split sim.html sim_dyn.js     # after patching, before committing

Public sim only. The private sim stays in one encrypted file (its Dynasty data includes licensed PFF grades).
"""
import hashlib, re, sys

SEP = '\n/*@@DYNSPLIT-BLOCK@@*/\n'
MARK_A, MARK_B = '<!--DYNSPLIT-->', '<!--/DYNSPLIT-->'

LOADER = r"""<script>/*DYNLOAD*/
(function () {
  const SRC = 'sim_dyn.js?v=__HASH__';
  let loading = null;
  const label = '🏆 Dynasty mode: coach a program season after season';
  function stub() {
    const setup = document.getElementById('setup'); if (!setup || document.getElementById('dynBtn')) return null;
    const b = document.createElement('button'); b.id = 'dynBtn'; b.type = 'button'; b.textContent = label;
    setup.parentNode.insertBefore(b, setup);
    b.onclick = () => go(true);
    return b;
  }
  function load() {
    if (loading) return loading;
    const s0 = document.getElementById('dynBtn'); if (s0) s0.remove();   // the Dynasty code adds the real button
    loading = new Promise((res, rej) => { const s = document.createElement('script'); s.src = SRC; s.onload = res; s.onerror = rej; document.body.appendChild(s); });
    loading.catch(() => { loading = null; const b = stub(); if (b) b.textContent = '⚠️ Dynasty mode could not load. Tap to try again.'; });
    return loading;
  }
  function go(open) {
    const b = document.getElementById('dynBtn'); if (b && open) { b.disabled = true; b.textContent = '🏆 Loading Dynasty mode…'; }
    return load().then(() => { if (open && location.hash !== '#dynasty') { const r = document.getElementById('dynBtn'); if (r) r.click(); } });
  }
  window.NNILoadDynasty = () => go(false);
  function init() {
    if (location.hash === '#dynasty') return go(false);           // the Dynasty code opens itself for #dynasty links
    stub();
    const pre = () => { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = SRC; l.as = 'script'; document.head.appendChild(l); };
    addEventListener('load', () => setTimeout(() => (window.requestIdleCallback || setTimeout)(pre), 4000));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
</script>"""

def blocks(s):
    out = {}
    for m in re.finditer(r'<script>(.*?)</script>', s, re.S):
        b = m.group(1)
        if b.startswith('/*DYN-DATA*/'): out['data'] = m
        elif b.lstrip().startswith('/*DY*/'): out['code'] = m
    return out

def split(html_p, js_p):
    s = open(html_p, encoding='utf-8').read()
    if MARK_A in s: print('already split', html_p); return
    b = blocks(s); assert 'data' in b and 'code' in b, 'Dynasty blocks not found'
    d, c = b['data'], b['code']
    assert d.end() <= c.start() and s[d.end():c.start()].strip() == '', 'Dynasty blocks must be adjacent'
    js = d.group(1) + ';' + SEP + c.group(1)
    h = hashlib.sha1(js.encode('utf-8')).hexdigest()[:10]
    s = s[:d.start()] + MARK_A + LOADER.replace('__HASH__', h) + MARK_B + s[c.end():]
    open(js_p, 'w', encoding='utf-8').write(js); open(html_p, 'w', encoding='utf-8').write(s)
    print(f'split {html_p}: page {len(s.encode()) // 1024} KB, {js_p} {len(js.encode()) // 1024} KB (v={h})')

def join(html_p, js_p):
    s = open(html_p, encoding='utf-8').read()
    if MARK_A not in s: print('already joined', html_p); return
    js = open(js_p, encoding='utf-8').read()
    data, code = js.split(SEP, 1)
    if data.endswith(';'): data = data[:-1]
    a = s.index(MARK_A); z = s.index(MARK_B, a) + len(MARK_B)
    s = s[:a] + '<script>' + data + '</script>\n<script>' + code + '</script>' + s[z:]
    open(html_p, 'w', encoding='utf-8').write(s); print(f'joined {html_p} ({len(s.encode()) // 1024} KB)')

if __name__ == '__main__':
    cmd, html_p, js_p = sys.argv[1], sys.argv[2], sys.argv[3]
    {'split': split, 'join': join}[cmd](html_p, js_p)
