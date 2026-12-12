/* Trang "Làm hồ sơ" chung cho mọi hồ sơ đã lưu (dán từ Gemini): cùng bố cục với trang làm hồ sơ thăm thân.
   Tiến độ, tải tất cả mẫu (.zip), nhập thông tin một lần, chuẩn bị ở Nhật / Việt Nam, cách điền từng ô,
   văn bản đã điền sẵn, kiểm tra lần cuối. Thông tin cá nhân chỉ nằm trong dữ liệu đã khoá trên máy. */
(function(){
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lab = (L, k) => (L.find(x => x[0] === k) || [, k || ''])[1];

/* khoá chuẩn → lấy từ Người nhà ("Tôi" = người ở Nhật, người được chọn = người ở Việt Nam) */
const AUTO = {
  moi_ten:['me', 'ten', 'Họ tên người ở Nhật'], moi_gioi_tinh:['me', 'gt', 'Giới tính người ở Nhật'], moi_ngay_sinh:['me', 'sinh', 'Ngày sinh người ở Nhật'],
  moi_ma_buu_dien:['me', 'zip', 'Mã bưu điện ở Nhật'], moi_dia_chi_nhat:['me', 'dcn', 'Địa chỉ ở Nhật (tiếng Nhật)'], moi_dia_chi_latin:['me', 'dce', 'Địa chỉ ở Nhật (chữ Latin)'],
  moi_dien_thoai:['me', 'dt', 'Điện thoại ở Nhật'], moi_tu_cach:['me', 'tc', 'Tư cách lưu trú'], moi_nghe:['me', 'nghe', 'Nghề nghiệp người ở Nhật'], moi_cong_ty:['me', 'ct', 'Nơi làm việc'],
  duoc_ten:['p', 'ten', 'Họ tên người được mời'], duoc_gioi_tinh:['p', 'gt', 'Giới tính người được mời'], duoc_ngay_sinh:['p', 'sinh', 'Ngày sinh người được mời'],
  duoc_noi_sinh:['p', 'noisinh', 'Nơi sinh'], duoc_quan_he:['p', 'qh', 'Quan hệ với bạn'], duoc_nghe:['p', 'nghe', 'Nghề nghiệp người được mời'],
  duoc_ho_chieu:['p', 'hc', 'Số hộ chiếu'], duoc_han_ho_chieu:['p', 'hchan', 'Hạn hộ chiếu'], duoc_dia_chi:['p', 'dc', 'Địa chỉ ở Việt Nam'], duoc_dien_thoai:['p', 'dt', 'Điện thoại ở Việt Nam'],
  ngay_den:['', '', 'Ngày đến Nhật'], ngay_ve:['', '', 'Ngày về'], so_ngay:['', '', 'Số ngày ở'], muc_dich:['', '', 'Mục đích'], noi_o:['', '', 'Nơi ở tại Nhật'],
};
function autoVal(k, me, p){
  const a = AUTO[k]; if (!a || !a[0]) return '';
  const src = a[0] === 'me' ? me : p; if (!src || !src.v) return '';
  const v = src.v[a[1]] || ''; if (!v || !window.HP) return v;
  if (k === 'moi_tu_cach') return lab(HP.STATUS, v); if (k === 'moi_nghe') return lab(HP.INV_JOBS, v);
  if (k === 'duoc_nghe') return lab(HP.APP_JOBS, v); if (k === 'duoc_quan_he') return lab(HP.REL, v);
  if (/gioi_tinh$/.test(k)) return v === '男' ? '男 (Nam)' : v === '女' ? '女 (Nữ)' : v;
  return v;
}
const sideOf = (b, k) => b || (/^moi_/.test(k) ? 'Nhật' : /^duoc_/.test(k) ? 'Việt Nam' : 'Chuyến đi');

function ctx(x, D, P){
  const all = D().lam || (D().lam = {}), key = x.n.toLowerCase(), s = all[key] || (all[key] = {tick:{}, v:{}, pid:null});
  const people = P(), me = people.find(p => p.me), others = people.filter(p => !p.me);
  if (s.pid == null || !others.some(p => p.id === s.pid)) s.pid = others[0] ? others[0].id : null;
  const p = others.find(o => o.id === s.pid);
  // danh sách thông tin cần nhập: Gemini ghi + khoá dùng trong cách điền / văn bản
  const F = [], seen = new Set(), add = (k, l, b, v) => { if (!k || seen.has(k)) return; seen.add(k); F.push({k, l:l || (AUTO[k] || [])[2] || k.replace(/_/g, ' '), b:sideOf(b, k), v:v || ''}); };
  (x.tt || []).forEach(t => add(t.k, t.l, t.b, t.v));
  x.d.forEach(d => { (d[6] || []).forEach(c => add(c[2], c[0])); String(d[5] || '').replace(/\{([a-z0-9_]+)\}/g, (m, k) => add(k)); });
  // hồ sơ chưa có danh sách thông tin (mẫu cũ): dùng bộ thông tin cơ bản
  if (!(x.tt || []).length) ['moi_ten', 'moi_ngay_sinh', 'moi_dia_chi_nhat', 'moi_dien_thoai', 'moi_cong_ty', 'duoc_ten', 'duoc_ngay_sinh', 'duoc_quan_he', 'duoc_ho_chieu', 'duoc_dia_chi', 'ngay_den', 'ngay_ve'].forEach(k => add(k));
  const val = k => (s.v[k] != null && s.v[k] !== '') ? s.v[k] : autoVal(k, me, p);
  return {s, me, p, others, F, val};
}
const FILE_RE = /\.(pdf|xlsx?|docx?)(\?|$)/i;
/* Gộp thông tin một giấy: Gemini + kết quả kiểm tra + danh mục giấy quen thuộc */
function info(d){
  const K = window.HGiay ? HGiay.find(d[0], '') : null, lk = d[4] || '';
  const file = d[7] || (FILE_RE.test(lk) ? lk : '') || (K && K.file) || '';
  const page = (lk && !FILE_RE.test(lk) ? lk : '') || (K && K.page) || '';
  const lay = (d[8] && d[8].length ? d[8] : (K && K.lay) || []);
  const G = K && K.bome && window.HS_PROC && HS_PROC.G[K.bome];
  const cd = (d[6] && d[6].length) ? d[6] : G ? G.map(g => [`${g.n}. ${g.lab}`, `${g.vi}. ${g.help}${typeof g.ex === 'string' && g.ex ? ' Ví dụ: ' + g.ex : ''}`, '']) : [];
  const vb = d[5] || (K && K.vb) || '';
  const guide = !!(cd.length || (K && K.bome) || vb), get = !!(file || page || lay.length);
  const thieu = []; if (!file && !page && !(K && K.nolink)) thieu.push('link'); if (!guide && !lay.length) thieu.push('hướng dẫn'); else if (!guide && file) thieu.push('cách điền');
  return {K, file, local:K && K.local, page, lay, cd, vb, bome:K && K.bome, j:K && K.j, thieu};
}
/* Kiểm tra mọi link của một hồ sơ (dạng thô đã lưu), tìm file mẫu chính thức; sửa thẳng vào o.d */
async function kiemRaw(o){
  const d = o.d || [];
  const kq = await AITim.kiem(d.map(x => ({t:x[0], j:(window.HGiay && (HGiay.find(x[0], '') || {}).j) || '', l:x[4] || ''})));
  kq.forEach((r, i) => { const x = d[i]; if (!x || !r) return; while (x.length < 9) x.push(x.length === 6 || x.length === 8 ? [] : '');
    if (r.loi && x[4]) x[4] = ''; if (r.file) x[7] = r.file; if (r.page && !x[4]) x[4] = r.page; });
  o.kiem = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
  return kq;
}
function boSung(x){
  const thieu = x.d.map(d => [d, info(d).thieu]).filter(([, t]) => t.length);
  return `Hồ sơ "${x.n}" (${x.jp}) còn thiếu thông tin cho các giấy tờ dưới đây. Hãy TÌM TRÊN MẠNG ở trang chính thức (go.jp, lg.jp, trang 区役所/市役所, Đại sứ quán Nhật, Cổng dịch vụ công Việt Nam) rồi trả lời DUY NHẤT một khối JSON, không viết gì khác:

{
  "bo_sung": true,
  "giay_to": [
    { "ten": "giữ ĐÚNG tên như danh sách dưới",
      "link": "link tải file mẫu (PDF/Excel/Word) của đúng giấy này; giấy do cơ quan cấp thì link trang hướng dẫn xin giấy đó",
      "cach_lay": ["xin ở đâu, quầy nào", "mang gì", "lệ phí, mất bao lâu"],
      "cach_dien": [ { "o": "tên ô trên tờ (giữ tiếng Nhật)", "ghi": "ghi gì, bằng tiếng gì", "khoa": "khoá thông tin nếu có, ví dụ moi_ten, duoc_ten" } ],
      "van_ban": "nếu là giấy phải tự viết: bản mẫu đầy đủ, chỗ cần điền ghi {khoa}; không thì để trống" }
  ]
}

Giấy cần bổ sung:
${thieu.map(([d, t]) => `- ${d[0]}: thiếu ${t.join(', ')}`).join('\n')}

Quy tắc: chỉ ghi link bạn đã mở và chắc chắn đúng giấy đó. Giấy phải tự điền thì "cach_dien" ghi đủ từng ô theo thứ tự trên tờ.`;
}
const fillText = (t, C, F) => String(t || '').replace(/\{([a-z0-9_]+)\}/g, (m, k) => C.val(k) || '【' + ((F.find(f => f.k === k) || {}).l || k) + '】');

/* ---------- giao diện ---------- */
function view(x, D, P){
  const C = ctx(x, D, P), {s, F} = C, docs = x.d.map((d, i) => ({d, i, id:'d' + i}));
  const jp = docs.filter(o => o.d[3] === 'Nhật'), vn = docs.filter(o => o.d[3] === 'Việt Nam'), ot = docs.filter(o => o.d[3] !== 'Nhật' && o.d[3] !== 'Việt Nam');
  const fin = ['Đủ ' + x.d.length + ' giấy tờ trong danh sách', 'Giấy do cơ quan Nhật cấp còn trong hạn (thường 3 tháng)', 'Họ tên, ngày sinh, địa chỉ khớp nhau giữa các tờ', 'Đã ký tên, đóng dấu ở các tờ cần ký', 'Đã chụp hoặc photo lại toàn bộ trước khi nộp'];
  const all = docs.length + fin.length, done = docs.filter(o => s.tick[o.id]).length + fin.filter((t, j) => s.tick['c' + j]).length, pct = all ? Math.round(done / all * 100) : 0;
  const cnt = l => `${l.filter(o => s.tick[o.id]).length} / ${l.length} xong`;
  const filled = F.filter(f => C.val(f.k)).length;
  const item = ({d, id}) => { const [t, src, note] = d, I = info(d), ok = !!s.tick[id];
    return `<li class="${ok ? 'done' : ''}"><input type="checkbox" data-lt="${id}" ${ok ? 'checked' : ''} aria-label="${esc(t)}"><div class="b"><div class="t">${esc(t)}</div>${note ? `<div class="d">${esc(note)}</div>` : ''}
      <div class="tags">${src ? `<span class="tg">${esc(src)}</span>` : ''}${I.thieu.length ? `<span class="tg miss">Thiếu ${esc(I.thieu.join(', '))}</span>` : '<span class="tg okk">Đủ link và hướng dẫn</span>'}</div>
      <div class="gl">${I.file ? `<a class="btn sm pri" href="${esc(I.file)}" target="_blank" rel="noopener noreferrer">Tải mẫu ↗</a>` : I.local ? `<a class="btn sm pri" href="${esc(I.local)}" download>Tải mẫu</a>` : ''}${I.page ? `<a class="btn sm" href="${esc(I.page)}" target="_blank" rel="noopener noreferrer">Trang lấy giấy ↗</a>` : ''}${I.bome ? `<a class="btn sm" href="bo-me.html#h-${I.bome}">Hướng dẫn điền có ảnh</a><a class="btn sm" href="bo-me.html#f-${I.bome}">Đánh máy rồi tải PDF</a>` : ''}</div>
      ${I.lay.length ? `<details class="vb"${I.cd.length || I.vb ? '' : ' open'}><summary>Cách lấy giấy</summary><ol class="lay">${I.lay.map(x => `<li>${esc(x)}</li>`).join('')}</ol></details>` : ''}
      ${I.cd.length ? `<details class="vb"><summary>Hướng dẫn viết từng ô (${I.cd.length})</summary><div class="cdw"><table class="cd"><tr><th>Ô trên tờ</th><th>Ghi gì</th>${I.cd.some(c => c[2]) ? '<th>Của bạn</th>' : ''}</tr>${I.cd.map(([o, g, k]) => `<tr><td>${esc(o)}</td><td>${esc(g)}</td>${I.cd.some(c => c[2]) ? `<td>${k ? (C.val(k) ? `<b>${esc(C.val(k))}</b>` : '<span class="small">chưa nhập</span>') : ''}</td>` : ''}</tr>`).join('')}</table></div></details>` : ''}
      ${I.vb ? `<details class="vb"><summary>Văn bản web viết sẵn</summary><pre>${esc(fillText(I.vb, C, F))}</pre><div class="acts"><button class="btn sm" data-lcp="${id}">Chép</button><button class="btn sm" data-ltxt="${id}">Tải .txt</button><button class="btn sm" data-lpr="${id}">In</button></div></details>` : ''}
    </div></li>`; };
  const col = (t, sub, l, z) => l.length ? `<section class="card"><div class="cl-h"><h2>${t}</h2><span class="cnt">${cnt(l)}</span></div><p class="small">${sub}</p><ul class="cl">${l.map(item).join('')}</ul>${z ? `<div class="acts"><button class="btn sm" data-zip="${z}">Tải mẫu ${z === 'jp' ? 'phần Nhật' : 'phần Việt Nam'} (.zip)</button></div>` : ''}</section>` : '';
  const grp = b => F.filter(f => f.b === b);
  const inp = f => `<label class="lf"><span>${esc(f.l)}${AUTO[f.k] && AUTO[f.k][0] && autoVal(f.k, C.me, C.p) ? ' <small>· lấy từ Người nhà</small>' : ''}</span><input data-tk="${esc(f.k)}" value="${esc(C.val(f.k))}" placeholder="${esc(f.v)}" autocomplete="off"></label>`;
  return `<div class="lam"><nav class="sub2" aria-label="Bộ hồ sơ"><a href="#lib">← Các bộ hồ sơ</a><a href="#nha">Người nhà</a><a href="#dan">Dán từ Gemini</a></nav>
  <section class="card lamh"><h2 style="font-size:22px">${esc(x.n)}</h2><p class="small">${esc(x.jp)} · Nộp ở: ${esc(x.noi)} · ${esc(x.tg)}</p>${x.note ? `<p class="warn2" style="margin-top:10px">${esc(x.note)}</p>` : ''}</section>
  ${kiemCard(x)}
  <section class="card"><div class="cl-h"><h2>Tiến độ</h2><span class="cnt">${pct}%</span></div><div class="bar"><i style="width:${pct}%"></i></div>
    <div class="acts"><button class="btn pri" data-zip="all">${zipBusy ? esc(zipBusy) : 'Tải tất cả mẫu (.zip)'}</button><button class="btn" data-lprint="1">In checklist</button></div>
    ${zipMsg ? `<p class="small" style="margin-top:8px">${esc(zipMsg)}</p>` : ''}</section>
  <section class="card"><div class="cl-h"><h2>Nhập thông tin</h2><span class="cnt">${filled} / ${F.length}</span></div>
    ${F.length ? `<p class="small">Nhập một lần, web tự điền vào cách điền từng ô và văn bản viết sẵn. Ô có chữ "lấy từ Người nhà" đã tự điền; sửa ở đây chỉ đổi cho hồ sơ này.</p>
    ${C.others.length ? `<div class="chips2" style="margin:10px 0">${C.others.map(o => `<button data-lp="${o.id}" class="${o.id === s.pid ? 'on' : ''}">${esc(o.nh)}</button>`).join('')}<a class="small" href="#nha" style="align-self:center">+ thêm người nhà</a></div>` : '<p class="small">Chưa có người nhà. <a href="#nha">Thêm ở tab Người nhà</a> để web tự điền phần người ở Việt Nam.</p>'}
    ${['Nhật', 'Việt Nam', 'Cả hai', 'Chuyến đi'].map(b => grp(b).length ? `<h3 class="bh"><span class="ben ${b === 'Nhật' ? 'jp' : b === 'Việt Nam' ? 'vn' : 'ca'}">${b === 'Nhật' ? 'Người ở Nhật' : b === 'Việt Nam' ? 'Người ở Việt Nam' : b}</span></h3><div class="lfs">${grp(b).map(inp).join('')}</div>` : '').join('')}`
    : '<p class="small">Hồ sơ này chưa có danh sách thông tin cần nhập. Bấm "Chép mẫu" ở tab Dán từ Gemini để lấy mẫu mới, nhờ Gemini làm lại rồi dán vào.</p>'}</section>
  <div class="cols">${col('Chuẩn bị ở Nhật', 'Người ở Nhật làm, rồi gửi về Việt Nam.', jp, 'jp')}${col('Chuẩn bị ở Việt Nam', 'Người ở Việt Nam làm, rồi nộp cùng giấy gửi về.', vn, 'vn')}</div>
  ${col('Giấy tờ khác', 'Chưa rõ bên nào chuẩn bị.', ot, '')}
  <section class="card"><h2>Các bước</h2><ol class="stps">${stepsLite(x.b)}</ol></section>
  <section class="card"><h2>Kiểm tra lần cuối</h2><ul class="cl">${fin.map((t, j) => `<li class="${s.tick['c' + j] ? 'done' : ''}"><input type="checkbox" data-lt="c${j}" ${s.tick['c' + j] ? 'checked' : ''} aria-label="${esc(t)}"><div class="b"><div class="t">${esc(t)}</div></div></li>`).join('')}</ul></section>
  ${x.src && x.src.length ? `<section class="card"><p class="src2">Nguồn: ${x.src.map(o => `<a href="${esc(o.u)}" target="_blank" rel="noopener noreferrer">${esc(o.t)}</a>`).join(' · ')}</p></section>` : ''}</div>`;
}
let kiemBusy = '', kiemErr = '', kiemDone = {};
function kiemCard(x){
  const I = x.d.map(info), nl = I.filter(i => i.file || i.page).length, ng = I.filter(i => !i.thieu.length).length, miss = x.d.length - ng;
  return `<section class="card kc"><div class="cl-h"><h2>Kiểm tra giấy tờ</h2><span class="cnt">${ng} / ${x.d.length} đủ</span></div>
    <p class="small">${kiemBusy ? esc(kiemBusy) : x.kiem ? `Đã kiểm tra link ngày ${esc(x.kiem)}: ${nl} / ${x.d.length} giấy có file mẫu hoặc trang lấy giấy.` : 'Chưa kiểm tra link.'}</p>
    ${kiemErr ? `<p class="warn2">${esc(kiemErr)}</p>` : ''}
    ${miss ? `<p class="warn2" style="margin-top:8px">Còn ${miss} giấy thiếu link hoặc hướng dẫn. Bấm "Chép câu hỏi bổ sung", dán vào Gemini, rồi dán câu trả lời ở tab Dán từ Gemini: web tự ghép vào hồ sơ này.</p>` : '<p class="ok2" style="margin-top:8px">Mọi giấy đã có link và hướng dẫn.</p>'}
    <div class="acts"><button class="btn" data-lkiem="1"${kiemBusy ? ' disabled' : ''}>Kiểm tra lại link</button>${miss ? `<button class="btn pri" data-lbs="1">Chép câu hỏi bổ sung</button><a class="btn" href="#dan">Dán câu trả lời bổ sung</a>` : ''}</div></section>`;
}
async function runKiem(x, rerender){
  if (kiemBusy || !window.AITim || !AITim.kiem) return;
  kiemBusy = 'Đang kiểm tra link và tìm file mẫu trên trang chính thức…'; kiemErr = ''; rerender();
  try {
    const K = 'bhs-ai-dos', a = JSON.parse(localStorage.getItem(K) || '[]'), raw = a.find(o => String(o.n).toLowerCase() === x.n.toLowerCase());
    const o = raw || JSON.parse(JSON.stringify({n:x.n, d:x.d}));
    await kiemRaw(o);
    if (raw) localStorage.setItem(K, JSON.stringify(a)); else { x.d = o.d; x.kiem = o.kiem; }
  } catch(e){ kiemErr = e.message || 'Không kiểm tra được.'; }
  kiemDone[x.n] = 1; kiemBusy = ''; rerender();
}
function stepsLite(b){
  const out = []; (b || []).forEach(v => { if (/^\s*↳/.test(v) && out.length) out[out.length - 1].sub.push(v.replace(/^\s*↳\s*/, '')); else out.push({t:v, sub:[]}); });
  return out.map(o => { const m = /^\[(Nhật|Việt Nam|Cả hai)\]\s*/.exec(o.t), bn = m ? m[1] : '';
    return `<li>${bn ? `<span class="ben ${bn === 'Nhật' ? 'jp' : bn === 'Việt Nam' ? 'vn' : 'ca'}">${bn === 'Nhật' ? 'Bên Nhật' : bn === 'Việt Nam' ? 'Bên Việt Nam' : 'Cả hai bên'}</span> ` : ''}${esc(m ? o.t.slice(m[0].length) : o.t)}${o.sub.length ? `<ul class="sub">${o.sub.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</li>`; }).join('');
}

/* ---------- .zip (không nén) ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++){ let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(files){
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  for (const f of files){
    const name = enc.encode(f.name), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, c = crc32(data);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, c, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
    parts.push(new Uint8Array(h.buffer), name, data);
    const z = new DataView(new ArrayBuffer(46)); z.setUint32(0, 0x02014b50, true); z.setUint16(4, 20, true); z.setUint16(6, 20, true); z.setUint16(8, 0x0800, true); z.setUint32(16, c, true); z.setUint32(20, data.length, true); z.setUint32(24, data.length, true); z.setUint16(28, name.length, true); z.setUint32(42, off, true);
    cen.push(new Uint8Array(z.buffer), name); off += 30 + name.length + data.length;
  }
  const size = cen.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], {type:'application/zip'});
}
const safe = s => String(s).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 70);
const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); };
const EXT = t => /pdf/.test(t) ? 'pdf' : /spreadsheet|excel/.test(t) ? 'xlsx' : /msword/.test(t) ? 'doc' : /wordprocessing/.test(t) ? 'docx' : /zip/.test(t) ? 'zip' : '';
let zipBusy = '', zipMsg = '';

async function makeZip(x, D, P, which, rerender){
  const C = ctx(x, D, P), files = [], list = [], links = [];
  const docs = x.d.map((d, i) => ({d, i})).filter(o => which === 'all' || (which === 'jp' ? o.d[3] === 'Nhật' : o.d[3] === 'Việt Nam'));
  let got = 0;
  for (const [j, {d, i}] of docs.entries()){
    zipBusy = `Đang tải ${j + 1} / ${docs.length}…`; rerender();
    const no = String(i + 1).padStart(2, '0'), nmF = `${no}. ${safe(d[0])}`;
    list.push(`${no}. ${d[0]}${d[1] ? ' — lấy ở: ' + d[1] : ''}${d[3] ? ' — bên ' + d[3] : ''}${d[2] ? '\n    ' + d[2] : ''}${info(d).file || info(d).page ? '\n    ' + (info(d).file || info(d).page) : ''}`);
    const I = info(d); let ok = false;
    if (I.file && window.AITim && AITim.taiMau){ const r = await AITim.taiMau(I.file).catch(() => null), e = r && EXT(r.type); if (r && e){ files.push({name:`${nmF} - mẫu.${e}`, data:r.buf}); got++; ok = true; } }
    if (!ok && I.local){ const r = await fetch(I.local).catch(() => null); if (r && r.ok){ files.push({name:`${nmF} - mẫu.pdf`, data:new Uint8Array(await r.arrayBuffer())}); got++; ok = true; } }
    if (!ok && (I.file || I.page)) links.push(`${nmF}: ${I.file || I.page}`);
    if (I.lay.length) files.push({name:`${nmF} - cách lấy giấy.txt`, data:I.lay.map((t, k) => `${k + 1}. ${t}`).join('\n')});
    if (I.vb) files.push({name:`${nmF} - văn bản đã điền.txt`, data:fillText(I.vb, C, C.F)});
    if (d[6] && d[6].length) files.push({name:`${nmF} - cách điền.txt`, data:d[6].map(([o, g, k]) => `${o}: ${g}${k && C.val(k) ? '  →  ' + C.val(k) : ''}`).join('\n')});
  }
  files.unshift({name:'00. Danh sách giấy tờ.txt', data:`${x.n}\n${x.jp}\nNộp ở: ${x.noi}\nThời gian: ${x.tg}\n\n${list.join('\n\n')}${links.length ? '\n\nMở link để tải tay (trang không cho tải thẳng):\n' + links.join('\n') : ''}\n`});
  save(zip(files), `${safe(x.n)}${which === 'jp' ? ' - phần Nhật' : which === 'vn' ? ' - phần Việt Nam' : ''}.zip`);
  zipBusy = ''; zipMsg = `Đã tải: ${got} mẫu từ trang chính thức${links.length ? `, ${links.length} link phải mở tay (ghi trong file Danh sách)` : ''}, kèm văn bản đã điền và cách điền.`; rerender();
}
function printText(title, text){
  const w = window.open('', '_blank'); if (!w) return;
  w.document.write(`<!doctype html><meta charset="utf-8"><title>${esc(title)}</title><style>body{font:15px/1.8 "Hiragino Mincho ProN","Yu Mincho",serif;margin:25mm;white-space:pre-wrap}</style>${esc(text)}`);
  w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
}

/* ---------- thao tác ---------- */
async function click(e, x, D, P, rerender){
  const t = e.target, C = ctx(x, D, P), save1 = () => { if (window.HV && HV.save) HV.save(); };
  const ck = t.closest('[data-lt]'); if (ck){ C.s.tick[ck.dataset.lt] = ck.checked; save1(); rerender(); return true; }
  const lp = t.closest('[data-lp]'); if (lp){ C.s.pid = +lp.dataset.lp; save1(); rerender(); return true; }
  const z = t.closest('[data-zip]'); if (z){ if (!zipBusy) await makeZip(x, D, P, z.dataset.zip, rerender); return true; }
  const id = (t.closest('[data-lcp],[data-ltxt],[data-lpr]') || {}).dataset; if (id){
    const k = id.lcp || id.ltxt || id.lpr, d = x.d[+k.slice(1)], txt = fillText(info(d).vb, C, C.F);
    if (id.lcp){ try { await navigator.clipboard.writeText(txt); t.textContent = 'Đã chép'; } catch(err){ t.textContent = 'Không chép được'; } }
    else if (id.ltxt) save(new Blob([txt], {type:'text/plain;charset=utf-8'}), safe(d[0]) + '.txt');
    else printText(d[0], txt);
    return true; }
  if (t.closest('[data-lprint]')){ window.print(); return true; }
  if (t.closest('[data-lkiem]')){ await runKiem(x, rerender); return true; }
  const bs = t.closest('[data-lbs]'); if (bs){ localStorage.setItem('bhs-bosung', x.n); try { await navigator.clipboard.writeText(boSung(x)); bs.textContent = 'Đã chép, dán vào Gemini'; } catch(err){ bs.textContent = 'Không chép được'; } return true; }
  return false;
}
function input(e, x, D, P){
  const t = e.target; if (!t.dataset || !t.dataset.tk) return false;
  const C = ctx(x, D, P); C.s.v[t.dataset.tk] = t.value; if (window.HV && HV.save) HV.save(); return true;
}
window.HLam = {view, click, input, zip, info, kiemRaw, boSung, runKiem, auto:(x, rr) => { if (!x.kiem && !kiemDone[x.n] && !kiemBusy) setTimeout(() => runKiem(x, rr), 50); }};
})();
