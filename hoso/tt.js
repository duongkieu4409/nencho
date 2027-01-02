/* Tab "Thủ Tục Ở Nhật": chatbot hỏi từng câu, ra danh sách giấy, tự điền PDF.
   Mọi thứ chạy trên máy người dùng, không gửi câu trả lời đi đâu.
   Thủ tục nằm ở các file tt-*.js, gọi TT.them({...}). Cách viết một thủ tục: xem THEM-THU-TUC.md. */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const LS = {get(k, d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch(e){ return d; } }, set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch(e){ return false; } }};
try { const t = (localStorage.getItem('bhs-theme') || '').replace(/"/g, ''); if (t) document.body.dataset.t = t; } catch(e){}
/* bỏ dấu, chữ thường, gọn khoảng trắng: dùng để so tin nhắn */
const nm = s => String(s || '').normalize('NFKC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();

/* ---------- Đọc câu trả lời gõ tay ---------- */
const pad = n => String(n).padStart(2, '0');
const DOC = {
  ngay(t){
    const s = nm(t).replace(/nam|thang|ngay/g, ' ').replace(/[年月日]/g, ' '), n = (s.match(/\d+/g) || []).map(Number); let d, m, y;
    if (n.length === 1 && /^\d{8}$/.test(s.trim())){ const x = s.trim(); if (+x.slice(0, 4) > 1900 && +x.slice(4, 6) <= 12) [y, m, d] = [+x.slice(0, 4), +x.slice(4, 6), +x.slice(6)]; else [d, m, y] = [+x.slice(0, 2), +x.slice(2, 4), +x.slice(4)]; }
    else if (n.length === 3){ if (n[0] > 31) [y, m, d] = n; else [d, m, y] = n; }
    else return {loi:'Tôi chưa đọc được ngày. Bạn ghi ngày/tháng/năm, ví dụ 12/5/1998.'};
    const x = new Date(Date.UTC(y, m - 1, d));
    if (y < 1900 || y > 2100 || x.getUTCFullYear() !== y || x.getUTCMonth() !== m - 1 || x.getUTCDate() !== d) return {loi:'Ngày này không có thật. Bạn ghi lại theo ngày/tháng/năm, ví dụ 12/5/1998.'};
    return {v:`${y}-${pad(m)}-${pad(d)}`};
  },
  ten(t){
    const v = String(t).normalize('NFKC').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'D').toUpperCase().replace(/\s+/g, ' ').trim();
    if (!/^[A-Z][A-Z '\-]*$/.test(v)) return {loi:'Họ tên chỉ gồm chữ cái, giống trang thông tin của hộ chiếu. Bạn ghi lại nhé.'};
    if (!v.includes(' ')) return {loi:'Bạn ghi đủ cả họ và tên nhé, ví dụ Nguyễn Văn A.'};
    return {v};
  },
  latin(t){ return {v:String(t).normalize('NFKC').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[đĐ]/g, 'D').toUpperCase().trim()}; },
  dt(t){ const v = String(t).normalize('NFKC').replace(/[^\d+]/g, ''); if (v.replace('+', '').length < 9 || v.length > 15) return {loi:'Số điện thoại chưa đủ số. Bạn ghi lại nhé, ví dụ 090-1234-5678.'};
    return {v:/^0[5-9]0\d{8}$/.test(v) ? v.replace(/^(\d{3})(\d{4})(\d{4})$/, '$1-$2-$3') : /^0[36]\d{8}$/.test(v) ? v.replace(/^(\d{2})(\d{4})(\d{4})$/, '$1-$2-$3') : String(t).normalize('NFKC').trim()}; },
  hochieu(t){ const v = String(t).normalize('NFKC').toUpperCase().replace(/[\s\-]/g, ''); return /^[A-Z0-9]{6,10}$/.test(v) && /\d{5}/.test(v) ? {v} : {loi:'Số hộ chiếu thường gồm 1 chữ và 7 đến 8 số, ví dụ C1234567. Bạn xem lại nhé.'}; },
  the(t){ const v = String(t).normalize('NFKC').toUpperCase().replace(/[\s\-]/g, ''); return /^[A-Z]{2}\d{8}[A-Z]{2}$/.test(v) ? {v} : {loi:'Số thẻ cư trú gồm 2 chữ, 8 số, 2 chữ, ví dụ AB12345678CD. Số này ở góc trên bên phải mặt trước thẻ.'}; },
  han(t){ return {v:nm(t).replace(/\s*nam\s*/g, '年').replace(/\s*thang\s*/g, '月').trim()}; },
  chu(t){ return {v:String(t).normalize('NFC').trim()}; },
};
const ngayVN = v => /^\d{4}-\d\d-\d\d$/.test(v || '') ? v.split('-').reverse().join('/') : (v || '');
const hom = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
/* lùi n tháng; nếu tháng đó không có ngày ấy thì lấy ngày cuối tháng */
const luiThang = (v, n) => { const [y, m, d] = v.split('-').map(Number), last = new Date(Date.UTC(y, m - n, 0)).getUTCDate(), x = new Date(Date.UTC(y, m - 1 - n, Math.min(d, last))); return x.toISOString().slice(0, 10); };

/* ---------- Kho thủ tục, cuộc chat, thông tin dùng chung ---------- */
const TTS = [];
let C = LS.get('tt-chat', []), P = LS.get('tt-nguoi', {}), cur = null, nhapLoi = '', tam = [], moDs = false, chao = [];
if (!Array.isArray(C)) C = [];
const luu = () => { if (!LS.set('tt-chat', C)) nhapLoi = 'Máy không lưu được (bộ nhớ trình duyệt đầy hoặc đang ở chế độ riêng tư). Đóng trang là mất.'; LS.set('tt-nguoi', P); };
const tt = s => TTS.find(x => x.id === s.tt);
const HOI_LAI = {id:'dunglai', nhan:'Dùng lại thông tin', hoi:(a, s) => `Tôi đã có ${s.co.map(k => TEN[k] || k).slice(0, 6).join(', ')}${s.co.length > 6 ? ` và ${s.co.length - 6} mục khác` : ''} từ lần trước. Dùng lại nhé?`, chon:[['co', 'Dùng lại', /dung|duoc|ok|co|uh|yes/], ['khong', 'Nhập mới', /khong|moi|nhap/]]};
const TEN = {};
/* danh sách câu hỏi đang áp dụng cho cuộc chat này */
function hoiCua(s){
  const t = tt(s); if (!t) return [];
  let q = t.hoi.filter(x => !x.an && (!x.khi || x.khi(s.a)));
  if (s.co && s.co.length){ const i = q.findIndex(x => x.chung); if (i >= 0) q = [...q.slice(0, i), HOI_LAI, ...q.slice(i)]; }
  return q;
}
const nhan = (q, s) => giaTri(q.nhan, s);
const daTra = (s, q) => q.id in s.a;
const dung = s => { const t = tt(s); return t && t.dung ? t.dung(dapAn(s)) : null; };
const hienTai = s => dung(s) ? null : hoiCua(s).find(q => !daTra(s, q)) || null;
const giaTri = (f, s) => typeof f === 'function' ? f(s.a, s) : f;
function hien(q, v){
  if (v === '' || v == null) return 'Bỏ qua';
  if (q.chon){ const o = q.chon.find(x => x[0] === v); if (o) return o[1]; }
  if (q.kieu === 'ngay') return ngayVN(v);
  if (q.kieu === 'nhieu') return v.map(k => (q.chon.find(o => o[0] === k) || ['', ''])[1]).join('\n');
  if (q.kieu === 'bang') return v.length ? v.map(r => q.cot.map(c => c.chon ? (c.chon.find(o => o[0] === r[c.id]) || ['', ''])[1] : r[c.id]).filter(Boolean).join(', ')).join('\n') : 'Không có';
  return String(v);
}
function batDau(id, a){
  const t = TTS.find(x => x.id === id), co = t.hoi.filter(q => q.chung && !q.an && P[q.id] != null && P[q.id] !== '' && (!q.khi || q.khi(P))).map(q => q.id);
  const s = {id:Date.now().toString(36), tt:id, a:Object.assign({}, a), co, tu:{}, ok:{}, luc:hom()};
  C.unshift(s); cur = s; tam = []; nhapLoi = ''; luu(); veHet(); xuong();
}
function tra(q, v){
  const s = cur; s.a[q.id] = v; delete s.tu[q.id]; tam = []; nhapLoi = '';
  if (q === HOI_LAI || q.id === 'dunglai'){ if (v === 'co') s.co.forEach(k => { if (P[k] != null && !(k in s.a)){ s.a[k] = P[k]; s.tu[k] = 1; } }); }
  else if (q.chung && v !== '') P[q.id] = v;
  if (q.sau) q.sau(v, s);
  s.luc = hom(); luu(); veHet(); xuong();
}
/* Tìm lựa chọn khớp tin nhắn: đúng chữ trước, rồi đến từ khoá */
function khop(chon, t){
  const n = nm(t); if (!n) return null;
  /* chỉ gõ số: lựa chọn có số trong tên thì so theo số đó, không có thì hiểu là thứ tự nút */
  if (/^\d+$/.test(n)){ if (!chon.some(o => /\d/.test(o[1]))) return chon[+n - 1] || null; const c = chon.filter(o => (o[1].match(/\d+/) || [])[0] === n); return c.length === 1 ? c[0] : null; }
  return chon.find(o => nm(o[1]) === n) || chon.filter(o => o[2] && o[2].test(n))[0] || (n.length >= 3 ? chon.find(o => nm(o[1]).includes(n)) : null) || null;
}
const HOI_RE = /\?|bao nhieu|o dau|khi nao|bao lau|la gi|the nao|lam sao|may tien|can gi|tai sao/;
function hoiDap(s, t){ const n = nm(t), l = (tt(s).hoidap || []); return l.find(x => x[1].test(n)); }

function gui(txt){
  const t = txt.trim(); if (!t) return;
  if (!cur) return moDau(t);
  const s = cur, q = hienTai(s), n = nm(t);
  const hd = hoiDap(s, t);
  if (hd && (!q || HOI_RE.test(n))){ tam.push(['u', t], ['b', giaTri(hd[2], s)]); veHet(); return xuong(); }
  if (!q){
    const k = timTT(t);
    if (k.length){ tam.push(['u', t], ['chon', k]); }
    else tam.push(['u', t], ['b', 'Thủ tục này đã hỏi xong. Bạn bấm một câu hỏi gợi ý bên dưới, bấm "Sửa thông tin" để sửa, hoặc bấm "+ Mới" để làm thủ tục khác.']);
    veHet(); return xuong();
  }
  if (/^(bo qua|chua biet|khong biet|de sau|skip)$/.test(n) && q.boqua !== false) return tra(q, '');
  if (HOI_RE.test(n) && /\?|la gi|the nao|lam sao/.test(n)){ tam.push(['u', t], ['b', giaTri(q.giup, s) || 'Câu này tôi chưa có câu trả lời sẵn. Bạn gọi Trung tâm thông tin cư trú 0570-013904 (có tiếng Việt), hoặc bấm Bỏ qua để điền sau.']); veHet(); return xuong(); }
  if (q.kieu === 'nhieu'){ if (/^(xong|het|ok)$/.test(n)) return tra(q, chonNhieu(q)); const l = t.split(/[,;\n]| và /).map(x => khop(q.chon, x)).filter(Boolean).map(o => o[0]); if (l.length) return tra(q, [...new Set([...chonNhieu(q), ...l])]); nhapLoi = 'Tôi chưa hiểu ý này. Bạn bấm các ý đúng ở trên rồi bấm Xong.'; return veHet(); }
  if (q.kieu === 'bang'){ nhapLoi = 'Câu này bạn điền vào các ô ở trên rồi bấm Xong.'; return veHet(); }
  if (q.chon){
    const o = khop(q.chon, t); if (o) return tra(q, o[0]);
    if (q.khac && !/^\d+$/.test(n)){ const r = DOC[q.kieu || 'chu'](t), l = !r.loi && q.xem ? q.xem(r.v, s.a) : r.loi; if (l) nhapLoi = l; else return tra(q, r.v); }
    else nhapLoi = 'Tôi chưa hiểu ý này. Bạn bấm một gợi ý ở trên, hoặc nhắn lại bằng từ khác.';
    veHet(); return xuong();
  }
  const r = DOC[q.kieu || 'chu'](t); if (!r.loi && q.xem){ const l = q.xem(r.v, s.a); if (l) r.loi = l; }
  if (r.loi){ nhapLoi = r.loi; veHet(); return xuong(); }
  tra(q, r.v);
}

const chonNhieu = q => (cur.nhap && cur.nhap[q.id]) || [];
/* ---------- Chọn thủ tục ---------- */
const timTT = t => { const n = nm(t); return TTS.filter(x => !x.an).filter(x => nm(x.ten) === n || (x.ten !== x.goc.ten && n.length > 5 && nm(x.ten).includes(n)) || x.tu.test(n)); };
function moDau(t){
  const k = timTT(t); chao.push(['u', t]);
  if (k.length === 1){ const x = k[0]; chao = []; return batDau(x.id, x.doan ? x.doan(nm(t)) : {}); }
  if (k.length) chao.push(['b', 'Bạn muốn làm thủ tục nào trong số này?'], ['chon', k]);
  else chao.push(['chua', t]);
  veHet(); xuong();
}

/* ---------- Vẽ ---------- */
const bot = h => `<div class="tm">${h}</div>`, nguoi = (h, x) => `<div class="tm tu"${x || ''}>${h}</div>`;
const nut = (l, at) => `<div class="tc">${l.map((o, i) => `<button type="button" ${at(o, i)}>${esc(o[1] || o.ten)}</button>`).join('')}</div>`;
const chuyen = l => l.map(([k, x]) => k === 'u' ? nguoi(esc(x)) : k === 'b' ? bot(x) : k === 'chon' ? nut(x, o => `data-tt="${o.id}"`)
  : bot(`Web chưa có thủ tục <b>${esc(x)}</b>, nên tôi không đoán giấy tờ.`) + bot('Trong lúc chờ, bạn hỏi Trung tâm thông tin cư trú (0570-013904, có tiếng Việt) hoặc xem trang của Cục Xuất nhập cảnh Nhật.') + `<div class="tc"><a href="https://www.moj.go.jp/isa/applications/index.html" target="_blank" rel="noopener">Trang chính thức ↗</a><a href="them.html#ten=${encodeURIComponent(x)}">Thêm thủ tục này</a></div>`).join('');
/* thủ tục đang làm, lấy từ tien-do.js */
function vDang(){
  const T = window.TienDo, ds = T ? T.gop().filter(x => x.loai !== 'xong') : []; if (!ds.length) return '';
  return '<div class="tnhom">Đang làm</div>' + ds.map(x => `<a class="pdang ${x.loai}" href="them.html#m=${encodeURIComponent(x.id)}"><span class="pd"><b>${esc(x.ten)}</b><b class="ppt">${x.pt}%</b></span>${T.thanh(x)}${x.n === 1 ? '<small>Chưa gửi cho Claude</small>' : x.hoi ? '<small>Claude đang chờ bạn trả lời</small>' : ''}</a>`).join('');
}
function vChao(){
  const ds = TTS.filter(x => !x.an), nh = [...new Set(ds.map(x => x.nhom))], an = TTS.filter(x => x.an);
  return bot('Chào bạn. Bạn muốn làm thủ tục gì? Bấm một gợi ý hoặc nhắn tin, ví dụ "đón mẹ vợ sang chăm cháu".')
    + '<div class="tnhom">Dùng được ngay</div>' + nh.map(g => (nh.length > 1 ? `<div class="tnhom">${esc(g)}</div>` : '') + nut(ds.filter(x => x.nhom === g), o => `data-tt="${o.id}"`)).join('')
    + `<div class="tc"><button type="button" class="mo" data-qly="1">Sửa thủ tục</button></div>` + (qly ? vQly(ds, an) : '')
    + vDang() + '<div class="tnhom">Chưa có thủ tục bạn cần?</div><div class="tc"><a class="mo" href="them.html">Thêm thủ tục mới</a></div>' + chuyen(chao);
}
function vBang(q){
  const rs = (cur.nhap && cur.nhap[q.id]) || [{}];
  return `<div class="tb" data-bang="${q.id}">${rs.map((r, i) => `<fieldset><legend>${esc(q.dong || 'Dòng')} ${i + 1}${rs.length > 1 ? ` <button type="button" class="linkb" data-bx="${i}">Bỏ dòng này</button>` : ''}</legend>${q.cot.map(c => `<label>${esc(c.ten)}${c.chon ? `<select data-c="${c.id}" data-r="${i}"><option value="">Chọn</option>${c.chon.map(o => `<option value="${esc(o[0])}"${r[c.id] === o[0] ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>` : `<input data-c="${c.id}" data-r="${i}" value="${esc(r[c.id] || '')}" placeholder="${esc(c.vd || '')}" autocomplete="off">`}</label>`).join('')}</fieldset>`).join('')}
    <div class="tc">${rs.length < (q.max || 10) ? '<button type="button" data-bt="1">+ Thêm dòng</button>' : ''}<button type="button" class="chinh" data-bd="1">Xong</button>${q.boqua === false ? '' : '<button type="button" data-boqua="1">Bỏ qua</button>'}</div></div>`;
}
function vChat(s){
  const t = tt(s), qs = hoiCua(s), het = dung(s), ht = hienTai(s); let h = bot(`<b>${esc(t.ten)}</b> <span class="jp">${esc(t.jp)}</span><br>${t.mo || ''}`);
  const dem = qs.filter(q => !s.tu[q.id]), tong = dem.length;
  for (const q of qs){
    if (!daTra(s, q)) break;
    if (s.tu[q.id]) continue;
    h += bot(esc(giaTri(q.hoi, s))) + nguoi(esc(hien(q, s.a[q.id])).replace(/\n/g, '<br>') + `<button type="button" class="ts" data-sua="${q.id}" aria-label="Sửa câu trả lời: ${esc(nhan(q, s))}">Sửa</button>`);
    const n = q.nhac && s.a[q.id] !== '' && q.nhac(s.a[q.id], s.a); if (n) h += bot(n);
  }
  if (het) return h + bot(het) + chuyen(tam);
  if (!ht) return h + vKq(s) + chuyen(tam);
  h += chuyen(tam) + `<div id="cau">` + bot(`<small>Câu ${dem.indexOf(ht) + 1}/${tong}</small>${esc(giaTri(ht.hoi, s))}${ht.giup ? `<span class="tgiup">${giaTri(ht.giup, s)}</span>` : ''}`);
  if (ht.kieu === 'bang') h += vBang(ht);
  else if (ht.kieu === 'nhieu') h += `<div class="tc">${ht.chon.map(o => { const c = chonNhieu(ht).includes(o[0]); return `<button type="button" data-nh="${o[0]}" aria-pressed="${c}"${c ? ' class="da"' : ''}>${c ? '✓ ' : ''}${esc(o[1])}</button>`; }).join('')}</div><div class="tc"><button type="button" class="chinh" data-nx="1">Xong</button>${ht.boqua === false ? '' : '<button type="button" class="mo" data-boqua="1">Bỏ qua</button>'}</div>`;
  else { const goi = ht.chon || (giaTri(ht.goiy, s) || []).map(x => [x, x]);
    h += `<div class="tc">${goi.map((o, i) => `<button type="button" data-ch="${i}">${esc(o[1])}</button>`).join('')}${ht.boqua === false ? '' : '<button type="button" class="mo" data-boqua="1">Bỏ qua</button>'}</div>`; }
  return h + '</div>' + (nhapLoi ? `<div class="tm tl" role="alert">${esc(nhapLoi)}</div>` : '');
}
const taiLieu = s => { const t = tt(s), a = dapAn(s), g = suaCua(t.id).g || {}; return t.giay(a).filter(d => (!d.khi || d.khi(a)) && !(g['f:' + d.id] || {}).x).map(d => ({...d, ten:(g['f:' + d.id] || {}).t || d.ten})); };
function vKq(s){
  const a = dapAn(s), t = tt(s), G = nhomGiay(s), ds = taiLieu(s), bo = hoiCua(s).filter(q => s.a[q.id] === '' && q.id !== 'dunglai' && !q.nhe);
  const it = x => { const k = x.k, d = x.f ? ds.findIndex(y => y.id === x.f) : -1;
    return `<div class="ti"><input type="checkbox" id="ck${k}" data-ok="${k}"${s.ok[k] ? ' checked' : ''}><label for="ck${k}"><b>${esc(x.t)}</b>${x.j ? ` <span class="jp">${esc(x.j)}</span>` : ''}${x.d ? `<small>${x.d}</small>` : ''}</label><span class="tk">${d >= 0 ? `<button type="button" data-xem="${d}">Xem</button><button type="button" data-tai="${d}">Tải</button>` : ''}${x.l ? `<a href="${esc(x.l)}" target="_blank" rel="noopener">${esc(x.lt || 'Mẫu')} ↗</a>` : ''}</span></div>`; };
  return bot(esc(t.xong ? t.xong(a) : 'Xong rồi. Đây là giấy cần chuẩn bị:'))
    + `<div class="tkq">${bo.length ? `<div class="tnote">Còn ${bo.length} mục bạn bỏ qua nên trên giấy để trống: ${bo.map(q => `<button type="button" class="linkb" data-sua="${q.id}">${esc(nhan(q, s))}</button>`).join(', ')}.</div>` : ''}${(t.luuy ? t.luuy(a) : []).map(x => `<div class="tnote">${x}</div>`).join('')}
    <div class="tdl"><div><b>Tải toàn bộ giấy tờ</b><small>1 file PDF: danh sách giấy và các đơn đã điền</small></div><button type="button" data-tai="all">Tải PDF</button></div>
    ${G.map(g => `<section><h3 class="${g.web ? 'w' : ''}">${esc(g.ten)}</h3>${g.ds.map(it).join('')}</section>`).join('')}
    <div class="tqd">${t.tom(a).map(([k, v]) => `<div><small>${esc(k)}</small>${v}</div>`).join('')}</div>
    <p class="tn">Để trống cho bạn viết tay: chữ ký, ngày ký, chỗ dán ảnh. Đọc lại từng ô trước khi ký, vì bạn chịu trách nhiệm về nội dung đơn. Danh sách giấy theo <a href="${esc(t.nguon[0][1])}" target="_blank" rel="noopener">${esc(t.nguon[0][0])} ↗</a>, kiểm tra ngày ${ngayVN(t.kiemtra)}.</p>
    ${boGiay(s)}<div class="tc"><button type="button" data-tt-sua="1">Sửa thông tin</button><button type="button" data-st="${t.id}">Sửa danh sách giấy</button></div>
    ${s.suaMo ? `<div class="tsl">${hoiCua(s).filter(q => daTra(s, q) && q.id !== 'dunglai').map(q => `<div><span>${esc(nhan(q, s))}</span><b>${esc(hien(q, s.a[q.id]))}</b><button type="button" class="linkb" data-sua="${q.id}">Sửa</button></div>`).join('')}</div>` : ''}</div>`
    + `<div class="tc">${(t.hoidap || []).map((x, i) => `<button type="button" data-hd="${i}">${esc(x[0])}</button>`).join('')}</div>`;
}
function vDs(){
  return `<div class="tsh"><b>Đã hỏi</b><button type="button" class="btn sm pri" data-moi="1">+ Mới</button></div>
    ${C.map(s => { const t = tt(s); if (!t) return ''; const q = hienTai(s), con = hoiCua(s).filter(x => !daTra(s, x)).length; return `<div class="te${s === cur ? ' on' : ''}"><button type="button" data-mo="${s.id}"><b>${esc(t.ten)}</b><small>${dung(s) ? 'Chưa hỗ trợ trường hợp này' : q ? `Còn ${con} câu` : 'Đủ thông tin, tải được PDF'}</small></button><button type="button" class="tx" data-xoa="${s.id}" aria-label="Xoá cuộc chat ${esc(t.ten)}">Xoá</button></div>`; }).join('') || '<p class="small">Chưa hỏi thủ tục nào.</p>'}
    ${Object.keys(P).length ? '<button type="button" class="linkb tq" data-quen="1">Xoá thông tin cá nhân đã nhớ</button>' : ''}`;
}
function veHet(){
  $('#ds').innerHTML = vDs(); $('#ds').classList.toggle('mo', moDs);
  $('#dsn').textContent = `Đã hỏi (${C.filter(tt).length})`; $('#dsn').setAttribute('aria-expanded', moDs);
  $('#chat').innerHTML = dangSua ? vSua() : cur ? vChat(cur) : vChao(); $('#f').hidden = !!dangSua;
  const q = cur && hienTai(cur), o = $('#o');
  o.placeholder = !q ? 'Nhắn tin…' : q.kieu === 'bang' ? 'Điền vào các ô ở trên' : q.vd ? `Ví dụ: ${q.vd}` : 'Nhắn tin…';
  o.inputMode = q && (q.kieu === 'dt') ? 'tel' : 'text';
}
function xuong(){ requestAnimationFrame(() => { if (!cur && !chao.length) return scrollTo(0, 0); const c = cur && (hienTai(cur) ? $('#cau') : tam.length ? null : $('.tkq')); if (c && !hienTai(cur)) c.previousElementSibling.scrollIntoView({block:'start'}); else scrollTo(0, document.documentElement.scrollHeight); if (matchMedia('(pointer:fine)').matches) $('#o').focus({preventScroll:true}); }); }

/* ---------- Sửa thủ tục ngay trên web ----------
   Chỗ sửa nằm ở khoá tt-sua trên máy này: {mã thủ tục: {ten, mo, an, h:{mã câu:{t, x}}, g:{khoá giấy:{t, d, l, x}}, m:[giấy tự thêm {id, n, t, d, l}]}}.
   Khoá giấy là f:<mã tờ> với tờ web điền, còn lại là tên gốc. Bản gốc trong file tt-*.js không đổi, nên lúc nào cũng trả về được. */
let SUA = LS.get('tt-sua', {}), dangSua = null, moDong = '', qly = false, loiSua = '';
if (!SUA || typeof SUA !== 'object' || Array.isArray(SUA)) SUA = {};
const suaCua = id => SUA[id] || {}, ghiSua = id => SUA[id] = SUA[id] || {}, khoa = x => x.f ? 'f:' + x.f : x.t;
const dapAn = s => { const an = tt(s).hoi.filter(q => q.an && !(q.id in s.a)); return an.length ? {...Object.fromEntries(an.map(q => [q.id, ''])), ...s.a} : s.a; };
/* chữ người dùng gõ: luôn thoát HTML, link http(s) thì bấm được */
const chuSua = t => esc(t).replace(/https?:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`).replace(/\n/g, '<br>');
const boThe = h => { const e = document.createElement('template'); e.innerHTML = String(h || '').replace(/<br\s*\/?>/g, '\n'); e.content.querySelectorAll('a').forEach(a => { a.textContent = `${a.textContent.replace(/\s*↗$/, '')}: ${a.getAttribute('href')} `; }); return e.content.textContent.trim(); };
function apSua(){
  TTS.forEach(t => { const S = suaCua(t.id), g = t.goc; t.ten = S.ten || g.ten; t.mo = S.mo != null ? chuSua(S.mo) : g.mo; t.an = !!S.an;
    t.hoi.forEach((q, i) => { const h = (S.h || {})[q.id] || {}; q.hoi = h.t || g.hoi[i]; q.an = !!h.x && q.boqua !== false; }); });
}
function luuSua(){ Object.keys(SUA).forEach(id => { const S = SUA[id]; ['h', 'g'].forEach(k => { if (!S[k]) return; Object.keys(S[k]).forEach(x => { if (!Object.keys(S[k][x]).length) delete S[k][x]; }); if (!Object.keys(S[k]).length) delete S[k]; }); if (S.m && !S.m.length) delete S.m; if (!Object.keys(S).length) delete SUA[id]; });
  loiSua = LS.set('tt-sua', SUA) ? '' : 'Máy không lưu được chỗ sửa (bộ nhớ trình duyệt đầy hoặc đang ở chế độ riêng tư).'; apSua(); }
/* các nhóm giấy sau khi sửa; ca = true thì giữ cả giấy đã xoá để lấy lại */
function nhomGiay(s, ca){
  const t = tt(s), S = suaCua(t.id), g = S.g || {}, G = t.canco(dapAn(s)).map((n, i) => ({...n, i, ds:n.ds.map((x, j) => { const e = g[khoa(x)] || {}; return {...x, k:i + '.' + j, khoa:khoa(x), x:e.x, t:e.t || x.t, d:e.d != null ? chuSua(e.d) : x.d, l:e.l != null ? e.l : x.l}; }).filter(x => ca || !x.x)}));
  (S.m || []).forEach(m => { const n = G.find(z => z.ten === m.n) || G.at(-1); if (n) n.ds.push({k:'m' + m.id, tu:m.id, t:m.t || 'Giấy mới', d:chuSua(m.d || ''), l:/^https?:\/\//.test(m.l || '') ? m.l : ''}); });
  return ca ? G : G.filter(n => n.ds.length);
}
function boGiay(s){ const n = nhomGiay(s, 1).flatMap(g => g.ds).filter(x => x.x).length; return n ? `<p class="tn">Bạn đã xoá ${n} giấy khỏi danh sách này. <button type="button" class="linkb" data-st="${s.tt}">Xem lại</button></p>` : ''; }
const o1 = (l, at, v, dai) => `<label>${l}${dai ? `<textarea rows="3" ${at}>${esc(v || '')}</textarea>` : `<input ${at} value="${esc(v || '')}" autocomplete="off">`}</label>`;
function vQly(ds, an){
  return `<div class="tst">${ds.map(t => `<div class="tsd"><b>${esc(t.ten)}</b><span class="tk"><button type="button" data-st="${t.id}">Sửa</button><button type="button" data-san="${t.id}">Xoá</button></span></div>`).join('')}${an.map(t => `<div class="tsd xoa"><b>${esc(t.ten)}</b><span class="tk"><button type="button" data-san="${t.id}">Lấy lại</button></span></div>`).join('')}</div>`;
}
/* câu hỏi đổi chữ theo câu trả lời thì lấy bản đang dùng */
const cauMau = (q, s) => { try { return giaTri(q.hoi, s || {a:{}}) || q.id; } catch(e){ return typeof q.nhan === 'string' ? q.nhan : q.id; } };
function vSua(){
  const t = TTS.find(x => x.id === dangSua), S = suaCua(t.id), s = cur && cur.tt === t.id && !hienTai(cur) && !dung(cur) ? cur : C.find(c => c.tt === t.id && !hienTai(c) && !dung(c)), hs = t.hoi;
  const cau = q => { const k = 'h:' + q.id, c = cauMau(q, s);
    if (q.an) return `<div class="tsd xoa"><b>${esc(c)}</b><span class="tk"><button type="button" data-hx="${q.id}">Lấy lại</button></span></div>`;
    return `<div class="tsd"><b>${esc(c)}</b><span class="tk"><button type="button" data-md="${esc(k)}" aria-expanded="${moDong === k}">${moDong === k ? 'Xong' : 'Sửa'}</button>${q.boqua === false ? '<small>Bắt buộc</small>' : `<button type="button" data-hx="${q.id}">Xoá</button>`}</span>${moDong === k ? `<div class="tsm">${o1('Câu hỏi', `data-sh="${q.id}"`, c)}</div>` : ''}</div>`; };
  const giay = x => { const k = x.tu ? 'm:' + x.tu : 'g:' + x.khoa, m = x.tu && S.m.find(y => y.id === x.tu);
    if (x.x) return `<div class="tsd xoa"><b>${esc(x.t)}</b><span class="tk"><button type="button" data-gx="${esc(k)}">Lấy lại</button></span></div>`;
    return `<div class="tsd"><b>${esc(x.t)}</b><span class="tk"><button type="button" data-md="${esc(k)}" aria-expanded="${moDong === k}">${moDong === k ? 'Xong' : 'Sửa'}</button><button type="button" data-gx="${esc(k)}">Xoá</button></span>${moDong === k ? `<div class="tsm">${o1('Tên giấy', `data-sg="${esc(k)}" data-p="t"`, m ? m.t : x.t)}${o1('Ghi chú', `data-sg="${esc(k)}" data-p="d"`, m ? m.d : boThe(x.d), 1)}${o1('Link (bắt đầu bằng https://)', `data-sg="${esc(k)}" data-p="l" inputmode="url"`, m ? m.l : x.l)}</div>` : ''}</div>`; };
  return `<div class="tst"><div class="tsh2"><h2>Sửa thủ tục</h2><button type="button" class="btn sm pri" data-sx="1">Xong</button></div>
    <p class="tn">Gõ xong là lưu ngay, chỉ trên máy này. Muốn đổi cho mọi máy thì bấm Chép chỗ sửa ở cuối trang rồi gửi cho Claude.</p>${loiSua ? `<div class="tnote" role="alert">${esc(loiSua)}</div>` : ''}
    <div class="tsm">${o1('Tên thủ tục', 'data-s1="ten"', t.ten)}${o1('Lời giới thiệu', 'data-s1="mo"', S.mo != null ? S.mo : boThe(t.goc.mo), 1)}</div>
    <h3>Giấy cần chuẩn bị</h3>${s ? nhomGiay(s, 1).map(g => `<h4>${esc(g.ten)}</h4>${g.ds.map(giay).join('')}<button type="button" class="linkb" data-gt="${esc(g.ten)}">+ Thêm giấy</button>`).join('') + '<p class="tn">Danh sách này theo câu trả lời gần nhất của bạn. Xoá một tờ web điền thì file PDF cũng không còn tờ đó.</p>' : `<p class="tn">Danh sách giấy tuỳ theo câu trả lời. Bạn trả lời xong một lần rồi quay lại đây để sửa.</p><div class="tc"><button type="button" data-tt="${t.id}">Bắt đầu trả lời</button></div>`}
    <h3>Các bước hỏi (${hs.filter(q => !q.an).length})</h3><p class="tn">Xoá một bước thì ô đó trên giấy để trống. Bước bắt buộc quyết định cần giấy nào nên không xoá được.</p>${hs.map(cau).join('')}
    <h3>Khác</h3><div class="tc"><button type="button" data-chep="1">Chép chỗ sửa</button><button type="button" data-dan="1">Dán chỗ sửa từ máy khác</button><button type="button" data-goc="1"${SUA[t.id] ? '' : ' disabled'}>Trả về như ban đầu</button><button type="button" data-san="${t.id}">Xoá thủ tục này</button></div><div id="dan"></div></div>`;
}
/* đọc chỗ sửa dán vào: chỉ nhận đúng dạng, mọi chữ đều là văn bản thường */
function docDan(t){
  let o; try { o = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch(e){ return null; }
  const ch = v => typeof v === 'string' ? v.slice(0, 2000) : undefined, gon = z => Object.fromEntries(Object.entries(z).filter(([, v]) => v !== undefined)), R = {};
  TTS.forEach(t => { const S = o && Object.hasOwn(o, t.id) && o[t.id]; if (!S || typeof S !== 'object') return; const mp = (m, f) => m && typeof m === 'object' ? Object.fromEntries(Object.entries(m).filter(([k, v]) => k !== '__proto__' && v && typeof v === 'object').map(([k, v]) => [k, gon(f(v))])) : undefined;
    R[t.id] = gon({ten:ch(S.ten), mo:ch(S.mo), an:S.an ? 1 : undefined, h:mp(S.h, v => ({t:ch(v.t), x:v.x ? 1 : undefined})), g:mp(S.g, v => ({t:ch(v.t), d:ch(v.d), l:/^https?:\/\//.test(v.l || '') || v.l === '' ? ch(v.l) : undefined, x:v.x ? 1 : undefined})), m:Array.isArray(S.m) ? S.m.filter(v => v && typeof v === 'object').slice(0, 50).map((v, i) => ({id:ch(v.id) || 'd' + i, n:ch(v.n) || '', t:ch(v.t) || '', d:ch(v.d) || '', l:ch(v.l) || ''})) : undefined}); });
  return Object.keys(R).length ? R : null;
}
document.addEventListener('input', e => { const i = e.target, d = i.dataset, t = dangSua && TTS.find(x => x.id === dangSua); if (!t) return; const v = i.value.trim();
  if (d.s1){ const S = ghiSua(t.id); if (!v || v === (d.s1 === 'ten' ? t.goc.ten : boThe(t.goc.mo))) delete S[d.s1]; else S[d.s1] = v; }
  else if (d.sh){ const S = ghiSua(t.id), h = (S.h = S.h || {})[d.sh] = (S.h[d.sh] || {}); if (!v || v === t.goc.hoi[t.hoi.findIndex(q => q.id === d.sh)]) delete h.t; else h.t = v; }
  else if (d.sg){ const S = ghiSua(t.id), k = d.sg.slice(2), link = d.p === 'l' && v && !/^https?:\/\//.test(v); i.setCustomValidity(link ? 'Link phải bắt đầu bằng https://' : ''); if (link) return;
    if (d.sg[0] === 'm') S.m.find(x => x.id === k)[d.p] = v; else { const g = (S.g = S.g || {})[k] = (S.g[k] || {}); if (d.p === 't' && !v) delete g.t; else g[d.p] = v; } }
  else return;
  luuSua(); });
function bamSua(b, d){
  const ve = () => { veHet(); return true; }, len = () => { veHet(); scrollTo(0, 0); return true; };
  if (d.qly){ qly = !qly; return ve(); }
  if (d.st){ dangSua = d.st; moDong = ''; return len(); }
  if (d.san){ const t = TTS.find(x => x.id === d.san), S = ghiSua(t.id); if (S.an) delete S.an; else { if (!confirm(`Xoá "${t.ten}" khỏi danh sách trên máy này? Lấy lại được ở nút Sửa thủ tục.`)) { luuSua(); return true; } S.an = 1; dangSua = null; cur = null; qly = true; } luuSua(); return ve(); }
  if (!dangSua) return false;
  const t = TTS.find(x => x.id === dangSua);
  if (d.sx){ dangSua = null; moDong = ''; return len(); }
  if (d.md){ moDong = moDong === d.md ? '' : d.md; ve(); const i = $('.tsd .tsm input'); if (i) i.focus(); return true; }
  if (d.hx){ const S = ghiSua(t.id), h = (S.h = S.h || {})[d.hx] = (S.h[d.hx] || {}); if (h.x) delete h.x; else h.x = 1; luuSua(); return ve(); }
  if (d.gx){ const S = ghiSua(t.id), k = d.gx.slice(2); if (d.gx[0] === 'm'){ const m = S.m.find(x => x.id === k); if (m.t && !confirm(`Xoá "${m.t}"? Giấy bạn tự thêm thì không lấy lại được.`)) return true; S.m = S.m.filter(x => x.id !== k); } else { const g = (S.g = S.g || {})[k] = (S.g[k] || {}); if (g.x) delete g.x; else g.x = 1; } moDong = ''; luuSua(); return ve(); }
  if (d.gt){ const S = ghiSua(t.id), id = Date.now().toString(36); (S.m = S.m || []).push({id, n:d.gt, t:'', d:'', l:''}); moDong = 'm:' + id; luuSua(); ve(); const i = $('.tsd .tsm input'); if (i) i.focus(); return true; }
  if (d.goc){ if (confirm(`Bỏ hết chỗ sửa của "${t.ten}" và trả về như ban đầu?`)){ delete SUA[t.id]; luuSua(); moDong = ''; } return ve(); }
  if (d.chep){ const x = JSON.stringify(SUA); const xong = () => { b.textContent = 'Đã chép'; setTimeout(() => { b.textContent = 'Chép chỗ sửa'; }, 2000); }, tay = () => { $('#dan').innerHTML = `<div class="tsm">${o1('Chọn hết chữ dưới đây rồi chép', 'readonly', x, 1)}</div>`; $('#dan textarea').select(); };
    if (navigator.clipboard) navigator.clipboard.writeText('Chỗ sửa thủ tục trên web: ' + x).then(xong, tay); else tay(); return true; }
  if (d.dan){ $('#dan').innerHTML = `<div class="tsm">${o1('Dán chỗ sửa vào đây', 'id="dano"', '', 1)}<div class="tc"><button type="button" class="chinh" data-danok="1">Lưu</button></div></div>`; $('#dano').focus(); return true; }
  if (d.danok){ const R = docDan($('#dano').value); if (!R){ loiSua = 'Chưa đọc được. Bạn chép lại toàn bộ từ nút Chép chỗ sửa ở máy kia.'; return len(); } if (Object.keys(SUA).length && !confirm('Thay chỗ sửa đang có trên máy này bằng bản vừa dán?')) return true; SUA = R; luuSua(); return len(); }
  return false;
}

/* ---------- Vẽ chữ đen lên tờ khai ----------
   Ô (đơn vị theo pg.k): {x, y, w, t} chữ, y là đường kẻ dưới; {o:[x, y, rx, ry]} khoanh tròn; {v:[x, y]} dấu tích. */
const FJ = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",Meiryo,sans-serif';
/* trang tiếng Việt: Hiragino đặt sai dấu nên dùng Be Vietnam Pro trước */
const FV = '"Be Vietnam Pro",' + FJ;
function goi(ctx, text, maxW){ const out = []; String(text).split('\n').forEach(l => { let c = ''; for (const ch of l){ if (ctx.measureText(c + ch).width > maxW && c){ const i = /[\u3000-\u9fff ]/.test(ch) ? -1 : c.lastIndexOf(' '); if (i > 0){ out.push(c.slice(0, i)); c = c.slice(i + 1); } else { out.push(c); c = ''; } } c += ch; } out.push(c); }); return out; }
function veO(ctx, cells, k){
  ctx.fillStyle = '#000'; ctx.strokeStyle = '#000'; ctx.textBaseline = 'alphabetic';
  cells.forEach(c => {
    if (c.o){ ctx.lineWidth = 1.1 * ctx.z; ctx.beginPath(); ctx.ellipse(c.o[0] * k, c.o[1] * k, (c.o[2] || 14) * k, (c.o[3] || 12) * k, 0, 0, Math.PI * 2); ctx.stroke(); return; }
    if (c.v){ const [x, y] = c.v, r = (c.r || 7) * k; ctx.lineWidth = 1.5 * ctx.z; ctx.beginPath(); ctx.moveTo(x * k - r, y * k); ctx.lineTo(x * k - r * .2, y * k + r * .8); ctx.lineTo(x * k + r, y * k - r); ctx.stroke(); return; }
    const t = String(c.t == null ? '' : c.t).trim(); if (!t) return;
    let fs = (c.s || 10) * ctx.z; const w = c.w * k; ctx.font = `500 ${fs}px ${FJ}`;
    const min = 5.5 * ctx.z; while (ctx.measureText(t).width > w && fs > min){ fs -= .2 * ctx.z; ctx.font = `500 ${fs}px ${FJ}`; }
    const ls = ctx.measureText(t).width > w ? goi(ctx, t, w).slice(0, 2) : [t];
    ls.forEach((l, i) => { const lw = ctx.measureText(l).width; ctx.fillText(l, c.a === 'p' ? c.x * k + w - lw : c.a === 'g' ? c.x * k + (w - lw) / 2 : c.x * k, (c.y - (c.h || 4)) * k - (ls.length - 1 - i) * fs * 1.05); });
  });
}
const A4 = [595.28, 841.89];
/* kt: [rộng, cao] cho khổ khác A4, ví dụ tờ 出生届 khổ A3 */
const nen = (z, ngang, kt) => { const c = document.createElement('canvas'), [W, H] = kt || (ngang ? [A4[1], A4[0]] : A4); c.width = Math.round(W * z); c.height = Math.round(H * z); const x = c.getContext('2d'); x.z = z; return [c, x]; };
/* Trang tự vẽ (danh sách giấy, sơ yếu lý lịch): ve(ctx, z, helper) vẽ trên nền trắng */
const giup = (x, z, FONT = FJ) => ({FONT, goi:(t, w) => goi(x, t, w * z), chu(t, X, Y, s = 10, b = 400){ x.fillStyle = '#000'; x.font = `${b} ${s * z}px ${FONT}`; x.fillText(t, X * z, Y * z); }, rong(t, s = 10, b = 400){ x.font = `${b} ${s * z}px ${FONT}`; return x.measureText(t).width / z; }, ke(a, b, c, d, w = .7){ x.strokeStyle = '#000'; x.lineWidth = w * z; x.beginPath(); x.moveTo(a * z, b * z); x.lineTo(c * z, d * z); x.stroke(); }, hop(a, b, w, h, l = .7){ x.strokeStyle = '#000'; x.lineWidth = l * z; x.strokeRect(a * z, b * z, w * z, h * z); }});
const kho = {};
async function nap(u){ if (!kho[u]){ const r = await fetch(u); if (!r.ok) throw new Error('Không tải được mẫu ' + u); kho[u] = await r.arrayBuffer(); } return kho[u]; }
async function taoPdf(ds){
  const L = window.PDFLib, out = await L.PDFDocument.create(), mo = {};
  for (const d of ds){ if (d.pdf){ const f = await d.pdf(); (await out.copyPages(f, f.getPageIndices())).forEach(p => out.addPage(p)); continue; }
  for (const pg of d.trang){
    let page;
    if (pg.file){ mo[pg.file] = mo[pg.file] || await L.PDFDocument.load(await nap(pg.file)); const [cp] = await out.copyPages(mo[pg.file], [pg.so - 1]); page = out.addPage(cp); }
    else page = out.addPage(A4);
    if (!pg.o && !pg.ve) continue;
    const z = 3.5, [c, x] = nen(z, pg.ngang, pg.kt);
    if (pg.ve){ x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); pg.ve(x, z, giup(x, z)); } else veO(x, pg.o, pg.k * z);
    page.drawImage(await out.embedPng(c.toDataURL('image/png')), {x:0, y:0, width:page.getWidth(), height:page.getHeight()});
  } }
  out.setTitle('Giay to thu tuc'); return out.save();
}
/* Trang đầu của file tổng: danh sách giấy */
function trangDs(s){
  const t = tt(s), rows = []; nhomGiay(s).forEach(g => { rows.push([g.ten]); g.ds.forEach(x => rows.push([x.t + (x.j ? '　' + x.j : ''), (x.d || '').replace(/<[^>]+>/g, ''), s.ok[x.k]])); });
  return bangTick(t.ten, t.jp, `Danh sách giấy cần chuẩn bị. Kiểm tra theo trang chính thức ngày ${ngayVN(t.kiemtra)}. Trang này không phải nộp.`, rows);
}
/* rows: [tên nhóm] hoặc [dòng chính, dòng phụ, đã tick] */
function bangTick(ten, jp, mo, rows){
  const [, m] = nen(1), pages = [[]]; let y = 118;
  rows.forEach(r => { if (r.length === 1){ if (y > 740){ pages.push([]); y = 60; } y += 12; pages.at(-1).push({g:r[0], y}); y += 20; return; }
    m.font = `600 10.5px ${FV}`; const a = goi(m, r[0], 440); m.font = `400 9px ${FV}`; const b = r[1] ? goi(m, r[1], 440) : [], cao = a.length * 15 + b.length * 13 + 9;
    if (y + cao > 790){ pages.push([]); y = 60; } pages.at(-1).push({a, b, y, ok:r[2]}); y += cao; });
  return {id:'ds', trang:pages.map((p, n) => ({ve(x, z){ const g = giup(x, z, FV);
    if (!n){ g.chu(ten, 57, 66, 17, 700); g.chu(jp, 57, 86, 11); g.chu(mo, 57, 104, 9); }
    p.forEach(r => { if (r.g){ g.chu(r.g, 57, r.y, 11.5, 700); g.ke(57, r.y + 5, 538, r.y + 5); return; } g.hop(59, r.y - 9, 10, 10); if (r.ok){ g.ke(61, r.y - 4, 63.5, r.y - 1, 1.3); g.ke(63.5, r.y - 1, 68, r.y - 8, 1.3); } r.a.forEach((l, i) => g.chu(l, 78, r.y + i * 15, 10.5, 600)); r.b.forEach((l, i) => g.chu(l, 78, r.y + r.a.length * 15 + i * 13 - 1, 9)); });
  }}))};
}
const phong = () => Promise.all([400, 600, 700].map(w => document.fonts.load(`${w} 12px "Be Vietnam Pro"`, 'aế')));
const lamFile = async ds => { await phong(); return new Blob([await taoPdf(ds)], {type:'application/pdf'}); };
const lamPdf = which => { const ds = taiLieu(cur); return lamFile(which === 'all' ? [trangDs(cur), ...ds] : [ds[+which]]); };
const xem = i => xemTo(taiLieu(cur)[i], `data-tai="${i}"`);
function xemTo(d, nut){
  const m = document.createElement('div'); m.className = 'txem'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', d.ten);
  m.innerHTML = `<div class="txh"><b>${esc(d.ten)}</b><button type="button" class="btn sm" ${nut}>Tải PDF</button><button type="button" class="btn sm pri" data-dong="1">Đóng</button></div><div class="txp">${d.trang.map(p => p.ve || p.anh ? `<div class="tp${p.ngang ? ' ngang' : ''}"${p.kt ? ` style="aspect-ratio:${p.kt[0]}/${p.kt[1]};max-width:none"` : ''}>${p.anh ? `<img src="${p.anh}" alt="">` : ''}<canvas></canvas></div>` : '<p class="tn">Trang này là mẫu trống, có trong file PDF.</p>').join('')}</div>`;
  document.body.appendChild(m); document.body.style.overflow = 'hidden'; const cs = m.querySelectorAll('canvas'); let n = 0;
  d.trang.filter(p => p.ve || p.anh).forEach(p => { const c = cs[n++], z = 2.2, [k, x] = nen(z, p.ngang, p.kt); if (p.ve) p.ve(x, z, giup(x, z)); else if (p.tren) p.tren(x, z); else veO(x, p.o || [], p.k * z); c.width = k.width; c.height = k.height; c.getContext('2d').drawImage(k, 0, 0); });
  m.querySelector('[data-dong]').focus();
}
const dongXem = () => { const m = $('.txem'); if (m){ m.remove(); document.body.style.overflow = ''; } };
async function tai(b){
  const old = b.textContent, w = b.dataset.tai; b.disabled = true; b.textContent = 'Đang tạo…';
  try { const u = URL.createObjectURL(await lamPdf(w)), a = document.createElement('a'); a.href = u; a.download = w === 'all' ? `${cur.tt}-tat-ca-giay.pdf` : `${taiLieu(cur)[+w].id}.pdf`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); b.textContent = 'Đã tải'; }
  catch(e){ console.error(e); b.textContent = 'Lỗi, thử lại'; }
  setTimeout(() => { b.disabled = false; b.textContent = old; }, 2200);
}

/* ---------- Thao tác ---------- */
const docBang = () => { const e = $('[data-bang]'); if (!e) return []; const r = []; e.querySelectorAll('[data-c]').forEach(i => { (r[+i.dataset.r] = r[+i.dataset.r] || {})[i.dataset.c] = i.value.trim(); }); return r; };
const giuBang = r => { const q = hienTai(cur); (cur.nhap = cur.nhap || {})[q.id] = r; luu(); };
document.addEventListener('input', e => { if (e.target.closest('[data-bang]')) giuBang(docBang()); });
document.addEventListener('change', e => { const k = e.target.closest('[data-ok]'); if (k){ if (k.checked) cur.ok[k.dataset.ok] = 1; else delete cur.ok[k.dataset.ok]; luu(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') dongXem(); });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, q = cur && hienTai(cur);
  if (d.dong) return dongXem();
  if (bamSua(b, d)) return;
  if (dangSua && (d.moi || d.mo || d.tt)) dangSua = null;
  if (d.tai != null) return tai(b);
  if (d.xem != null) return xem(+d.xem);
  if (d.moi){ cur = null; chao = []; tam = []; nhapLoi = ''; moDs = false; veHet(); return scrollTo(0, 0); }
  if (d.mo){ cur = C.find(s => s.id === d.mo); tam = []; nhapLoi = ''; moDs = false; veHet(); return xuong(); }
  if (d.xoa){ const s = C.find(x => x.id === d.xoa); if (s && confirm(`Xoá cuộc chat "${tt(s).ten}"? Câu trả lời trong cuộc chat này sẽ mất.`)){ C = C.filter(x => x !== s); if (cur === s) cur = null; luu(); veHet(); } return; }
  if (d.quen){ if (confirm('Xoá họ tên, ngày sinh, hộ chiếu… mà web nhớ để dùng lại? Các cuộc chat vẫn còn.')){ P = {}; luu(); veHet(); } return; }
  if (b.id === 'dsn'){ moDs = !moDs; return veHet(); }
  if (d.tt){ chao = []; return batDau(d.tt, {}); }
  if (!cur) return;
  if (d.ch != null){ const v = q.chon ? q.chon[+d.ch][0] : giaTri(q.goiy, cur)[+d.ch]; if (q.chon) return tra(q, v); const r = DOC[q.kieu || 'chu'](v); return tra(q, r.v || v); }
  if (d.boqua) return tra(q, '');
  if (d.sua){ delete cur.a[d.sua]; delete cur.tu[d.sua]; const x = tt(cur).hoi.find(y => y.id === d.sua); if (x && x.xoa) x.xoa.forEach(k => { delete cur.a[k]; }); cur.suaMo = false; tam = []; nhapLoi = ''; luu(); veHet(); return xuong(); }
  if (d.ttSua){ cur.suaMo = !cur.suaMo; luu(); return veHet(); }
  if (d.hd != null){ const x = tt(cur).hoidap[+d.hd]; tam.push(['u', x[0]], ['b', giaTri(x[2], cur)]); veHet(); return xuong(); }
  if (d.nh){ const l = chonNhieu(q), v = l.includes(d.nh) ? l.filter(x => x !== d.nh) : [...l, d.nh]; (cur.nhap = cur.nhap || {})[q.id] = v; luu(); return veHet(); }
  if (d.nx){ const l = chonNhieu(q); return tra(q, l.length ? l : ''); }
  if (d.bt){ giuBang([...docBang(), {}]); return veHet(); }
  if (d.bx != null){ const r = docBang(); r.splice(+d.bx, 1); giuBang(r); return veHet(); }
  if (d.bd){ const r = docBang().filter(x => Object.values(x).some(Boolean)); for (const x of r) for (const c of q.cot){ if (c.can && !x[c.id]){ nhapLoi = `Còn thiếu: ${c.ten}.`; return veHet(); } if (c.doc && x[c.id]){ const k = c.doc(x[c.id]); if (k.loi){ nhapLoi = `${c.ten}: ${k.loi}`; return veHet(); } x[c.id] = k.v; } } giuBang(r.length ? r : [{}]); return tra(q, r.length ? r : ''); }
});
if ($('#f')) $('#f').addEventListener('submit', e => { e.preventDefault(); const o = $('#o'), t = o.value; o.value = ''; gui(t); if (nhapLoi) o.value = t; });
/* Cho tt-anh.js: điền nhiều câu trả lời một lúc. Giá trị nào câu hỏi không nhận thì bỏ, web sẽ hỏi lại câu đó. */
const ANH = {cur:() => cur, ds:() => TTS.filter(x => !x.an), dien(id, v){
  const t = TTS.find(x => x.id === id), a = {}, hong = []; if (!cur || cur.tt !== id) batDau(id, {}); const s = cur;
  const mot = (q, x) => { if (!q.chon) return (DOC[q.kieu || 'chu'] || DOC.chu)(x); const o = q.chon.find(c => c[0] === x || c[1] === x) || q.chon.find(c => c[2] && c[2].test(nm(x))) || (x === '技術・人文知識・国際業務' && q.chon.find(c => c[1].includes('技人国'))); return o ? {v:o[0]} : q.khac ? {v:x} : {loi:1}; };
  const nhanV = {...s.a};
  for (const q of t.hoi){ if (!(q.id in v) || q.id in a) continue; let r;
    if (q.kieu === 'bang'){ const l = v[q.id].map(d => { const o = {}; q.cot.forEach(c => { const k = d[c.id]; if (k) o[c.id] = c.doc ? c.doc(k).v || '' : k; }); return o; }).filter(o => q.cot.every(c => !c.can || o[c.id])); r = l.length ? {v:(q.id === 'ls' ? [...(Array.isArray(s.a.ls) ? s.a.ls : Array.isArray(P.ls) ? P.ls : []).filter(o => !/社/.test(o.gi || '')), ...l].sort((x, y) => x.tu < y.tu ? -1 : x.tu > y.tu ? 1 : 0) : l).slice(0, q.max || 10)} : {loi:1}; }
    else r = mot(q, v[q.id]);
    if (!r.loi && q.xem && q.xem(r.v, {...nhanV, ...a})) r = {loi:1};
    if (r.loi) hong.push(q); else a[q.id] = r.v; }
  for (const k in a){ s.a[k] = a[k]; delete s.tu[k]; if (t.hoi.find(q => q.id === k).chung) P[k] = a[k]; }
  s.co = (s.co || []).filter(k => !(k in a)); s.luc = hom(); nhapLoi = ''; tam = [];
  const ap = t.hoi.filter(q => q.id in a && (!q.khi || q.khi(s.a))), ten = [...new Set(ap.map(q => nhan(q, s)))], con = [...new Set(hong.map(q => nhan(q, s)))], ht = hienTai(s);
  tam.push(['b', (ten.length ? `Tôi đã điền ${ten.length} mục: ${esc(ten.join(', '))}.` : 'Thủ tục này không hỏi mục nào có trong ảnh.') + (con.length ? ` Chưa dùng được: ${esc(con.join(', '))}.` : '') + (ht ? ' Còn câu dưới đây, bạn trả lời giúp tôi.' : '')]);
  luu(); veHet(); xuong(); }};
window.TT = {anh:ANH, DOC, FJ, FV, giup, goi, nm, ngayVN, hom, luiThang, esc, phong, lamFile, xemTo, dongXem, bangTick, lay:id => TTS.find(x => x.id === id),
  them(x){ x.hoi = x.hoi.map(q => ({...q})); x.goc = {ten:x.ten, mo:x.mo || '', hoi:x.hoi.map(q => q.hoi)}; TTS.push(x); x.hoi.forEach(q => { TEN[q.id] = TEN[q.id] || (typeof q.nhan === 'string' ? q.nhan.toLowerCase() : q.id); }); },
  mo(){ apSua(); const h = new URLSearchParams(location.hash.slice(1)).get('tt'); if (h && TTS.some(x => x.id === h)){ history.replaceState(null, '', location.pathname); batDau(h, {}); } else veHet();
    if (window.TienDo) TienDo.nap().then(() => { if (!cur) veHet(); }); }};
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js', {updateViaCache:'none'}).catch(() => {});
})();
