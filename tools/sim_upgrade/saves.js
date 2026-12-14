/*SAVES*/
// Safer Dynasty saves (Dec 14): every save is mirrored to IndexedDB (far more room than localStorage, which tops out
// around 5 MB), the last versions of each dynasty are kept as restore points, saves can move between devices as a
// copy-and-paste code, phones get the share sheet for backup files, and the save bar nudges you to back up.
(function () {
  const N = window.NNISAVE = { ok: false };
  const mem = {}, snaps = {}, timers = {};
  let db = null;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' hr ago' : Math.round(m / 1440) + ' days ago'; };
  const store = (s, mode) => db.transaction(s, mode).objectStore(s);
  const req = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  function openDB() {
    return new Promise((res) => {
      try {
        const r = indexedDB.open('nni_saves', 1);
        r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('saves')) d.createObjectStore('saves'); if (!d.objectStoreNames.contains('snaps')) d.createObjectStore('snaps'); };
        r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null);
      } catch (e) { res(null); }
    });
  }
  N.ready = openDB().then(async (d) => {
    db = d; if (!d) return;
    try {
      await new Promise((res) => { const c = store('saves', 'readonly').openCursor(); c.onsuccess = () => { const k = c.result; if (k) { mem[k.key] = k.value.state; k.continue(); } else res(); }; c.onerror = res; });
      await new Promise((res) => { const c = store('snaps', 'readonly').openCursor(); c.onsuccess = () => { const k = c.result; if (k) { const v = k.value; (snaps[v.id] = snaps[v.id] || []).push({ key: k.key, meta: v.meta, t: v.t }); k.continue(); } else res(); }; c.onerror = res; });
      N.ok = true;
    } catch (e) { N.ok = false; }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  });
  N.get = (id) => mem[id] || null;

  // ---- write-behind mirror + restore points ----
  N.put = (id, S, meta) => {
    if (!id || !S) return false;
    mem[id] = S;
    clearTimeout(timers[id]);
    timers[id] = setTimeout(() => flush(id, meta), 700);
    return !!db;
  };
  function flush(id, meta) {
    if (!db || !mem[id]) return;
    const S = mem[id], t = Date.now();
    try { store('saves', 'readwrite').put({ state: S, meta, t }, id); } catch (e) { return; }
    const L = (snaps[id] = snaps[id] || []).sort((a, b) => a.t - b.t);
    const key = `${meta && meta.year}|${meta && meta.step}`, last = L[L.length - 1];
    if (!last || `${last.meta.year}|${last.meta.step}` !== key || t - last.t > 6 * 3600e3) {
      const k = id + ':' + t;
      try { store('snaps', 'readwrite').put({ id, meta, t, state: S }, k); L.push({ key: k, meta, t }); } catch (e) {}
      // keep the last 8 plus the newest of each earlier season (up to 10 seasons)
      const keep = new Set(L.slice(-8).map((x) => x.key)); const byYear = {};
      for (const x of L) byYear[x.meta.year] = x;
      Object.values(byYear).sort((a, b) => b.t - a.t).slice(0, 10).forEach((x) => keep.add(x.key));
      for (const x of L.filter((x) => !keep.has(x.key))) { try { store('snaps', 'readwrite').delete(x.key); } catch (e) {} }
      snaps[id] = L.filter((x) => keep.has(x.key));
    }
  }
  N.del = (id) => {
    delete mem[id]; clearTimeout(timers[id]);
    if (!db) return;
    try { store('saves', 'readwrite').delete(id); for (const x of snaps[id] || []) store('snaps', 'readwrite').delete(x.key); } catch (e) {}
    delete snaps[id];
  };
  N.snap = async (key) => { if (!db) return null; try { const v = await req(store('snaps', 'readonly').get(key)); return v && v.state; } catch (e) { return null; } };

  // ---- save codes: gzip + base64, prefixed so we know what we're reading ----
  async function gz(text) {
    if (typeof CompressionStream === 'undefined') return 'NNI0:' + btoa(unescape(encodeURIComponent(text)));
    const buf = await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
    let s = ''; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return 'NNI1:' + btoa(s);
  }
  async function ungz(code) {
    code = String(code || '').trim().replace(/\s+/g, '');
    if (code.startsWith('NNI0:')) return decodeURIComponent(escape(atob(code.slice(5))));
    if (!code.startsWith('NNI1:')) { if (code.startsWith('{')) return code; throw new Error('not a save code'); }
    const bin = atob(code.slice(5)); const b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
    return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }
  N.code = async (S) => gz(JSON.stringify({ nniDynasty: 1, saved: new Date().toISOString(), state: S }));
  N.fromCode = async (code) => { const j = JSON.parse(await ungz(code)); const st = j.state || j; if (!st || !st.team || !st.roster || !st.teams) throw new Error('bad'); return st; };
  const backedUp = () => { try { localStorage.setItem('nniLastBk', String(Date.now())); } catch (e) {} };
  N.backedUp = backedUp;

  // phones: hand the backup file to the share sheet (Save to Files, AirDrop, email) instead of a raw download
  N.share = (blob, name) => {
    backedUp();
    try {
      const touch = matchMedia('(pointer:coarse)').matches;
      if (!touch || !navigator.canShare) return false;
      const f = new File([blob], name, { type: 'application/json' });
      if (!navigator.canShare({ files: [f] })) return false;
      navigator.share({ files: [f], title: 'Dynasty backup' }).catch(() => {});
      return true;
    } catch (e) { return false; }
  };

  // the save bar under the dynasty: storage status + a backup nudge
  N.bar = (saveOk, S) => {
    let lb = 0; try { lb = +localStorage.getItem('nniLastBk') || 0; } catch (e) {}
    if (!saveOk) return '⚠️ Not saved: this device is out of storage. Delete an old dynasty or download a backup.';
    const played = S && S.career && (S.career.w + S.career.l) >= 6;
    const stale = !lb || Date.now() - lb > 14 * 864e5;
    return played && stale ? `💾 Saved on this device · <b>⚠️ ${lb ? 'Last backup ' + ago(lb) : 'No backup yet'}</b>: browsers can clear site data, so tap ⬇️ Backup now and then` : '💾 Saved on this device' + (lb ? ` · backed up ${ago(lb)}` : '');
  };

  // ---- extra buttons in the "My dynasties" menu ----
  N.wire = (box, api) => {
    box.querySelectorAll('[data-bk]').forEach((b) => {
      const id = b.dataset.bk, row = b.parentNode;
      if (row.querySelector('[data-code]')) return;
      row.insertAdjacentHTML('beforeend', `<button class="btn" data-code="${esc(id)}">📋 Save code</button>` + ((snaps[id] || []).length > 1 ? `<button class="btn" data-hist="${esc(id)}">🕘 Earlier</button>` : ''));
    });
    const file = box.querySelector('#dynFile'); const lab = file && file.closest('label');
    if (lab && !box.querySelector('#dynPaste')) {
      lab.insertAdjacentHTML('afterend', `<button class="btn" id="dynPaste" style="display:block;width:100%;margin-top:6px">📥 Paste a save code</button><div id="dynPasteBox" class="gm hidden" style="margin-top:6px"><p class="hint" style="margin-top:0">Paste the code from <b>📋 Save code</b> on your other device.</p><textarea id="dynPasteTx" rows="4" style="width:100%;box-sizing:border-box;font-size:12px" placeholder="NNI1:…"></textarea><div class="row3" style="margin-top:6px"><button class="btn primary" id="dynPasteGo">Load it</button><button class="btn" id="dynPasteX">Cancel</button></div></div><p class="hint" id="dynStore" style="margin-top:8px"></p>`);
    }
    const $ = (s) => box.querySelector(s);
    if ($('#dynPaste')) {
      $('#dynPaste').onclick = () => { $('#dynPasteBox').classList.remove('hidden'); $('#dynPasteTx').focus(); };
      $('#dynPasteX').onclick = () => $('#dynPasteBox').classList.add('hidden');
      $('#dynPasteGo').onclick = async () => { try { api.imp(await N.fromCode($('#dynPasteTx').value)); } catch (e) { api.msg('That isn\'t a dynasty save code. Copy the whole code, starting with NNI1:'); } };
    }
    box.querySelectorAll('[data-code]').forEach((b) => b.onclick = async () => {
      const st = api.get(b.dataset.code); if (!st) return;
      const p = N.code(st); let copied = false;
      try { if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) { await navigator.clipboard.write([new ClipboardItem({ 'text/plain': p.then((c) => new Blob([c], { type: 'text/plain' })) })]); copied = true; } } catch (e) {}
      const c = await p;
      if (!copied) { try { await navigator.clipboard.writeText(c); copied = true; } catch (e) {} }
      backedUp();
      const old = b.parentNode.parentNode.querySelector('.code-out'); if (old) old.remove();
      b.parentNode.insertAdjacentHTML('afterend', `<div class="code-out" style="margin-top:6px"><p class="hint" style="margin:0 0 4px">${copied ? '✅ Copied.' : 'Copy this code.'} On your other device: Dynasty → 📁 My dynasties → 📥 Paste a save code. (${Math.round(c.length / 1024)} KB)</p><textarea readonly rows="3" style="width:100%;box-sizing:border-box;font-size:11px">${esc(c)}</textarea></div>`);
      const ta = b.parentNode.parentNode.querySelector('.code-out textarea'); if (ta && !copied) { ta.focus(); ta.select(); }
    });
    box.querySelectorAll('[data-hist]').forEach((b) => b.onclick = () => {
      const id = b.dataset.hist, host = b.parentNode.parentNode, old = host.querySelector('.hist-out');
      if (old) { old.remove(); return; }
      const L = (snaps[id] || []).slice().sort((x, y) => y.t - x.t);
      host.insertAdjacentHTML('beforeend', `<div class="hist-out" style="margin-top:6px"><p class="hint" style="margin:0 0 4px">Restore points are kept automatically. Restoring makes a copy; your current save stays.</p>${L.map((x) => `<div style="display:flex;gap:8px;align-items:center;margin:4px 0"><span class="hint" style="flex:1">${esc(x.meta.year)} · ${esc(x.meta.step || '')}${x.meta.rec ? ' · ' + esc(x.meta.rec) : ''} · ${ago(x.t)}</span><button class="btn" data-snap="${esc(x.key)}">Restore</button></div>`).join('')}</div>`);
      host.querySelectorAll('[data-snap]').forEach((s) => s.onclick = async () => { const st = await N.snap(s.dataset.snap); if (st) api.imp(st); else api.msg('That restore point could not be read.'); });
    });
    const out = $('#dynStore');
    if (out && navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then((e) => { out.textContent = `Storage used on this device: ${(e.usage / 1e6).toFixed(1)} MB${N.ok ? ' · restore points on' : ''}.`; }).catch(() => {});
  };
})();
/*/SAVES*/
