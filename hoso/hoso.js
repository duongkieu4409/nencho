/* Bộ hồ sơ: phần chạy chung. Dữ liệu chỉ lưu trên máy (localStorage), không gửi đi đâu.
   PDF được tạo ngay trong trình duyệt bằng pdf-lib (vendor/pdf-lib.min.js). */
(function(){
'use strict';
const P = window.HS_PROC, $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S;
try { S = JSON.parse(localStorage.getItem(P.key)) || P.blank(); } catch(e){ S = P.blank(); }
S = deepFill(P.blank(), S);
if (!S.date){ const n = new Date(); S.date = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; }
function deepFill(base, v){ if (!v || typeof v !== 'object' || Array.isArray(v)) return v === undefined ? base : v; const o = Object.assign({}, base); for (const k in v) o[k] = (base && typeof base[k] === 'object' && !Array.isArray(base[k])) ? deepFill(base[k], v[k]) : v[k]; return o; }
const save = () => { try { localStorage.setItem(P.key, JSON.stringify(S)); } catch(e){} };
const get = path => path.split('.').reduce((o, k) => o == null ? o : o[k], S);
const set = (path, v) => { const ks = path.split('.'); let o = S; ks.slice(0, -1).forEach(k => o = o[k]); o[ks[ks.length - 1]] = v; save(); };

/* ---------- Vẽ chữ lên ảnh tờ khai (dùng cho xem trước và PDF) ---------- */
const FONT = '"Noto Sans JP","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
function wrap(ctx, text, maxW){
  const out = [];
  String(text).split('\n').forEach(line => { let cur = ''; for (const ch of line){ if (ctx.measureText(cur + ch).width > maxW && cur){ out.push(cur); cur = ''; } cur += ch; } out.push(cur); });
  return out;
}
function drawCells(ctx, cells, k, color){
  ctx.fillStyle = color; ctx.strokeStyle = color; ctx.textBaseline = 'alphabetic';
  cells.forEach(c => {
    const [x, y, w, h] = c.r.map(v => v * k);
    if (c.o){ ctx.lineWidth = 1.2 * k; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.stroke(); return; }
    const t = String(c.t ?? '').trim(); if (!t) return;
    const numeric = /^[\d,.]+$/.test(t) && w < 60 * k;
    let fs = Math.min(11 * k, h * .9), lines;
    for (;;){ ctx.font = `600 ${fs}px ${FONT}`; lines = wrap(ctx, t, w - 4 * k); if (lines.length * fs * 1.15 <= h + .5 || fs <= 4 * k) break; fs -= .25 * k; }
    const top = y + Math.max(0, (h - lines.length * fs * 1.15) / 2) + fs * .9;
    lines.forEach((l, i) => { const lw = ctx.measureText(l).width; ctx.fillText(l, numeric ? x + w - 2 * k - lw : t === '✓' ? x + (w - lw) / 2 : x + 2 * k, top + i * fs * 1.15); });
  });
}
const pagesOf = (id, p) => P.FORMS[id].cells(S, p);
function sheetHtml(id, pg, p, badges){
  const F = P.FORMS[id], pageDef = F.pages[pg];
  return `<div class="sheet" data-sheet="${id}" data-pg="${pg}" data-p="${p ? p.k : ''}"><img src="${pageDef.img}" alt="${esc(F.j)}" loading="lazy" width="${pageDef.w}" height="${pageDef.h}"><canvas></canvas>${(badges || []).map(b => `<span class="badge" style="left:${b.at[0] / pageDef.w * 100}%;top:${b.at[1] / pageDef.h * 100}%">${b.n}</span>`).join('')}</div>`;
}
function paintSheets(){
  document.querySelectorAll('.sheet').forEach(el => {
    const id = el.dataset.sheet, pg = +el.dataset.pg, p = P.apps(S).find(x => x.k === el.dataset.p) || P.apps(S)[0];
    const d = P.FORMS[id].pages[pg], c = el.querySelector('canvas'), k = 2;
    c.width = d.w * k; c.height = d.h * k; const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height);
    drawCells(ctx, (pagesOf(id, p)[pg] || []), k, '#1F3FBF');
  });
}

/* ---------- Tạo PDF đã điền ---------- */
async function loadBytes(u){ const r = await fetch(u); if (!r.ok) throw new Error('Không tải được ' + u); return r.arrayBuffer(); }
function download(bytes, name){
  const b = new Blob([bytes], {type:'application/pdf'}), a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function overlayPng(pdf, page, cells, w, h){
  const k = 3, c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  drawCells(c.getContext('2d'), cells, k, '#000000');
  const png = await pdf.embedPng(c.toDataURL('image/png')); page.drawImage(png, {x:0, y:0, width:w, height:h});
}
async function textPage(pdf, title, blocks){
  const W = 595.3, H = 841.9, k = 2.5, c = document.createElement('canvas'); c.width = W * k; c.height = H * k;
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.fillStyle = '#000';
  let y = 70 * k; ctx.font = `700 ${16 * k}px ${FONT}`; ctx.fillText(title, 57 * k, y); y += 30 * k;
  blocks.forEach(([h, t]) => { ctx.font = `700 ${11 * k}px ${FONT}`; ctx.fillText(h, 57 * k, y); y += 18 * k; ctx.font = `400 ${10.5 * k}px ${FONT}`;
    wrap(ctx, t, (W - 114) * k).forEach(l => { ctx.fillText(l, 57 * k, y); y += 17 * k; }); y += 12 * k; });
  const page = pdf.addPage([W, H]); const png = await pdf.embedPng(c.toDataURL('image/png')); page.drawImage(png, {x:0, y:0, width:W, height:H});
}
async function makePdf(id, p){
  const F = P.FORMS[id], pdf = await PDFLib.PDFDocument.load(await loadBytes(F.file));
  if (F.acro){
    const form = pdf.getForm();
    for (const x of P.visaFields(S, p)){
      try {
        if (x.radio){ if (x.v) form.getRadioGroup(x.radio).select(x.v); }
        else if (x.dd){ form.getDropdown(x.dd).select(x.t); }
        else if (String(x.t || '').trim()){ const tf = form.getTextField(x.f), m = tf.getMaxLength(); tf.setText(m ? String(x.t).slice(0, m) : String(x.t)); }
      } catch(e){ console.warn('Bỏ qua ô', x.f || x.radio, e.message); }
    }
  } else {
    const pages = pdf.getPages(), cells = pagesOf(id, p);
    for (let i = 0; i < pages.length && i < cells.length; i++){ const {width, height} = pages[i].getSize(); await overlayPng(pdf, pages[i], cells[i], width, height); }
    if (id === 'shohei'){
      const L = P.letter(S), long = ['purpose', 'keii', 'rel'].filter(k => !P.fits(k, L[k]));
      if (long.length) await textPage(pdf, '別紙（招へい理由書）', [['1　招へい目的', L.purpose], ['2　招へい経緯', L.keii], ['3　申請人との関係', L.rel]]);
    }
  }
  return pdf.save();
}
const fname = (id, p) => `${P.FORMS[id].j}${p && P.FORMS[id].perPerson ? '-' + (p.k === 'f' ? 'bo' : 'me') : ''}-da-dien.pdf`;
async function doDownload(btn, id, pk){
  const p = P.apps(S).find(x => x.k === pk) || P.apps(S)[0], old = btn.textContent;
  btn.disabled = true; btn.textContent = 'Đang tạo PDF…';
  try { download(await makePdf(id, p), fname(id, p)); btn.textContent = 'Đã tải xong'; }
  catch(e){ console.error(e); btn.textContent = 'Lỗi, thử lại'; }
  setTimeout(() => { btn.disabled = false; btn.textContent = old; }, 1800);
}

/* ---------- Phần khung ---------- */
const forms = () => Object.keys(P.FORMS).filter(id => !P.FORMS[id].show || P.FORMS[id].show(S));
function hero(){
  const C = P.checklist(S), all = [...C.jp, ...C.vn], k = P.KAN[S.kan] || P.KAN.hanoi;
  const total = all.reduce((s, x) => s + (x.q || 0), 0);
  const h = location.hash.slice(1) || 'ds', on = x => (h === x || h.startsWith(x + '-')) ? 'on' : '';
  return `<section class="card hero"><div class="crumb"><a href="./">Bộ hồ sơ</a> · ${esc(P.crumb)}</div><h1>${esc(P.title)}</h1>
    <p>${esc(P.sub)}. ${S.pay === 'me' ? 'Bạn ở Nhật mời và trả chi phí.' : 'Bố mẹ tự trả chi phí.'}</p>
    <div class="quad"><div class="qd"><small>Người nộp</small><b>${esc(P.whoVi(S).replace(/^./, c => c.toUpperCase()))}, tại Việt Nam</b></div><div class="qd"><small>Nơi nộp</small><b>${esc(k.vi)}</b></div>
    <div class="qd"><small>Tổng số giấy</small><b>${all.length} loại · ${total} bản</b></div><div class="qd"><small>Thời gian xét</small><b>Khoảng 1 tuần</b></div></div>
    <nav class="seg" aria-label="Phần"><a href="#ds" class="${on('ds')}">Checklist</a><a href="#tt" class="${on('tt')}">Thông tin (nhập 1 lần)</a><a href="#thu" class="${on('thu')}">Thư mời</a><a href="#to" class="${on('to') || on('f') || on('h')}">Tờ khai, hướng dẫn</a></nav></section>`;
}
function src(){ return `<p class="src">Nguồn: ${P.sources.map(s => `<a href="${s.u}" target="_blank" rel="noopener">${esc(s.t)}</a>`).join(' · ')}. Mẫu trắng tải ngày 01/12/2026.</p>`; }

/* ---------- 1. Checklist ---------- */
function clItem(x){
  const done = !!S.done[x.id];
  return `<li class="${done ? 'done' : ''}"><input type="checkbox" data-ck="${x.id}" ${done ? 'checked' : ''} aria-label="${esc(x.t)}"><div class="b"><div class="t">${esc(x.t)}</div><div class="j">${esc(x.j)}</div><div class="d">${esc(x.d)}</div>
    ${x.tags ? `<div class="tags">${x.tags.map(([t, c]) => `<span class="tg ${c || ''}">${esc(t)}</span>`).join('')}</div>` : ''}</div><div class="q">${x.q} bản${x.nlab ? `<small>${esc(x.nlab)}</small>` : ''}</div></li>`;
}
function vChecklist(){
  const C = P.checklist(S), cnt = l => `${l.filter(x => S.done[x.id]).length} / ${l.length} xong`, all = [...C.jp, ...C.vn];
  const pct = Math.round(all.filter(x => S.done[x.id]).length / all.length * 100);
  return hero() + `<section class="card"><div class="cl-h"><h2>Tiến độ</h2><span class="cnt">${pct}%</span></div><div class="bar"><i style="width:${pct}%"></i></div>
    <div class="acts"><a class="btn pri" href="forms/tat-ca-mau.zip" download>Tải tất cả mẫu trắng (.zip)</a><button class="btn" data-print="checklist">In checklist</button></div></section>
    <div class="cols"><section class="card"><div class="cl-h"><h2>Chuẩn bị ở Nhật</h2><span class="cnt">${cnt(C.jp)}</span></div><p class="small">Bạn làm, rồi gửi về Việt Nam.</p><ul class="cl">${C.jp.map(clItem).join('')}</ul>
      <div class="acts"><a class="btn sm" href="forms/mau-phan-nhat.zip" download>Tải mẫu phần Nhật (.zip)</a></div></section>
    <section class="card"><div class="cl-h"><h2>Chuẩn bị ở Việt Nam</h2><span class="cnt">${cnt(C.vn)}</span></div><p class="small">Bố mẹ làm, rồi nộp cùng giấy bạn gửi về.</p><ul class="cl">${C.vn.map(clItem).join('')}</ul>
      <div class="acts"><a class="btn sm" href="forms/mau-phan-viet-nam.zip" download>Tải mẫu phần Việt Nam (.zip)</a></div></section></div>
    <section class="card"><h2>Kiểm tra lần cuối</h2><ul class="cl">${C.before.map(x => clItem(Object.assign({j:'', d:'', q:''}, x)).replace(/<div class="q">.*?<\/div><\/li>$/, '</li>')).join('')}</ul></section>
    ${vForms(true)}<section class="card"><p class="small">Bảng kê không nói thì app ghi "Cần xác nhận". Giấy do cơ quan Nhật cấp phải trong 3 tháng. Giấy phía Nhật nộp bản sao cũng được, nhưng cơ quan đại diện có thể đòi bản gốc.</p>${src()}</section>`;
}
/* ---------- 4. Danh sách tờ khai ---------- */
function vForms(inner){
  const cards = forms().map(id => { const F = P.FORMS[id];
    return `<div class="fc"><b>${esc(F.t)}</b><span class="jp small">${esc(F.j)}</span><span class="small">${esc(F.who)}${F.perPerson && P.apps(S).length > 1 ? ' · mỗi người 1 tờ' : ''}</span>
      <div class="tags"><span class="tg ok">Đánh máy được</span>${F.lang === 'jp' ? '<span class="tg cx">Nộp bản đánh máy: Cần xác nhận</span>' : '<span class="tg cx">Ký tay</span>'}</div>
      <div class="row"><a class="btn sm pri" href="#f-${id}">Đánh máy</a><a class="btn sm" href="#h-${id}">Hướng dẫn</a><a class="btn sm" href="${F.file}" download>Mẫu trắng</a></div></div>`; }).join('');
  const body = `<section class="card"><h2>Đánh máy rồi tải về</h2><p class="small">Gõ thông tin một lần ở phần "Thông tin", web điền vào mọi tờ. Bấm tải là có file PDF đã điền. In ra, ký tay chỗ cần ký.</p><div class="fgrid">${cards}</div></section>`;
  return inner ? body : hero() + body;
}

/* ---------- 2. Thông tin nhập một lần ---------- */
const sel = (path, opts, ph) => `<select class="inp" data-in="${path}"><option value="">${esc(ph || 'Chọn…')}</option>${opts.map(([v, l]) => `<option value="${esc(v)}" ${get(path) === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
const inp = (path, ph, type) => `<input class="inp" data-in="${path}" type="${type || 'text'}" value="${esc(get(path) || '')}" placeholder="${esc(ph || '')}" autocomplete="off">`;
const chips = (path, opts, multi) => `<div class="chips">${opts.map(([v, l]) => { const cur = get(path), on = multi ? (cur || []).includes(v) : cur === v; return `<button type="button" class="chip" data-chip="${path}" data-v="${esc(v)}" ${multi ? 'data-multi="1"' : ''} aria-pressed="${on}">${esc(l)}</button>`; }).join('')}</div>`;
const fld = (label, html, help) => `<div class="fld"><label>${label}</label>${help ? `<div class="h">${help}</div>` : ''}${html}</div>`;
function personBlock(k){
  const b = `${k}.`, nm = k === 'f' ? 'Bố' : 'Mẹ';
  return `<section class="card grp"><h2>${nm} (người sang)</h2><p>Chép từ hộ chiếu và căn cước. Chữ tiếng Việt có dấu, web tự bỏ dấu khi điền tờ tiếng Anh.</p>
    ${fld('Họ tên như trên hộ chiếu', inp(b + 'name', k === 'f' ? 'NGUYEN VAN C' : P.SAMPLE.app))}
    ${fld('Ngày sinh', inp(b + 'birth', '', 'date'))}
    ${fld('Nơi sinh', inp(b + 'pob', 'NAM DINH, VIET NAM'), 'Tỉnh/thành phố và nước, như hộ chiếu.')}
    ${fld('Nghề nghiệp', sel(b + 'job', P.APP_JOBS.map(j => [j[0], `${j[1]} · ${j[2]} · ${j[3]}`])), 'Web dùng tiếng Nhật cho thư mời và tiếng Anh cho tờ khai visa.')}
    ${fld('Tình trạng hôn nhân', chips(b + 'mar', [['m','Có vợ/chồng'],['w','Góa'],['d','Ly hôn'],['s','Độc thân']]))}
    ${fld('Số căn cước (CCCD)', inp(b + 'cccd', '036165001234'))}
    ${fld('Số hộ chiếu', inp(b + 'passNo', 'C1234567'))}
    ${fld('Ngày cấp hộ chiếu', inp(b + 'passIssue', '', 'date'))}
    ${fld('Ngày hết hạn hộ chiếu', inp(b + 'passExp', '', 'date'))}
    ${fld('Nơi cấp hộ chiếu', inp(b + 'passPlace', 'CUC QUAN LY XUAT NHAP CANH'), 'Chép mục nơi cấp trên hộ chiếu. Cách ghi tiếng Anh: Cần xác nhận.')}
    ${fld('Cơ quan cấp hộ chiếu', inp(b + 'passAuth', 'IMMIGRATION DEPARTMENT'), 'Cần xác nhận cách ghi tiếng Anh.')}
    ${fld('Địa chỉ ở Việt Nam', inp(b + 'addrVn', 'SO 12, PHO HUE, HAI BA TRUNG, HA NOI'))}
    ${fld('Điện thoại di động', inp(b + 'mobile', '+84 912 345 678', 'tel'))}
    ${fld('Điện thoại bàn (nếu có)', inp(b + 'tel', '', 'tel'))}
    ${fld('Email (nếu có)', inp(b + 'email', '', 'email'))}
    ${fld('Những lần sang Nhật trước', inp(b + 'prev', 'NONE'), 'Chưa từng sang thì ghi NONE.')}
    ${fld('Từng bị kết án, trục xuất…?', chips(b + 'crime', [['no','Chưa từng (No cả 6 câu)'],['yes','Có']]), 'Bị án treo cũng tính là có.')}</section>`;
}
function vInfo(){
  const ap = P.apps(S), L = P.letter(S);
  return hero() + `<section class="card grp"><h2>Trường hợp</h2><p>Mỗi thông tin chỉ nhập một lần. Mọi tờ khai, thư mời, checklist tự cập nhật.</p>
    ${fld('Mời ai?', chips('who', [['both','Cả bố và mẹ'],['m','Chỉ mẹ'],['f','Chỉ bố']]))}
    ${fld('Bố mẹ của ai?', chips('side', [['mine','Bố mẹ tôi'],['spouse','Bố mẹ vợ/chồng tôi']]))}
    ${fld('Ai trả chi phí chuyến đi?', chips('pay', [['me','Tôi (người mời) trả'],['self','Bố mẹ tự trả']]), 'Bạn trả: cần thêm thư bảo lãnh 身元保証書 và giấy tờ thu nhập của bạn.')}
    ${fld('Bố mẹ nộp hồ sơ ở đâu?', chips('kan', [['hanoi','Hà Nội'],['hcm','TP.HCM'],['danang','Đà Nẵng']]), 'Nộp ở đâu theo vùng bố mẹ sống, có phải qua đại lý được chỉ định không: Cần xác nhận với Đại sứ quán Nhật.')}
    ${fld('Ngày viết giấy', inp('date', '', 'date'), 'Dùng chung cho thư mời, lịch trình, thư bảo lãnh.')}</section>
    <section class="card grp"><h2>Bạn (người mời, ở Nhật)</h2><p>Như trên 在留カード và 住民票.</p>
    ${fld('Họ tên', inp('inv.name', P.SAMPLE.inv))}
    ${fld('Giới tính', chips('inv.sex', [['女','Nữ'],['男','Nam']]), 'Để web viết đúng "con gái" hay "con trai", "con dâu" hay "con rể".')}
    ${fld('Ngày sinh', inp('inv.birth', '', 'date'))}
    ${fld('Mã bưu điện', inp('inv.zip', '160-0004'))}
    ${fld('Địa chỉ (tiếng Nhật)', inp('inv.addrJp', '東京都新宿区四谷1-6-1'), 'Cho các tờ tiếng Nhật.')}
    ${fld('Địa chỉ (chữ Latin)', inp('inv.addrEn', '1-6-1 YOTSUYA, SHINJUKU-KU, TOKYO'), 'Cho tờ khai visa tiếng Anh. Ghi chữ Latin hay tiếng Nhật: Cần xác nhận.')}
    ${fld('Điện thoại', inp('inv.tel', '090-1234-5678', 'tel'))}
    ${fld('Nghề nghiệp', sel('inv.job', P.INV_JOBS.map(j => [j[0], `${j[1]} · ${j[2]} · ${j[3]}`])))}
    ${fld('Tên công ty (tiếng Nhật)', inp('inv.company', '〇〇株式会社'))}
    ${fld('Tư cách lưu trú', sel('inv.status', P.STATUS.map(s => [s[0], `${s[1]} · ${s[2]}`])), 'Chép từ 在留カード. Tên tiếng Anh theo cách gọi của 入管.')}</section>
    <section class="card grp"><h2>Con (cháu của bố mẹ)</h2>
    ${fld('Tình trạng', chips('child.state', [['due','Sắp sinh'],['born','Đã sinh']]))}
    ${fld(S.child.state === 'born' ? 'Ngày sinh của con' : 'Ngày dự sinh', inp('child.date', '', 'date'))}
    ${fld('Con thứ mấy', chips('child.order', [['1','Con đầu'],['2','Con thứ hai'],['3','Con thứ ba']]))}
    ${fld('Vì sao cần bố mẹ sang giúp (chọn nhiều)', chips('reasons', P.REASONS.map(r => [r[0], r[1]]), true))}</section>
    <section class="card grp"><h2>Chuyến đi</h2>
    ${fld('Ngày đến Nhật', inp('trip.arr', '', 'date'))}
    ${fld('Ngày về Việt Nam', inp('trip.dep', '', 'date'), 'Tối đa 90 ngày.')}
    ${(() => { const n = P.days(S.trip.arr, S.trip.dep); return n > 90 ? `<div class="note">Từ ngày đến tới ngày về là ${n} ngày, quá 90 ngày.</div>` : ''; })()}
    ${fld('Sân bay đến', sel('trip.port', P.PORTS.map(p => [p[0], `${p[2]} · ${p[1]}`])))}
    ${fld('Hãng bay', inp('trip.air', 'VIETNAM AIRLINES'))}
    ${fld('Số chuyến bay đến (nếu đã biết)', inp('trip.fin', 'VN310'))}
    ${fld('Số chuyến bay về (nếu đã biết)', inp('trip.fout', 'VN311'))}
    ${fld('Ngày bố mẹ nộp hồ sơ (nếu đã biết)', inp('apply', '', 'date'), 'Ghi ở cuối tờ khai visa.')}</section>
    ${ap.map(p => personBlock(p.k)).join('')}
    <section class="card grp"><h2>Những câu web tự ghép (khớp giữa các tờ)</h2>
    <div class="derived">Mục đích (tiếng Nhật, thư mời và lịch trình): <b class="jp">${esc(P.purposeJp(S))}</b></div>
    <div class="derived">Mục đích (tiếng Anh, tờ khai visa): <b>${esc(P.purposeEn(S) || 'Chọn giới tính của bạn để web ghi')}</b>${P.purposeVi(S) ? ` · ${esc(P.purposeVi(S))}` : ''}</div>
    <div class="derived">Quan hệ (tiếng Anh): <b>${esc(P.guarEn(S) || '…')}</b>${P.guarVi(S) ? ` · bạn là ${esc(P.guarVi(S))} của bố mẹ` : ''}</div>
    <div class="derived">Thư mời: ${L.edited ? 'bạn đã sửa tay' : 'web tự viết'} · <a href="#thu">xem và sửa</a></div></section>`;
}

/* ---------- 3. Thư mời: hỏi vài câu, ghép văn bản ---------- */
const QS = [
  {k:'who', t:'1. Bạn mời ai?', show:() => chips('who', [['both','Cả bố và mẹ'],['m','Chỉ mẹ'],['f','Chỉ bố']]) + chips('side', [['mine','Bố mẹ tôi'],['spouse','Bố mẹ vợ/chồng tôi']]), ans:() => P.whoVi(S)},
  {k:'state', t:'2. Con đã sinh chưa?', show:() => chips('child.state', [['due','Sắp sinh'],['born','Đã sinh']]), ans:() => S.child.state === 'born' ? 'Đã sinh' : 'Sắp sinh'},
  {k:'date', t:'3. Ngày sinh (hoặc dự sinh), con thứ mấy?', show:() => inp('child.date', '', 'date') + chips('child.order', [['1','Con đầu'],['2','Con thứ hai'],['3','Con thứ ba']]), ans:() => [P.viDate(S.child.date), (P.ORDER[S.child.order] || [])[1]].filter(Boolean).join(', ')},
  {k:'why', t:'4. Vì sao cần bố mẹ sang giúp?', help:'Chọn 1 hoặc nhiều ý. Web viết thành câu tiếng Nhật.', show:() => chips('reasons', P.REASONS.map(r => [r[0], r[1]]), true), ans:() => S.reasons.length + ' lý do'},
  {k:'stay', t:'5. Ở bao lâu?', show:() => fld('Ngày đến', inp('trip.arr', '', 'date')) + fld('Ngày về', inp('trip.dep', '', 'date')), ans:() => { const n = P.days(S.trip.arr, S.trip.dep); return n > 0 ? n + ' ngày' : ''; }},
  {k:'pay', t:'6. Ai trả chi phí?', show:() => chips('pay', [['me','Tôi trả'],['self','Bố mẹ tự trả']]), ans:() => S.pay === 'me' ? 'Bạn trả' : 'Bố mẹ tự trả'},
];
let qi = 0, editing = false;
function vLetter(){
  const L = P.letter(S), q = QS[qi];
  const long = ['purpose', 'keii', 'rel'].filter(k => !P.fits(k, L[k]));
  const paperHtml = editing ? `<div class="fld"><label>招へい目的 (mục đích)</label><textarea class="inp jp" data-letter="purpose">${esc(L.purpose)}</textarea></div>
      <div class="fld"><label>招へい経緯 (hoàn cảnh)</label><textarea class="inp jp" data-letter="keii">${esc(L.keii)}</textarea></div>
      <div class="fld"><label>申請人との関係 (quan hệ)</label><textarea class="inp jp" data-letter="rel">${esc(L.rel)}</textarea></div>
      <div class="acts"><button class="btn sm" data-act="letter-done">Xong</button><button class="btn sm" data-act="letter-reset">Dùng lại văn bản web viết</button></div>`
    : `<div class="paper"><small>招へい目的 (mục đích mời)</small>${esc(L.purpose).replace(/\n/g, '<br>')}<small>招へい経緯 (lý do và hoàn cảnh)</small>${esc(L.keii)}<small>申請人との関係</small>${esc(L.rel)}</div>
      <div class="vn"><b>Nghĩa tiếng Việt (không in)</b><br>${esc(L.vi.purpose)}<br>${esc(L.vi.keii)}<br>${esc(L.vi.rel)}${L.edited ? '<br><i class="muted">Bạn đã sửa văn bản; phần nghĩa này theo bản web viết.</i>' : ''}</div>`;
  return hero() + `<div class="wz"><section class="card"><div class="cl-h"><h2>Trả lời vài câu, web viết thư mời</h2><span class="cnt">Câu ${qi + 1} / ${QS.length}</span></div><div class="bar"><i style="width:${(qi + 1) / QS.length * 100}%"></i></div>
      <ul class="qhist">${QS.slice(0, qi).map(x => `<li><span>${esc(x.t)}</span><b>${esc(x.ans() || '…')}</b></li>`).join('')}</ul>
      <h3>${esc(q.t)}</h3>${q.help ? `<p class="small">${esc(q.help)}</p>` : ''}${q.show()}
      <div class="acts"><button class="btn" data-act="q-back" ${qi ? '' : 'disabled'}>Quay lại</button><button class="btn pri" data-act="q-next">${qi < QS.length - 1 ? 'Tiếp theo' : 'Xong'}</button></div></section>
    <section class="card"><h2>Thư mời web viết sẵn</h2><p class="small">Cập nhật theo câu trả lời. Sửa trực tiếp được trước khi tải.</p>${paperHtml}
      ${long.length ? `<div class="note">Có phần dài hơn 3 dòng của ô trên giấy: ô đó ghi 「別紙のとおり」 và PDF có thêm tờ 別紙, đúng như chú thích của mẫu.</div>` : ''}
      <div class="acts">${editing ? '' : '<button class="btn" data-act="letter-edit">Sửa văn bản</button>'}<button class="btn pri" data-dl="shohei">Tải thư mời đã điền (PDF)</button></div></section></div>`;
}

/* ---------- Đánh máy (xem trước + tải) ---------- */
function personTabs(id, base){
  const ap = P.apps(S); if (!P.FORMS[id].perPerson || ap.length < 2) return '';
  const cur = (location.hash.split('-')[2]) || ap[0].k;
  return `<nav class="seg">${ap.map(p => `<a href="#${base}-${id}-${p.k}" class="${cur === p.k ? 'on' : ''}">Tờ của ${p.k === 'f' ? 'bố' : 'mẹ'}</a>`).join('')}</nav>`;
}
const curP = id => { const k = location.hash.split('-')[2]; return P.apps(S).find(x => x.k === k) || P.apps(S)[0]; };
function vTyped(id){
  const F = P.FORMS[id], p = curP(id);
  return hero() + `<section class="card"><div class="crumb">Đánh máy</div><h2>${esc(F.t)} <span class="jp">${esc(F.j)}</span>${F.side === 'vn' ? '<span class="forpar">Bố mẹ điền ở Việt Nam</span>' : ''}</h2>
    <p class="small">Chữ màu xanh là thông tin lấy từ phần "Thông tin". Muốn sửa, vào <a href="#tt">Thông tin</a>${id === 'shohei' ? ' hoặc <a href="#thu">Thư mời</a>' : ''}. Ô trống thì PDF để trống.</p>${personTabs(id, 'f')}
    <div class="acts"><button class="btn pri" data-dl="${id}" data-p="${p.k}">Tải PDF đã điền</button><a class="btn" href="#h-${id}${F.perPerson && P.apps(S).length > 1 ? '-' + p.k : ''}">Hướng dẫn</a><a class="btn" href="${F.file}" download>Mẫu trắng</a></div>
    ${F.acro ? '<p class="small">Tờ này có sẵn ô điền trong PDF: web điền thẳng vào ô, mở bằng máy tính vẫn sửa được. Chữ ký để trống để ký tay.</p>' : '<p class="small">Mẫu này không có ô điền sẵn: web đặt chữ đúng vị trí từng ô trên bản gốc của 外務省.</p>'}</section>
    ${F.pages.map((_, i) => `<section class="card">${sheetHtml(id, i, p)}</section>`).join('')}`;
}

/* ---------- Hướng dẫn từng tờ ---------- */
function guideItems(id, p){
  return (P.G[id] || []).map(g => { const v = String(g.v(S, p) || '').trim(), vn = g.vn ? g.vn(S, p) : '';
    return {g, v, vn, show: v || g.ex, sample: !v}; });
}
function vGuide(id){
  const F = P.FORMS[id], p = curP(id), items = guideItems(id, p);
  const list = items.map(({g, show, sample, vn}) => `<li><span class="n">${g.n}</span><div><div class="t">${esc(g.vi)}<span>${esc(g.lab)}</span></div><p>${esc(g.help)}</p>
    <div class="ex ${sample ? 'sample' : ''}"><i>${sample ? 'Ví dụ mẫu:' : 'Ví dụ:'}</i>${esc(show)}</div>${(vn || g.exvi) ? `<div class="exvi">Nghĩa: ${esc(vn || g.exvi)}</div>` : ''}${g.cx ? `<div class="note">${esc(g.cx)}</div>` : ''}</div></li>`).join('');
  return hero() + `<section class="card"><div class="crumb">Hướng dẫn</div><h2>Cách điền ${esc(F.t.toLowerCase())} <span class="jp">${esc(F.j)}</span>${F.side === 'vn' ? '<span class="forpar">Bố mẹ điền ở Việt Nam</span>' : ''}</h2>
    <p class="small">${F.lang === 'en' ? 'Viết chữ IN HOA, không dấu, giống hệt hộ chiếu. ' : ''}Mỗi ô có ví dụ: chép theo, thay bằng thông tin của mình. Ví dụ lấy từ thông tin bạn đã nhập; ô chưa nhập hiện ví dụ mẫu màu nhạt.</p>${personTabs(id, 'h')}
    <div class="acts"><button class="btn" data-print="guide">In hướng dẫn</button><button class="btn pri" data-gpdf="${id}" data-p="${p.k}">Tải PDF cho bố mẹ</button><a class="btn" href="#f-${id}">Đánh máy</a></div></section>
    <div class="wz"><section class="card">${F.pages.map((_, i) => sheetHtml(id, i, p, (P.G[id] || []).filter(g => g.pg === i))).join('<div style="height:12px"></div>')}<p class="small">Ảnh: mẫu chính thức của 外務省, số màu cam là thứ tự giải thích.</p></section>
    <section class="card"><ul class="gl">${list}</ul></section></div>`;
}
/* PDF hướng dẫn: vẽ bằng canvas (giữ đúng dấu tiếng Việt), mỗi trang là 1 ảnh */
async function guidePdf(btn, id, pk){
  const F = P.FORMS[id], p = P.apps(S).find(x => x.k === pk) || P.apps(S)[0], items = guideItems(id, p), old = btn.textContent;
  btn.disabled = true; btn.textContent = 'Đang tạo PDF…';
  try {
    const pdf = await PDFLib.PDFDocument.create(), W = 595.3, H = 841.9, k = 2.2, VF = '"Be Vietnam Pro",-apple-system,"Segoe UI",Roboto,"Noto Sans JP",sans-serif';
    const newCanvas = () => { const c = document.createElement('canvas'); c.width = W * k; c.height = H * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return [c, x]; };
    const flush = async c => { const img = await pdf.embedJpg(c.toDataURL('image/jpeg', .88)); pdf.addPage([W, H]).drawImage(img, {x:0, y:0, width:W, height:H}); };
    for (let i = 0; i < F.pages.length; i++){
      const d = F.pages[i], img = await new Promise((ok, no) => { const m = new Image(); m.onload = () => ok(m); m.onerror = no; m.src = d.img; });
      const [c, x] = newCanvas(); x.drawImage(img, 0, 0, W * k, H * k);
      (P.G[id] || []).filter(g => g.pg === i).forEach(g => { const cx = g.at[0] / d.w * W * k, cy = g.at[1] / d.h * H * k; x.fillStyle = '#E05A2B'; x.beginPath(); x.arc(cx, cy, 9 * k, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = `700 ${10 * k}px ${VF}`; const t = String(g.n), tw = x.measureText(t).width; x.fillText(t, cx - tw / 2, cy + 3.6 * k); });
      await flush(c);
    }
    let [c, x] = newCanvas(), y = 50 * k;
    const line = (t, font, color, lh, indent) => { x.font = font; x.fillStyle = color; wrap(x, t, (W - 100 - (indent || 0)) * k).forEach(l => { if (y > (H - 50) * k){ pages.push(c); [c, x] = newCanvas(); y = 50 * k; x.font = font; x.fillStyle = color; } x.fillText(l, (50 + (indent || 0)) * k, y); y += lh * k; }); };
    const pages = [];
    line(`Cách điền ${F.t.toLowerCase()} (${F.j})`, `700 ${16 * k}px ${VF}`, '#000', 22); line(`${F.lang === 'en' ? 'Viết chữ IN HOA, không dấu, giống hộ chiếu. ' : ''}Số thứ tự khớp với số trên ảnh mẫu.`, `400 ${10 * k}px ${VF}`, '#444', 16); y += 8 * k;
    items.forEach(({g, show, sample, vn}) => {
      line(`${g.n}. ${g.vi} (${g.lab})`, `700 ${11.5 * k}px ${VF}`, '#000', 17); line(g.help, `400 ${10 * k}px ${VF}`, '#333', 15, 14);
      line((sample ? 'Ví dụ mẫu: ' : 'Ghi: ') + show, `600 ${11.5 * k}px ${VF}`, sample ? '#8A93AD' : '#1F3FBF', 17, 14);
      if (vn || g.exvi) line('Nghĩa: ' + (vn || g.exvi), `400 ${10 * k}px ${VF}`, '#555', 15, 14);
      if (g.cx) line(g.cx, `400 ${10 * k}px ${VF}`, '#B45309', 15, 14); y += 8 * k;
    });
    pages.push(c); for (const pc of pages) await flush(pc);
    download(await pdf.save(), `huong-dan-${id}${F.perPerson ? '-' + (p.k === 'f' ? 'bo' : 'me') : ''}.pdf`); btn.textContent = 'Đã tải xong';
  } catch(e){ console.error(e); btn.textContent = 'Lỗi, thử lại'; }
  setTimeout(() => { btn.disabled = false; btn.textContent = old; }, 1800);
}

/* ---------- In (checklist, hướng dẫn) ---------- */
function printChecklist(){
  const C = P.checklist(S), row = x => `<tr><td><span class="bx"></span></td><td>${esc(x.t)} <span class="jp">${esc(x.j)}</span></td><td>${esc(x.d)}</td><td class="num">${x.q}${x.nlab ? ' (' + esc(x.nlab) + ')' : ''}</td></tr>`;
  const tbl = l => `<table><tr><th></th><th>Giấy tờ</th><th>Ghi chú</th><th class="num">Số lượng</th></tr>${l.map(row).join('')}</table>`;
  $('#printArea').innerHTML = `<div class="pa"><h1>Checklist hồ sơ: ${esc(P.title)}</h1><div class="sub">${esc(P.sub)} · ${S.pay === 'me' ? 'người mời trả chi phí' : 'bố mẹ tự trả chi phí'}</div>
    <div class="who"><span>Người mời: ${esc(S.inv.name ? P.latin(S.inv.name) : '')}</span><span>Người sang: ${esc(P.apps(S).map(p => p.name ? P.latin(p.name) : '').filter(Boolean).join(', '))}</span><span>Ngày nộp dự kiến: ${esc(P.viDate(S.apply))}</span></div>
    <h2>A. Chuẩn bị ở Nhật (gửi về Việt Nam)</h2>${tbl(C.jp)}<h2>B. Chuẩn bị ở Việt Nam</h2>${tbl(C.vn)}
    <h2>C. Kiểm tra lần cuối</h2><table>${C.before.map(x => `<tr><td style="width:16pt"><span class="bx"></span></td><td>${esc(x.t)}</td></tr>`).join('')}</table>
    <div class="foot">In từ web "Thủ tục ở Nhật". Nguồn: 外務省「一次有効の短期滞在」査証申請のための提出書類一覧表 (2025年4月). Chỗ bảng kê không nói, hãy hỏi cơ quan đại diện Nhật.</div></div>`;
  doPrint();
}
function printGuide(id){
  const F = P.FORMS[id], p = curP(id), items = guideItems(id, p);
  $('#printArea').innerHTML = `<div class="pa"><h1>Cách điền ${esc(F.t.toLowerCase())} (${esc(F.j)})</h1><div class="sub">${F.side === 'vn' ? 'Bố mẹ điền ở Việt Nam. ' : ''}${F.lang === 'en' ? 'Viết chữ IN HOA, không dấu, giống hộ chiếu.' : ''}</div>
    ${F.pages.map((d, i) => `<div class="gimg"><img src="${d.img}" alt="">${(P.G[id] || []).filter(g => g.pg === i).map(g => `<span class="badge" style="position:absolute;transform:translate(-50%,-50%);left:${g.at[0] / d.w * 100}%;top:${g.at[1] / d.h * 100}%;width:16pt;height:16pt;border-radius:50%;background:#E05A2B;color:#fff;font-size:8pt;display:grid;place-items:center">${g.n}</span>`).join('')}</div>`).join('')}
    ${items.map(({g, show, sample, vn}) => `<div class="gi"><b>${g.n}. ${esc(g.vi)}</b> <span class="jp">${esc(g.lab)}</span><br>${esc(g.help)}<br><span class="exp" style="${sample ? 'color:#8A93AD' : ''}">${sample ? 'Ví dụ mẫu: ' : ''}${esc(show)}</span>${(vn || g.exvi) ? `<br>Nghĩa: ${esc(vn || g.exvi)}` : ''}</div>`).join('')}
    <div class="foot">Mẫu: 外務省. Hướng dẫn từ web "Thủ tục ở Nhật".</div></div>`;
  doPrint();
}
function doPrint(){ document.body.classList.add('pr'); setTimeout(() => { print(); }, 120); }
addEventListener('afterprint', () => document.body.classList.remove('pr'));

/* ---------- Điều hướng ---------- */
function render(){
  const h = location.hash.slice(1) || 'ds', [v, id] = h.split('-');
  let html;
  if (v === 'tt') html = vInfo();
  else if (v === 'thu') html = vLetter();
  else if (v === 'to') html = vForms(false);
  else if (v === 'f' && P.FORMS[id]) html = vTyped(id);
  else if (v === 'h' && P.FORMS[id]) html = vGuide(id);
  else html = vChecklist();
  $('#app').innerHTML = html; paintSheets();
}
addEventListener('hashchange', () => { editing = false; render(); scrollTo({top:0}); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.in){ set(t.dataset.in, t.value); paintSheets(); }
  if (t.dataset.letter){ S.letter[t.dataset.letter] = t.value; save(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.ck){ S.done[t.dataset.ck] = t.checked; save(); render(); }
  else if (t.dataset.in && (t.type === 'date' || t.tagName === 'SELECT')){ set(t.dataset.in, t.value); render(); }
});
document.addEventListener('click', e => {
  const c = e.target.closest('[data-chip]');
  if (c){ const path = c.dataset.chip, v = c.dataset.v; if (c.dataset.multi){ const a = (get(path) || []).slice(); const i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); set(path, a); } else set(path, v); render(); return; }
  const a = e.target.closest('[data-act]');
  if (a){ const x = a.dataset.act;
    if (x === 'q-next'){ if (qi < QS.length - 1) qi++; render(); }
    if (x === 'q-back'){ if (qi > 0) qi--; render(); }
    if (x === 'letter-edit'){ editing = true; const L = P.letter(S); S.letter = {purpose:L.purpose, keii:L.keii, rel:L.rel}; save(); render(); }
    if (x === 'letter-done'){ editing = false; render(); }
    if (x === 'letter-reset'){ S.letter = {purpose:'', keii:'', rel:''}; save(); editing = false; render(); }
    return; }
  const d = e.target.closest('[data-dl]'); if (d){ doDownload(d, d.dataset.dl, d.dataset.p); return; }
  const g = e.target.closest('[data-gpdf]'); if (g){ guidePdf(g, g.dataset.gpdf, g.dataset.p); return; }
  const pr = e.target.closest('[data-print]'); if (pr){ pr.dataset.print === 'checklist' ? printChecklist() : printGuide(location.hash.slice(1).split('-')[1]); }
});
render();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js', {updateViaCache:'none'}).catch(() => {});
window.HS = {S:() => S, makePdf, render};
})();
