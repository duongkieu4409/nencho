/* Bộ hồ sơ: phần lõi dùng chung (giao diện, đầu trang, két mã hoá, khoá).
   Thông tin người nhà và kế hoạch được mã hoá AES-GCM 256 bằng WebCrypto trước khi lưu. Không lưu bản rõ.
   Khoá mở bằng passkey (Face ID) có phần mở rộng PRF, hoặc mật khẩu dài (PBKDF2-SHA256, 600.000 vòng). */
(function(){
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS = {get:k => { try { return localStorage.getItem(k); } catch(e){ return null; } }, set:(k, v) => { try { localStorage.setItem(k, v); } catch(e){} }, del:k => { try { localStorage.removeItem(k); } catch(e){} }};
const VKEY = 'hoso-vault-v1', MKEY = 'hoso-mode', SKEY = 'hoso-set', TKEY = 'bhs-theme';
const PBKDF2_ITER = 600000;

/* ---------- Giao diện 1 / 2 (dùng chung khoá với tab Hành chính) ---------- */
function setTheme(t){ document.body.dataset.t = t; LS.set(TKEY, t); document.querySelectorAll('[data-theme-pick]').forEach(b => b.classList.toggle('on', b.dataset.themePick === t)); }
setTheme(LS.get(TKEY) || '1');

/* ---------- Cài đặt không nhạy cảm (lưu rõ được) ---------- */
const SET = Object.assign({autolock:5, mask:true, remind:true}, (() => { try { return JSON.parse(LS.get(SKEY)) || {}; } catch(e){ return {}; } })());
const saveSet = () => LS.set(SKEY, JSON.stringify(SET));

/* ---------- Mã hoá ---------- */
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const rand = n => crypto.getRandomValues(new Uint8Array(n));
async function kekFromPw(pw, salt, iter){
  const base = await crypto.subtle.importKey('raw', enc.encode(pw.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2', hash:'SHA-256', salt, iterations:iter}, base, {name:'AES-GCM', length:256}, false, ['encrypt', 'decrypt']);
}
async function kekFromPrf(out, salt){
  const base = await crypto.subtle.importKey('raw', out, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name:'HKDF', hash:'SHA-256', salt, info:enc.encode('ho-so-kek-v1')}, base, {name:'AES-GCM', length:256}, false, ['encrypt', 'decrypt']);
}
async function seal(key, bytes){ const iv = rand(12); const ct = await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, bytes); return {iv:b64(iv), ct:b64(ct)}; }
async function open(key, box){ return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM', iv:unb64(box.iv)}, key, unb64(box.ct))); }
const dkKey = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);

/* Mật khẩu dự phòng: câu dài, ít nhất 4 từ */
function pwOk(pw){ const w = String(pw || '').trim().split(/\s+/).filter(x => x.length >= 2); return w.length >= 4 && pw.trim().length >= 16; }

/* ---------- Passkey + PRF ---------- */
const rpName = 'Giấy Tờ Thủ Tục Ở Nhật';
async function prfSupported(){
  if (!window.PublicKeyCredential || !navigator.credentials) return false;
  try { if (PublicKeyCredential.getClientCapabilities){ const c = await PublicKeyCredential.getClientCapabilities(); if ('extension:prf' in c) return !!c['extension:prf']; } } catch(e){}
  try { return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch(e){ return false; }
}
async function prfGet(credId, salt){
  const a = await navigator.credentials.get({publicKey:{challenge:rand(32), allowCredentials:[{type:'public-key', id:unb64(credId)}], userVerification:'required', timeout:60000, extensions:{prf:{eval:{first:salt}}}}});
  const r = a.getClientExtensionResults(); const out = r && r.prf && r.prf.results && r.prf.results.first;
  if (!out) throw new Error('no-prf');
  return out;
}
async function prfCreate(salt){
  const c = await navigator.credentials.create({publicKey:{rp:{name:rpName}, user:{id:rand(16), name:'bo-ho-so', displayName:'Bộ hồ sơ'}, challenge:rand(32),
    pubKeyCredParams:[{type:'public-key', alg:-7}, {type:'public-key', alg:-257}], timeout:60000,
    authenticatorSelection:{authenticatorAttachment:'platform', residentKey:'preferred', userVerification:'required'}, extensions:{prf:{eval:{first:salt}}}}});
  const r = c.getClientExtensionResults(), credId = b64(c.rawId);
  if (!r || !r.prf || r.prf.enabled === false) throw new Error('no-prf');
  const out = (r.prf.results && r.prf.results.first) || await prfGet(credId, salt);
  return {credId, out};
}

/* ---------- Két dữ liệu ---------- */
const blankData = () => ({v:1, people:[], plan:[], cases:{}, updated:0, exported:0});
const V = {mode:LS.get(MKEY), data:null, dk:null, pwWrap:null, memBox:null, waiters:[], unlocked:false};
const vault = () => { try { return JSON.parse(LS.get(VKEY)); } catch(e){ return null; } };
async function persist(){
  if (!V.dk) return;
  const box = await seal(V.dk, enc.encode(JSON.stringify(V.data)));
  if (V.mode === 'c'){ const vt = vault() || {}; vt.v = 1; vt.box = box; LS.set(VKEY, JSON.stringify(vt)); }
  else if (V.mode === 'b') V.memBox = box;
}
let saveTimer = null;
function save(){ if (!V.data) return; V.data.updated = Date.now(); clearTimeout(saveTimer); saveTimer = setTimeout(persist, 250); banner(); }
function ready(fn){ if (V.unlocked) fn(V.data); else V.waiters.push(fn); }
function opened(data, dk){
  V.data = Object.assign(blankData(), data || {}); V.dk = dk || V.dk; V.unlocked = true;
  /* Dữ liệu cũ (bản trước, lưu bản rõ) chuyển vào két rồi xoá bản rõ */
  const old = LS.get('hoso-bome-v1');
  if (old){ try { V.data.legacyBome = JSON.parse(old); } catch(e){} LS.del('hoso-bome-v1'); persist(); }
  hideLock(); resetIdle(); banner();
  const w = V.waiters.splice(0); w.forEach(f => f(V.data)); document.dispatchEvent(new CustomEvent('hv-open'));
}
function lock(){
  if (V.mode === 'a') return;
  V.data = null; V.dk = null; V.unlocked = false; showLock(); document.dispatchEvent(new CustomEvent('hv-lock'));
}

/* Tạo mới ở chế độ C: passkey (nếu máy hỗ trợ PRF) + mật khẩu dự phòng */
async function setupC(pw, usePasskey){
  const raw = rand(32), dk = await dkKey(raw), wraps = [];
  const salt = rand(16), kek = await kekFromPw(pw, salt, PBKDF2_ITER);
  wraps.push(Object.assign({type:'pw', salt:b64(salt), iter:PBKDF2_ITER}, await seal(kek, raw)));
  let prfMsg = '';
  if (usePasskey){
    try { const psalt = rand(32), {credId, out} = await prfCreate(psalt); const k2 = await kekFromPrf(out, psalt); wraps.push(Object.assign({type:'prf', credId, salt:b64(psalt)}, await seal(k2, raw))); }
    catch(e){ prfMsg = e && e.message === 'no-prf' ? 'Máy hoặc trình duyệt này chưa hỗ trợ mở khoá bằng Face ID (cần iOS 18 trở lên). Bạn mở bằng mật khẩu.' : 'Chưa tạo được Face ID (đã huỷ hoặc lỗi). Bạn mở bằng mật khẩu; có thể thử lại ở Cài đặt › Bảo mật.'; }
  }
  raw.fill(0);
  V.mode = 'c'; LS.set(MKEY, 'c'); V.pwWrap = wraps[0];
  LS.set(VKEY, JSON.stringify({v:1, wraps}));
  V.dk = dk; opened(blankData(), dk); await persist();
  return prfMsg;
}
async function unlockPw(pw){
  const vt = V.mode === 'c' ? vault() : V.fileVault; const w = vt && vt.wraps.find(x => x.type === 'pw'); if (!w) throw new Error('none');
  const raw = await open(await kekFromPw(pw, unb64(w.salt), w.iter), w).catch(() => { throw new Error('sai'); });
  const dk = await dkKey(raw); raw.fill(0); V.pwWrap = w;
  const box = V.mode === 'c' ? vt.box : (V.memBox || vt.box);
  const data = box ? JSON.parse(dec.decode(await open(dk, box))) : blankData();
  opened(data, dk);
}
async function unlockPrf(){
  const vt = vault(), w = vt && vt.wraps.find(x => x.type === 'prf'); if (!w) throw new Error('none');
  const out = await prfGet(w.credId, unb64(w.salt));
  const raw = await open(await kekFromPrf(out, unb64(w.salt)), w); const dk = await dkKey(raw); raw.fill(0);
  V.pwWrap = vt.wraps.find(x => x.type === 'pw');
  opened(vt.box ? JSON.parse(dec.decode(await open(dk, vt.box))) : blankData(), dk);
}
/* Chế độ A (không lưu) và B (file của bạn) */
function startA(){ V.mode = 'a'; LS.set(MKEY, 'a'); LS.del(VKEY); opened(blankData(), null); }
async function startB(pw){
  const raw = rand(32), dk = await dkKey(raw), salt = rand(16);
  const w = Object.assign({type:'pw', salt:b64(salt), iter:PBKDF2_ITER}, await seal(await kekFromPw(pw, salt, PBKDF2_ITER), raw)); raw.fill(0);
  V.mode = 'b'; LS.set(MKEY, 'b'); LS.del(VKEY); V.fileVault = {v:1, wraps:[w]}; V.pwWrap = w; opened(blankData(), dk); await persist();
}
/* File sao lưu .hoso: chỉ chứa bản đã mã hoá, mở bằng mật khẩu */
async function exportFile(pwIfNeeded){
  let w = V.pwWrap, dk = V.dk;
  if (!w || !dk){ if (!pwOk(pwIfNeeded)) throw new Error('pw');
    const raw = rand(32); dk = await dkKey(raw); const salt = rand(16);
    w = Object.assign({type:'pw', salt:b64(salt), iter:PBKDF2_ITER}, await seal(await kekFromPw(pwIfNeeded, salt, PBKDF2_ITER), raw)); raw.fill(0);
    if (V.mode === 'a'){ V.dk = dk; V.pwWrap = w; } }
  V.data.exported = Date.now();
  const box = await seal(dk, enc.encode(JSON.stringify(V.data)));
  if (V.mode === 'c') await persist(); if (V.mode === 'b') V.memBox = box;
  const file = JSON.stringify({kind:'ho-so', v:1, made:new Date().toISOString().slice(0, 10), wraps:[{type:w.type, salt:w.salt, iter:w.iter, iv:w.iv, ct:w.ct}], box});
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([file], {type:'application/octet-stream'}));
  a.download = `ho-so-${new Date().toISOString().slice(0, 10)}.hoso`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  banner();
}
async function importFile(file, pw){
  const j = JSON.parse(await file.text()); if (j.kind !== 'ho-so') throw new Error('file');
  const w = j.wraps.find(x => x.type === 'pw');
  const raw = await open(await kekFromPw(pw, unb64(w.salt), w.iter), w).catch(() => { throw new Error('sai'); });
  const fdk = await dkKey(raw); raw.fill(0);
  const data = JSON.parse(dec.decode(await open(fdk, j.box)));
  if (V.mode === 'c' && V.dk){ V.data = Object.assign(blankData(), data); await persist(); opened(V.data, V.dk); }
  else { V.mode = V.mode || 'b'; if (V.mode === 'b'){ LS.set(MKEY, 'b'); V.fileVault = {v:1, wraps:[w]}; V.memBox = j.box; } V.pwWrap = w; opened(data, fdk); }
}
function wipe(){ [VKEY, MKEY, SKEY, 'hoso-bome-v1'].forEach(LS.del); V.data = null; V.dk = null; location.reload(); }
async function setMode(m, pw){
  if (m === V.mode) return;
  if (m === 'a'){ LS.del(VKEY); V.mode = 'a'; LS.set(MKEY, 'a'); }
  else if (m === 'b'){ await exportFile(pw); LS.del(VKEY); V.mode = 'b'; LS.set(MKEY, 'b'); V.fileVault = {v:1, wraps:[V.pwWrap]}; }
  else if (m === 'c'){ const keep = V.data; const msg = await setupC(pw, true); V.data = Object.assign(keep, {}); await persist(); return msg; }
}

/* ---------- Tự khoá khi không dùng ---------- */
let idleT = null, hiddenAt = 0;
function resetIdle(){ clearTimeout(idleT); if (V.mode === 'a' || !V.unlocked) return; idleT = setTimeout(lock, SET.autolock * 60000); }
['pointerdown', 'keydown', 'scroll'].forEach(ev => addEventListener(ev, resetIdle, {passive:true}));
document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt && Date.now() - hiddenAt > SET.autolock * 60000) lock(); });
addEventListener('beforeunload', e => { if (V.unlocked && V.mode !== 'c' && V.data && V.data.updated > (V.data.exported || 0) && V.data.updated) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- Màn khoá / bắt đầu ---------- */
const FACE = '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 9.5v1M15 9.5v1M12 9v4h-1M9.5 16c1.5 1 3.5 1 5 0"/></svg>';
function lockLayer(){ let l = $('#lockLayer'); if (!l){ l = document.createElement('div'); l.id = 'lockLayer'; l.className = 'lockl'; document.body.appendChild(l); } return l; }
function hideLock(){ const l = $('#lockLayer'); if (l) l.hidden = true; document.body.classList.remove('locked'); }
async function showLock(msg){
  document.body.classList.add('locked'); const l = lockLayer(); l.hidden = false;
  const vt = vault(), hasPrf = !!(vt && vt.wraps && vt.wraps.find(x => x.type === 'prf'));
  if (V.mode === 'c' && vt){
    l.innerHTML = `<div class="lk"><div class="fid">${FACE}</div><h2>Thông tin người nhà đang khoá</h2><p>Dữ liệu trên máy này đã mã hoá. Mở bằng ${hasPrf ? 'Face ID hoặc ' : ''}mật khẩu.</p>
      ${hasPrf ? '<div class="dl" style="justify-content:center;margin-top:16px"><button class="btn pri" data-hv="prf">Mở bằng Face ID</button></div><p style="margin-top:14px">Hoặc dùng mật khẩu dự phòng</p>' : ''}
      <form class="pw" data-hv-form="pw"><input type="password" name="pw" placeholder="Câu dài, ít nhất 4 từ" autocomplete="current-password" aria-label="Mật khẩu"><button class="btn">Mở</button></form>
      ${msg ? `<p class="lerr">${esc(msg)}</p>` : ''}<p class="small" style="margin-top:14px">Quên cả hai thì không mở lại được. <button class="linkb" data-hv="wipe">Xoá dữ liệu trên máy và làm lại</button></p></div>`;
    return;
  }
  if (V.mode === 'b'){
    l.innerHTML = `<div class="lk"><h2>Mở file hồ sơ của bạn</h2><p>Chế độ B: trình duyệt không giữ gì. Mở file .hoso bạn đã cất, hoặc bắt đầu mới.</p>
      ${V.memBox ? `<form class="pw" data-hv-form="pw"><input type="password" name="pw" placeholder="Mật khẩu của file đang mở" autocomplete="current-password" aria-label="Mật khẩu"><button class="btn">Mở lại</button></form>` : ''}
      <form class="pwf" data-hv-form="file"><input type="file" name="f" accept=".hoso,application/octet-stream" aria-label="File .hoso"><input type="password" name="pw" placeholder="Mật khẩu của file" autocomplete="current-password" aria-label="Mật khẩu"><button class="btn pri">Mở file</button></form>
      <form class="pwf" data-hv-form="newb"><input type="password" name="pw" placeholder="Đặt mật khẩu mới: câu dài, ít nhất 4 từ" autocomplete="new-password" aria-label="Mật khẩu mới"><button class="btn">Bắt đầu mới</button></form>
      ${msg ? `<p class="lerr">${esc(msg)}</p>` : ''}<p class="small"><button class="linkb" data-hv="choose">Đổi chế độ lưu</button></p></div>`;
    return;
  }
  /* Lần đầu: chọn cách giữ thông tin */
  const prf = await prfSupported();
  l.innerHTML = `<div class="lk wide"><h2>Chọn cách giữ thông tin người nhà</h2><p>Thông tin (tên, ngày sinh, số hộ chiếu…) chỉ ở trên máy bạn, không gửi lên mạng. Đổi lại được ở Cài đặt › Bảo mật.</p>
    <div class="lv3">
      <button data-hv="pick-a"><b>A. Không lưu gì</b><small>Nhập, điền giấy, in xong là xoá sạch khi đóng web.</small><em>An toàn nhất. Lần sau phải nhập lại.</em></button>
      <button data-hv="pick-b"><b>B. Cất trong file của bạn</b><small>Web xuất một file đã mã hoá, bạn cất trong app Tệp hoặc iCloud. Lần sau mở file rồi dùng.</small><em>Trình duyệt không giữ gì. Phải tự giữ file.</em></button>
      <button data-hv="pick-c" class="on"><span class="rc">Đề xuất</span><b>C. Lưu trên máy, mở bằng Face ID</b><small>Dữ liệu mã hoá trên máy. Mở bằng Face ID qua passkey, kèm mật khẩu dự phòng.</small><em>${prf ? 'Máy này có thể dùng Face ID / vân tay.' : 'Máy này chưa thấy hỗ trợ Face ID cho web: chỉ dùng mật khẩu.'}</em></button>
    </div>
    <form class="pwf" data-hv-form="newc" style="margin-top:14px"><label class="small" for="npw">Mật khẩu dự phòng (bắt buộc): câu dài, ít nhất 4 từ, ví dụ một câu chỉ bạn biết.</label>
      <input id="npw" type="password" name="pw" placeholder="Ví dụ: mua ca phe o ga Shinjuku sang thu bay" autocomplete="new-password">
      <label class="chk"><input type="checkbox" name="pk" ${prf ? 'checked' : 'disabled'}> Mở bằng Face ID (passkey)</label>
      <button class="btn pri">Bắt đầu với chế độ C</button></form>
    ${msg ? `<p class="lerr">${esc(msg)}</p>` : ''}</div>`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-hv]'); if (!b) return; const a = b.dataset.hv;
  try {
    if (a === 'prf'){ b.disabled = true; await unlockPrf(); }
    if (a === 'pick-a'){ if (confirm('Chế độ A: đóng web là mất hết thông tin đã nhập. Dùng chế độ này?')) startA(); }
    if (a === 'pick-b'){ V.mode = 'b'; LS.set(MKEY, 'b'); showLock(); }
    if (a === 'pick-c'){ $('#npw') && $('#npw').focus(); }
    if (a === 'choose'){ LS.del(MKEY); V.mode = null; showLock(); }
    if (a === 'wipe'){ if (confirm('Xoá toàn bộ thông tin đã lưu trên máy này? Không lấy lại được.') && confirm('Xác nhận lần nữa: xoá hết?')) wipe(); }
  } catch(err){ b.disabled = false; showLock(err && err.name === 'NotAllowedError' ? 'Đã huỷ Face ID. Thử lại hoặc dùng mật khẩu.' : 'Không mở được bằng Face ID. Dùng mật khẩu dự phòng.'); }
});
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-hv-form]'); if (!f) return; e.preventDefault();
  const k = f.dataset.hvForm, pw = f.pw ? f.pw.value : '', btn = f.querySelector('button:last-of-type');
  const busy = t => { if (btn){ btn.disabled = true; btn.textContent = t; } };
  try {
    if (k === 'pw'){ busy('Đang mở…'); await unlockPw(pw); }
    if (k === 'newc'){ if (!pwOk(pw)) return showLock('Mật khẩu cần ít nhất 4 từ và 16 ký tự.'); busy('Đang tạo khoá…'); const m = await setupC(pw, f.pk && f.pk.checked); if (m) alert(m); }
    if (k === 'newb'){ if (!pwOk(pw)) return showLock('Mật khẩu cần ít nhất 4 từ và 16 ký tự.'); busy('Đang tạo…'); await startB(pw); }
    if (k === 'file'){ const file = f.f.files[0]; if (!file) return showLock('Chọn file .hoso trước.'); busy('Đang mở…'); await importFile(file, pw); }
  } catch(err){ showLock(err && err.message === 'sai' ? 'Sai mật khẩu.' : 'Không mở được. Kiểm tra file và mật khẩu.'); }
});

/* ---------- Nhắc sao lưu ---------- */
function banner(){
  let el = $('#hvBanner'); if (!el) return;
  const d = V.data, need = SET.remind && V.unlocked && d && d.updated && d.updated > (d.exported || 0) && V.mode !== 'a';
  el.hidden = !need;
  if (need) el.innerHTML = `<span>${V.mode === 'b' ? 'Có thay đổi chưa lưu vào file. Đóng web là mất phần này.' : 'Bạn đã sửa thông tin từ lần sao lưu trước.'}</span><button class="btn sm" data-act-export>Xuất file sao lưu</button>`;
}
document.addEventListener('click', async e => {
  if (!e.target.closest('[data-act-export]')) return;
  try { await exportFile(V.pwWrap ? '' : prompt('Đặt mật khẩu cho file (câu dài, ít nhất 4 từ):') || ''); }
  catch(err){ alert(err.message === 'pw' ? 'Mật khẩu cần ít nhất 4 từ và 16 ký tự.' : 'Chưa xuất được file.'); }
});

/* ---------- Đầu trang: tên web, tab lớn, nút Cài đặt ---------- */
function header(active){
  const h = $('#hdr'); if (!h) return;
  h.innerHTML = `<header class="top"><a class="brand" href="../">Giấy Tờ Thủ Tục Ở Nhật</a><button class="gear" id="gear" aria-haspopup="dialog">⚙ Cài đặt</button></header>
    <nav class="bt" aria-label="Phần lớn"><a href="thu-tuc.html">Thủ Tục Ở Nhật</a><a href="../">Hành chính</a><a href="./#lib" class="${active === 'hoso' ? 'on' : ''}" ${active === 'hoso' ? 'aria-current="page"' : ''}>Bộ hồ sơ</a><a href="./#plan" class="${active === 'plan' ? 'on' : ''}" ${active === 'plan' ? 'aria-current="page"' : ''}>Kế hoạch</a><a href="don.html">Đón bố mẹ</a></nav>
    <div class="hvb" id="hvBanner" hidden></div>`;
  banner();
}
function settingsModal(){
  let m = $('#setModal'); if (m){ m.hidden = false; return; }
  m = document.createElement('div'); m.id = 'setModal'; m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Cài đặt');
  m.innerHTML = `<div class="mbox"><h2>Cài đặt</h2><p>Chọn giao diện cho cả web. Lưu trên máy bạn.</p>
    <div class="thm"><button data-theme-pick="1"><div class="pv pv1"><i></i><i></i><i></i></div><b>1. Dark Bento</b><small>Tối, phẳng, viền mảnh</small></button>
    <button data-theme-pick="2"><div class="pv pv2"><i></i><i></i><i></i></div><b>2. Apple Glass</b><small>Kính mờ, nền nhiều màu</small></button></div>
    <div id="aiAcc"></div>
    <a class="mlink" href="./#bm">Bảo mật →</a><button class="mclose" data-close>Xong</button></div>`;
  document.body.appendChild(m); setTheme(document.body.dataset.t); aiAcc();
  m.addEventListener('click', e => { const t = e.target.closest('[data-theme-pick]'); if (t) setTheme(t.dataset.themePick);
    if (e.target.closest('[data-ai-out]')){ window.AITim.dangXuat(); aiAcc(); return; }
    if (e.target === m || e.target.closest('[data-close]') || e.target.closest('a')) m.hidden = true; });
  m.addEventListener('submit', async e => { e.preventDefault(); const f = e.target, n = m.querySelector('#aiAcc .lerr'); if (!f.classList.contains('aif')) return;
    n.textContent = 'Đang đăng nhập…'; try { await window.AITim.dangNhap(f.u.value.trim(), f.p.value); aiAcc(); } catch(err){ n.textContent = err.message || 'Chưa đăng nhập được.'; } });
}
/* Ô "Tài khoản AI tìm": chỉ hiện khi đã có ai-tim.js. Phần còn lại của web không cần đăng nhập. */
function aiAcc(){
  const b = $('#aiAcc'); if (!b) return; const A = window.AITim;
  if (!A){ b.hidden = true; b.innerHTML = ''; return; }
  b.hidden = false; const u = A.nguoiDung();
  b.innerHTML = `<div class="aiacc"><b>Tài khoản AI tìm</b>` + (u
    ? `<p class="small">Đang đăng nhập: ${esc(u)}</p><button class="btn" data-ai-out>Đăng xuất</button>`
    : `<p class="small">Chỉ cần khi muốn AI tìm thủ tục chưa có trong danh sách.</p><form class="aif"><input name="u" autocomplete="username" placeholder="Tên đăng nhập" aria-label="Tên đăng nhập" required><input name="p" type="password" autocomplete="current-password" placeholder="Mật khẩu" aria-label="Mật khẩu" required><button class="btn pri">Đăng nhập</button></form><div class="lerr" role="status"></div>`) + '</div>';
}
document.addEventListener('aitim-san-sang', aiAcc);
document.addEventListener('click', e => { if (e.target.closest('#gear')) settingsModal(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && $('#setModal')) $('#setModal').hidden = true; });

/* ---------- Bắt đầu ---------- */
function boot(){
  if (V.mode === 'a') return startA();
  if (V.mode === 'c' && !vault()) { V.mode = null; LS.del(MKEY); }
  showLock();
}
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js', {updateViaCache:'none'}).catch(() => {});

window.HV = {ready, save, lock, header, setTheme, exportFile, importFile, setMode, wipe, pwOk, prfSupported, esc, SET, saveSet, resetIdle, banner, boot,
  get data(){ return V.data; }, get mode(){ return V.mode; }, get unlocked(){ return V.unlocked; },
  hasPrf:() => { const vt = vault(); return !!(vt && vt.wraps && vt.wraps.find(x => x.type === 'prf')); },
  async addPasskey(){ /* thêm Face ID cho két đang có (cần mở bằng mật khẩu trước) */
    if (V.mode !== 'c' || !V.dk) throw new Error('mode');
    const pw = prompt('Nhập mật khẩu dự phòng để thêm Face ID:'); if (!pw) return;
    const vt = vault(), w = vt.wraps.find(x => x.type === 'pw'); const raw = await open(await kekFromPw(pw, unb64(w.salt), w.iter), w);
    const psalt = rand(32), {credId, out} = await prfCreate(psalt); const k2 = await kekFromPrf(out, psalt);
    vt.wraps = vt.wraps.filter(x => x.type !== 'prf').concat([Object.assign({type:'prf', credId, salt:b64(psalt)}, await seal(k2, raw))]); raw.fill(0);
    LS.set(VKEY, JSON.stringify(vt));
  }};
})();
