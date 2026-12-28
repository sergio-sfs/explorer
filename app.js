'use strict';
const VERSION = '3.18', VERSION_DATE = '28/12/2026'; // aggiornare a ogni nuova versione
const HOMEAPP = !!document.querySelector('meta[name=explorer-home]'); // versione indipendente per la schermata Home
const VTEXT = `Explorer versione ${VERSION} del ${VERSION_DATE}`;
/* ---------- utilità ---------- */
const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null)); return e; };
const PATHS = {
  dir: 'M3 6h6l2 2h10v11H3z', file: 'M6 3h8l4 4v14H6zM14 3v4h4', doc: 'M6 3h8l4 4v14H6zM9 11h6M9 14h6M9 17h4', sheet: 'M4 4h16v16H4zM4 10h16M4 15h16M10 4v16',
  pdf: 'M6 3h8l4 4v14H6zM9 17c4-2 5-6 3-7s-2 5 4 5', img: 'M3 5h18v14H3zM3 16l5-5 5 5 3-3 5 4M16 9h.01', av: 'M4 5h16v14H4zM10 9l5 3-5 3z',
  copy: 'M8 8h12v13H8zM16 8V3H4v13h4',
  up: 'M12 19V5M6 11l6-6 6 6', re: 'M20 11a8 8 0 1 0-2 6M20 5v6h-6', plus: 'M12 5v14M5 12h14', find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5', cmp: 'M4 4h6v16H4zM14 4h6v16h-6z', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', x: 'M6 6l12 12M18 6L6 18', more: 'M5 12h.01M12 12h.01M19 12h.01', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l-3 2', people: 'M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 19c0-4 12-4 12 0zM16 6a3 3 0 0 1 0 5M18 19h3c0-2-1-3-3-4', star: 'M12 3l3 6 6 1-4.500 4 1 6-5.500-3-5.500 3 1-6L3 10l6-1z', phone: 'M7 2h10v20H7zM11 19h2', pcs: 'M3 4h18v12H3zM8 20h8M12 16v4', cloud: 'M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9a4.500 4.500 0 0 0 1 9z'
};
const icon = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', PATHS[n]); s.append(p); return s; };
const ext = n => (/\.([^./\\]+)$/.exec(n) || [, ''])[1].toLowerCase();
const fmtSize = n => n == null ? '' : n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(0) + ' KB' : n < 1073741824 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : (n / 1073741824).toFixed(1).replace('.', ',') + ' GB';
const fmtDate = t => t ? new Date(t).toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '';
const MB = 1048576, MAX_READ = 150 * MB;
const G = 'application/vnd.google-apps.', OX = 'application/vnd.openxmlformats-officedocument.';
const NATIVE = { [G + 'document']: ['docx', OX + 'wordprocessingml.document'], [G + 'spreadsheet']: ['xlsx', OX + 'spreadsheetml.sheet'], [G + 'presentation']: ['pdf', 'application/pdf'], [G + 'drawing']: ['png', 'image/png'] };
const MIME = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', heic: 'image/heic', bmp: 'image/bmp', mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', txt: 'text/plain', csv: 'text/csv', md: 'text/markdown', json: 'application/json', html: 'text/html', docx: OX + 'wordprocessingml.document', xlsx: OX + 'spreadsheetml.sheet', pptx: OX + 'presentationml.presentation', zip: 'application/zip' };
const kind = it => {
  if (it.dir) return 'dir';
  const m = it.mime || '', x = ext(it.name);
  if (m === G + 'document' || ['doc', 'docx', 'odt', 'rtf', 'txt', 'md'].includes(x)) return 'doc';
  if (m === G + 'spreadsheet' || ['xls', 'xlsx', 'xlsm', 'ods', 'csv'].includes(x)) return 'sheet';
  if (m === 'application/pdf' || x === 'pdf') return 'pdf';
  if (m.startsWith('image/') || (MIME[x] || '').startsWith('image/')) return 'img';
  if (/^(audio|video)\//.test(m || MIME[x] || '')) return 'av';
  return 'file';
};
let toastT; const toast = (t, ms = 5000) => { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toastT); if (ms) toastT = setTimeout(() => e.hidden = true, ms); };
function ask({ title, text = '', input, ok = 'OK', chips = [], only = false, choice = false }) {
  const d = $('#ask'), i = d.querySelector('input'), [no, yes] = d.querySelectorAll('.ab button'), cs = d.querySelector('.ac');
  cs.hidden = !chips.length; cs.replaceChildren(...chips.map(c => el('button', { type: 'button', textContent: c, onclick: () => { i.value = c; d.close('ok'); } })));
  d.querySelector('h2').textContent = title; d.querySelector('p').textContent = text; d.querySelector('p').hidden = !text;
  i.hidden = input == null || only || choice; yes.hidden = only || choice; no.textContent = only ? 'Chiudi' : 'Annulla'; i.value = input ?? ''; yes.textContent = ok; d.returnValue = '';
  d.showModal(); if (chips.length) { d.tabIndex = -1; d.focus(); } else if (input != null) { i.focus(); const dot = input.lastIndexOf('.'); i.setSelectionRange(0, dot > 0 ? dot : input.length); }
  no.onclick = () => d.close('');
  return new Promise(r => d.onclose = () => r(d.returnValue === 'ok' ? (input == null ? true : i.value.trim()) : null));
}
const ERR = {
  consent_required: 'Serve il tuo consenso per usare Google Drive in questa pagina.', needs_reauth: "L'accesso a Google Drive è scaduto: ricollegalo nelle impostazioni di Claude, sezione Connettori.",
  server_not_connected: 'Google Drive non è collegato: attivalo nelle impostazioni di Claude, sezione Connettori.', response_too_large: 'File troppo grande per essere letto qui: aprilo in Drive.',
  rate_limited: 'Troppe richieste a Drive: riprova tra poco.', blocked_by_policy: 'Operazione non permessa dalle impostazioni del connettore.', EPERM: 'Accesso negato dal sistema.', EACCES: 'Accesso negato dal sistema.', ENOENT: 'Non esiste più.', EFBIG: 'File troppo grande.', EXDEV: 'Sono dischi diversi: usa Copia.'
};
Object.assign(ERR, { not_in_manifest: 'Google Drive non è stato consentito per questa pagina: ricaricala e scegli Consenti.', not_granted: 'Google Drive non è stato consentito per questa pagina: ricaricala e scegli Consenti.', approval_required: 'Claude chiede il tuo permesso per leggere Google Drive: tocca Riprova e poi Consenti.', selection_required: 'Hai più connettori Google Drive: tocca Riprova e scegline uno.', capability_disabled: 'Google Drive non funziona in questa vista: apri la pagina su claude.ai nel browser.', server_unavailable: 'Google Drive non risponde: riprova tra poco.' });
const errText = e => e?.said ? e.message : ERR[e?.code] || ERR[/^([A-Z]+):/.exec(e?.message || '')?.[1]] || e?.message || 'Errore sconosciuto';
const libs = {};
const lib = (url, name) => libs[url] ??= new Promise((ok, no) => document.head.append(el('script', { src: (HOMEAPP ? 'lib/' : 'https://cdn.jsdelivr.net/npm/') + url, onload: () => ok(window[name]), onerror: () => { delete libs[url]; no(new Error('Componente non caricato: controlla la connessione.')); } })));
async function pdfDoc(bytes) { const p = await lib('pdfjs-dist@3.11.174/build/pdf.min.js', 'pdfjsLib'); p.GlobalWorkerOptions.workerSrc = (HOMEAPP ? 'lib/' : 'https://cdn.jsdelivr.net/npm/') + 'pdfjs-dist@3.11.174/build/pdf.worker.min.js'; return p.getDocument({ data: bytes.slice(), isEvalSupported: false }).promise; }
const XLSX_ = () => lib('xlsx@0.18.5/dist/xlsx.full.min.js', 'XLSX');
const mammoth_ = () => lib('mammoth@1.8.0/mammoth.browser.min.js', 'mammoth');
/* nomi: maiuscole e accenti non contano; con * e ? il modello vale per tutto il nome, come in Windows */
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const isWild = t => /[*?]/.test(t);
function wildcard(t) {
  const parts = fold(t.trim()).split(/\*+/).map(x => [...x]), last = parts.length - 1; // confronto a pezzi: resta veloce anche con molti *
  return name => {
    const n = [...fold(name)], at = (part, i) => part.every((c, k) => c === '?' ? i + k < n.length : n[i + k] === c);
    if (!last) return n.length === parts[0].length && at(parts[0], 0);
    const end = n.length - parts[last].length; let i = parts[0].length; if (end < i || !at(parts[0], 0) || !at(parts[last], end)) return false;
    for (const part of parts.slice(1, last)) { while (i + part.length <= end && !at(part, i)) i++; if (i + part.length > end) return false; i += part.length; }
    return true;
  };
}
const b64bytes = s => { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '')), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const toB64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
async function pool(list, n, fn) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) { const k = i++; await fn(list[k], k); } })); }

/* ---------- Google Drive ---------- */
const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
let mcp, desktop, downloads, fileArgs = false;
/* accesso diretto a Google (solo versione per la schermata Home): i dati passano solo tra questo dispositivo e Google */
const GKEY = 'explorer.google', GSCOPE = 'https://www.googleapis.com/auth/drive', GBACK = new URL('./', location.href).href;
let gauth = {}; if (HOMEAPP) try { gauth = JSON.parse(localStorage.getItem(GKEY)) || {}; } catch { }
const gsave = o => { Object.assign(gauth, o); for (const k in gauth) if (gauth[k] == null) delete gauth[k]; localStorage.setItem(GKEY, JSON.stringify(gauth)); };
const gfail = (code, text) => Object.assign(new Error(text), { code });
const driveRW = () => !HOMEAPP || (gauth.scope || '').split(' ').includes(GSCOPE); // chi ha collegato Drive con la 3.6 resta in sola lettura finché non accede di nuovo
const b64url = u => toB64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const rnd = () => b64url(crypto.getRandomValues(new Uint8Array(32)));
const net = (u, o) => fetch(u, o).catch(() => { throw gfail('g_net', 'Google Drive non è raggiungibile: controlla la connessione.'); });
async function glogin() {
  const verifier = rnd(), state = rnd(), challenge = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
  gsave({ wait: { verifier, state, at: Date.now() } });
  location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: gauth.id, redirect_uri: GBACK, response_type: 'code', scope: GSCOPE, state, code_challenge: challenge, code_challenge_method: 'S256', access_type: 'offline', prompt: 'consent' });
}
async function gtoken(body) {
  const r = await net('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id: gauth.id, client_secret: gauth.secret, ...body }) }), j = await r.json().catch(() => ({}));
  if (!r.ok) { if (j.error === 'invalid_grant' && body.grant_type === 'refresh_token') { gsave({ refresh: null, access: null }); throw gfail('g_login', 'Accesso a Google scaduto.'); } throw gfail(j.error || 'g_' + r.status, { invalid_client: 'Google non riconosce ID client o segreto: controlla di averli copiati per intero.', invalid_grant: 'Il codice di accesso è scaduto: tocca di nuovo Accedi con Google.' }[j.error] || j.error_description || 'Google ha rifiutato l\'accesso.'); }
  gsave({ access: j.access_token, exp: Date.now() + (j.expires_in - 60) * 1000, ...(j.refresh_token ? { refresh: j.refresh_token, scope: j.scope || '' } : {}) });
}
async function gfinish(code, state) {
  if (!gauth.wait || gauth.wait.state !== state) throw gfail('g_state', 'Questo codice non corrisponde all\'ultimo accesso: tocca di nuovo Accedi con Google.');
  await gtoken({ grant_type: 'authorization_code', code, redirect_uri: GBACK, code_verifier: gauth.wait.verifier }); gsave({ wait: null });
  if (!gauth.refresh) throw gfail('g_login', 'Google non ha concesso un accesso duraturo: riprova.');
}
let grenew = null;
async function gfetch(path, params, opt = {}, again) {
  if (!gauth.refresh) throw gfail('g_login', 'Google Drive non è collegato.');
  if (!gauth.access || Date.now() > gauth.exp) await (grenew ??= gtoken({ grant_type: 'refresh_token', refresh_token: gauth.refresh }).finally(() => grenew = null));
  const r = await net(`https://www.googleapis.com/${opt.upload ? 'upload/' : ''}drive/v3/files` + path + '?' + new URLSearchParams({ supportsAllDrives: true, ...params }), { method: opt.method || 'GET', body: opt.body, headers: { Authorization: 'Bearer ' + gauth.access, ...opt.headers } });
  if (r.ok) return r;
  if (r.status === 401 && !again) { gsave({ access: null }); return gfetch(path, params, opt, true); }
  const e = (await r.json().catch(() => ({}))).error, why = e?.errors?.[0]?.reason || '';
  if (/accessNotConfigured|SERVICE_DISABLED/.test(why + JSON.stringify(e?.details || ''))) throw gfail('g_api', 'L\'API Google Drive non è attiva.');
  if (/^(insufficientPermissions|insufficientScopes)$/.test(why)) throw gfail('g_login', 'Manca il permesso di usare Google Drive: accedi di nuovo e lascia la spunta.');
  throw gfail(why || 'g_' + r.status, { exportSizeLimitExceeded: 'File Google troppo grande per essere letto qui: aprilo in Drive.', notFound: 'Non esiste più o non è condiviso con te.', insufficientFilePermissions: 'Il proprietario non ti permette di modificarlo.', storageQuotaExceeded: 'Lo spazio su Google Drive è finito.' }[why] || (/ateLimit/.test(why) ? ERR.rate_limited : e?.message || 'Google Drive non risponde: riprova tra poco.'));
}
const GF = 'id,name,mimeType,size,modifiedTime,viewedByMeTime,webViewLink,parents,capabilities(canEdit,canTrash,canMoveItemWithinDrive),shortcutDetails(targetId,targetMimeType)';
const gmap = f => ({ id: f.shortcutDetails?.targetId || f.id, title: f.name, mimeType: f.shortcutDetails?.targetMimeType || f.mimeType, fileSize: f.size, modifiedTime: f.modifiedTime, viewedByMeTime: f.viewedByMeTime, viewUrl: f.webViewLink, parentId: f.parents?.[0], capabilities: f.shortcutDetails ? { canEdit: false, canTrash: false, canMoveItemWithinDrive: false } : f.capabilities }); // un collegamento porta l'id dell'originale: niente modifiche da lì
async function gcall(tool, i) {
  if (tool === 'search_files') { const j = await (await gfetch('', { q: `(${i.query}) and trashed = false`, pageSize: i.pageSize, fields: `nextPageToken,files(${GF})`, includeItemsFromAllDrives: true, ...(i.orderBy && { orderBy: i.orderBy }), ...(i.pageToken && { pageToken: i.pageToken }) })).json(); return { payload: { files: j.files.map(gmap), nextPageToken: j.nextPageToken } }; }
  if (tool === 'get_file_metadata') return { payload: gmap(await (await gfetch('/' + encodeURIComponent(i.fileId), { fields: GF })).json()) };
  if (!driveRW()) throw new Error('Prima tocca “…” e “Attiva modifiche su Drive”.');
  const send = async (path, method, body, params = {}) => ({ payload: gmap(await (await gfetch(path, { fields: GF, ...params }, { method, body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } })).json()) }), id = '/' + encodeURIComponent(i.fileId);
  if (tool === 'create_file') return send('', 'POST', { name: i.title, mimeType: i.contentMimeType, parents: [i.parentId] });
  if (tool === 'copy_file') return send(id + '/copy', 'POST', { name: i.title, parents: [i.parentId] });
  if (tool === 'trash_file') return send(id, 'PATCH', { trashed: true });
  if (tool === 'update_file') {
    const move = {}; if (i.parentId) { gparents.clear(); const old = (await (await gfetch(id, { fields: 'parents' })).json()).parents || []; move.addParents = i.parentId; if (old.length) move.removeParents = old.join(','); }
    return send(id, 'PATCH', i.title ? { name: i.title } : {}, move);
  }
  throw new Error('Operazione non prevista.');
}
async function gupload(parent, name, bytes, type) {
  if (!driveRW()) throw new Error('Prima tocca “…” e “Attiva modifiche su Drive”.');
  const meta = JSON.stringify({ name, mimeType: type, parents: [parent] });
  if (bytes.length <= 5 * MB) { const b = 'explorer' + rnd(); await gfetch('', { uploadType: 'multipart', fields: 'id' }, { upload: true, method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body: new Blob([`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${b}\r\nContent-Type: ${type}\r\n\r\n`, bytes, `\r\n--${b}--`]) }); return; }
  const to = (await gfetch('', { uploadType: 'resumable', fields: 'id' }, { upload: true, method: 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': type }, body: meta })).headers.get('Location');
  if (!to?.startsWith('https://www.googleapis.com/')) throw new Error('Google non ha accettato il caricamento.');
  const r = await net(to, { method: 'PUT', headers: { 'Content-Type': type }, body: new Blob([bytes]) }); if (!r.ok) throw new Error('Caricamento non riuscito: riprova.');
}
const gparents = new Map(); // per cercare dentro una sola cartella
async function ginside(f, folder) { let id = f.parent; for (let i = 0; id && i < 30; i++) { if (id === folder) return true; if (!gparents.has(id)) gparents.set(id, gcall('get_file_metadata', { fileId: id }).then(r => r.payload.parentId, () => null)); id = await gparents.get(id); } return false; }
const QNAME = HOMEAPP ? 'name' : 'title', QIN = id => HOMEAPP ? `'${q(id)}' in parents` : `parentId = '${q(id)}'`;
const DRIVE = 'Google Drive', SHORT = 'application/vnd.google-apps.shortcut';
const driveOn = () => HOMEAPP ? !!gauth.refresh : !!mcp;
const call = async (tool, input, opt) => { if (HOMEAPP) return gcall(tool, input); if (!mcp) throw new Error('Google Drive non è disponibile in questa vista.'); return mcp.callTool(DRIVE, tool, input, opt); };
const fromDrive = f => ({ src: 'drive', id: f.id, name: f.title || '(senza nome)', dir: f.mimeType === G + 'folder', mime: f.mimeType, native: (f.mimeType || '').startsWith(G), size: (f.mimeType || '').startsWith(G) || f.fileSize == null ? null : +f.fileSize, mtime: Date.parse(f.modifiedTime) || 0, viewed: Date.parse(f.viewedByMeTime) || 0, url: f.viewUrl, caps: f.capabilities || {}, parent: f.parentId });
const q = s => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
async function driveQuery(query, { orderBy, max = 1000, onPage, stop, pageSize = 100 } = {}) {
  const out = new Map(); let pageToken;
  do {
    const input = { query, pageSize, excludeContentSnippets: true }; if (orderBy) input.orderBy = orderBy; if (pageToken) input.pageToken = pageToken;
    const r = (await call('search_files', input, { cache: false })).payload || {};
    const page = (r.files || []).map(fromDrive).filter(f => !out.has(f.id)); page.forEach(f => out.set(f.id, f)); await onPage?.(page); pageToken = r.nextPageToken;
  } while (pageToken && out.size < max && !stop?.());
  const a = [...out.values()]; a.partial = !!pageToken; return a;
}
const VIRT = { root: 'Il mio Drive', '@shared': 'Condivisi con me', '@star': 'Speciali', '@recent': 'Recenti' };
const drive = {
  writable: id => id[0] !== '@' && driveRW(),
  list: id => id === '@shared' ? driveQuery('sharedWithMe = true') : id === '@star' ? driveQuery('starred = true') : id === '@recent' ? driveQuery(`mimeType != '${G}folder'`, { orderBy: 'viewedByMeTime desc', max: 100 }) : driveQuery(QIN(id)),
  async read(it) {
    const nat = NATIVE[it.mime];
    if (it.native && !nat) throw new Error('Questo tipo di file Google si apre solo in Drive.');
    if (it.size > MAX_READ) throw new Error('File troppo grande.');
    if (HOMEAPP) { const r = nat ? await gfetch(`/${encodeURIComponent(it.id)}/export`, { mimeType: nat[1] }) : await gfetch('/' + encodeURIComponent(it.id), { alt: 'media' }); return { bytes: new Uint8Array(await r.arrayBuffer()), name: nat && ext(it.name) !== nat[0] ? it.name + '.' + nat[0] : it.name, mime: nat ? nat[1] : it.mime }; }
    const r = await call('download_file_content', nat ? { fileId: it.id, exportMimeType: nat[1] } : { fileId: it.id }, { cache: false });
    const blob = (r.content || []).map(c => c.resource?.blob || (c.type === 'image' && c.data)).find(Boolean);
    const p = r.payload, s = blob || p?.content || p?.base64Content || p?.data;
    if (typeof s !== 'string') { if (it.size === 0) return { bytes: new Uint8Array(), name: it.name, mime: it.mime }; throw new Error('Drive non ha restituito il contenuto del file.'); }
    let bytes; try { bytes = b64bytes(s); } catch { throw new Error('Drive non ha restituito il contenuto del file.'); }
    return { bytes, name: nat && ext(it.name) !== nat[0] ? it.name + '.' + nat[0] : it.name, mime: nat ? nat[1] : it.mime };
  },
  async mkdir(p, name) { return fromDrive((await call('create_file', { title: name, contentMimeType: G + 'folder', parentId: p })).payload); },
  async write(p, name, bytes, mime) {
    const type = mime || MIME[ext(name)] || 'application/octet-stream', input = { title: name, contentMimeType: type, parentId: p, disableConversionToGoogleType: true }; if (HOMEAPP) return gupload(p, name, bytes, type);
    if (!bytes.length) input.textContent = '';
    else if (bytes.length < 700000) input.base64Content = toB64(bytes);
    else if (!fileArgs) throw new Error('Qui si possono caricare su Drive solo file fino a 700 KB.');
    else if (bytes.length > 16 * MB) throw new Error('Su Drive si possono caricare file fino a 16 MB.');
    else input.base64Content = { $file: { data: new Blob([bytes], { type }), name, type } };
    await call('create_file', input);
  },
  copy: (it, p, name) => call('copy_file', { fileId: it.id, parentId: p, title: name }),
  rename: (it, name) => call('update_file', { fileId: it.id, title: name }),
  move: (it, p, name) => call('update_file', name === it.name ? { fileId: it.id, parentId: p } : { fileId: it.id, parentId: p, title: name }),
  trash: it => call('trash_file', { fileId: it.id }),
  can: (it, op) => !driveRW() ? false : op === 'trash' ? it.caps.canTrash !== false : op === 'move' ? it.caps.canMoveItemWithinDrive !== false : it.caps.canEdit !== false,
  async locate(it) {
    const path = []; let id = it.parent;
    for (let i = 0; id && i < 30; i++) { let f; try { f = (await call('get_file_metadata', { fileId: id, excludeContentSnippets: true })).payload; } catch { break; } f = f?.file || f; if (!f?.id) break; if (!f.parentId) { path.unshift(/^0A/.test(f.id) ? { id: 'root', name: VIRT.root } : { id: f.id, name: f.title }); break; } path.unshift({ id: f.id, name: f.title }); id = f.parentId; }
    if (path[0] && path[0].id !== 'root') path.unshift({ id: '@shared', name: VIRT['@shared'] });
    return path.length ? path : [{ id: 'root', name: VIRT.root }];
  }
};

/* ---------- OneDrive (solo versione Claude): passa dal connettore Microsoft 365 dell'utente ---------- */
const M365 = 'Microsoft 365', ONEROOT = { id: 'root', name: 'OneDrive' };
const oneOn = () => !HOMEAPP;
const oneUp = new Map(); // cartella che contiene ogni elemento già visto: l'elenco non la ripete
let oneDrive = null;
const texts = r => (r.content || []).filter(c => c.type === 'text').map(c => c.text || '');
const texts1 = r => { const t = texts(r); return t.length ? t : typeof r.payload === 'string' ? [r.payload] : r.payload ? [JSON.stringify(r.payload)] : []; };
function oneErr(e) {
  const c = e?.code, m = String(e?.message || ''), of = t => t.replace(/Google Drive|Drive/g, 'OneDrive');
  const t = c === 'needs_reauth' || c === 'server_not_connected' ? 'OneDrive non è collegato: nelle impostazioni di Claude, sezione Connettori, collega “Microsoft 365” con il tuo account personale.' : ERR[c] ? of(ERR[c])
    : /already ?exists|nameAlreadyExists|conflict/i.test(m) ? 'Esiste già un elemento con questo nome.' : /not ?found|404/i.test(m) ? 'Non esiste più su OneDrive.' : /quota/i.test(m) ? 'Lo spazio su OneDrive è finito.' : /throttl|too many|rate|429/i.test(m) ? 'Troppe richieste a OneDrive: riprova tra poco.' : m ? 'OneDrive ha risposto: ' + m.slice(0, 200) : 'OneDrive non risponde: riprova tra poco.';
  return Object.assign(new Error(t), { code: c, said: true });
}
async function mcall(tool, input) {
  await ready.mcp; if (!mcp) throw oneErr({ code: 'capability_disabled' });
  try { return await mcp.callTool(M365, tool, input, { cache: false }); } catch (e) { throw oneErr(e); }
}
const oneId = () => oneDrive ??= mcall('read_resource', { uri: 'drive:///users/me' }).then(r => { const m = /file:\/\/\/([^/\s"]+)\//.exec(texts1(r).join('\n')); if (!m) throw oneErr({ message: 'nessun OneDrive trovato per questo account' }); return m[1]; }).catch(e => { oneDrive = null; throw e; });
const oneUri = async id => `file:///${await oneId()}/${id === 'root' ? '' : id}`;
const oneItem = (id, name, dir, size, up, o = {}) => { if (up) oneUp.set(id, up); if (dir) one.names.set(id, name); return { src: 'one', id, name, dir, size, mtime: 0, mime: dir ? '' : MIME[ext(name)] || '', caps: {}, ...o }; };
const ONELINE = /^(.*) \((folder|file)(?:, (\d+) bytes)?\) file:\/\/\/([^/\s]+)\/(\S+)$/;
async function oneHits(tool, input, { stop, max = 300, limit = 50, onPage } = {}) { // ricerca di Microsoft: un risultato per blocco di testo
  let offset = 0, got = 0;
  for (; ;) {
    let next = null, page = [];
    for (const t of texts1(await mcall(tool, { ...input, limit, offset }))) { let j; try { j = JSON.parse(t); } catch { continue; } if (j.id && j.name) page.push(oneItem(j.id, j.name, tool === 'sharepoint_folder_search', j.size ?? null, null, { mtime: Date.parse(j.lastModifiedDateTime) || 0, url: j.webUrl, fp: j.folderPath || '' })); else if (j.nextOffset != null) next = j.nextOffset; }
    got += page.length; onPage(page); if (next == null || next <= offset || stop?.()) return false; if (got >= max || next > 1000) return true; offset = next;
  }
}
const one = {
  writable: () => true, can: () => true,
  async list(id) {
    const uri = await oneUri(id), drive = await oneId(), out = [];
    for (let page = 1; page <= 100; page++) {
      const lines = texts1(await mcall('read_resource', page > 1 ? { uri, startPage: page } : { uri })).flatMap(t => t.split('\n')); let more = false;
      for (const l of lines) { const m = ONELINE.exec(l); if (m) out.push(oneItem(m[5], m[1], m[2] === 'folder', m[3] == null || (m[2] === 'folder' && m[3] === '0') ? null : +m[3], id, { url: `https://onedrive.live.com/?cid=${encodeURIComponent(drive)}&id=${encodeURIComponent(m[5])}` })); else if (/^Note:.*startPage/.test(l)) more = true; }
      if (!more) return out;
    }
    out.partial = true; return out;
  },
  /* soft: se il file originale non arriva va bene anche il solo testo (per vedere e confrontare, mai per copiare) */
  async read(it, soft) {
    if (it.size > MAX_READ) throw new Error('File troppo grande.');
    const uri = await oneUri(it.id); let err = null;
    try { const b = ((await mcall('read_resource', { uri: uri + '?as=bytes' })).content || []).map(c => c.resource?.blob).find(x => typeof x === 'string'); if (b != null && (b || !it.size)) return { bytes: b64bytes(b), name: it.name, mime: it.mime }; } catch (e) { err = e; if (/^(needs_reauth|server_not_connected|not_in_manifest|not_granted|approval_required|rate_limited|capability_disabled)$/.test(e.code)) throw e; }
    const no = () => err?.code === 'response_too_large' ? new Error('File troppo grande per passare da Claude: usa “Apri in OneDrive”.') : new Error('OneDrive non ha restituito il file originale: usa “Apri in OneDrive”.');
    if (!soft || kind(it) === 'av') throw no();
    const r = await mcall('read_resource', { uri }), im = (r.content || []).find(c => c.type === 'image' && c.data);
    if (im) return { bytes: b64bytes(im.data), name: it.name, mime: im.mimeType || it.mime, only: 'Anteprima di OneDrive: può essere più piccola dell\'originale.' };
    if (kind(it) === 'img') throw no();
    let t = '', from = 1, x = r, part = false;
    for (let i = 0; ; i++) { const s = texts1(x).join('\n'), next = +(/startPage=(\d+)[^\n]*$/.exec(s.trimEnd())?.[1] || 0); t += s + '\n'; if (next <= from) break; if (i >= 9) { part = true; break; } from = next; x = await mcall('read_resource', { uri, startPage: next }); }
    if (!t.trim()) throw no();
    return { bytes: new TextEncoder().encode(t), name: it.name + '.txt', mime: 'text/plain', only: 'OneDrive ha dato solo il testo di questo file' + (part ? ', e solo la prima parte' : '') + '. Per vederlo com\'è usa “Apri in OneDrive”.' };
  },
  async mkdir(p, name) {
    const r = await mcall('sharepoint_create_folder', { driveId: await oneId(), name, conflictBehavior: 'fail', ...(p !== 'root' && { parentItemId: p }) }), m = /file:\/\/\/[^/\s"]+\/([^\s"/?<>]+)/.exec(texts1(r).join('\n'));
    if (m) return oneItem(m[1], name, true, null, p); const f = (await one.list(p)).find(x => x.dir && x.name === name); if (!f) throw new Error('OneDrive non conferma la nuova cartella: tocca Aggiorna.'); return f;
  },
  async write(p, name, bytes) {
    if (bytes.length > MB) throw new Error('Da qui si possono caricare su OneDrive solo file fino a 1 MB.'); if (!bytes.length) throw new Error('OneDrive non accetta file vuoti da qui.');
    await mcall('sharepoint_upload_file', { driveId: await oneId(), filename: name, contentBase64: toB64(bytes), expectedBytes: bytes.length, conflictBehavior: 'fail', ...(p !== 'root' && { parentItemId: p }) });
  },
  copy: async (it, p, name) => mcall('sharepoint_copy_item', { driveId: await oneId(), itemId: it.id, destinationParentItemId: p, newName: name }),
  rename: async (it, name) => mcall('sharepoint_rename_item', { driveId: await oneId(), itemId: it.id, newName: name }),
  move: async (it, p, name) => { await mcall('sharepoint_move_item', { driveId: await oneId(), itemId: it.id, destinationParentItemId: p, ...(name !== it.name && { newName: name }) }); oneUp.set(it.id, p); },
  trash: async it => mcall('sharepoint_delete_item', { driveId: await oneId(), itemId: it.id }), // finisce nel cestino di OneDrive
  names: new Map(),
  async locate(it) {
    const path = [];
    if (it.fp == null) { for (let id = oneUp.get(it.id), i = 0; id && id !== 'root' && i < 60; i++) { path.unshift({ id, name: one.names.get(id) || '…' }); id = oneUp.get(id); } return [ONEROOT, ...path]; }
    let at = 'root'; for (const n of it.fp.split('/').filter(Boolean)) { const f = (await one.list(at)).find(x => x.dir && x.name === n); if (!f) break; path.push({ id: f.id, name: f.name }); at = f.id; }
    return [ONEROOT, ...path];
  }
};

/* ---------- disco del computer (solo app installata) ---------- */
const join = (d, n) => d.replace(/\/$/, '') + '/' + n, base = p => p.replace(/\/$/, '').split('/').pop() || p, parentOf = p => { const x = p.replace(/\/[^/]+\/?$/, ''); return /^[A-Za-z]:$/.test(x) ? x + '/' : x || '/'; };
const pcItem = (p, name, dir, st) => ({ src: 'pc', id: p, name, dir, size: dir ? null : st?.size ?? null, mtime: st?.mtimeMs || 0, mime: MIME[ext(name)] || '', caps: {} });
let home, roots;
const pc = {
  writable: id => id !== '@pc',
  async list(id) {
    const fs = desktop.fs;
    if (id === '@pc') {
      if (!roots) {
        home = (await desktop.os.homedir()).replace(/\\/g, '/'); const c = [[home, 'Cartella personale']];
        for (const [d, n] of [['Desktop', 'Desktop'], ['Documents', 'Documenti'], ['Downloads', 'Download'], ['Pictures', 'Immagini'], ['Library/Mobile Documents/com~apple~CloudDocs', 'iCloud Drive']]) c.push([join(home, d), n]);
        const cs = join(home, 'Library/CloudStorage'); // cloud sincronizzati: qualsiasi servizio con una cartella sul computer
        for (const e of await fs.readdir(home).catch(() => [])) if (/^(OneDrive|iCloud|Dropbox|Google ?Drive|Il mio Drive|My Drive|Box|MEGA|pCloud|Proton ?Drive|Nextcloud|ownCloud|Sync|Amazon ?Drive|Koofr|Jottacloud)/i.test(e.name) && !e.isFile) c.push([join(home, e.name), e.name === 'iCloudDrive' ? 'iCloud Drive' : e.name]);
        for (const e of await fs.readdir(cs).catch(() => [])) if (e.name[0] !== '.') c.push([join(cs, e.name), e.name.replace('-', ' – ')]);
        if (await desktop.os.platform() === 'win32') for (const l of 'CDEFGHIJKLMNOPQRSTUVWXYZ') c.push([l + ':/', 'Disco ' + l + ':']); else { c.push(['/', 'Disco']); c.push(['/Volumes', 'Volumi']); }
        const ok = await Promise.all(c.map(([p]) => fs.exists(p).catch(() => false))); roots = c.filter((_, i) => ok[i]).map(([p, n]) => pcItem(p, n, true));
      }
      return roots.slice();
    }
    const es = (await fs.readdir(id)).filter(e => !/^(\.|\$|desktop\.ini$|thumbs\.db$)/i.test(e.name)), out = [];
    await pool(es, 24, async e => { const p = join(id, e.name), st = await fs.stat(p).catch(() => null); if (st || !e.isSymbolicLink) out.push(Object.assign(pcItem(p, e.name, st ? st.isDirectory : e.isDirectory, st), { link: e.isSymbolicLink })); });
    return out;
  },
  async read(it) { if (it.size > MAX_READ) throw new Error('File troppo grande.'); return { bytes: await desktop.fs.readFile(it.id), name: it.name, mime: it.mime }; },
  async mkdir(p, name) { const t = join(p, name); await desktop.fs.mkdir(t); return pcItem(t, name, true); },
  async write(p, name, bytes) { const t = join(p, name); if (await desktop.fs.exists(t)) throw new Error('Esiste già: ' + name); await desktop.fs.writeFile(t, bytes); },
  async copy(it, p, name) { const t = join(p, name); if (await desktop.fs.exists(t)) throw new Error('Esiste già: ' + name); await desktop.fs.copyFile(it.id, t); },
  async rename(it, name) { const t = join(parentOf(it.id), name); if (name.toLowerCase() !== it.name.toLowerCase() && await desktop.fs.exists(t)) throw new Error('Esiste già un elemento con questo nome.'); await desktop.fs.rename(it.id, t); },
  async move(it, p, name) { const t = join(p, name); if (await desktop.fs.exists(t)) throw new Error('Esiste già: ' + name); await desktop.fs.rename(it.id, t); },
  trash: it => desktop.shell.trashItem(it.id), can: it => !roots?.some(r => r.id === it.id),
  async locate(it) { const path = []; let p = parentOf(it.id); const names = new Map((roots || []).map(r => [r.id, r.name])); for (let i = 0; i < 60; i++) { path.unshift({ id: p, name: names.get(p) || base(p) }); if (names.has(p) || parentOf(p) === p) break; p = parentOf(p); } return [{ id: '@pc', name: 'Questo computer' }, ...path]; }
};

/* ---------- file scelti dal dispositivo ---------- */
const memKids = new Map([['', new Map()]]);
const STUB = /^\.(.+)\.icloud$/; // file iCloud non ancora scaricato: l'iPhone passa solo un segnaposto
function memAdd(file, rel) {
  const stub = STUB.test(rel.split('/').pop()); if (stub) rel = rel.replace(/[^/]+$/, n => STUB.exec(n)[1]);
  const parts = rel.split('/').filter(Boolean); let p = '';
  parts.forEach((n, i) => { const id = p ? p + '/' + n : n, last = i === parts.length - 1, kids = memKids.get(p); if (last) kids.set(n, { src: 'mem', id, name: n, dir: false, size: stub ? null : file.size, mtime: file.lastModified, mime: (!stub && file.type) || MIME[ext(n)] || '', file: stub ? null : file, lost: stub, caps: {} }); else { if (!kids.get(n)?.dir) kids.set(n, { src: 'mem', id, name: n, dir: true, size: null, mtime: 0, caps: {} }); if (!memKids.has(id)) memKids.set(id, new Map()); } p = id; });
}
/* ogni cartella scelta resta separata; su iPhone le cartelle delle app arrivano tutte come "Documents" */
/* ogni posizione (OneDrive, iCloud…) mostra solo ciò che è stato aggiunto da lì */
const CL = '@c:', memTop = id => !id || id.startsWith(CL), topOf = place => place ? { id: CL + place, name: place === 'Google Drive' ? 'Google Drive: file scelti' : place } : { id: '', name: START.mem[2] };
async function memPick(list, replace, place = '') {
  list = list.map(([f, r]) => !r.includes('/') && STUB.test(r) ? [new File([], r, { lastModified: f.lastModified }), r] : [f, r]);
  await memReady; const old = replace && memKids.get('').get(replace);
  if (old) {
    const parts0 = list[0][1].split('/').filter(Boolean), orig = parts0.length > 1 ? parts0[0] : null;
    if (old.dir) { const had = [...(memKids.get(replace)?.keys() || [])], now = new Set(list.map(([, r]) => r.split('/').filter(Boolean)[1])), other = (old.orig && orig !== old.orig) || (had.length && !had.some(k => now.has(k))); if (other && !await ask({ title: 'È la cartella giusta?', text: `Il contenuto scelto è diverso da quello di “${old.name}”. Vuoi sostituirlo comunque?`, ok: 'Sostituisci' })) return; dropKids(replace); memKids.set(replace, new Map()); }
    for (const [f, r] of list) { const parts = r.split('/').filter(Boolean); if (old.dir) memAdd(f, [replace, ...parts.slice(1)].join('/')); else { memAdd(f, replace); break; } }
    const it = memKids.get('').get(replace); it.name = old.name; it.orig = old.orig; it.place = old.place; it.picked = Date.now(); keep(it); return;
  }
  const touched = new Set(), top = memKids.get(''), used = new Set([...top.keys(), ...[...top.values()].map(i => i.name)].map(n => n.toLowerCase())), dirs = new Map();
  for (const [f, r] of list) {
    const parts = r.split('/').filter(Boolean);
    if (parts.length > 1) { if (!dirs.has(parts[0])) dirs.set(parts[0], unique(used, parts[0])); parts[0] = dirs.get(parts[0]); }
    else { if (STUB.test(parts[0])) { parts[0] = '.' + unique(used, STUB.exec(parts[0])[1]) + '.icloud'; memAdd(f, parts[0]); touched.add(STUB.exec(parts[0])[1]); continue; } const o = top.get(parts[0]); if (!o || o.dir || (o.place || '') !== place || o.size !== f.size || o.mtime !== f.lastModified) parts[0] = unique(used, parts[0]); }
    memAdd(f, parts.join('/')); touched.add(parts[0]);
  }
  for (const [o, key] of dirs) top.get(key).orig = o;
  for (const [name, key] of dirs) if (/^(documents|documenti)$/i.test(name)) {
    const it = top.get(key), kids = [...memKids.get(key).keys()].slice(0, 200), guess = knownName(kids), known = guess && ![...top.values()].some(x => x.name.toLowerCase() === guess.toLowerCase()) ? guess : null;
    const n = known || await ask({ title: 'Di quale app è questa cartella?', text: 'L\'iPhone comunica solo il nome “Documents”. Tocca il nome dell\'app, oppure scrivilo sotto.', input: '', ok: 'Salva', chips: chipNames([...top.values()].map(x => x.name.toLowerCase())) });
    if (n) { it.name = unique(new Set([...top.values()].filter(x => x !== it).map(x => x.name.toLowerCase())), n); if (known) toast('Cartella riconosciuta: ' + it.name); else learnName(it.name, kids); }
  }
  for (const k of touched) { const it = top.get(k); it.place = place; it.picked = Date.now(); keep(it); }
}
/* copia sul dispositivo (memoria del browser, niente viene inviato online) */
const dropKids = id => { for (const k of [...memKids.keys()]) if (k === id || k.startsWith(id + '/')) memKids.delete(k); };
const KEEP_FILE = 40 * MB, KEEP_ALL = 1024 * MB;
let idb = null, saving = Promise.resolve(), lastSave = 0;
const done = q => new Promise((a, b) => { q.onsuccess = () => a(q.result); q.onerror = () => b(q.error); });
const store = (n, m = 'readonly') => idb.transaction(n, m).objectStore(n);
const range = k => IDBKeyRange.bound([k, ''], [k, []]);
const leaves = key => { const it = memKids.get('').get(key); if (!it) return []; if (!it.dir) return [['', it]]; const out = [], go = id => { for (const k of memKids.get(id)?.values() || []) k.dir ? go(k.id) : out.push([k.id.slice(key.length + 1), k]); }; go(key); return out; };
const record = it => store('tops', 'readwrite').put({ key: it.id, name: it.name, dir: it.dir, orig: it.orig, place: it.place || '', picked: it.picked, files: leaves(it.id).map(([rel, f]) => [rel, f.size, f.mtime, f.mime, f.lost ? 0 : 1]) });
const memReady = (async () => {
  try {
    const q = indexedDB.open('explorer-copie', 1); q.onupgradeneeded = () => { q.result.createObjectStore('tops', { keyPath: 'key' }); q.result.createObjectStore('blobs'); };
    idb = await Promise.race([done(q), new Promise((_, no) => setTimeout(no, 5000))]);
    for (const t of await done(store('tops').getAll())) {
      for (const [rel, size, mtime, mime, ok] of t.files) { memAdd({ size, lastModified: mtime, type: mime }, rel ? t.key + '/' + rel : t.key); const p = rel ? t.key + '/' + rel : t.key, cut = p.lastIndexOf('/'), f = memKids.get(cut < 0 ? '' : p.slice(0, cut)).get(p.slice(cut + 1)); f.file = null; f.blob = [t.key, rel]; f.lost = !ok; }
      const it = memKids.get('').get(t.key); if (it) Object.assign(it, { name: t.name, orig: t.orig, place: t.place || '', picked: t.picked });
    }
  } catch { idb = null; }
})();
const alive = it => memKids.get('').get(it.id) === it;
function keep(it) {
  const stamp = it.picked;
  saving = saving.then(async () => {
    const same = () => alive(it) && it.picked === stamp; let n = 0, lost = 0; const all = leaves(it.id);
    if (idb) try {
      navigator.storage?.persist?.().catch(() => { });
      await done(store('blobs', 'readwrite').delete(range(it.id))); await done(record(it));
      const est = await navigator.storage?.estimate?.().catch(() => null); let room = Math.min(KEEP_ALL, est?.quota ? (est.quota - est.usage) * .8 : KEEP_ALL);
      for (const [rel, f] of all) {
        if (!same()) { if (!alive(it)) await done(store('blobs', 'readwrite').delete(range(it.id))); return; }
        if (!f.file) { if (f.lost) lost++; continue; } if (all.length > 3) toast(`Preparo “${it.name}”: ${++n} di ${all.length}…`, 0);
        f.lost = f.size > KEEP_FILE || f.size > room;
        if (!f.lost) try { const b = await f.file.arrayBuffer(); await done(store('blobs', 'readwrite').put(b, [it.id, rel])); f.blob = [it.id, rel]; room -= f.size; } catch { f.lost = true; }
        if (f.lost) lost++;
      }
      if (same()) await done(record(it)); if (all.length > 3) $('#toast').hidden = true;
    } catch { }
    if (!same()) return; const zero = all.filter(([, f]) => f.size === 0 && !f.lost).length, bad = lost + zero;
    toast(`“${it.name}” aggiunta${it.dir ? `: ${all.length} file` : ''}.` + (HOMEAPP ? idb ? ' Resta su questo dispositivo.' : ' Attenzione: qui non riesco a salvarla.' : mobile ? ' Resta finché non chiudi del tutto l\'app Claude.' : ''), 7000);
    if (bad && it.place && !document.querySelector('dialog[open]')) ask({ title: 'Alcuni file non sono arrivati', text: `In “${it.name}” ${bad} file su ${all.length} ${bad === 1 ? 'è arrivato' : 'sono arrivati'} senza contenuto o ${bad === 1 ? 'è troppo grande' : 'sono troppo grandi'}: li trovi per nome, ma non si aprono.\n${CLOUDTIP}`, only: true });
    else if (lost) toast(`“${it.name}” aggiunta. ${lost} file troppo grandi o non leggibili: ne resta solo il nome.`, 7000);
    panes.slice(0, count).forEach(x => x.src === 'mem' && x.items && !x.view && x.rows?.());
  }).catch(e => toast(errText(e)));
}
const forget = async it => { const key = it.id.split('/')[0], top = memKids.get('').get(key); if (!idb) return; try { if (!top) { await done(store('tops', 'readwrite').delete(key)); await done(store('blobs', 'readwrite').delete(range(key))); } else { const live = new Set(leaves(key).map(([r]) => r)); for (const k of await done(store('blobs').getAllKeys(range(key)))) if (!live.has(k[1])) await done(store('blobs', 'readwrite').delete(k)); await done(record(top)); } } catch { } };
const NAMES = 'explorer.nomi'; // nomi dati alle cartelle, riconosciute dal loro contenuto
const APPS = ['Chrome', 'CamScanner', 'Copilot', 'Excel', 'Word', 'PowerPoint', 'OneDrive', 'Dropbox', 'EasyPark', 'e-Distribuzione', 'RustDesk', 'UnipolMove', 'VLC'];
const chipNames = used => [...new Map([...names_().map(x => x.name), ...APPS].reverse().map(n => [n.toLowerCase(), n])).values()].reverse().filter(n => !used.includes(n.toLowerCase())).slice(0, 14);
const names_ = () => { try { return JSON.parse(localStorage.getItem(NAMES)) || []; } catch { return []; } };
function knownName(kids) { const s = new Set(kids); let best = null, top = 0; for (const x of names_()) { const both = x.kids.filter(k => s.has(k)).length, v = both / Math.max(1, new Set([...x.kids, ...kids]).size); if (v > top) { top = v; best = x.name; } } return top >= .6 ? best : null; }
function learnName(name, kids) { try { localStorage.setItem(NAMES, JSON.stringify([{ name, kids }, ...names_().filter(x => x.name !== name)].slice(0, 40))); } catch { } }
const mem = {
  async rename(it, name) { const all = [...memKids.get('').values()]; if (all.some(x => x !== it && x.name.toLowerCase() === name.toLowerCase())) throw new Error('Esiste già un elemento con questo nome.'); it.name = name; if (idb) done(record(it)).catch(() => { }); if (/^documents/i.test(it.id)) learnName(name, [...memKids.get(it.id).keys()].slice(0, 200)); },
  writable: () => false, list: async id => { await memReady; const all = [...(memKids.get(memTop(id) || id === '@all' ? '' : id)?.values() || [])]; return memTop(id) ? all.filter(x => (x.place || '') === id.slice(CL.length)) : all; },
  async read(it) { if (it.size > MAX_READ) throw new Error('File troppo grande.'); let b = null;
    if (it.file) b = await it.file.arrayBuffer().catch(() => null); if (!b && it.blob && idb) b = await done(store('blobs').get(it.blob)).catch(() => null);
    if (!b) throw new Error('Di questo file è arrivato solo il nome. Se sta in un cloud, scaricalo prima nell\'app File, poi tocca Aggiorna accanto alla cartella e sceglila di nuovo.');
    return { bytes: new Uint8Array(b), name: it.name, mime: it.mime }; },
  async trash(it) { const p = it.id.includes('/') ? it.id.replace(/\/[^/]*$/, '') : ''; memKids.get(p)?.delete(it.id.split('/').pop()); dropKids(it.id); await forget(it); },
  can: (it, op) => op === 'trash' || (op === 'edit' && it.dir && !it.id.includes('/')),
  async locate(it) { const ps = it.id.split('/').slice(0, -1); return [topOf(memKids.get('').get(it.id.split('/')[0])?.place), ...ps.map((n, i) => ({ id: ps.slice(0, i + 1).join('/'), name: i ? n : memKids.get('').get(n)?.name || n }))]; }
};
/* ---------- recenti: un solo elenco per tutte le posizioni ---------- */
const RKEY = 'explorer.recenti', ODAYS = ['pdf', 'docx', 'xlsx', 'pptx', 'jpg']; // OneDrive non ha un elenco dei recenti: si chiedono gli ultimi modificati per tipo
const opened = () => { try { return JSON.parse(localStorage.getItem(RKEY)) || []; } catch { return []; } };
async function remember(it) { // resta solo su questo dispositivo
  const at = Date.now(), { src, id, name, size, mime, mtime, url, parent, native, caps } = it; let fp = it.fp;
  if (src === 'one' && fp == null) fp = (await one.locate(it)).slice(1).map(c => c.name).join('/');
  try { localStorage.setItem(RKEY, JSON.stringify([{ src, id, name, size, mime, mtime, url, parent, native, caps, fp, at }, ...opened().filter(x => x.src !== src || x.id !== id)].slice(0, 100))); } catch { }
}
let oneRecent = null;
const rec = {
  missing: [], writable: () => false,
  can: (it, op) => op !== 'move' && it.src !== 'mem' && SRC[it.src].can(it, op),
  read: (it, soft) => SRC[it.src].read(it, soft), rename: (it, n) => SRC[it.src].rename(it, n), trash: it => SRC[it.src].trash(it), locate: it => SRC[it.src].locate(it),
  from: it => it.src === 'drive' ? 'Google Drive' : it.src === 'one' ? 'OneDrive' : it.src === 'pc' ? 'Questo computer' : (c => c ? c + ' (copia)' : 'Su questo dispositivo')(memKids.get('').get(it.id.split('/')[0])?.place),
  /* da dove si arriva: Recenti parte filtrato su quella posizione o cartella */
  scope(p) {
    if (p.src === 'rec') return p.scope; if (p.src === 'home') return null; if (p.src !== 'mem') return { name: rec.from({ src: p.src }) };
    const c = p.path.find(x => x.id !== '@home' && !memTop(x.id)); if (c) return { id: here(p).id, name: here(p).name };
    const pl = p.path.find(x => x.id.startsWith(CL)); return { name: pl ? pl.id.slice(CL.length) + ' (copia)' : START.mem[2] };
  },
  inside: (it, sc) => !sc || (sc.id ? it.src === 'mem' && it.id.startsWith(sc.id + '/') : rec.from(it) === sc.name),
  /* ciò che è sul dispositivo: subito, senza aspettare i cloud. Senza data di apertura vale quella di modifica */
  local(all = new Map()) {
    for (const kids of memKids.values()) for (const f of kids.values()) if (!f.dir && !f.lost) all.set('mem' + f.id, { ...f, at: f.mtime || 0, picked: undefined });
    for (const x of opened()) { const k = 'mem' + x.id; if (x.src === 'mem' && all.has(k)) all.get(k).at = Math.max(x.at, all.get(k).at); }
    return [...all.values()].sort((a, b) => b.at - a.at);
  },
  async list() {
    await Promise.all([memReady, ready.desktop, HOMEAPP || Promise.race([ready.mcp, new Promise(ok => setTimeout(ok, 15000))])]); const all = new Map(), miss = []; rec.local(all);
    const put = (it, at) => { const k = it.src + it.id, o = all.get(k); all.set(k, { ...(o || it), at: Math.max(at, o?.at || 0), picked: undefined }); };
    const ask1 = (name, job, d) => Promise.race([job(), new Promise((_, no) => setTimeout(() => no(new Error('non risponde')), 30000))]).then(() => drvSet('ok', '', d), e => { miss.push(name); drvFail(e, d); });
    const drv1 = () => ask1('Google Drive', async () => (await drive.list('@recent')).forEach(f => put(f, f.viewed || f.mtime)), drv);
    const one1 = () => ask1('OneDrive', async () => {
      if (!oneRecent || Date.now() - oneRecent.at > 60000) { const l = [], bad = []; await pool(ODAYS, 3, async x => { try { await oneHits('sharepoint_search', { query: x, fileType: x }, { max: 1, limit: 20, onPage: pg => l.push(...pg) }); } catch (e) { bad.push(e); } }); if (bad.length === ODAYS.length) throw bad[0]; oneRecent = { at: Date.now(), l }; }
      oneRecent.l.forEach(f => put(f, f.mtime));
    }, odv);
    if (HOMEAPP) { if (driveOn()) await drv1(); } else if (!mcp) miss.push('Google Drive', 'OneDrive'); else if (drv.s === 'ok' && odv.s === 'ok') await Promise.all([drv1(), one1()]); else { await drv1(); await one1(); } // la prima volta uno alla volta: Claude chiede un consenso per volta
    for (const x of opened()) {
      if (x.src === 'mem') continue; if (x.src === 'pc' ? desktop?.fs : x.src === 'one' ? oneOn() : x.src === 'drive' && driveOn()) put({ ...x, caps: x.caps || {} }, x.at);
    }
    rec.missing = miss; return [...all.values()].sort((a, b) => b.at - a.at);
  }
};

/* ---------- schermata Posizioni ---------- */
const HOME = { id: '@home', name: 'Posizioni' };
const PLACES = [['mem', 'Su questo dispositivo'], ['@recent', 'Recenti'], ['root', 'Google Drive'], ['@shared', 'Drive: condivisi con me'], ['@star', 'Drive: speciali'], ['OneDrive', 'OneDrive'], ['iCloud Drive', 'iCloud Drive'], ['Dropbox e altri cloud', 'Dropbox e altri cloud'], ['@pc', 'Questo computer']];
const placeSub = id => { const t = [...memKids.get('').values()].filter(x => (x.place || '') === (id === 'mem' ? '' : id)), d = t.filter(x => x.dir).length, f = t.length - d; return [d && (d === 1 ? '1 cartella' : d + ' cartelle'), f && f + ' file'].filter(Boolean).join(', ') || ''; };
const copies = id => { const t = placeSub(id); return id === 'mem' ? t || 'Aggiungi tu file o cartelle' : 'Non collegato' + (t ? ' - copie sul dispositivo: ' + t : ''); };
/* stato vero di Google Drive: una lettura di prova, non solo l'accesso salvato */
const drv = { s: 'wait', at: 0, busy: null }, odv = { s: 'wait', at: 0, busy: null };
const hhmm = t => new Date(t).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
const drvSet = (s, why = '', d = drv) => { Object.assign(d, { s, why, at: Date.now() }); panes.slice(0, count).forEach(x => x.src === 'home' && x.items && !x.view && x.rows?.()); };
const drvFail = (e, d = drv) => drvSet(e?.code === 'g_net' || navigator.onLine === false ? 'net' : 'no', e?.code === 'g_login' ? 'accedi di nuovo' : e?.code === 'g_api' ? 'manca un passaggio su Google' : errText(e).replace(/^OneDrive non è collegato: /, ''), d);
const stText = (d, extra = '') => d.s === 'ok' ? `Collegato, verificato alle ${hhmm(d.at)}${extra}` : d.s === 'net' ? 'Senza connessione: non riesco a verificare' : d.s === 'no' ? 'Non collegato: ' + d.why : 'Verifico il collegamento…';
const drvText = () => HOMEAPP && !driveOn() ? 'Non collegato' : stText(drv, driveRW() ? '' : ' - sola lettura');
function checkOne() { // dopo Google Drive: Claude mostra una richiesta di consenso alla volta
  if (!oneOn() || odv.busy || (odv.s === 'ok' && Date.now() - odv.at < 60000)) return; if (odv.s !== 'ok') odv.s = 'wait';
  odv.busy = (async () => { await drv.busy; await mcall('read_resource', { uri: 'drive:///users/me' }); })().then(() => drvSet('ok', '', odv), e => drvFail(e, odv)).finally(() => odv.busy = null);
}
function checkDrive() {
  if (HOMEAPP && !driveOn()) return; if (drv.busy || (drv.s === 'ok' && Date.now() - drv.at < 60000)) return; if (drv.s !== 'ok') drv.s = 'wait';
  const late = new Promise((_, no) => setTimeout(() => no(new Error('Google Drive non risponde.')), 20000));
  const probe = async () => { if (HOMEAPP) return gfetch('', { pageSize: 1, fields: 'files(id)' }); await ready.mcp; if (!mcp) throw new Error('in questa vista non è disponibile'); return call('search_files', { query: QIN('root'), pageSize: 1, excludeContentSnippets: true }, { cache: false }); };
  drv.busy = Promise.race([probe(), late]).then(() => drvSet('ok'), e => { drvFail(e); if (e?.code === 'g_login') gchanged(); }).finally(() => drv.busy = null);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && panes.slice(0, count).some(p => p.src === 'home')) { checkDrive(); checkOne(); } });
const homeSrc = { writable: () => false, can: () => false, list: async () => (await memReady, PLACES).filter(([k]) => HOMEAPP ? k !== '@pc' && (k[0] !== '@' || k === '@recent' || driveOn()) : k !== '@pc' || desktop?.fs || !mobile).map(([id, name]) => ({ src: 'home', id, name, dir: true, get sub() { return id === '@recent' ? 'Da tutte le posizioni' : id === 'root' ? drvText() : id === 'OneDrive' && oneOn() ? stText(odv) + (placeSub(id) ? ' - copie: ' + placeSub(id) : '') : !desktop?.fs && /^(OneDrive|iCloud|Dropbox|mem)/.test(id) ? copies(id) : ''; }, size: null, mtime: 0, caps: {} })) };
async function openPlace(p, id) {
  if (id === '@recent') p.scope = rec.scope(p);
  if (id === 'OneDrive' && oneOn()) return go(p, [ONEROOT], 'one');
  const v = START[id]; if (v) return go(p, [{ id: v[1], name: v[2] }], v[0]);
  if (desktop?.fs && await desktop.permissions.state('full-access') === 'granted') { const f = (await pc.list('@pc')).find(x => x.name.toLowerCase().startsWith(id.toLowerCase().split(' ')[0])); if (f) return go(p, [{ id: '@pc', name: START['@pc'][2] }, { id: f.id, name: f.name }], 'pc'); toast(id + ': nessuna cartella sincronizzata trovata su questo computer.', 7000); }
  return go(p, [topOf(id)], 'mem');
}
const SRC = { drive, one, rec, pc, mem, home: homeSrc };
const START = { '@home': ['home', '@home', 'Posizioni'], root: ['drive', 'root', 'Il mio Drive'], '@shared': ['drive', '@shared', 'Condivisi con me'], '@star': ['drive', '@star', 'Speciali'], '@recent': ['rec', '@recent', 'Recenti'], mem: ['mem', '', 'Su questo dispositivo'], '@pc': ['pc', '@pc', 'Questo computer'] };

/* ---------- riquadri ---------- */
const KEY = 'explorer.v3';
let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { }
const newPane = s => ({ src: 'drive', path: [HOME, { id: 'root', name: VIRT.root }], sort: 'name', filter: '', items: null, sel: new Set(), view: null, err: null, open: new Map(), pick: false, seq: 0, shown: 300, ...s });
const panes = [0, 1, 2, 3].map(i => { const s = saved.panes?.[i]; if (s?.src === 'drive' && s.path?.some?.(c => c.id === '@recent')) s.src = 'rec'; return newPane(s?.src && SRC[s.src] && Array.isArray(s.path) && s.path.length ? s : HOMEAPP && !i ? { src: 'mem', path: [HOME, { id: '', name: START.mem[2] }] } : i ? { src: 'home', path: [HOME] } : {}); });
let count = [1, 2, 3, 4].includes(saved.count) ? saved.count : innerWidth < 760 ? 1 : 2, active = 0, instState = 'unavailable';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ count, panes: panes.map(p => ({ src: p.src, path: p.path, sort: p.sort })) })); } catch { } };
const here = p => p.path[p.path.length - 1];
const mobile = /Android|iPhone|iPad/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
const closeView = p => { p.view?.urls?.forEach(u => URL.revokeObjectURL(u)); p.view = null; };

async function load(p) {
  const seq = ++p.seq; closeView(p); p.items = null; p.err = null; p.sel.clear(); p.open.clear(); p.found = null; p.pick = false; p.shown = 300; p.gate = null; save(); draw(p);
  try {
    if (p.src === 'drive' && HOMEAPP) { if (!driveOn()) p.gate = 'google'; } else if (p.src === 'drive' || p.src === 'one') { p.slow = setTimeout(() => { if (seq === p.seq && !p.items && !p.gate && !p.err) { p.wait = true; draw(p); } }, 6000); p.wait = false; await Promise.race([ready.mcp, new Promise(r => setTimeout(r, 15000))]); if (!mcp) { p.gate = p.src; ready.mcp.then(() => { if (mcp && seq === p.seq) load(p); }); } }
    if (p.src === 'pc') { await ready.desktop; if (!desktop?.fs) p.gate = 'pc'; else if (await desktop.permissions.state('full-access') !== 'granted') p.gate = 'perm'; }
    if (p.src === 'one') p.path.slice(2).forEach((c, i) => { one.names.set(c.id, c.name); oneUp.set(c.id, p.path[i + 1].id); });
    if (p.gate) { if (seq === p.seq) draw(p); return; }
    if (p.src === 'rec') { await memReady; if (seq !== p.seq) return; p.items = rec.local(); p.part = true; draw(p); } // il resto arriva dopo
    const items = await SRC[p.src].list(here(p).id); if (seq !== p.seq) return; p.part = false; if (p.src === 'mem' && !memTop(here(p).id) && !memKids.has(here(p).id)) return go(p, [HOME, p.path.find(c => c.id.startsWith(CL)) || topOf('')], 'mem'); p.items = items; if (p.src === 'home') { checkDrive(); checkOne(); } if (p.src === 'one') { p.read = Date.now(); drvSet('ok', '', odv); } if (p.src === 'drive') { p.read = Date.now(); drvSet('ok'); }
  } catch (e) { if (seq !== p.seq) return; if (p.src === 'drive') drvFail(e); if (p.src === 'one') drvFail(e, odv); if (e?.code === 'g_login' || e?.code === 'g_api') { p.gate = e.code === 'g_api' ? 'gapi' : 'google'; return draw(p); } p.err = errText(e) + (e?.code ? ` (codice: ${e.code})` : ''); }
  draw(p);
  panes.slice(0, count).forEach(x => x !== p && x.sel.size && x.items && !x.view && x.rows?.()); // aggiorna “Sposta in…” negli altri riquadri
}
const withHome = path => path[0].id === '@home' ? path : [HOME, ...path];
const go = (p, path, src = p.src) => { p.path = withHome(path); p.src = here(p).id === '@home' ? 'home' : src; p.filter = ''; return load(p); };
const up = p => { if (p.view) { closeView(p); draw(p); } else if (p.path.length > 1) go(p, p.path.slice(0, -1)); };
const COLL = new Intl.Collator('it', { numeric: true, sensitivity: 'base' });
const visible = p => { const f = p.filter.trim(), ok = isWild(f) ? wildcard(f) : n => fold(n).includes(fold(f)); const l = sorted(p, (p.items || []).filter(i => ok(i.name) && (p.src !== 'rec' || rec.inside(i, p.scope)))); return p.src === 'rec' ? l.slice(0, 200) : l; };
function sorted(p, l) {
  const a = l.slice();
  if (here(p).id === '@recent' && p.sort === 'name' || here(p).id === '@pc' || p.src === 'home') return a;
  const by = { name: (x, y) => COLL.compare(x.name, y.name), date: (x, y) => y.mtime - x.mtime, size: (x, y) => (y.size ?? -1) - (x.size ?? -1), type: (x, y) => COLL.compare(ext(x.name), ext(y.name)) || COLL.compare(x.name, y.name) }[p.sort] || (() => 0);
  return a.sort((x, y) => y.dir - x.dir || by(x, y));
}
const chosen = p => { if (p.view) return [p.view.item]; const out = [], add = a => (a || []).forEach(i => p.sel.has(i.id) ? out.push(i) : add(p.open.get(i.id))); add(p.items); for (const i of p.found || []) if (p.sel.has(i.id) && !out.includes(i)) out.push(i); return out; };
const paneEls = panes.map(p => {
  const s = el('section', { className: 'pane' }), on = () => { const i = panes.indexOf(p); if (i < count) { active = i; dock(); } };
  s.addEventListener('pointerdown', on, true); s.addEventListener('focusin', on);
  s.addEventListener('dragover', e => { e.preventDefault(); s.classList.add('drop'); }); s.addEventListener('dragleave', e => { if (!s.contains(e.relatedTarget)) s.classList.remove('drop'); });
  s.addEventListener('drop', e => { e.preventDefault(); s.classList.remove('drop'); onDrop(e, p); });
  return s;
});
const btn = (label, fn, props = {}) => el('button', { type: 'button', textContent: label, onclick: fn, ...props });
const ibtn = (ic, label, fn) => { const b = btn('', fn, { className: 'ico', title: label }); b.setAttribute('aria-label', label); b.append(icon(ic)); return b; };

function draw(p) {
  const i = panes.indexOf(p), s = paneEls[i]; if (i >= count) return;
  s.setAttribute('aria-label', 'Riquadro ' + (i + 1)); s.classList.toggle('picking', !!p.pick); s.classList.toggle('viewing', !!p.view); dock();
  if (p.view) return drawView(p, s);
  const pos = s.querySelector('.list')?.scrollTop || 0, same = s.dataset.at === p.src + here(p).id;
  const back = ibtn('back', 'Indietro', () => up(p)); back.disabled = p.path.length < 2;
  const more = ibtn('more', 'Altro', e => { e.stopPropagation(); menu(p, s, more); });
  const bar = el('div', { className: 'bar' }, back, el('h2', { textContent: here(p).name }), p.pick ? btn('Fine', () => { p.pick = false; p.sel.clear(); draw(p); }, { className: 'done' }) : el('span', { className: 'ends' }, p.src === 'home' ? btn('Aiuto', help, { className: 'hlp' }) : '', more, closeBtn(p)));
  const cr = el('nav', { className: 'crumbs' }, ...p.path.map((c, k) => btn(c.name, () => go(p, p.path.slice(0, k + 1)))));
  const fi = el('input', { type: 'search', placeholder: 'Cerca', value: p.filter, id: 'f' + i, enterKeyHint: 'search' }); fi.setAttribute('aria-label', 'Cerca in questa cartella');
  const list = el('div', { className: 'list' }), acts = el('div', { className: 'acts' });
  fi.oninput = () => { p.filter = fi.value; rows(); };
  fi.onkeydown = e => { if (e.key === 'Enter' && fi.value.trim()) { e.preventDefault(); everywhere(fi.value); } };
  const drawActs = () => {
    const c = chosen(p), S = SRC[p.src], one = c.length === 1; acts.hidden = !c.length; dock(); if (!c.length) return acts.replaceChildren();
    const can = op => c.every(x => S.can(x, op)), others = [...Array(count).keys()].filter(k => k !== i);
    acts.replaceChildren(...[el('b', { textContent: c.length + ' sel.' }), ...others.map(k => btn('Copia in ' + (k + 1), () => transfer(p, c, panes[k], false))),
      ...(p.src !== 'mem' && can('move') ? others.filter(k => panes[k].src === p.src).map(k => btn('Sposta in ' + (k + 1), () => transfer(p, c, panes[k], true))) : []),
      count === 1 && p.src !== 'mem' && can('move') ? btn('Sposta…', () => { setCount(2); show(1); toast('Apri qui la cartella di destinazione, poi torna al riquadro 1 e tocca “Sposta in 2”.', 9000); }) : null,
      c.length === 2 && !c.some(x => x.dir) ? btn('Confronta i due', () => { compareFiles(c[0], c[1]); $('#cpick').hidden = true; }) : null, one && !c[0].dir && downloads ? btn('Scarica', () => download(c[0])) : null,
      one && can('edit') ? btn('Rinomina', () => rename(p, c[0])) : null, can('trash') ? btn(p.src === 'mem' ? "Togli dall'elenco" : 'Elimina', () => remove(p, c)) : null, p.src === 'mem' && c.every(x => !x.id.includes('/')) ? btn('Cambia posizione', () => changePlace(p, c)) : null, p.src === 'rec' && one ? btn('Cartella', () => openHit(c[0], i, true)) : null, btn('Percorso', () => showPath(c)), btn('Deseleziona', () => { p.sel.clear(); rows(); })].filter(Boolean));
  };
  function rows() {
    acts.hidden = true;
    if (p.err) return list.replaceChildren(msg('Non riesco ad aprire la cartella', p.err, btn('Riprova', () => load(p), { className: 'main' }), p.src === 'one' ? btn('Copie aggiunte a mano', () => go(p, [topOf('OneDrive')], 'mem')) : '', btn('Altre posizioni', () => go(p, [HOME]))));
    if (p.gate) return list.replaceChildren(gate(p));
    if (!p.items) return list.replaceChildren(msg('', p.src === 'drive' || p.src === 'one' ? (n => `Leggo ${n}…` + (p.wait ? ` Se Claude ti chiede il permesso di usare ${p.src === 'one' ? M365 : n}, tocca Consenti.` : ''))(p.src === 'one' ? 'OneDrive' : 'Google Drive') : p.src === 'rec' ? 'Leggo i recenti…' + (HOMEAPP ? '' : ' Se Claude ti chiede il permesso, tocca Consenti.') : 'Leggo la cartella…'));
    const v = flat(p), foot = p.filter.trim() ? btn(`Cerca “${p.filter.trim()}” ovunque`, () => everywhere(p.filter), { className: 'all' }) : '';
    if (!v.length) list.replaceChildren(p.src === 'mem' && memTop(here(p).id) && !p.filter ? pickMsg(p) : msg('', p.filter ? p.src === 'mem' ? 'Nessun elemento con questo nome, nemmeno nelle sottocartelle.' : 'Nessun elemento con questo nome in questa cartella. Per cercare anche nelle sottocartelle tocca qui sotto.' : p.src === 'rec' ? p.part ? 'Leggo i recenti…' : 'Nessun file recente qui.' : 'Cartella vuota.'), foot);
    else list.replaceChildren(...v.slice(0, p.shown).map(f => {
      const it = f.it, h = p.src === 'home', cb = el('input', { type: 'checkbox', checked: p.sel.has(it.id) }); cb.setAttribute('aria-label', 'Seleziona ' + it.name);
      const o = p.open.get(it.id), ch = it.dir && !h && here(p).id !== '@pc' ? ibtn('next', (o ? 'Chiudi ' : 'Espandi ') + it.name, async () => {
        if (p.open.has(it.id)) { p.open.delete(it.id); return rows(); } const seq = p.seq; p.open.set(it.id, null); rows();
        try { const k = await SRC[p.src].list(it.id); k.forEach(x => x.up = it.id); if (seq === p.seq && p.open.has(it.id)) p.open.set(it.id, k); } catch (e) { p.open.delete(it.id); toast(errText(e)); } if (seq === p.seq) rows();
      }) : el('span'); ch.classList.add('ch'); if (p.open.has(it.id)) ch.classList.add('opened');
      const sub = p.open.get(it.id) === null && p.open.has(it.id) ? 'Leggo…' : h ? it.sub || '' : p.src === 'rec' ? [rec.from(it), fmtWhen(it.at), fmtSize(it.size)].filter(Boolean).join(' - ') : it.picked ? `${leaves(it.id).length > 1 || it.dir ? leaves(it.id).length + ' file - ' : fmtSize(it.size) + ' - '}${(k => k ? k + ' solo nome - ' : '')(leaves(it.id).filter(([, f]) => f.lost).length)}${it.place ? 'copia' : 'aggiornata'}: ${fmtWhen(it.picked)}` : [p.src === 'mem' && p.filter.trim() && f.trail.length ? 'in ' + f.trail.map(c => c.name).join('/') : '', it.lost ? 'solo nome' : '', fmtWhen(it.mtime), fmtSize(it.size)].filter(Boolean).join(' - ');
      const nm = el('button', { type: 'button', className: 'nm', onclick: () => { if (p.pick) return cb.click(); openItem(p, it, f.trail); } }, art(it, h), el('span', { className: 'tx2' }, el('span', { className: 't', textContent: it.name }), sub ? el('small', { textContent: sub }) : null)); nm.setAttribute('aria-label', it.name);
      const r = el('div', { className: 'row' + (cb.checked ? ' on' : ''), draggable: !mobile && !h }, h ? el('span', { className: 'ck' }) : el('label', { className: 'ck' }, cb), ch, nm, it.picked && !p.pick ? Object.assign(ibtn('re', 'Aggiorna ' + it.name, () => refresh(p, it)), { className: 'upd' }) : '');
      r.style.setProperty('--d', p.src === 'mem' && p.filter.trim() ? 0 : f.trail.length);
      cb.onchange = () => { p.sel[cb.checked ? 'add' : 'delete'](it.id); r.classList.toggle('on', cb.checked); drawActs(); };
      r.ondragstart = e => { if (!p.sel.has(it.id)) { p.sel.clear(); p.sel.add(it.id); } e.dataTransfer.setData('application/x-explorer', String(i)); e.dataTransfer.effectAllowed = 'copy'; };
      return r;
    }), v.length > p.shown ? btn(`Mostra altri (${v.length - p.shown})`, () => { p.shown += 500; rows(); }, { className: 'all' }) : '', p.items.partial ? el('p', { className: 'stat', textContent: 'Elenco parziale: usa Cerca per trovare il resto.' }) : '', p.src === 'mem' && memTop(here(p).id) && !p.filter ? el('div', { className: 'addrow' }, btn('Aggiungi file', () => pick(p, '#pf')), btn('Aggiungi cartella', () => pick(p, '#pd'))) : '', foot, HOMEAPP && p.src === 'home' && !p.filter ? btn('Apri versione Claude', openClaude, { className: 'all' }) : '', p.src === 'home' ? el('p', { className: 'stat ver', textContent: VTEXT }) : '');
    drawActs();
  }
  const place = p.src === 'mem' && p.path.find(c => c.id.startsWith(CL))?.id.slice(CL.length), state = place ? el('p', { className: 'tip st', textContent: place === 'OneDrive' && oneOn() ? 'Copie aggiunte a mano, non aggiornate da OneDrive.' : `Non collegato a ${place === 'Dropbox e altri cloud' ? 'questi cloud' : place}. Qui vedi solo le copie che hai aggiunto tu, non l'elenco del cloud.` }, place === 'OneDrive' && oneOn() ? btn('Vai a OneDrive', () => go(p, [ONEROOT], 'one'), { className: 'go' }) : SITES[place] ? el('a', { className: 'go', href: SITES[place][1], target: '_blank', rel: 'noopener', textContent: SITES[place][0] }) : null) : (p.src === 'drive' || p.src === 'one') && p.items ? el('p', { className: 'live', textContent: `Collegato: elenco letto da ${p.src === 'one' ? 'OneDrive' : 'Google Drive'} alle ${hhmm(p.read)}` }) : p.src === 'rec' && p.items ? recBar(p) : '';
  p.rows = rows; const tip = HOMEAPP && mobile && !(navigator.standalone || matchMedia('(display-mode: standalone)').matches) ? el('p', { className: 'tip', textContent: 'Per conservare le cartelle aggiungi Explorer alla schermata Home (Condividi, poi “Aggiungi alla schermata Home”) e aprilo sempre da lì.' }) : '';
  s.replaceChildren(bar, cr, el('div', { className: 'filter' }, icon('find'), fi), p.src === 'home' || p.src === 'rec' ? '' : pathBar(p), state, tip, list, acts); rows(); cr.scrollLeft = 1e5;
  s.dataset.at = p.src + here(p).id; if (same) list.scrollTop = pos; drawTabs(); dock();
}
function recBar(p) { // filtri: tutti, la cartella da cui si arriva, le posizioni presenti
  const seen = [START.mem[2], ...new Set(p.items.map(rec.from))], sc = p.scope, l = [null, ...(sc?.id ? [sc] : []), ...[...new Set(sc && !sc.id ? [...seen, sc.name] : seen)].map(name => ({ name }))], on = x => x ? sc && x.name === sc.name && (x.id || '') === (sc.id || '') : !sc;
  const chips = el('div', { className: 'chips' }, ...l.map(x => { const b = btn(x ? x.name : 'Tutti', () => { p.scope = x; p.sel.clear(); p.shown = 300; draw(p); }); b.setAttribute('aria-pressed', !!on(x)); return b; }));
  const cloud = !sc || (!sc.id && /^(Google Drive|OneDrive)$/.test(sc.name)), note = p.part && cloud && (!HOMEAPP || driveOn()) ? 'Leggo anche i cloud collegati…' : cloud && rec.missing.length ? 'Non letti ora: ' + rec.missing.join(' e ') + '.' : '';
  return el('div', {}, chips, note ? el('p', { className: 'live', textContent: note }) : null);
}
const pathBar = p => { const t = folderPath(p), s = el('span', { textContent: t, title: t }); return el('div', { className: 'pth' }, s, ibtn('copy', 'Copia percorso', () => copyText(t))); };
const closeBtn = p => count > 1 ? ibtn('x', 'Chiudi riquadro ' + (panes.indexOf(p) + 1), () => closePane(p)) : '';
function closePane(p) {
  const i = panes.indexOf(p); if (count < 2 || i < 0) return; closeView(p); clearTimeout(p.slow); const e = paneEls[i], seq = p.seq + 1; Object.assign(p, newPane({ src: 'home', path: [HOME] }), { seq, gate: null, wait: false });
  panes.splice(i, 1); panes.push(p); paneEls.splice(i, 1); paneEls.push(e); e.remove(); count--; active = active > i || active >= count ? Math.max(0, active - 1) : active; cState.a = 0; cState.b = 1;
  save(); header(); layout(); panes.slice(0, count).forEach(x => x.view || x.items || x.gate || x.err ? draw(x) : load(x)); show(active);
}
const flat = p => {
  if (p.src === 'mem' && p.filter.trim()) { // la copia è sul dispositivo: si cerca subito anche nelle sottocartelle
    const f = p.filter.trim(), ok = isWild(f) ? wildcard(f) : (w => n => w.every(x => fold(n).includes(x)))(fold(f).split(/\s+/)), out = visible(p).map(it => ({ it, trail: [] })), seen = new Set(out.map(o => o.it.id));
    const go = (a, trail) => a.forEach(it => { if (!seen.has(it.id) && ok(it.name)) out.push({ it, trail }); if (it.dir) go([...(memKids.get(it.id)?.values() || [])], [...trail, { id: it.id, name: it.name }]); });
    go(p.items || [], []); p.found = out.map(o => o.it); return out;
  }
  const out = [], add = (a, trail) => a.forEach(it => { out.push({ it, trail }); const k = p.open.get(it.id); if (k) add(sorted(p, k), [...trail, { id: it.id, name: it.name }]); }); add(visible(p), []); return out; };
const CLOUDTIP = 'Spesso succede perché sono ancora solo online. Nell\'app File scarica la cartella sul telefono (tienila premuta e scegli di scaricarla), poi torna qui e aggiornala. Se non basta, usa “Aggiungi file” e selezionali insieme.';
const SITES = { OneDrive: ['Apri OneDrive', 'https://onedrive.live.com/'], 'iCloud Drive': ['Apri iCloud Drive', 'https://www.icloud.com/iclouddrive/'], 'Dropbox e altri cloud': ['Apri Dropbox', 'https://www.dropbox.com/home'], 'Google Drive': ['Apri Google Drive', 'https://drive.google.com/'] };
const HOWTO = { OneDrive: 'OneDrive', 'iCloud Drive': 'iCloud Drive', 'Dropbox e altri cloud': 'il tuo cloud', 'Google Drive': 'Drive' };
const pickMsg = p => { const c = here(p).id.slice(CL.length), n = HOWTO[c]; return msg(n ? 'Nessuna copia' : 'Apri file da questo dispositivo', n ? (mobile ? `Tocca Aggiungi. Nella finestra del telefono apri Sfoglia e scegli ${n} tra le posizioni. Se non c'è, installa la sua app e attivala da “…”, Modifica.` : `Scegli i file dalla cartella di ${n} sul computer.`) + (mobile ? ' Scegliendo una cartella, i file dentro appaiono grigi: è normale. Entra nella cartella e tocca “Apri” in alto.' : '') + (mobile ? c === 'iCloud Drive' ? ' Prima scarica la cartella nell\'app File, altrimenti può arrivare incompleta.' : ' Se una cartella è grigia o arriva vuota, usa “Aggiungi file”: puoi selezionarne tanti insieme.' : '') : `${mobile ? 'Il telefono non permette a una pagina di elencare da sola i suoi file. ' : ''}Scegli file o una cartella intera: li vedrai qui come elenco. I file non vanno online.`, btn('Aggiungi file', () => pick(p, '#pf'), { className: 'main' }), btn('Aggiungi cartella', () => pick(p, '#pd'))); };
const everywhere = t => { openSearch(); $('#sq').value = t.trim(); $('#ss').value = 'all'; search(); };
/* icone grandi e anteprime */
const fmtWhen = t => { if (!t) return ''; const d = new Date(t), n = new Date(), y = new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1); return d.toDateString() === n.toDateString() ? d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : d.toDateString() === y.toDateString() ? 'ieri' : fmtDate(t); };
const svg = h => { const t = document.createElement('template'); t.innerHTML = h; return t.content.firstChild; };
const FOLDER = '<svg class="fold" viewBox="0 0 48 40" aria-hidden="true"><path d="M3 5a3 3 0 0 1 3-3h11l5 5h20a3 3 0 0 1 3 3v6H3z" fill="#4c9fd0"/><path d="M3 12a2 2 0 0 1 2-2h38a2 2 0 0 1 2 2v23a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="#7cc4ec"/></svg>';
const TINT = { pdf: '#d0362b', doc: '#2b66c4', sheet: '#1f8048', img: '#8a4fc0', av: '#b2520f', file: '#686870' };
const PCOL = { root: '#1f8048', '@recent': '#686870', '@shared': '#2b66c4', '@star': '#9a6a00', OneDrive: '#0b62b8', 'iCloud Drive': '#1579c4', 'Dropbox e altri cloud': '#5a4fc0', mem: '#3c3c43', '@pc': '#3c3c43' };
const PIC = { root: 'dir', '@recent': 'clock', '@shared': 'people', '@star': 'star', mem: 'phone', '@pc': 'pcs' };
const thumbs = new Map(); let tq = [], tb = 0, driveThumbs = 60;
const eye = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { eye.unobserve(e.target); tq.push(e.target); thumbRun(); } }), { rootMargin: '100px' }) : null;
async function thumbRun() {
  if (tb >= 2) return; const n = tq.shift(); if (!n) return; if (!n.isConnected) return thumbRun(); const it = n._it, k = it.src + it.id + it.mtime; tb++;
  try { if (it.src !== 'drive' || driveThumbs-- > 0) { const r = await SRC[it.src].read(it), c = el('canvas'), x = c.getContext('2d'); if (type(r) === 'pdf') { const d = await pdfDoc(r.bytes), g = await d.getPage(1), v = g.getViewport({ scale: 120 / g.getViewport({ scale: 1 }).height }); c.width = v.width; c.height = v.height; await g.render({ canvasContext: x, viewport: v }).promise; d.destroy(); } else { const u = URL.createObjectURL(new Blob([r.bytes], { type: MIME[ext(r.name)] || r.mime })), im = new Image(); im.src = u; await im.decode(); const z = 120 / Math.max(im.naturalWidth, im.naturalHeight); c.width = Math.max(1, im.naturalWidth * z); c.height = Math.max(1, im.naturalHeight * z); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); } const u = c.toDataURL('image/jpeg', .8); thumbs.set(k, u); n.replaceChildren(el('img', { src: u, alt: '' })); } } catch (e) { thumbs.set(k, ''); if (it.src === 'drive' && e?.code && e.code !== 'response_too_large') driveThumbs = 0; }
  tb--; thumbRun();
}
function art(it, h) {
  const a = el('span', { className: 'art' });
  if (h) { a.classList.add('place'); a.style.background = PCOL[it.id]; a.append(icon(PIC[it.id] || 'cloud')); return a; }
  if (it.dir) { a.append(svg(FOLDER)); return a; }
  const k = kind(it), t = thumbs.get(it.src + it.id + it.mtime); if (t) { a.append(el('img', { src: t, alt: '' })); return a; }
  const e = el('span', { className: 'page', textContent: (it.native ? { doc: 'DOC', sheet: 'FOGLIO' }[k] || 'G' : ext(it.name).slice(0, 4) || '?').toUpperCase() }); e.style.setProperty('--t', TINT[k]); a.append(e);
  if (eye && it.src !== 'one' && t == null && !it.native && (k === 'img' || k === 'pdf') && it.size && it.size < (it.src === 'drive' ? 1.5 : 12) * MB) { a._it = it; eye.observe(a); } return a;
}
/* menu “…” e barra in basso */
let openMenu; const closeMenu = () => { openMenu?.remove(); openMenu = null; };
addEventListener('click', e => { if (openMenu && !openMenu.contains(e.target)) closeMenu(); }); addEventListener('keydown', e => e.key === 'Escape' && closeMenu());
function menu(p, s) {
  if (openMenu) return closeMenu(); const w = SRC[p.src].writable(here(p).id), m = openMenu = el('div', { className: 'menu' }), add = (t, fn, on) => { const b = btn(t, () => { closeMenu(); fn(); }); if (on != null) b.setAttribute('aria-pressed', on); m.append(b); return b; }, sep = () => m.append(el('hr'));
  if (p.items && p.src !== 'home') add('Seleziona', () => { p.pick = true; draw(p); });
  if (!p.gate && w) add('Nuova cartella', () => newFolder(p));
  add(w ? 'Carica file qui' : 'Apri file', () => pick(p, '#pf')); add(w ? 'Carica cartella qui' : 'Apri cartella', () => pick(p, '#pd')); const tk = p.src === 'mem' && memKids.get('').get(here(p).id.split('/')[0]);
  if (tk) add('Aggiorna “' + tk.name + '”', () => refresh(p, tk)); else add('Aggiorna', () => { if (p.src === 'pc') roots = null; if (p.src === 'rec') oneRecent = null; load(p); });
  if (p.src === 'mem' && memKids.get('').size) add('Elimina tutte le copie', async () => { const all = [...memKids.get('').values()], tot = all.flatMap(t => leaves(t.id)).reduce((n, [, f]) => n + (f.lost ? 0 : f.size), 0); if (!await ask({ title: 'Eliminare tutte le copie?', text: `Explorer dimentica ${all.length} elementi e libera circa ${fmtSize(tot)}. I file originali restano al loro posto.`, ok: 'Elimina copie' })) return; for (const t of all) await mem.trash(t); load(p); });
  if (HOMEAPP && p.src === 'drive' && [...memKids.get('').values()].some(x => x.place === 'Google Drive')) add('File scelti a mano', () => go(p, [topOf('Google Drive')], 'mem'));
  if (HOMEAPP && p.src === 'drive' && driveOn() && !driveRW()) add('Attiva modifiche su Drive', async () => { if (await ask({ title: 'Attivare le modifiche?', text: 'Google ti chiederà di accedere di nuovo e di permettere a Explorer di modificare i file di Drive. Explorer lo farà solo quando lo chiedi tu, e ciò che elimini va nel cestino di Drive.', ok: 'Accedi con Google' })) glogin().catch(e => toast(errText(e))); });
  if (HOMEAPP && p.src === 'drive' && driveOn()) add('Scollega Google Drive', async () => { if (!await ask({ title: 'Scollegare Google Drive?', text: 'Explorer non potrà più leggere il tuo Drive finché non accedi di nuovo. I file su Drive non cambiano.', ok: 'Scollega' })) return; net('https://oauth2.googleapis.com/revoke', { method: 'POST', body: new URLSearchParams({ token: gauth.refresh }) }).catch(() => { }); gsave({ refresh: null, access: null, exp: null }); gchanged(); });
  if (p.src === 'one' && p.items) add('Apri in OneDrive', async () => { const d = await oneId().catch(() => ''); el('a', { href: SITES.OneDrive[1] + (here(p).id === 'root' || !d ? '' : `?cid=${encodeURIComponent(d)}&id=${encodeURIComponent(here(p).id)}`), target: '_blank', rel: 'noopener' }).click(); });
  if (p.src === 'one' && placeSub('OneDrive')) add('Copie aggiunte a mano', () => go(p, [topOf('OneDrive')], 'mem'));
  if (p.src === 'rec' && opened().length) add('Svuota aperti in Explorer', () => { localStorage.removeItem(RKEY); load(p); });
  if (p.src !== 'home' && p.src !== 'rec') add('Copia percorso cartella', () => copyText(folderPath(p)));
  if (p.src !== 'home') { sep(); for (const [k, t] of [['name', 'Ordina per nome'], ['date', 'Ordina per data'], ['size', 'Ordina per dimensione'], ['type', 'Ordina per tipo']]) add(t, () => { p.sort = k; save(); draw(p); }, p.sort === k); }
  m.append(el('div', { className: 'phone' }, el('hr'), el('p', { textContent: 'Riquadri aperti' }), el('div', { className: 'seg' }, ...[1, 2, 3, 4].map(n => { const b = btn(String(n), () => { closeMenu(); setCount(n); }); b.setAttribute('aria-pressed', n === count); b.setAttribute('aria-label', n + (n === 1 ? ' riquadro' : ' riquadri')); return b; }))));
  m.append(el('hr')); if (HOMEAPP) { add('Apri versione Claude', openClaude); if (localStorage.getItem(CKEY)) add('Cambia link versione Claude', () => openClaude(true)); } add('Aiuto', help); m.append(el('p', { textContent: VTEXT })); s.append(m); m.querySelector('button')?.focus();
}
async function newFolder(p) { const n = await ask({ title: 'Nuova cartella', input: 'Nuova cartella', ok: 'Crea' }); if (!n) return; try { if (badName(n)) throw new Error('Il nome contiene caratteri non ammessi.'); if (p.items?.some(x => x.name.toLowerCase() === n.toLowerCase())) throw new Error('Esiste già un elemento con questo nome.'); await SRC[p.src].mkdir(here(p).id, n); load(p); } catch (e) { toast(errText(e)); } }
function dock() {
  const d = $('#dock'), p = panes[active] || panes[0]; d.hidden = !!(p.view || p.pick || p.sel.size); const at = p.path[1]?.id;
  if (!d.children.length) for (const [k, ic, t] of [['@recent', 'clock', 'Recenti'], ['@shared', 'people', 'Condivisi'], ['', 'dir', 'Sfoglia'], ['cmp', 'cmp', 'Confronta']].filter(([k]) => k !== '@shared' || !HOMEAPP || driveOn())) { const b = btn('', () => { const p = panes[active]; k === 'cmp' ? (count < 2 ? (setCount(2), show(1), toast('Apri qui il secondo file o cartella, poi tocca di nuovo Confronta.')) : $('#bCmp').click()) : k ? openPlace(p, k) : go(p, [HOME]); }); b.dataset.k = k; b.append(icon(ic), t); d.append(b); }
  for (const b of d.children) b.setAttribute('aria-current', b.dataset.k !== 'cmp' && (b.dataset.k === at || (!b.dataset.k && at !== '@recent' && at !== '@shared')));
}
const msg = (t, d, ...b) => el('div', { className: 'msg' }, t ? el('b', { textContent: t }) : null, el('p', { textContent: d }), b.length ? el('div', {}, ...b) : null);
const gchanged = () => { $('#dock').replaceChildren(); thumbs.clear(); driveThumbs = 60; panes.slice(0, count).forEach(x => /^(drive|home|rec)$/.test(x.src) && load(x)); dock(); };
const ext_ = (t, href) => el('a', { href, target: '_blank', rel: 'noopener', textContent: t, className: 'lnk' });
function gsetup(p) {
  const fld = (k, label, type) => { const i = el('input', { type, value: gauth[k] || '', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, oninput: () => gsave({ [k]: i.value.trim() }) }); return el('label', {}, label, i); };
  const start = async () => { if (!/\.apps\.googleusercontent\.com$/.test(gauth.id || '')) return toast('L\'ID client finisce con .apps.googleusercontent.com: controllalo.'); if (!gauth.secret) return toast('Manca il segreto del client.'); try { await glogin(); } catch (e) { toast(errText(e)); } };
  const json = el('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { try { const w = JSON.parse(await json.files[0].text()).web; if (!w?.client_id || !w.client_secret) throw 0; gsave({ id: w.client_id, secret: w.client_secret }); draw(p); toast('Dati letti. Ora tocca Accedi con Google.'); } catch { toast('Non è il file scaricato da Google.'); } } });
  const paste = async () => { const t = await ask({ title: 'Codice di accesso', text: 'Incolla il codice copiato dopo l\'accesso a Google.', input: '', ok: 'Collega' }); if (!t) return; const [state, ...c] = t.split('~'); try { await gfinish(c.join('~'), state); toast('Google Drive collegato.'); gchanged(); } catch (e) { toast(errText(e)); } };
  const has = gauth.id && gauth.secret, form = el('details', { open: !has }, el('summary', { textContent: has ? 'Dati di collegamento' : 'Prima volta: 3 passaggi' }),
    el('ol', {}, el('li', {}, 'Apri ', ext_('la pagina di Google', 'https://console.cloud.google.com/auth/overview/personal'), ', scegli “Applicazione web” e come URI di reindirizzamento incolla questo indirizzo: ', el('code', { textContent: GBACK }), btn('Copia indirizzo', () => navigator.clipboard.writeText(GBACK).then(() => toast('Copiato.'), () => toast('Copialo a mano dal testo.')))),
      el('li', {}, 'Scarica il file JSON che Google ti offre alla fine e aprilo qui, oppure copia ID e segreto nei campi.', btn('Apri file JSON', () => json.click()), json, fld('id', 'ID client', 'text'), fld('secret', 'Segreto del client', 'password')),
      el('li', {}, 'Nello stesso progetto ', ext_('attiva l\'API Google Drive', 'https://console.cloud.google.com/apis/library/drive.googleapis.com'), '.')));
  return el('div', { className: 'msg gs' }, el('b', { textContent: 'Collega Google Drive' }), el('p', { textContent: 'Potrai anche rinominare, spostare, caricare e mettere nel cestino, solo quando lo chiedi tu. I dati passano solo tra questo dispositivo e Google.' }), form,
    el('div', {}, btn('Accedi con Google', start, { className: 'main' }), gauth.wait && Date.now() - gauth.wait.at < 6e5 ? btn('Incolla codice', paste) : '', btn('Scegli i file a mano', () => go(p, [topOf('Google Drive')], 'mem'))));
}
function gate(p) {
  if (p.gate === 'google') return gsetup(p);
  if (p.gate === 'gapi') return el('div', { className: 'msg' }, el('b', { textContent: 'Manca un passaggio su Google' }), el('p', {}, 'Nel progetto creato per Explorer ', ext_('attiva l\'API Google Drive', 'https://console.cloud.google.com/apis/library/drive.googleapis.com'), ', aspetta un paio di minuti e riprova.'), el('div', {}, btn('Riprova', () => load(p), { className: 'main' })));
  if (p.gate === 'drive') return msg('Google Drive non disponibile qui', 'Apri questa pagina su claude.ai o nell\'app Claude con il tuo account e consenti l\'uso del connettore Google Drive.', btn('Riprova', () => load(p), { className: 'main' }), btn('Altre posizioni', () => go(p, [HOME])));
  if (p.gate === 'one') return msg('OneDrive non disponibile qui', 'Apri questa pagina su claude.ai o nell\'app Claude con il tuo account e consenti l\'uso del connettore Microsoft 365.', btn('Riprova', () => load(p), { className: 'main' }), btn('Copie aggiunte a mano', () => go(p, [topOf('OneDrive')], 'mem')));
  if (p.gate === 'perm') return msg('Consenti l\'accesso ai file', 'Explorer potrà leggere e, solo quando lo chiedi, copiare, rinominare o cestinare file su questo computer.', btn('Consenti', async () => { try { const r = await desktop.permissions.request(['full-access']); if (r['full-access'] !== 'granted') await desktop.permissions.manage(); } catch (e) { toast(errText(e)); } load(p); }, { className: 'main' }));
  return msg('Serve l\'app sul computer', instState === 'installed' ? 'Explorer è già installato: aprilo per vedere tutto il disco.' : 'Per vedere tutto il disco, comprese le cartelle sincronizzate di OneDrive, iCloud e altri cloud, apri questa pagina nell\'app Claude per computer e installa Explorer. Dal browser puoi comunque aprire singole cartelle.', instState !== 'unavailable' ? btn(instState === 'installed' ? 'Apri l\'app' : 'Installa Explorer', install, { className: 'main' }) : null, btn('Scegli cartella', () => { go(p, [{ id: '', name: START.mem[2] }], 'mem'); pick(p, '#pd'); }));
}
async function install() { try { await (instState === 'installed' ? desktop.install.open() : desktop.install.request()); instState = await desktop.install.state(); header(); } catch (e) { toast(errText(e)); } }
function openItem(p, it, trail = []) { if (p.src === 'home') openPlace(p, it.id); else if (it.dir) go(p, [...p.path, ...trail, { id: it.id, name: it.name }]); else if (it.mime === SHORT) toast('I collegamenti si aprono solo in Drive.'); else openFile(p, it); }

/* ---------- aggiungi, copia, rinomina, elimina ---------- */
let pickPane, pickOver = null;
const refresh = (p, it) => { pick(p, it.dir ? '#pd' : '#pf'); pickOver = it.id; };
const pick = (p, id) => { pickPane = p; pickOver = null; $(id).value = ''; $(id).click(); };
for (const id of ['#pf', '#pd']) $(id).onchange = e => { const fs = [...e.target.files]; if (!fs.length) ask({ title: 'Non è arrivato nessun file', text: 'La cartella è vuota, oppure il telefono non ha passato i suoi file. ' + CLOUDTIP, only: true }); else if (pickOver) { const p = pickPane, k = pickOver; memPick(fs.map(f => [f, f.webkitRelativePath || f.name]), k).then(() => panes.slice(0, count).forEach(x => x.src === 'mem' && !x.view && load(x))); } else addFiles(pickPane, fs.map(f => [f, f.webkitRelativePath || f.name])); };
const PNAMES = ['Su questo dispositivo', 'OneDrive', 'iCloud Drive', 'Dropbox e altri cloud'];
async function askPlace(from, list) { // l'iPhone apre l'ultima posizione usata e non dice da dove arriva la scelta
  const tops = [...new Set(list.map(([, r]) => r.split('/').filter(Boolean)[0]))], a = await ask({ title: `Arriva da ${from === 'Dropbox e altri cloud' ? 'un altro cloud' : from}?`, text: `Hai scelto ${tops.length === 1 ? '“' + tops[0] + '”' : tops.length + ' elementi'} (${list.length} file). Il telefono non comunica da quale posizione arriva, quindi confermalo tu.`, input: '', choice: true, chips: ['Sì, da ' + (from === 'Dropbox e altri cloud' ? 'un altro cloud' : from), 'No, dal dispositivo'] });
  return a == null ? null : a[0] === 'S' ? from : '';
}
async function changePlace(p, items) {
  const a = await ask({ title: 'Dove vuoi mostrarlo?', text: 'Cambia solo la posizione in cui compare qui. I file non si spostano.', input: '', choice: true, chips: PNAMES }); if (!a) return;
  for (const it of items) { it.place = a === PNAMES[0] ? '' : a; if (idb) await done(record(it)).catch(() => { }); } load(p); toast('Ora è in “' + a + '”.');
}
async function addFiles(p, list) {
  if (p.src === 'mem' || !SRC[p.src].writable(here(p).id) || p.gate) { const t = p.src === 'mem' ? p.path.find(c => c.id.startsWith(CL)) : null, from = t ? t.id.slice(CL.length) : ''; const place = from ? await askPlace(from, list) : ''; if (place == null) return; await memPick(list, null, place); return go(p, [topOf(place)], 'mem'); }
  const tmp = new Map(); // carica nella cartella aperta, ricreando le sottocartelle
  const dest = p.path.slice(), src = p.src, S = SRC[src], names = new Set((await S.list(here(p).id)).map(x => x.name.toLowerCase())); let ok = 0, bad = [];
  const top = new Map(), folder = async parts => { if (!parts.length) return here({ path: dest }).id; const k = parts.join('/'); if (!tmp.has(k)) { const par = await folder(parts.slice(0, -1)); let n = parts[parts.length - 1]; if (parts.length === 1) { n = unique(names, n); top.set(parts[0], n); } tmp.set(k, (await S.mkdir(par, n)).id); } return tmp.get(k); };
  for (const [f, r] of list) { toast(`Carico ${ok + bad.length + 1} di ${list.length}…`, 0); const parts = r.split('/').filter(Boolean), n = parts.pop(); try { const par = await folder(parts); await S.write(par, parts.length ? n : unique(names, n), new Uint8Array(await f.arrayBuffer()), f.type); ok++; } catch (e) { bad.push(n + ': ' + errText(e)); } }
  report('Caricati', ok, bad); load(p);
}
const report = (v, ok, bad) => { $('#toast').hidden = true; bad.length ? ask({ title: `${v}: ${ok}. Non riusciti: ${bad.length}`, text: bad.slice(0, 8).join('\n') }) : toast(`${v}: ${ok}`); };
const unique = (set, name) => { let n = name, k = 2; const x = /^(.+?)(\.[^.]+)?$/.exec(name) || [, name, '']; while (set.has(n.toLowerCase())) n = `${x[1]} (${k++})${x[2] || ''}`; set.add(n.toLowerCase()); return n; };
const badName = n => /[\\/:*?"<>|]/.test(n) || n === '.' || n === '..';
async function rename(p, it) {
  const n = await ask({ title: 'Rinomina', input: it.name, ok: 'Rinomina' }); if (!n || n === it.name) return;
  try { if (badName(n)) throw new Error('Il nome contiene caratteri non ammessi.'); await SRC[p.src].rename(it, n); load(p); } catch (e) { toast(errText(e)); }
}
async function remove(p, c) {
  if (p.src !== 'mem' && !await ask({ title: c.length === 1 ? 'Eliminare questo elemento?' : `Eliminare ${c.length} elementi?`, text: c.slice(0, 6).map(x => x.name).join('\n') + (c.length > 6 ? '\n…' : '') + '\nPotrai recuperarli dal cestino.', ok: 'Sposta nel cestino' })) return;
  let ok = 0; const bad = []; for (const it of c) try { await SRC[p.src].trash(it); ok++; } catch (e) { bad.push(it.name + ': ' + errText(e)); }
  report(p.src === 'mem' ? 'Tolti' : 'Nel cestino', ok, bad); load(p);
}
async function transfer(from, items, to, move) {
  if (to.gate || !SRC[to.src].writable(here(to).id)) return toast(to.src === 'mem' ? 'Il riquadro di destinazione mostra i file del dispositivo, che sono in sola lettura: apri lì Drive o il computer, oppure usa Scarica.' : 'Nel riquadro di destinazione apri una cartella in cui copiare.');
  if (items.some(x => x.src === to.src && to.path.some(c => c.id === x.id))) return toast('Non puoi copiare una cartella dentro sé stessa.');
  const S = SRC[from.src], D = SRC[to.src], dest = here(to), bad = []; let ok = 0;
  if (move && items.every(x => (x.up ?? here(from).id) === dest.id)) return toast('Sono già in questa cartella.');
  if (move && !await ask({ title: `Spostare ${items.length === 1 ? '“' + items[0].name + '”' : items.length + ' elementi'}?`, text: 'Destinazione: ' + dest.name, ok: 'Sposta' })) return;
  let names; try { names = new Set((await D.list(dest.id)).map(x => x.name.toLowerCase())); } catch (e) { return toast(errText(e)); }
  const put = async (it, pid, name) => {
    toast('Copio ' + it.name + '…', 0);
    if (it.dir) { const kids = await S.list(it.id), d = await D.mkdir(pid, name), u = new Set(); for (const k of kids) { if (k.link) continue; try { await put(k, d.id, unique(u, k.name)); } catch (e) { bad.push(k.name + ': ' + errText(e)); } } return; }
    if (it.src === to.src) await SRC[it.src].copy(it, pid, name); else { const r = await S.read(it); const n = r.name === it.name ? name : name + r.name.slice(it.name.length); if (to.src === 'pc' && badName(n)) await D.write(pid, n.replace(/[\\/:*?"<>|]/g, '_'), r.bytes, r.mime); else await D.write(pid, n, r.bytes, r.mime); } ok++;
  };
  for (const it of items) try { const n = unique(names, it.name), safe = to.src === 'pc' && it.dir ? n.replace(/[\\/:*?"<>|]/g, '_') : n; if (move) { await S.move(it, dest.id, n); ok++; } else await put(it, dest.id, safe); } catch (e) { bad.push(it.name + ': ' + errText(e)); }
  report(move ? 'Spostati' : 'File copiati', ok, bad); load(to); if (move) load(from);
}
async function onDrop(e, p) {
  const k = e.dataTransfer.getData('application/x-explorer'); if (k !== '') { const f = panes[+k]; if (f !== p) transfer(f, chosen(f), p, false); return; }
  const list = [], ents = [...e.dataTransfer.items].map(x => x.webkitGetAsEntry?.()).filter(Boolean);
  const walk = async (en, pre) => { if (en.isFile) list.push([await new Promise((a, b) => en.file(a, b)), pre + en.name]); else { const r = en.createReader(); for (; ;) { const b = await new Promise((a, c) => r.readEntries(a, c)); if (!b.length) break; for (const x of b) await walk(x, pre + en.name + '/'); } } };
  try { for (const en of ents) await walk(en, ''); if (list.length) addFiles(p, list); } catch (x) { toast(errText(x)); }
}
/* fuori da Claude: foglio di condivisione dell'iPhone ("Salva su File") oppure download normale */
const shareOut = { async save({ filename, data }) { const f = new File([data], filename, { type: MIME[ext(filename)] || 'application/octet-stream' }); if (mobile && navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(e => { throw e.name === 'AbortError' ? { code: 'declined' } : e; }); const u = URL.createObjectURL(data); el('a', { href: u, download: filename }).click(); setTimeout(() => URL.revokeObjectURL(u), 60000); } };
async function download(it) {
  try { toast('Preparo il file…', 0); const r = await SRC[it.src].read(it); await downloads.save({ filename: r.name, data: new Blob([r.bytes]) }); toast('File salvato.'); }
  catch (e) { toast(e.code === 'declined' ? 'Salvataggio annullato.' : /extension/.test(e.code) ? 'Questo tipo di file non si può scaricare da qui.' : errText(e)); }
}

/* ---------- lettura dei contenuti ---------- */
function decode(b) {
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b); if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b);
  if (b.subarray(0, 8000).includes(0)) return null; try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { }
  const h = b.subarray(0, 8000); let c = 0; for (const x of h) if (x < 9 || (x > 13 && x < 32)) c++; return c > h.length / 100 ? null : new TextDecoder('windows-1252').decode(b);
}
const type = r => { const x = ext(r.name), m = r.mime || ''; if (x === 'docx' || m.includes('wordprocessingml')) return 'docx'; if (['xlsx', 'xls', 'xlsm', 'ods'].includes(x) || m.includes('spreadsheetml')) return 'xlsx'; if (x === 'pdf' || m === 'application/pdf') return 'pdf'; const g = m || MIME[x] || ''; return x === 'svg' || g.startsWith('image/') ? 'img' : g.startsWith('video/') ? 'video' : g.startsWith('audio/') ? 'audio' : 'text'; };
const wb = async r => { const X = await XLSX_(); const w = X.read(r.bytes, { type: 'array', cellDates: true }); return w.SheetNames.map(n => [n, X.utils.sheet_to_json(w.Sheets[n], { header: 1, raw: false, defval: '' })]); };
async function textOf(r) {
  const t = type(r);
  if (t === 'docx') return (await (await mammoth_()).extractRawText({ arrayBuffer: r.bytes.slice().buffer })).value.replace(/\n{2,}/g, '\n');
  if (t === 'xlsx') return (await wb(r)).map(([n, rows]) => `[${n}]\n` + rows.map(c => c.map(v => String(v).replace(/\n/g, ' ')).join(' | ').replace(/( \| )+$/, '')).join('\n')).join('\n');
  if (t === 'pdf') { const d = await pdfDoc(r.bytes); let o = ''; for (let i = 1; i <= d.numPages; i++) { const c = await (await d.getPage(i)).getTextContent(); o += c.items.map(x => (x.str || '') + (x.hasEOL ? '\n' : '')).join('') + '\n'; } d.destroy(); return o.trim() ? o : null; }
  return t === 'text' ? decode(r.bytes) : null;
}
async function openFile(p, it) {
  const seq = ++p.seq; closeView(p); const v = p.view = { item: it, node: msg('', 'Apro il file…'), urls: [] }; draw(p);
  try { const r = await SRC[it.src].read(it, true); if (p.seq !== seq) return; remember(it).catch(() => { }); v.node = await render(r, v, () => p.seq === seq); if (r.only) v.node.prepend(el('p', { className: 'stat', textContent: r.only })); } catch (e) { v.node = msg('Non riesco ad aprire il file', errText(e)); }
  if (p.seq === seq && p.view === v) draw(p); else v.urls.forEach(u => URL.revokeObjectURL(u));
}
const NOPE = () => msg('Anteprima non disponibile', 'Questo formato non si può mostrare qui.');
async function render(r, v, live) {
  const t = type(r), box = el('div'), url = m => { const u = URL.createObjectURL(new Blob([r.bytes], { type: m })); v.urls.push(u); return u; };
  if (t === 'img' || t === 'video' || t === 'audio') { const m = MIME[ext(r.name)] || r.mime, n = el(t, t === 'img' ? { alt: r.name } : { controls: true }); n.onerror = () => n.replaceWith(NOPE()); n.src = url(m); box.append(n); return box; }
  if (t === 'docx') {
    const [m, P] = await Promise.all([mammoth_(), lib('dompurify@3.5.0/dist/purify.min.js', 'DOMPurify')]); const h = (await m.convertToHtml({ arrayBuffer: r.bytes.slice().buffer })).value;
    box.className = 'doc'; const host = el('div'); const root = host.attachShadow({ mode: 'open' }); root.append(el('style', { textContent: 'img{max-width:100%;height:auto}table{border-collapse:collapse}td,th{border:1px solid currentColor;padding:4px 8px}a{color:inherit}' }), P.sanitize(h, { RETURN_DOM_FRAGMENT: true, FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select'], FORBID_ATTR: ['style', 'color', 'bgcolor'] })); box.append(host); return box;
  }
  if (t === 'xlsx') { for (const [n, rows] of await wb(r)) { const tb = el('table', {}, ...rows.slice(0, 1000).map(c => el('tr', {}, ...c.slice(0, 60).map(x => el('td', { textContent: x }))))); box.append(el('h3', { textContent: n }), el('div', { className: 'scroll' }, tb)); if (rows.length > 1000) box.append(el('p', { textContent: `Prime 1000 righe di ${rows.length}.` })); } return box; }
  if (t === 'pdf') {
    const d = await pdfDoc(r.bytes); let i = 1; const more = btn('', () => next()); const next = async () => { more.disabled = true; const end = Math.min(i + 9, d.numPages); for (; i <= end && live(); i++) { const pg = await d.getPage(i), vp = pg.getViewport({ scale: Math.min(2, 1400 / pg.getViewport({ scale: 1 }).width) }), c = el('canvas', { width: vp.width, height: vp.height }); await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; more.before(c); } more.disabled = false; more.hidden = i > d.numPages; more.textContent = `Altre pagine (${d.numPages - i + 1})`; };
    box.append(more); await next(); return box;
  }
  const s = decode(r.bytes); if (s == null) return NOPE(); box.append(el('pre', { textContent: s.slice(0, 400000) })); if (s.length > 400000) box.append(el('p', { textContent: 'Mostro solo la prima parte del file.' })); return box;
}
function drawView(p, s) {
  const it = p.view.item, i = panes.indexOf(p);
  s.replaceChildren(el('div', { className: 'vh' }, ibtn('back', 'Indietro', () => { p.seq++; up(p); if (!p.items || p.part) load(p); }), el('strong', { textContent: it.name, title: it.name }), ibtn('copy', 'Percorso', () => showPath([it])), downloads ? btn('Scarica', () => download(it)) : null, /^https:\/\//.test(it.url || '') ? el('a', { href: it.url, target: '_blank', rel: 'noopener', textContent: it.src === 'one' ? 'Apri in OneDrive' : 'Apri in Drive' }) : null, closeBtn(p)), el('div', { className: 'view' }, p.view.node)); s.dataset.at = ''; drawTabs(); dock();
}

/* ---------- percorso completo ---------- */
const diskPath = id => /^[A-Za-z]:/.test(id) ? id.replace(/\//g, '\\') : id;
const names = path => path.filter(c => c.id !== '@home').map(c => c.name).join('/');
const folderPath = p => p.src === 'pc' && here(p).id !== '@pc' ? diskPath(here(p).id) : names(p.path);
const fullPath = async it => it.src === 'pc' ? diskPath(it.id) : names(await SRC[it.src].locate(it)) + '/' + it.name;
const copyText = (t, box) => navigator.clipboard.writeText(t).then(() => { if (box) $('#path').close(); toast('Copiato.'); }, () => { if (box) { box.focus(); box.select(); toast('Tieni premuto sul testo e scegli Copia.'); } else showText('Percorso', t); });
function showText(title, text, links = '') {
  const d = $('#path'), t = d.querySelector('textarea'); d.querySelector('h2').textContent = title; t.value = text; t.rows = Math.min(10, Math.max(3, text.split('\n').length + 1));
  d.querySelector('.ab').replaceChildren(btn('Chiudi', () => d.close()), links ? btn('Copia link', () => { t.value = links; copyText(links, t); }) : '', btn('Copia percorso', () => { t.value = text; copyText(text, t); }, { className: 'main' })); if (!d.open) d.showModal();
}
async function showPath(items) {
  toast('Leggo il percorso…', 0);
  try { const l = []; for (const it of items) l.push(await fullPath(it)); $('#toast').hidden = true; showText(items.length === 1 ? items[0].name : items.length + ' percorsi', l.join('\n'), items.map(x => x.url).filter(u => /^https:\/\//.test(u || '')).join('\n')); } catch (e) { toast(errText(e)); }
}

/* ---------- versione dentro Claude: il link è personale, quindi lo incolla l'utente e resta sul dispositivo ---------- */
const CKEY = 'explorer.claude';
async function openClaude(change) {
  const url = localStorage.getItem(CKEY); if (url && change !== true) return el('a', { href: url, target: '_blank', rel: 'noopener' }).click();
  const t = await ask({ title: 'Versione Claude', text: 'Incolla il link di Explorer in Claude. Serve solo la prima volta e resta su questo dispositivo.', input: '', ok: 'Salva' }); if (!t) return;
  if (!/^https:\/\/claude\.ai\/\S+$/.test(t)) return toast('Il link deve iniziare con https://claude.ai/');
  localStorage.setItem(CKEY, t); toast('Link salvato. Tocca di nuovo “Apri versione Claude”.');
}

/* ---------- aiuto ---------- */
const HELP = [
  ['Cosa vuol dire “Collegato”', ['Google Drive: a ogni apertura di Posizioni Explorer fa una lettura di prova e scrive se è collegato e quando l\'ha verificato.', HOMEAPP ? 'OneDrive collegato si trova nella versione Claude. Qui, come iCloud e gli altri cloud, contiene solo le copie che aggiungi tu, e l\'elenco può essere incompleto o vecchio.' : 'OneDrive è collegato attraverso il connettore Microsoft 365 di Claude, con la stessa verifica. iCloud e gli altri cloud no: contengono solo le copie che aggiungi tu, e l\'elenco può essere incompleto o vecchio.', 'Dentro ogni cloud c\'è un pulsante, per esempio “Apri OneDrive”, che apre il cloud vero fuori da Explorer.', 'Quando aggiungi qualcosa a un cloud, Explorer ti chiede da dove arriva, perché l\'iPhone non lo comunica.', 'Se una cartella è nel posto sbagliato: “…”, “Seleziona”, toccala e scegli “Cambia posizione”.']],
  ['Aggiungere e aggiornare cartelle', ['In Posizioni apri “Su questo dispositivo” o un cloud e tocca “Aggiungi file” o “Aggiungi cartella”.', 'Explorer ne tiene una copia. Gli originali non cambiano.', 'Per vedere le novità tocca la freccia circolare accanto alla cartella e sceglila di nuovo.', 'Per togliere una copia: “…”, “Seleziona”, tocca la cartella e poi “Togli dall\'elenco”.']],
  ['Cercare', ['Scrivi in “Cerca” per cercare nella cartella aperta. In quelle aggiunte da te cerca anche nelle sottocartelle.', 'Tocca “Cerca … ovunque” in fondo all\'elenco per cercare in tutte le posizioni collegate.', 'Con * e ? cerchi per modello, come in Windows: * vale per qualsiasi testo, ? per un solo carattere. “*fatt*.pdf” trova i PDF con “fatt” nel nome, “fatt*” quelli che iniziano così.', 'Maiuscole e accenti non contano.', 'Su Google Drive, senza *, si trova solo l\'inizio delle parole: per cercare anche in mezzo scrivi *parola*. Può richiedere più tempo.', 'Attiva “Anche nel contenuto” per cercare dentro i documenti (senza * e ?).']],
  ['Recenti', ['Un solo elenco per tutte le posizioni: sotto ogni file leggi da dove arriva.', 'Se arrivi da una cartella o da una posizione vedi prima i suoi file. Con i pulsanti in alto passi a “Tutti” o a un\'altra posizione.', 'Vedi i file aggiunti sul dispositivo, dal più nuovo (data di apertura in Explorer o di modifica)' + (HOMEAPP ? ' e, se Google Drive è collegato, gli ultimi che hai visto lì.' : ', gli ultimi visti su Google Drive e gli ultimi modificati su OneDrive (PDF, Word, Excel, PowerPoint e foto JPG).'), 'Aprire un file fuori da Explorer, per esempio nell\'app File, non lo sposta in cima: l\'iPhone non lo comunica.', '“…”, “Seleziona”, tocca un file e poi “Cartella” per aprire la posizione in cui si trova.']],
  ['Percorso completo', ['Sotto “Cerca” vedi il percorso della cartella aperta: il pulsante accanto lo copia.', 'Per un file o più: “…”, “Seleziona”, tocca i file e poi “Percorso”. Lo trovi anche nei risultati della ricerca e nel file aperto.', 'Per i file di Google Drive puoi copiare anche il link.', 'Su iPhone, OneDrive e iCloud il percorso parte dalla cartella che hai scelto: quello interno non viene comunicato. Sul computer è quello vero del disco.']],
  ['Più riquadri e confronto', ['Apri “…” e scegli da 1 a 4 riquadri. Sul telefono scorri di lato per passare dall\'uno all\'altro; la X ne chiude uno.', 'Apri un file o una cartella in due riquadri e tocca “Confronta”: vedi cosa cambia.']],
  ['Google Drive', [...(HOMEAPP ? ['La prima volta apri Google Drive in Posizioni e segui i passaggi.', 'Se leggi “sola lettura”, apri Google Drive, tocca “…” e poi “Attiva modifiche su Drive”.'] : []), 'Nuova cartella e caricamento: “…” dentro una cartella di Drive.', 'Rinominare o eliminare: “…”, “Seleziona”, tocca il file e scegli. Gli eliminati vanno nel cestino di Drive.', 'Spostare: seleziona il file, tocca “Sposta…”, apri la destinazione nel riquadro 2, torna al riquadro 1 e tocca “Sposta in 2”.']],
  ['File dell\'iPhone e iCloud', ['Qui li vedi, cerchi e confronti, ma non puoi modificare gli originali: usa l\'app File di Apple.', 'In File tocca “Sfoglia” e scegli iCloud Drive o iPhone. Tieni premuto un file per Rinomina, Sposta o Elimina.', 'I file eliminati si recuperano da “Sfoglia”, “Eliminati di recente”.', 'Poi torna in Explorer e aggiorna la cartella.']],
  ['Se da iCloud o OneDrive mancano file', ['Scegliendo una cartella, i file dentro appaiono grigi: è normale. Entra nella cartella e tocca “Apri” in alto.', 'L\'iPhone passa a Explorer solo ciò che riesce a leggere in quel momento. Sotto la cartella vedi quanti file sono arrivati.', 'iCloud: nell\'app File scarica prima la cartella sul telefono, poi in Explorer tocca Aggiorna.', 'OneDrive e altri cloud: spesso l\'iPhone non lascia scegliere la cartella intera. Usa “Aggiungi file” e selezionali insieme.', '“Solo nome” vuol dire che il file si trova con la ricerca ma non si apre.']],
  ...(HOMEAPP ? [] : [['OneDrive', ['Sfogli le cartelle, apri i file e cerchi. La prima volta Claude chiede il permesso di usare Microsoft 365.', 'Nuova cartella e caricamento (fino a 1 MB a file): “…” dentro una cartella.', 'Rinominare, spostare o eliminare: come su Google Drive. Gli eliminati vanno nel cestino di OneDrive.', 'Nell\'elenco non c\'è la data: Microsoft la comunica solo nei risultati della ricerca.', 'Cerca trova parole intere o il loro inizio. Con * legge anche le cartelle, fino a 200: in una cartella precisa è più completo.', 'Video, audio e file molto grandi si aprono con “Apri in OneDrive”.']]]),
  [HOMEAPP ? 'OneDrive' : 'OneDrive: copie aggiunte a mano', ['Qui vedi solo copie. Per modificare usa l\'app OneDrive.', '“+” aggiunge file e cartelle; i tre puntini accanto al file servono per rinominare, spostare o eliminare.', 'Poi torna in Explorer e aggiorna la cartella.']],
  ['PC e Mac', ['Per modificare i file del computer apri Explorer nell\'app Claude per computer e premi “Installa”.', 'Apri Explorer installato, scegli “Questo computer” e premi “Consenti”.', 'Se OneDrive e iCloud sono sincronizzati sul computer, compaiono nell\'elenco e puoi modificarli da lì.', 'Attenzione: un file eliminato da una cartella sincronizzata sparisce da tutti i dispositivi. Fai la prima prova con un file poco importante.']],
  ...(HOMEAPP ? [['Versione Claude', ['“Apri versione Claude”, in fondo a Posizioni e in “…”, apre Explorer dentro Claude. La prima volta incolla il link.', 'Le due versioni sono separate: le cartelle aggiunte in una non compaiono nell\'altra.']]] : []),
  ['I tuoi dati', ['Le copie restano nella memoria di questo dispositivo.', HOMEAPP ? 'Se colleghi Google Drive, i dati passano solo tra il dispositivo e Google.' : 'Google Drive e OneDrive passano dai connettori del tuo account Claude.', HOMEAPP ? 'Se elimini Explorer dalla schermata Home, le copie si perdono. Gli originali restano.' : 'Sul telefono le copie si perdono quando chiudi del tutto l\'app Claude. Gli originali restano.']]
];
function help() {
  $('#hb').replaceChildren(...HELP.map(([t, l]) => el('details', { name: 'aiuto' }, el('summary', { textContent: t }), el('ul', {}, ...l.map(x => el('li', { textContent: x }))))), el('p', { className: 'stat', textContent: VTEXT }));
  $('#help').showModal();
}

/* ---------- cerca ---------- */
let run = 0;
function openSearch() {
  const s = $('#ss'), old = s.value; s.replaceChildren(new Option('Ovunque', 'all'), ...(HOMEAPP && !driveOn() ? [] : [new Option('Google Drive', 'drive')]), ...(oneOn() ? [new Option('OneDrive', 'one')] : []), ...(desktop?.fs ? [new Option('Questo computer', 'pc')] : []), new Option('Su questo dispositivo', 'mem'), ...[...new Set([...memKids.get('').values()].map(x => x.place).filter(Boolean))].map(c => new Option(c === 'OneDrive' && oneOn() ? 'OneDrive: copie' : topOf(c).name, CL + c)), ...panes.slice(0, count).map((p, i) => p.gate || p.src === 'home' || p.src === 'rec' ? null : new Option(`Riquadro ${i + 1}: ${here(p).name}`, 'p' + i)).filter(Boolean));
  if ([...s.options].some(o => o.value === old)) s.value = old; $('#search').showModal(); $('#sq').focus();
}
const TYPEQ = { doc: ["'" + G + "document'", "'application/msword'", "'" + OX + "wordprocessingml.document'", "'text/plain'"], sheet: ["'" + G + "spreadsheet'", "'application/vnd.ms-excel'", "'" + OX + "spreadsheetml.sheet'", "'text/csv'"], pdf: ["'application/pdf'"], dir: ["'" + G + "folder'"] };
async function search() {
  const id = ++run, text = $('#sq').value.trim().normalize('NFC'), ty = $('#st').value, wild = isWild(text), deep = $('#sc').checked && !wild, sc = $('#ss').value, out = $('#sr'), stop = () => id !== run;
  if (!text) return $('#sq').focus();
  out.replaceChildren(); const notes = []; let n = 0, scanned = 0; const seen = new Set(), stat = () => { if (!stop()) $('#sst').textContent = `Cerco… ${n} risultati${scanned ? `, ${scanned} elementi esaminati` : ''}`; }; stat(); $('#sgo').textContent = 'Ferma';
  const add = (it, where) => { const k = it.src + it.id; if (stop() || seen.has(k) || (ty && kind(it) !== ty) || n >= 500) return; seen.add(k); n++; out.append(el('div', { className: 'hit' }, icon(kind(it)), el('span', {}, el('b', { textContent: it.name }), el('small', { textContent: [it.src === 'mem' ? names([topOf(memKids.get('').get(it.id.split('/')[0])?.place), ...it.id.split('/').slice(0, -1).map((n, i) => ({ id: n, name: i ? n : memKids.get('').get(n)?.name || n }))]) + (memKids.get('').get(it.id.split('/')[0])?.place ? ' · copia' : '') + (/nel contenuto/.test(where) ? ' · nel contenuto' : '') : it.src === 'pc' ? diskPath(where) : where, fmtSize(it.size), fmtDate(it.mtime)].filter(Boolean).join(' · ') })), el('div', {}, ...[...Array(count).keys()].map(k => { const b = btn(String(k + 1), () => openHit(it, k)); b.setAttribute('aria-label', 'Apri nel riquadro ' + (k + 1)); b.title = 'Apri nel riquadro ' + (k + 1); return b; }), btn('Cartella', () => openHit(it, active < count ? active : 0, true)), btn('Percorso', () => showPath([it]))))); stat(); };
  const words = text.toLowerCase().split(/\s+/), fw = words.map(fold), hit = wild ? wildcard(text) : s => { const l = fold(s); return fw.every(w => l.includes(w)); }; if (wild && $('#sc').checked) notes.push('* e ? valgono solo per i nomi, non per il contenuto');
  const onDrive = async folder => {
    await ready.mcp; const start = /^[a-z0-9]{2,}/i.exec(text)?.[0]; // Drive cerca solo l'inizio delle parole: con * e ? si leggono i nomi e si filtrano qui
    let qy = wild ? (start ? `${QNAME} contains '${start}'` : `mimeType != 'application/x-nessuno'`) : deep ? `fullText contains '${q(text)}'` : words.map(w => `${QNAME} contains '${q(w)}'`).join(' and ');
    if (TYPEQ[ty]) qy += ` and (${TYPEQ[ty].map(m => 'mimeType = ' + m).join(' or ')})`; else if (ty === 'img') qy += " and mimeType contains 'image/'"; else if (ty === 'av') qy += " and (mimeType contains 'video/' or mimeType contains 'audio/')";
    if (folder && folder !== 'root') qy += folder === '@shared' ? ' and sharedWithMe = true' : folder === '@star' ? ' and starred = true' : folder[0] === '@' || HOMEAPP ? '' : ` and '${q(folder)}' in ancestors`;
    const res = await driveQuery(qy, { max: wild ? (HOMEAPP ? 50000 : 5000) : 500, pageSize: wild && HOMEAPP ? 1000 : 100, stop: () => stop() || n >= 500, onPage: async pg => { if (wild) { scanned += pg.length; stat(); } for (const f of pg) if ((!wild || hit(f.name)) && (!HOMEAPP || !folder || folder === 'root' || folder[0] === '@' || await ginside(f, folder))) add(f, 'Google Drive'); } });
    if (wild && res.partial && !stop() && n < 500) notes.push(`Google Drive: controllati solo i primi ${res.length} elementi`);
  };
  const onOne = async (start = 'root', under = '') => { // OneDrive cerca parole intere o il loro inizio; con * e ? si leggono anche le cartelle, una per una
    const at = p => ['OneDrive', p].filter(Boolean).join('/'), inside = f => !under || f.fp === under || f.fp.startsWith(under + '/'), page = pg => pg.forEach(f => { if (inside(f) && (deep && !f.dir || hit(f.name))) add(f, at(f.fp)); });
    const words = wild ? text.split(/[*?]+/).map(x => x.trim()).sort((a, b) => b.length - a.length)[0] : text; let more = false;
    if (words.length > 1) {
      if (ty !== 'dir') more = await oneHits('sharepoint_search', { query: words, ...(ty === 'pdf' && { fileType: 'pdf' }) }, { stop: () => stop() || n >= 500, max: 500, onPage: page });
      if (!stop() && (!ty || ty === 'dir')) more = await oneHits('sharepoint_folder_search', { name: words }, { stop: () => stop() || n >= 500, max: 500, onPage: page }) || more;
    }
    if (!wild) { if (more && !stop()) notes.push('OneDrive: mostrati solo i primi risultati'); return; }
    let level = [[start, under]], read = 0; const LIMIT = 200;
    while (level.length && read < LIMIT && !stop() && n < 500) {
      const now = level.splice(0, LIMIT - read), next = [];
      await pool(now, 3, async ([d, path]) => { if (stop() || n >= 500) return; read++; let l; try { l = await one.list(d); } catch (e) { if (e.code === 'rate_limited') { read = LIMIT; } else more = true; return; } scanned += l.length; for (const f of l) { if (hit(f.name)) add(f, at(path)); if (f.dir) next.push([f.id, path ? path + '/' + f.name : f.name]); } stat(); });
      level = [...level, ...next];
    }
    if (!stop() && n < 500 && (level.length || more)) notes.push(`OneDrive: lette ${Math.min(read, LIMIT)} cartelle, possono mancare risultati. Prova dentro una cartella o senza *`);
  };
  const walk = async (src, start, label) => {
    const S = SRC[src], todo = [start], done = new Set();
    while (todo.length && !stop() && n < 500) {
      const d = todo.shift(); if (done.has(d)) continue; done.add(d); let items; try { items = await S.list(d); } catch { continue; }
      for (const it of items) { if (stop()) return; scanned++; if (it.dir && !it.link && !/^(node_modules|AppData|Library|Windows|Program Files.*|System Volume Information)$/i.test(it.name)) todo.push(it.id); if (hit(it.name)) add(it, src === 'pc' ? parentOf(it.id) : label); else if (deep && !it.dir && it.size < 8 * MB && (!ty || kind(it) === ty) && !['img', 'av'].includes(kind(it))) try { const t = await textOf(await S.read(it)); if (t && hit(t)) add(it, (src === 'pc' ? parentOf(it.id) : label) + ' · nel contenuto'); } catch { } }
      stat(); await new Promise(r => setTimeout(r));
    }
  };
  const jobs = []; const pcGo = async s => { if (!desktop?.fs) return; if (await desktop.permissions.state('full-access') !== 'granted') return notes.push('computer: apri prima “Questo computer” e consenti l\'accesso'); await pc.list('@pc'); await walk('pc', s || home, ''); };
  if (sc[0] === 'p' && sc !== 'pc') { const p = panes[+sc[1]], h = here(p).id; jobs.push(p.src === 'drive' ? onDrive(h) : p.src === 'one' ? onOne(h, p.path.slice(2).map(c => c.name).join('/')) : p.src === 'pc' ? pcGo(h === '@pc' ? null : h) : walk('mem', h, 'Dispositivo')); }
  else { if ((!HOMEAPP || driveOn()) && (sc === 'all' || sc === 'drive')) jobs.push(onDrive()); if (oneOn() && (sc === 'all' || sc === 'one')) jobs.push(onOne()); if (sc === 'all' || sc === 'pc') jobs.push(pcGo()); if (sc === 'all') jobs.push(walk('mem', '@all', 'Dispositivo')); else if (sc === 'mem') jobs.push(walk('mem', '', 'Dispositivo')); else if (sc.startsWith(CL)) jobs.push(walk('mem', sc, 'Dispositivo')); }
  (await Promise.allSettled(jobs)).forEach(r => r.status === 'rejected' && notes.push(errText(r.reason)));
  if (stop()) return; $('#sgo').textContent = 'Cerca'; run++; $('#sst').textContent = (n ? `${n} risultati${n >= 500 ? ' (limite raggiunto)' : ''}` : 'Nessun risultato') + (notes.length ? ' · ' + notes.join(' · ') : '');
}
async function openHit(it, k, folder) {
  $('#search').close(); const p = panes[k]; if (k >= count) setCount(k + 1); show(k);
  if (!folder && !it.dir) { p.src = it.src; try { p.path = withHome(await SRC[it.src].locate(it)); } catch { } p.items = null; save(); return openFile(p, it); }
  toast('Apro la posizione…', 0); try { const path = await SRC[it.src].locate(it); await go(p, it.dir && !folder ? [...path, { id: it.id, name: it.name }] : path, it.src); if (folder) { p.sel.add(it.id); draw(p); } } finally { $('#toast').hidden = true; }
}

/* ---------- confronta ---------- */
let cRun = 0, cState = { a: 0, b: 1 };
const sideName = i => { const p = panes[i], c = chosen(p); return `${i + 1}: ${c.length === 1 ? c[0].name : here(p).name}`; };
function openCompare() {
  if (count < 2) setCount(2); if (cState.a >= count) cState.a = 0; if (cState.b >= count || cState.b === cState.a) cState.b = cState.a ? 0 : 1;
  if (!$('#cmp').open) $('#cmp').showModal();
  const mk = k => { const s = el('select', { id: 'side-' + k }, ...[...Array(count).keys()].map(i => new Option(sideName(i), i))); s.value = cState[k]; s.setAttribute('aria-label', k === 'a' ? 'Primo riquadro' : 'Secondo riquadro'); s.onchange = () => { cState[k] = +s.value; compare(); }; return s; };
  const sub = el('input', { type: 'checkbox', id: 'csub', checked: !!cState.sub, onchange: e => { cState.sub = e.target.checked; compare(); } });
  $('#cpick').replaceChildren(mk('a'), 'con', mk('b'), el('label', {}, sub, 'Includi sottocartelle')); compare();
}
function compare() {
  const A = panes[cState.a], B = panes[cState.b], a = chosen(A), b = chosen(B); $('#cback').hidden = true;
  const file = c => c.length === 1 && !c[0].dir;
  if (cState.a === cState.b) return cMsg('Scegli due riquadri diversi.');
  if (file(a) && file(b)) return compareFiles(a[0], b[0]);
  if (file(a) !== file(b)) return cMsg('In un riquadro è scelto un file e nell\'altro una cartella. Seleziona un file in entrambi, oppure nessuno per confrontare le cartelle.');
  const loc = (P, c) => ({ src: P.src, id: c.length === 1 ? c[0].id : here(P).id, name: c.length === 1 ? c[0].name : here(P).name });
  if (A.src === 'home' || B.src === 'home') return cMsg('Apri una cartella o un file in entrambi i riquadri, poi premi Confronta.');
  if (A.gate || B.gate) return cMsg('Uno dei due riquadri non è ancora collegato.');
  compareDirs(loc(A, a), loc(B, b), !!cState.sub);
}
const cMsg = t => { cRun++; $('#cst').textContent = t; $('#cb').replaceChildren(); $('#ctools').replaceChildren(); };
const LAB = { diff: 'Diversi', a: 'Solo nel primo', b: 'Solo nel secondo', maybe: 'Da verificare', same: 'Identici' };
async function compareDirs(a, b, sub) {
  const id = ++cRun, stop = () => id !== cRun || !$('#cmp').open, st = $('#cst'), rowsA = []; $('#cb').replaceChildren(); $('#ctools').replaceChildren(); st.textContent = 'Leggo le cartelle…'; let folders = 0, limit = false; const skipped = [];
  const step = async (da, db, pre) => {
    if (stop()) return; if (++folders > 300) { limit = true; return; } st.textContent = `Leggo le cartelle… ${folders}`;
    const [x, y] = await Promise.all([da ? SRC[a.src].list(da) : [], db ? SRC[b.src].list(db) : []]); if (x.partial || y.partial) limit = true;
    const key = i => (i.dir ? 'd' : 'f') + i.name.toLowerCase().normalize(), group = l => { const m = new Map(); l.forEach(i => { let k = key(i), n = 1; while (m.has(k)) k = key(i) + '\0' + n++; m.set(k, i); }); return m; }, X = group(x), Y = group(y);
    for (const k of new Set([...X.keys(), ...Y.keys()])) {
      const l = X.get(k), r = Y.get(k), it = l || r, name = pre + it.name;
      if (it.dir) { if (l && r) { if (sub) { try { await step(l.id, r.id, name + '/'); } catch (e) { skipped.push(name); } } else rowsA.push({ name, l, r, s: 'maybe', note: 'cartella' }); } else rowsA.push({ name, l, r, s: l ? 'a' : 'b' }); }
      else rowsA.push({ name, l, r, s: !r ? 'a' : !l ? 'b' : l.size != null && r.size != null && l.size !== r.size ? 'diff' : 'maybe' });
    }
  };
  try { if (a.src === b.src && a.id === b.id) return cMsg('I due riquadri mostrano la stessa cartella.'); await step(a.id || (a.src === 'mem' ? '' : a.id), b.id, ''); if (a.src === 'mem' && a.id === '') { folders = 0; } } catch (e) { return stop() || cMsg(errText(e)); }
  if (stop()) return; rowsA.sort((x, y) => COLL.compare(x.name, y.name)); let f = 'all', busy = false;
  const paint = () => {
    if (stop()) return; const n = {}; rowsA.forEach(r => n[r.s] = (n[r.s] || 0) + 1); const todo = rowsA.filter(r => r.s === 'maybe' && !r.note && !r.err);
    if (!busy) st.textContent = `${a.name} ↔ ${b.name}: ${rowsA.length} elementi` + (limit ? ' (elenco parziale: cartella troppo grande)' : '') + (skipped.length ? ` · non leggibili: ${skipped.slice(0, 3).join(', ')}` : '');
    const chip = (k, t) => { const e = btn(t, () => { f = k; paint(); }); e.setAttribute('aria-pressed', f === k); return e; };
    $('#ctools').replaceChildren(chip('all', `Tutti ${rowsA.length}`), ...Object.keys(LAB).filter(k => n[k]).map(k => chip(k, `${LAB[k]} ${n[k]}`)), ...(todo.length && !busy ? [btn(`Verifica contenuti (${todo.length})`, () => verify(todo), { className: 'main' })] : []));
    $('#cb').replaceChildren(...rowsA.filter(r => f === 'all' || r.s === f).slice(0, 1500).map(r => { const it = r.l || r.r, d = el('div', { className: 'cmp' }, icon(kind(it)), r.l && r.r && !it.dir ? btn(r.name, () => { compareFiles(r.l, r.r, () => { cRun = id; $('#cback').hidden = true; $('#cpick').hidden = false; paint(); }); }) : el('span', { textContent: r.name }), ...[r.l, r.r].map(x => el('small', { textContent: x ? [fmtSize(x.size), fmtDate(x.mtime)].filter(Boolean).join(' · ') : 'manca' })), el('span', { className: 'st', textContent: r.err || (r.note ? 'Cartella in entrambi' : { diff: 'Diverso', a: 'Solo nel primo', b: 'Solo nel secondo', maybe: r.l?.size != null && r.r?.size != null ? 'Stessa dimensione' : 'Da verificare', same: 'Identico' }[r.s]) })); d.dataset.s = r.s; return d; }));
  };
  const verify = async todo => { busy = true; let k = 0; paint(); await pool(todo, 3, async r => { if (stop()) return; try { r.s = await sameContent(await SRC[r.l.src].read(r.l, true), await SRC[r.r.src].read(r.r, true), r.l.native || r.r.native) ? 'same' : 'diff'; } catch (e) { r.err = 'Non leggibile'; } if (!stop()) st.textContent = `Verifico i contenuti… ${++k} di ${todo.length}`; }); busy = false; paint(); };
  paint();
}
const eq = (x, y) => { if (x.length !== y.length) return false; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false; return true; };
const sameContent = async (x, y, native) => { if (x.only || y.only) throw new Error('Manca il file originale.'); if (eq(x.bytes, y.bytes)) return true; if (!native) return false; const [a, b] = await Promise.all([textOf(x), textOf(y)]); return a != null && a === b; };
async function compareFiles(a, b, back) {
  if (!$('#cmp').open) $('#cmp').showModal(); $('#cpick').hidden = !!back; if (!back && !$('#cpick').children.length) $('#cpick').hidden = true;
  const id = ++cRun, stop = () => id !== cRun || !$('#cmp').open, st = $('#cst'), body = $('#cb'), tools = $('#ctools'); tools.replaceChildren(); body.replaceChildren(); $('#cback').hidden = !back; $('#cback').onclick = back; st.textContent = 'Leggo i due file…';
  try {
    const [x, y] = await Promise.all([SRC[a.src].read(a, true), SRC[b.src].read(b, true)]); if (stop()) return; const only = x.only || y.only, head = (only ? 'Confronto parziale, manca un file originale. ' : '') + `${a.name} ↔ ${b.name}: `;
    const same = !only && eq(x.bytes, y.bytes);
    if (type(x) === 'img' && type(y) === 'img') { const u = [x, y].map(r => URL.createObjectURL(new Blob([r.bytes], { type: MIME[ext(r.name)] || r.mime }))); st.textContent = head + (same ? 'immagini identiche.' : only ? 'confrontale a occhio.' : 'immagini diverse.'); body.replaceChildren(el('div', { className: 'two' }, ...u.map((s, i) => { const im = el('img', { src: s, alt: [a, b][i].name }), c = el('figcaption', { textContent: [a, b][i].name }); im.onload = () => { c.textContent = `${[a, b][i].name} · ${im.naturalWidth}×${im.naturalHeight} · ${fmtSize([x, y][i].bytes.length)}`; URL.revokeObjectURL(s); }; return el('figure', {}, im, c); }))); return; }
    if (same) { st.textContent = head + 'i due file sono identici.'; return; }
    const [ta, tb] = await Promise.all([textOf(x), textOf(y)]); if (stop()) return;
    if (only && (ta == null || tb == null)) { st.textContent = head + 'il contenuto non si può confrontare.'; return; }
    if (ta == null || tb == null) { st.textContent = head + `i file sono diversi (${fmtSize(x.bytes.length)} e ${fmtSize(y.bytes.length)}). Il contenuto non è testo confrontabile.`; return; }
    const nl = s => s.replace(/\r\n?/g, '\n').replace(/\n+$/, ''), A = nl(ta), B = nl(tb); if (A === B) { st.textContent = head + (only ? 'stesso testo.' : 'stesso testo; cambiano solo formattazione o dati interni.'); return; }
    st.textContent = 'Calcolo le differenze…'; const D = await lib('diff@5.2.0/dist/diff.min.js', 'Diff'); await new Promise(r => setTimeout(r)); const parts = D.diffArrays(A.split('\n'), B.split('\n'), { timeout: 8000 }); if (stop()) return;
    if (!parts) { st.textContent = head + 'troppe differenze per mostrarle riga per riga.'; return; }
    const rows = []; let i = 1, j = 1, plus = 0, minus = 0;
    for (let k = 0; k < parts.length; k++) { const p = parts[k]; if (!p.added && !p.removed) { p.value.forEach(v => rows.push([i++, v, j++, v, 0])); continue; } const nx = parts[k + 1], pair = nx && (nx.added || nx.removed) && !!nx.added !== !!p.added; const del = p.removed ? p.value : pair ? nx.value : [], add = p.added ? p.value : pair ? nx.value : []; if (pair) k++; minus += del.length; plus += add.length; for (let m = 0; m < Math.max(del.length, add.length); m++) rows.push([m < del.length ? i++ : '', del[m], m < add.length ? j++ : '', add[m], 1]); }
    st.textContent = head + `righe solo nel primo: ${minus}, solo nel secondo: ${plus}.`;
    let all = false, cur = -1, marks = [];
    const paint = () => {
      const keep = rows.map(() => all); if (!all) rows.forEach((r, k) => { if (r[4]) for (let z = Math.max(0, k - 3); z <= Math.min(rows.length - 1, k + 3); z++) keep[z] = true; });
      const g = el('div', { className: 'df' }); let gap = 0, drawn = 0, prev = 0; marks = []; const flush = () => { if (gap) g.append(el('div', { className: 'gap', textContent: `${gap} righe uguali` })); gap = 0; };
      rows.forEach((r, k) => {
        if (!keep[k] || drawn > 6000) { gap += keep[k] ? 0 : 1; prev = 0; return; } flush(); drawn++; const L = el('span'), R = el('span');
        if (r[4]) { if (r[1] != null) L.className = 'd'; if (r[3] != null) R.className = 'a'; if (!prev) marks.push(L); if (r[1] != null && r[3] != null && r[1].length + r[3].length < 2000) D.diffWordsWithSpace(r[1], r[3]).forEach(w => { if (!w.added) L.append(w.removed ? el('mark', { textContent: w.value }) : w.value); if (!w.removed) R.append(w.added ? el('mark', { textContent: w.value }) : w.value); }); else { L.textContent = r[1] ?? ''; R.textContent = r[3] ?? ''; } } else { L.textContent = r[1]; R.textContent = r[3]; }
        prev = r[4]; g.append(el('i', { textContent: r[0] }), L, el('i', { textContent: r[2] }), R);
      }); flush(); body.replaceChildren(g, drawn > 6000 ? el('p', { className: 'stat', textContent: 'Mostro le prime 6000 righe.' }) : '');
      const jump = d => { marks[cur]?.classList.remove('cur'); cur = (cur + d + marks.length) % marks.length; marks[cur].classList.add('cur'); marks[cur].scrollIntoView({ block: 'center' }); };
      cur = -1; const t = btn(all ? 'Solo differenze' : 'Mostra tutto', () => { all = !all; paint(); }); tools.replaceChildren(btn('Precedente', () => jump(cur < 0 ? 0 : -1)), btn('Successiva', () => jump(1)), t);
    }; paint();
  } catch (e) { if (!stop()) st.textContent = errText(e); }
}

/* ---------- intestazione e avvio ---------- */
function header() {
  $('#ver').textContent = 'v' + VERSION;
  $('#num').replaceChildren(...[1, 2, 3, 4].map(n => { const b = btn(String(n), () => setCount(n)); b.setAttribute('aria-pressed', n === count); b.setAttribute('aria-label', n + (n === 1 ? ' riquadro' : ' riquadri')); return b; }));
  const b = $('#bInst'); b.hidden = instState === 'unavailable' || !!desktop?.fs; b.textContent = instState === 'installed' ? 'Apri app' : 'Installa';
}
function setCount(n) { const old = count; panes.slice(n).forEach(closeView); count = n; if (active >= n) active = 0; save(); header(); layout(); panes.slice(0, Math.min(old, n)).forEach(p => draw(p)); for (let i = old; i < n; i++) load(panes[i]); }
function layout() { const m = $('#panes'); m.dataset.n = count; paneEls.forEach((e, i) => { if (i < count) { if (!e.isConnected) m.append(e); } else e.remove(); }); drawTabs(); }
function drawTabs() { dock(); $('#tabs').hidden = count < 2; $('#tabs').replaceChildren(...panes.slice(0, count).map((p, i) => { const b = btn(`${i + 1} ${p.view ? p.view.item.name : here(p).name}`, () => show(i)); b.setAttribute('aria-current', i === active); return b; })); }
const show = i => { active = i; drawTabs(); const m = $('#panes'); if (m.scrollWidth > m.clientWidth + 4) m.scrollTo({ left: i * m.clientWidth }); };
$('#panes').addEventListener('scroll', () => { const m = $('#panes'); if (m.scrollWidth <= m.clientWidth + 4) return; const i = Math.round(m.scrollLeft / m.clientWidth); if (i !== active && Math.abs(m.scrollLeft - i * m.clientWidth) < 20) { active = i; drawTabs(); } }, { passive: true });
$('#bSearch').append(icon('find'), el('span', { className: 'tx', textContent: 'Cerca' })); $('#bCmp').append(icon('cmp'), el('span', { className: 'tx', textContent: 'Confronta' }));
$('#bSearch').onclick = openSearch; $('#bCmp').onclick = () => { $('#cpick').hidden = false; openCompare(); }; $('#bInst').onclick = install;
$('#sf').onsubmit = e => { e.preventDefault(); if ($('#sgo').textContent === 'Ferma') { run++; $('#sgo').textContent = 'Cerca'; $('#sst').textContent += ' (fermata)'; } else search(); };
document.querySelectorAll('.x').forEach(b => b.onclick = () => b.closest('dialog').close());
$('#search').addEventListener('close', () => { if ($('#sgo').textContent === 'Ferma') { run++; $('#sgo').textContent = 'Cerca'; } }); $('#cmp').addEventListener('close', () => cRun++);
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => e.preventDefault());
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f' && !document.querySelector('dialog[open]')) { e.preventDefault(); return openSearch(); }
  if (document.querySelector('dialog[open]') || /^(INPUT|SELECT)$/.test(e.target.tagName) && e.target.type !== 'checkbox') return; const p = panes[active], c = chosen(p);
  if (e.key === 'Backspace') { e.preventDefault(); up(p); } else if (p.view) return;
  else if (e.key === 'F2' && c.length === 1 && SRC[p.src].can(c[0], 'edit')) rename(p, c[0]);
  else if (e.key === 'Delete' && c.length && c.every(x => SRC[p.src].can(x, 'trash'))) remove(p, c);
  else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a' && p.items) { e.preventDefault(); visible(p).forEach(x => p.sel.add(x.id)); draw(p); }
  else if (/^Arrow(Up|Down)$/.test(e.key) && e.target.classList.contains('nm')) { e.preventDefault(); const r = e.target.closest('.row'); (e.key === 'ArrowDown' ? r.nextElementSibling : r.previousElementSibling)?.querySelector?.('.nm')?.focus(); }
});
const ready = {
  mcp: use('mcp').then(async m => { mcp = m; if (m?.listTools) m.listTools().then(r => fileArgs = !!r.fileArgs).catch(() => { }); }),
  desktop: use('desktop').then(async d => {
    desktop = d; try { instState = await d?.install?.state() || 'unavailable'; } catch { }
    if (d?.fs) { const c = el('canvas', { width: 256, height: 256 }), x = c.getContext('2d'); x.fillStyle = '#c8371e'; x.beginPath(); x.roundRect(8, 8, 240, 240, 52); x.fill(); x.fillStyle = '#fff'; x.fillRect(56, 64, 66, 128); x.fillRect(134, 64, 66, 128); x.fillStyle = '#141210'; for (const [a, b] of [[66, 82], [66, 106], [66, 130], [144, 82], [144, 130]]) x.fillRect(a, b, 46, 10); d.app.dock.setIcon(c.toDataURL('image/png')).catch(() => { }); }
    header();
  })
};
use('downloads').then(d => { downloads = d || (HOMEAPP ? shareOut : null); panes.slice(0, count).forEach(p => p.items && !p.sel.size && draw(p)); });
if (HOMEAPP && navigator.serviceWorker) { const had = navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => had && toast('Nuova versione scaricata: chiudi e riapri Explorer per usarla.', 9000)); navigator.serviceWorker.register('sw.js').catch(() => { }); }
if (HOMEAPP) { // ritorno dall'accesso a Google
  const u = new URLSearchParams(location.search), code = u.get('code'), state = u.get('state');
  if (state) {
    history.replaceState(null, '', GBACK);
    if (!code) toast(u.get('error') === 'access_denied' ? 'Accesso a Google annullato.' : 'Google ha risposto: ' + u.get('error'), 9000);
    else if (gauth.wait?.state === state) gfinish(code, state).then(() => { toast('Google Drive collegato.'); gchanged(); openPlace(panes[0], 'root'); }, e => toast(errText(e), 9000));
    else ask({ title: 'Accesso riuscito', text: 'Tocca Copia codice, torna in Explorer dalla schermata Home e in Google Drive tocca “Incolla codice”. Vale pochi minuti.', ok: 'Copia codice' }).then(y => y && navigator.clipboard.writeText(state + '~' + code).then(() => toast('Copiato. Torna in Explorer.', 0), () => ask({ title: 'Copia questo codice', input: state + '~' + code })));
  }
}
header(); layout(); panes.slice(0, count).forEach(load); ready.desktop.then(() => panes.slice(0, count).forEach(p => p.src !== 'pc' && p.items && draw(p)));
