/* Tab "Thêm thủ tục": dán hướng dẫn, web tìm trang chính thức, tải mẫu đơn về máy, soạn sẵn tin nhắn gửi Claude.
   Chỉ gửi đi: link trang chính thức và tên giấy tờ. Đoạn hướng dẫn nằm trên máy (localStorage tt-them), file nằm trong IndexedDB tt-mau. */
(() => {
'use strict';
const $ = s => document.querySelector(s), A = window.AITim;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const nm = s => String(s || '').normalize('NFKC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
try { const t = (localStorage.getItem('bhs-theme') || '').replace(/"/g, ''); if (t) document.body.dataset.t = t; } catch(e){}
let L = []; try { L = JSON.parse(localStorage.getItem('tt-them')) || []; } catch(e){}
const luu = () => { try { localStorage.setItem('tt-them', JSON.stringify(L)); } catch(e){ loi = 'Máy không lưu được danh sách (bộ nhớ trình duyệt đầy hoặc đang ở chế độ riêng tư).'; } };
let loi = '', nhap = '', ban = null, mo = null;

/* ---------- Gợi ý: trang chính thức đã mở thử ngày 27/12/2026 ---------- */
const ISA = 'https://www.moj.go.jp/isa/applications/', FILE = 'https://www.moj.go.jp/isa/content/', HT = 'https://www.moj.go.jp/ONLINE/FAMILYREGISTER/';
const GOI = [
  ['Visa', [
    {ten:'Gia hạn visa lao động', jp:'在留期間更新許可申請', vi:'Nộp trước khi hết hạn, xin được từ 3 tháng trước. Phần lớn người đi làm cần mỗi 1 đến 5 năm.', u:[ISA + 'procedures/16-3.html'], f:[[FILE + '930004094.pdf', '在留期間更新許可申請書（技術・人文知識・国際業務、介護）']], tu:/gia han/},
    {ten:'Đổi sang visa lao động', jp:'在留資格変更許可申請', vi:'Cho du học sinh ra trường, người từ đặc định sang kỹ sư hoặc điều dưỡng.', u:[ISA + 'procedures/16-2.html'], f:[[FILE + '930004064.pdf', '在留資格変更許可申請書（技術・人文知識・国際業務、介護）']], tu:/doi (sang )?(visa|tu cach)|chuyen visa/},
    {ten:'Đón vợ, chồng, con sang ở cùng', jp:'家族滞在　在留資格認定証明書交付申請', vi:'Visa gia đình dài hạn, khác với visa thăm thân 90 ngày.', u:[ISA + 'status/dependent.html'], tu:/(don|bao lanh).*(vo|chong|con)|gia dinh/},
    {ten:'Xin visa vĩnh trú', jp:'永住許可申請', vi:'Nhiều giấy nhất trong các loại visa, dễ thiếu giấy thuế và lương hưu.', u:[ISA + 'procedures/16-4.html', ISA + 'procedures/zairyu_eijyu03.html'], tu:/vinh tru/},
    {ten:'Xin phép làm thêm', jp:'資格外活動許可申請', vi:'Cần cho du học sinh và người đi theo visa gia đình trước khi đi làm.', u:[ISA + 'procedures/16-8.html'], tu:/lam them|baito/},
    {ten:'Báo đổi công ty cho Cục Xuất nhập cảnh', jp:'所属（契約）機関に関する届出', vi:'Phải báo trong 14 ngày sau khi nghỉ hoặc vào công ty mới.', u:[ISA + 'procedures/nyuukokukanri10_00015.html'], tu:/(doi|chuyen|bao).*(cong ty|viec)|nghi viec/},
    {ten:'Làm lại thẻ cư trú bị mất', jp:'在留カードの再交付申請', vi:'Phải xin trong 14 ngày kể từ khi biết mất thẻ.', u:[ISA + 'procedures/nyuukokukanri10_00010.html'], tu:/mat the|the (cu tru|ngoai kieu)/}]],
  ['Gia đình', [
    {ten:'Khai sinh cho con', jp:'出生届', vi:'Nộp ở 市役所/区役所 trong 14 ngày sau khi sinh.', u:[HT + '5-1.html'], tu:/khai sinh/},
    {ten:'Xin visa cho con mới sinh', jp:'在留資格取得許可申請', vi:'Xin trong 30 ngày sau khi sinh, làm ngay sau khai sinh.', u:[ISA + 'procedures/16-10.html'], f:[[FILE + '930004120.pdf', '在留資格取得許可申請書（家族滞在）']], tu:/visa.*con.*sinh|con (moi )?sinh/},
    {ten:'Đăng ký kết hôn', jp:'婚姻届', vi:'Kết hôn ở Nhật, cần thêm giấy của Đại sứ quán Việt Nam.', u:[HT + '5-2.html'], tu:/ket hon|cuoi/}]],
  ['Thuế và tiền', [
    {ten:'Khai người phụ thuộc với công ty', jp:'給与所得者の扶養控除等（異動）申告書', vi:'Công ty phát cuối năm. Khai đúng bố mẹ, con ở Việt Nam thì được giảm thuế.', u:['https://www.nta.go.jp/taxes/tetsuzuki/shinsei/annai/gensen/annai/1648_01.htm'], tu:/phu thuoc|cuoi nam|nencho/},
    {ten:'Rút tiền lương hưu khi về nước', jp:'脱退一時金請求書', vi:'Xin trong 2 năm sau khi rời Nhật. Có mẫu đơn tiếng Việt.', u:['https://www.nenkin.go.jp/shinsei/jukyu/sonota-kyufu/20150406.html'], loc:/ベトナム|Vietnam/i, tu:/luong huu|nenkin/},
    {ten:'Miễn, giảm tiền lương hưu quốc dân', jp:'国民年金保険料免除・納付猶予申請', vi:'Cho người nghỉ việc hoặc thu nhập thấp đang tự đóng.', u:['https://www.nenkin.go.jp/service/kokunen/menjo/20150428.html'], tu:/mien.*(huu|nenkin)/}]],
  ['Đời sống', [
    {ten:'Đổi bằng lái xe Việt Nam', jp:'外国免許切替', vi:'Phải có bản dịch bằng lái, thi lý thuyết và thực hành ở trung tâm sát hạch.', u:['https://www.npa.go.jp/policies/application/license_renewal/have_DL_issed_another_country.html'], tu:/bang lai|menkyo/},
    {ten:'Xin nhập quốc tịch Nhật', jp:'帰化許可申請', vi:'Nộp ở 法務局 nơi bạn ở, thường phải hẹn tư vấn trước.', u:['https://www.moj.go.jp/MINJI/minji78.html'], tu:/quoc tich|nhap tich/}]],
];
const TAT = GOI.flatMap(g => g[1]);
const mauDan = g => `Tên thủ tục: ${g.ten} (${g.jp})\nDành cho: người Việt đang sống ở Nhật\nTrường hợp của tôi: \nTrang chính thức:\n${g.u.join('\n')}\nCần: danh sách giấy, đơn tự điền, nơi nộp, lệ phí, thời gian xét.`;

/* ---------- File trong IndexedDB ---------- */
let _db; const db = () => _db = _db || new Promise((ok, no) => { const r = indexedDB.open('tt-mau', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => { _db = null; no(r.error); }; });
const kho = async (m, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('f', m), q = f(t.objectStore('f')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); };

/* ---------- Đọc hướng dẫn đã dán ---------- */
const NHAT = /[\u3040-\u30ff\u4e00-\u9fff々ー・（）]{3,}/g;
const DUOI = /\.(pdf|xlsx?|docx?)$/i;
function docDan(t){
  const dong = t.split('\n').map(x => x.trim()).filter(Boolean), m = /(?:tên thủ tục|thủ tục)\s*[:：]\s*(.+)/i.exec(t);
  const ten = (m ? m[1] : (dong.find(x => !/^https?:/.test(x)) || dong[0] || '')).replace(/https?:\S+/g, '').trim().slice(0, 90) || 'Thủ tục mới';
  const link = [...new Set((t.match(/https?:\/\/[^\s<>"'）」』、。]+/g) || []).map(u => u.replace(/[.,;:!?)\]]+$/, '')))].slice(0, 12);
  const kw = [...new Set((t.replace(/https?:\S+/g, ' ').match(NHAT) || []).map(k => k.replace(/^[（）・ー]+|[（）・ー]+$/g, '')).filter(k => k.length >= 3))].slice(0, 12);
  return {ten, link, kw, g:TAT.find(g => t.includes(g.jp)) || TAT.find(g => g.tu.test(nm(ten)))};
}
async function trangWeb(u){
  const r = await A.taiMau(u); if (!r) return null;
  if (!/html/i.test(r.type)) return {u:r.url, file:r};
  const dau = new TextDecoder('latin1').decode(r.buf.slice(0, 3000)), cs = ((r.type + dau).match(/charset=["']?([\w-]+)/i) || [])[1] || 'utf-8';
  let h; try { h = new TextDecoder(cs).decode(r.buf); } catch(e){ h = new TextDecoder().decode(r.buf); }
  const d = new DOMParser().parseFromString(h, 'text/html');
  const ds = [...d.querySelectorAll('a[href]')].map(a => { let x; try { x = new URL(a.getAttribute('href'), r.url); } catch(e){ return null; } if (!/^https?:$/.test(x.protocol)) return null; return {u:x.href.split('#')[0], file:DUOI.test(x.pathname), t:nhanLink(a)}; }).filter(Boolean);
  return {u:r.url, t:(d.title || '').split(/[|｜]/)[0].trim().slice(0, 80) || new URL(r.url).hostname, ds};
}
/* tên của link; nếu chỉ ghi "PDF" hay "こちら" thì lấy chữ đứng ngay trước trong cùng khối */
const RONG = /こちら|ダウンロード|ファイル|形式|様式|ＰＤＦ|ＥＸＣＥＬ|PDF|Excel|Word|参考|KB|MB|[\d.,:：\s【】()（）★※/／]/gi;
function nhanLink(a){
  const t = a.textContent.replace(/\s+/g, ' ').trim(); if (t.replace(RONG, '').length >= 3) return t.slice(0, 90);
  const k = a.closest('tr,li,dd,p,div'); if (!k) return t; const r = k.ownerDocument.createRange(); r.setStart(k, 0); r.setEndBefore(a);
  const c = r.toString().split(/[\n。]/).map(x => x.replace(/\s+/g, ' ').trim()).filter(x => x.replace(RONG, '').length >= 3).pop();
  const h = c || (() => { let e = k; while (e){ let p = e.previousElementSibling; while (p){ if (/^H[1-6]$/.test(p.tagName)) return p.textContent.replace(/\s+/g, ' ').trim(); p = p.previousElementSibling; } e = e.parentElement; } return ''; })();
  return (h ? h.slice(-70) + ' ' : '') + t;
}
const diem = (f, kw) => (/申請書|届出書|届書|届|請求書|申告書/.test(f.t) ? 5 : 0) + (/説明書|理由書|チェック|一覧|記載例|記入例|納付書|委任状|参考様式/.test(f.t) ? 3 : 0) + kw.reduce((n, k) => n + (f.t.includes(k) ? 6 : 0), 0) + (/\.pdf$/i.test(f.u) ? 1 : 0) - (/英語|English|中国語|韓国語|Portugu|リーフレット|Italian/i.test(f.t) ? 6 : 0);
const loiTen = s => s.replace(/許可|申請|交付|について|の|・/g, '');
async function theoTuKhoa(kw){
  /* mục lục thủ tục của Cục Xuất nhập cảnh, rồi các mẫu đơn mà máy chủ biết */
  const out = {trang:[], file:[]}; if (!kw.length) return out;
  const [m, k] = await Promise.all([trangWeb(ISA + 'procedures/index.html').catch(() => null), A.kiem(kw.map(j => ({t:j, j, l:''}))).catch(() => [])]);
  if (m && m.ds) kw.forEach(x => { const c = loiTen(x); if (c.length < 3) return; const h = m.ds.find(a => !a.file && /procedures\//.test(a.u) && loiTen(a.t).includes(c)); if (h) out.trang.push(h.u); });
  k.forEach(x => { if (x.file) out.file.push({u:x.file, t:x.fileT || x.t}); });
  return out;
}
async function lam(t){
  const o = docDan(t), y = {id:Date.now().toString(36), ten:o.ten, dan:t, luc:new Date().toISOString().slice(0, 10), trang:[], file:[], hong:[]};
  const bao = x => { ban = x; const e = $('#bao'); if (e) e.textContent = x; };
  bao('Đang mở trang chính thức…');
  const link = [...o.link]; let them = [];
  if (o.g){ o.g.u.forEach(u => { if (!link.includes(u)) link.push(u); }); them = (o.g.f || []).map(([u, t]) => ({u, t, chac:1})); y.goi = 1; }
  if (!o.g || o.link.length === 0){ const k = await theoTuKhoa(o.kw); k.trang.forEach(u => { if (!link.includes(u)) link.push(u); }); them.push(...k.file); }
  const mo1 = async u => { const p = await trangWeb(u).catch(() => null); if (!p){ y.hong.push(u); return; } if (p.file){ them.push({u:p.u, t:decodeURIComponent(p.u.split('/').pop()), chac:1}); return; } y.trang.push({u:p.u, t:p.t}); return p; };
  const ps = (await Promise.all(link.slice(0, 10).map(mo1))).filter(Boolean);
  /* trang không có tờ đơn nào: xem tiếp tối đa 2 trang con có tên giấy cần tìm */
  const sau = (o.g ? [] : ps).filter(p => !p.ds.some(a => a.file && /申請書|届出書|届書|請求書|申告書/.test(a.t))).flatMap(p => p.ds.filter(a => !a.file && new URL(a.u).hostname === new URL(p.u).hostname && o.kw.some(k => a.t.includes(k)) && !link.includes(a.u)).slice(0, 2));
  ps.push(...(await Promise.all(sau.slice(0, 4).map(a => mo1(a.u)))).filter(Boolean));
  const loc = o.g && o.g.loc; let fs = ps.flatMap(p => p.ds.filter(a => a.file)); if (loc && fs.some(f => loc.test(f.t))) fs = fs.filter(f => loc.test(f.t));
  const co = new Set(), ds = [...them, ...fs.map(f => Object.assign(f, {d:diem(f, o.kw)})).filter(f => f.d > 0 || fs.length <= 6).sort((a, b) => b.d - a.d)].filter(f => !co.has(f.u) && co.add(f.u)).slice(0, 14);
  let xong = 0; bao(`Đang tải mẫu đơn 0/${ds.length}…`);
  const hang = ds.map((f, i) => ({f, i})), chay = async () => { for (let x; x = hang.shift();){ const {f, i} = x; let r = await A.taiMau(f.u).catch(() => null); if (r && /html/i.test(r.type)) r = null;
      const e = {u:f.u, t:f.t, duoi:((/\.(\w+)$/.exec(new URL(f.u).pathname) || [])[1] || 'pdf').toLowerCase(), co:0, i};
      if (r) try { await kho('readwrite', s => s.put(new Blob([r.buf], {type:r.type}), y.id + '|' + f.u)); e.co = r.buf.length; } catch(err){ e.day = 1; }
      y.file.push(e); bao(`Đang tải mẫu đơn ${++xong}/${ds.length}…`); } };
  await Promise.all([chay(), chay(), chay(), chay()]);
  y.file.sort((a, b) => a.i - b.i); L.unshift(y); luu(); return y;
}
const tin = y => `Thêm thủ tục mới vào web Giấy Tờ Thủ Tục Ở Nhật (repo duongkieu4409/nencho, đọc hoso/THEM-THU-TUC.md trước, làm đúng mẫu tt-thamthan.js).

Mã tiến độ: ${y.id} (${y.ten})

HƯỚNG DẪN CỦA TÔI
${y.dan}

WEB ĐÃ TÌM ĐƯỢC
Trang chính thức:
${y.trang.map(x => `- ${x.t}: ${x.u}`).join('\n') || '- chưa có'}
Mẫu đơn và giấy tờ:
${y.file.map(x => `- ${x.t}: ${x.u}`).join('\n') || '- chưa có'}${y.hong.length ? `\nLink web chưa mở được, nhờ bạn xem: \n${y.hong.map(x => '- ' + x).join('\n')}` : ''}

CẦN LÀM
1. Đối chiếu với trang chính thức. Tìm thêm giấy tờ, mẫu đơn còn thiếu và tải về repo.
2. Chat hỏi từng câu, tự điền mọi ô đã hỏi, để trống chữ ký, ngày ký, chỗ dán ảnh.
3. Có danh sách giấy theo từng trường hợp, nơi nộp, lệ phí, thời gian xét, link nguồn.
4. Xong bước nào thì ghi tiến độ lên web bước đó (ghi-tien-do.py, dùng mã ở trên).
5. Gửi tôi xem bản nháp và những chỗ chưa chắc trước khi đăng.`;

/* ---------- .zip không nén ---------- */
const CRC = Array.from({length:256}, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function zip(fs){
  const p = [], cen = []; let off = 0;
  for (const f of fs){ const n = new TextEncoder().encode(f.n), b = f.b; let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); c = (c ^ 0xFFFFFFFF) >>> 0;
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, c, true); h.setUint32(18, b.length, true); h.setUint32(22, b.length, true); h.setUint16(26, n.length, true); p.push(h.buffer, n, b);
    const z = new DataView(new ArrayBuffer(46)); z.setUint32(0, 0x02014b50, true); z.setUint16(4, 20, true); z.setUint16(6, 20, true); z.setUint16(8, 0x0800, true); z.setUint32(16, c, true); z.setUint32(20, b.length, true); z.setUint32(24, b.length, true); z.setUint16(28, n.length, true); z.setUint32(42, off, true); cen.push(z.buffer, n); off += 30 + n.length + b.length; }
  const sz = cen.reduce((a, x) => a + (x.byteLength), 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, fs.length, true); e.setUint16(10, fs.length, true); e.setUint32(12, sz, true); e.setUint32(16, off, true);
  return new Blob([...p, ...cen, e.buffer], {type:'application/zip'});
}
const sach = s => s.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
const taiVe = (b, n) => { const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); };
const tenFile = (y, f) => `${String(y.file.indexOf(f) + 1).padStart(2, '0')} ${sach(f.t) || 'mau'}.${f.duoi}`;

/* ---------- Vẽ ---------- */
const kb = n => n > 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1000)) + ' KB';
const T = window.TienDo;
function vDong(x){ /* một dòng nói đang ở đâu */
  if (x.loai === 'xong') return ['Đã có trong tab Thủ Tục Ở Nhật', x.b[6].luc ? 'Xong ' + T.luc(x.b[6].luc) : ''];
  if (x.n === 1){ const k = x.y.file.filter(f => f.co).length; return [`${k ? `Web đã tải ${k} file.` : 'Web chưa thấy mẫu đơn nào.'} Chưa gửi cho Claude.`, x.y.chep ? `Đã chép tin nhắn ${T.luc(x.y.chep)}. Bạn nhớ dán vào cuộc chat với Claude` : 'Bạn chép tin nhắn rồi dán vào cuộc chat với Claude']; }
  return [`Bước ${x.n + 1}/6: ${T.BUOC[x.n].charAt(0).toLowerCase() + T.BUOC[x.n].slice(1)}`, x.hoi ? 'Claude đang chờ bạn trả lời' : x.b[x.n].luc ? 'Cập nhật lúc ' + T.luc(x.b[x.n].luc) : ''];
}
const vBuoc = x => `<ol class="bcs">${T.BUOC.map((t, i) => { const n = i + 1, xong = n <= x.n, dang = n === x.n + 1 && x.n > 1, b = x.b[n] || {}, g = xong ? [b.ghi, n > 1 && T.luc(b.luc)].filter(Boolean).join(' · ') : dang && x.b[x.n].luc ? 'Đang làm, bắt đầu lúc ' + T.luc(x.b[x.n].luc) : n === 2 && x.n === 1 ? 'Chờ bạn gửi tin nhắn' : ''; return `<li class="${xong ? 'x' : dang ? 'n' : 'c'}"${dang ? ' aria-current="step"' : ''}><s aria-hidden="true">${xong ? '✓' : n}</s><div><b>${t}</b>${g ? `<small>${esc(g)}</small>` : ''}</div></li>`; }).join('')}</ol>`;
function vY(x){
  const y = x.y, m = x.id === mo, [d1, d2] = vDong(x), co = y ? y.file.filter(f => f.co) : [];
  const chinh = x.loai === 'xong' ? (x.tt ? `<a class="pnut" href="thu-tuc.html#tt=${encodeURIComponent(x.tt)}">Mở thủ tục này</a>` : '') : x.n === 1 ? `<button type="button" class="pnut chinh" data-chep="${esc(x.id)}">Chép tin nhắn gửi Claude</button>` : '';
  return `<section class="card hy ${x.loai}" id="y-${esc(x.id)}"><div class="pd"><div><h3 class="pt">${esc(x.ten)}</h3>${x.jp ? `<p class="jp">${esc(x.jp)}</p>` : ''}</div><b class="ppt">${x.pt}%</b></div>${T.thanh(x)}<p class="ps">${esc(d1)}${d2 ? `<small>${esc(d2)}</small>` : ''}</p>${chinh}
  ${x.hoi ? `<div class="phoi"><b>Claude cần bạn trả lời</b><p>${esc(x.hoi)}</p><button type="button" class="pnut chinh" data-traloi="${esc(x.id)}">Chép câu hỏi để trả lời</button></div>` : ''}
  <button type="button" class="pnut" data-mo="${esc(x.id)}" aria-expanded="${m}">${m ? 'Thu gọn' : 'Xem từng bước'}</button>
  ${m ? vBuoc(x) + (y ? vGiay(y, co) : '') : ''}</section>`;
}
function vGiay(y, co){
  return `${y.trang.length ? `<h3>Trang chính thức</h3><ul class="hl">${y.trang.map(x => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)} ↗</a></li>`).join('')}</ul>` : ''}
  <h3>Giấy tờ đã tải</h3>${co.length ? co.map(f => `<div class="ti"><label><b class="jp">${esc(f.t)}</b><small>${f.duoi.toUpperCase()}, ${kb(f.co)}</small></label><span class="tk">${f.duoi === 'pdf' ? `<button type="button" data-xem="${y.file.indexOf(f)}" data-y="${y.id}">Xem</button>` : ''}<button type="button" data-tai="${y.file.indexOf(f)}" data-y="${y.id}">Tải</button></span></div>`).join('') : '<p class="small">Web chưa thấy file nào trên các trang này. Claude sẽ tìm tiếp khi nhận tin nhắn.</p>'}
  ${y.file.filter(f => !f.co).map(f => `<p class="small">Chưa tải được: <a href="${esc(f.u)}" target="_blank" rel="noopener">${esc(f.t)} ↗</a></p>`).join('')}
  ${y.hong.length ? `<div class="tnote">Web không tự mở được ${y.hong.length} link, vì không phải trang cơ quan nhà nước hoặc trang chặn tải tự động. Link vẫn nằm trong tin nhắn gửi Claude: ${y.hong.map(u => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\//, '').slice(0, 45))} ↗</a>`).join(', ')}</div>` : ''}
  <div class="tc">${co.length ? `<button type="button" data-zip="${y.id}">Tải tất cả (.zip)</button>` : ''}<button type="button" data-lai="${y.id}">Sửa và tìm lại</button><button type="button" class="mo" data-xoa="${y.id}">Xoá</button></div>`;
}
function vTienDo(){
  const ds = T.gop(), dem = k => ds.filter(x => x.loai === k).length; if (!ds.length) return '';
  return `<h1 class="hh">Tiến độ thủ tục</h1><div class="ptq"><div><b>${dem('lam')}</b>Đang làm</div><div><b>${dem('cho')}</b>Chờ bạn</div><div><b>${dem('xong')}</b>Đã xong</div></div>
  ${T.hong ? '<div class="tnote" role="status">Chưa tải được tiến độ mới từ Claude. Bạn kiểm tra mạng rồi mở lại trang.</div>' : ''}${ds.map(vY).join('')}`;
}
function ve(){
  T.so(); const tren = vTienDo(), H = tren ? 'h2' : 'h1';
  $('#app').innerHTML = `${tren}<section class="card"><${H} class="hh">Thêm thủ tục${tren ? ' mới' : ''}</${H}><p class="lead">Dán hướng dẫn, link hoặc chỉ gõ tên thủ tục. Web tự tìm trang chính thức và tải sẵn mẫu đơn. Sau đó bạn gửi cho Claude để làm thành thủ tục trong tab Thủ Tục Ở Nhật.</p>
    <form id="fd"><label for="dan">Hướng dẫn của bạn</label><textarea id="dan" class="inp" rows="8" placeholder="Ví dụ:\nTên thủ tục: Xin visa vĩnh trú (永住許可申請)\nTrường hợp của tôi: ở Nhật 10 năm, visa kỹ sư\nhttps://www.moj.go.jp/isa/applications/procedures/16-4.html">${esc(nhap)}</textarea>
    <p class="small">Ghi thêm tên tiếng Nhật của giấy tờ thì tìm đúng hơn. Đừng dán họ tên, số hộ chiếu hay số thẻ. Khi tìm, web chỉ gửi link và tên giấy tờ.</p>
    <div class="hb"><button class="btn pri"${ban ? ' disabled' : ''}>Tìm và tải giấy tờ</button><span id="bao" role="status">${esc(ban || '')}</span></div>${loi ? `<div class="tnote" role="alert">${esc(loi)}</div>` : ''}</form></section>
  <h2 class="h2">Gợi ý nên thêm</h2>${GOI.map(([g, ds]) => `<h3 class="tnhom">${g}</h3><div class="hg">${ds.map(x => `<button type="button" data-g="${TAT.indexOf(x)}"><b>${esc(x.ten)}</b><span class="jp">${esc(x.jp)}</span><small>${esc(x.vi)}</small></button>`).join('')}</div>`).join('')}`;
}
async function chep(b, t){
  try { await navigator.clipboard.writeText(t); b.textContent = 'Đã chép, giờ dán cho Claude'; }
  catch(err){ const n = b.nextElementSibling; if (!n || !n.matches('textarea')) b.insertAdjacentHTML('afterend', `<textarea class="tpr" rows="10" readonly aria-label="Tin nhắn để chép">${esc(t)}</textarea>`); b.textContent = 'Chép ở ô dưới'; }
}
const cua = id => L.find(y => y.id === id);
document.addEventListener('input', e => { if (e.target.id === 'dan') nhap = e.target.value; });
document.addEventListener('submit', async e => { e.preventDefault(); if (ban) return; const t = nhap.trim(); if (t.length < 3){ loi = 'Bạn dán hướng dẫn hoặc gõ tên thủ tục trước nhé.'; return ve(); }
  loi = ''; ban = 'Đang tìm…'; ve();
  try { const y = await lam(t); mo = y.id; nhap = ''; } catch(err){ console.error(err); loi = 'Chưa tìm được lúc này. Bạn kiểm tra mạng rồi bấm lại nhé, nội dung đã dán vẫn còn.'; }
  ban = null; ve(); const k = mo && document.getElementById('y-' + mo); if (k && !loi) k.scrollIntoView({block:'start', behavior:'smooth'}); });
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.g != null){ nhap = mauDan(TAT[+d.g]); loi = ''; ve(); const a = $('#dan'); a.scrollIntoView({block:'center'}); a.focus({preventScroll:true}); return; }
  if (d.mo){ mo = mo === d.mo ? null : d.mo; return ve(); }
  if (d.chep){ const y = cua(d.chep); await chep(b, tin(y)); const n = new Date(); y.chep = new Date(n - n.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); luu(); return; }
  if (d.lai){ nhap = cua(d.lai).dan; ve(); const a = $('#dan'); a.scrollIntoView({block:'center'}); a.focus({preventScroll:true}); return; }
  if (d.traloi){ const x = T.gop().find(x => x.id === d.traloi); return chep(b, `Trả lời câu hỏi về thủ tục "${x.ten}" (mã ${x.id})\nCâu hỏi: ${x.hoi}\nTrả lời: `); }
  if (d.xoa){ const y = cua(d.xoa); if (!confirm(`Xoá "${y.ten}" và các file đã tải trên máy này?`)) return; L = L.filter(x => x !== y); luu(); ve(); for (const f of y.file) if (f.co) kho('readwrite', s => s.delete(y.id + '|' + f.u)).catch(() => {}); return; }
  if (d.xem != null || d.tai != null){ const y = cua(d.y), f = y.file[+(d.xem != null ? d.xem : d.tai)], w = d.xem != null ? window.open('', '_blank') : null, bl = await kho('readonly', s => s.get(y.id + '|' + f.u)).catch(() => null);
    if (!bl){ if (w) w.location.href = f.u; else window.open(f.u, '_blank', 'noopener'); return; } if (w){ const u = URL.createObjectURL(bl); w.location.href = u; setTimeout(() => URL.revokeObjectURL(u), 60000); } else taiVe(bl, tenFile(y, f)); return; }
  if (d.zip){ const y = cua(d.zip), fs = []; for (const f of y.file) if (f.co){ const x = await kho('readonly', s => s.get(y.id + '|' + f.u)).catch(() => null); if (x) fs.push({n:tenFile(y, f), b:new Uint8Array(await x.arrayBuffer())}); }
    if (!fs.length){ b.textContent = 'File đã mất, bấm Sửa và tìm lại'; return; } taiVe(zip(fs), sach(y.ten) + '.zip'); }
});
const h = new URLSearchParams(location.hash.slice(1)).get('ten'); if (h){ nhap = `Tên thủ tục: ${h}`; history.replaceState(null, '', location.pathname); }
const hm = new URLSearchParams(location.hash.slice(1)).get('m'); if (hm){ mo = hm; history.replaceState(null, '', location.pathname); }
ve();
const moi = async () => { await T.nap(); if (!ban && document.activeElement !== $('#dan')) ve(); };
moi().then(() => { const k = hm && document.getElementById('y-' + hm); if (k) k.scrollIntoView(); if (h) $('#dan').scrollIntoView({block:'center'}); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) moi(); });
})();
