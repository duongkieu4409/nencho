/* Bộ hồ sơ: trang thủ tục. Dữ liệu nằm trong két mã hoá (core.js), không gửi đi đâu.
   PDF được tạo ngay trong trình duyệt bằng pdf-lib (vendor/pdf-lib.min.js). */
(function(){
'use strict';
const P = window.HS_PROC, $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S = null;
function deepFill(base, v){ if (!v || typeof v !== 'object' || Array.isArray(v)) return v === undefined ? base : v; const o = Object.assign({}, base); for (const k in v) o[k] = (base && typeof base[k] === 'object' && !Array.isArray(base[k])) ? deepFill(base[k], v[k]) : v[k]; return o; }
/* Gắn người mời (Tôi) và người được mời (từ tab Người nhà) vào S, không lưu trùng */
function sync(){
  const D = HV.data, me = D.people.find(p => p.me), ids = (S.invitees || []).map(String);
  const apps = ids.map(id => D.people.find(p => String(p.id) === id && !p.me)).filter(Boolean).map(HP.personToApp);
  Object.defineProperty(S, 'inv', {value:HP.meToInv(me), configurable:true, enumerable:false, writable:true});
  Object.defineProperty(S, '_apps', {value:apps, configurable:true, enumerable:false, writable:true});
}
const save = () => { HV.save(); };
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
const slug = p => (P.latin(p.nh || p.name || 'nguoi').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'nguoi');
const fname = (id, p) => `${P.FORMS[id].j}${p && P.FORMS[id].perPerson ? '-' + slug(p) : ''}-da-dien.pdf`;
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
    <nav class="seg" aria-label="Phần"><a href="#ds" class="${on('ds')}">Checklist</a><a href="#tt" class="${on('tt')}">Người & chuyến đi</a><a href="#thu" class="${on('thu')}">Thư mời</a><a href="#to" class="${on('to') || on('f') || on('h')}">Tờ khai, hướng dẫn</a></nav></section>`;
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
  const body = `<section class="card"><h2>Đánh máy rồi tải về</h2><p class="small">Thông tin người lấy từ tab Người nhà, chuyến đi lấy từ phần "Người & chuyến đi". Web điền vào mọi tờ. Bấm tải là có file PDF đã điền. In ra, ký tay chỗ cần ký.</p><div class="fgrid">${cards}</div></section>`;
  return inner ? body : hero() + body;
}

/* ---------- 2. Thông tin nhập một lần ---------- */
const sel = (path, opts, ph) => `<select class="inp" data-in="${path}"><option value="">${esc(ph || 'Chọn…')}</option>${opts.map(([v, l]) => `<option value="${esc(v)}" ${get(path) === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
const inp = (path, ph, type) => `<input class="inp" data-in="${path}" type="${type || 'text'}" value="${esc(get(path) || '')}" placeholder="${esc(ph || '')}" autocomplete="off">`;
const chips = (path, opts, multi) => `<div class="chips">${opts.map(([v, l]) => { const cur = get(path), on = multi ? (cur || []).includes(v) : cur === v; return `<button type="button" class="chip" data-chip="${path}" data-v="${esc(v)}" ${multi ? 'data-multi="1"' : ''} aria-pressed="${on}">${esc(l)}</button>`; }).join('')}</div>`;
const fld = (label, html, help) => `<div class="fld"><label>${label}</label>${help ? `<div class="h">${help}</div>` : ''}${html}</div>`;
function vInfo(){
  const D = HV.data, me = D.people.find(p => p.me), others = D.people.filter(p => !p.me), chosen = new Set((S.invitees || []).map(String)), L = P.letter(S);
  const meMiss = me ? HP.missing('shinsei', me).concat(HP.missing('hosho', me)).filter((x, i, a) => a.indexOf(x) === i) : ['tất cả'];
  const pick = others.map(p => `<button type="button" class="chip" data-inv="${p.id}" aria-pressed="${chosen.has(String(p.id))}">${esc(p.nh)} <span class="muted">${esc(p.v.ten || 'chưa có tên')}</span></button>`).join('');
  return hero() + `<section class="card grp"><h2>Người mời và người được mời</h2><p>Thông tin từng người nhập ở tab <a href="./#nha">Người nhà</a> (nhập một lần, dùng cho mọi hồ sơ). Mỗi lần mời, chọn lại người được mời ở đây.</p>
    ${fld('Người mời', `<div class="derived">${esc(me ? me.nh : 'Tôi')}: <b>${esc((me && me.v.ten) || 'chưa nhập')}</b>${meMiss.length ? ` · còn thiếu: ${esc(meMiss.join(', '))} · <a href="./#nha">trả lời</a>` : ' · đủ thông tin'}</div>`)}
    ${fld('Người được mời (chọn một hoặc nhiều người)', others.length ? `<div class="chips">${pick}</div>` : '<div class="note">Chưa có ai trong Người nhà. <a href="./#nha">Thêm người</a>.</div>')}
    ${P.apps(S).map(p => { const raw = D.people.find(x => String(x.id) === p.k); if (!raw) return ''; const m = HP.missing('shinsei', raw).concat(HP.missing('shohei', raw)).filter((x, i, a) => a.indexOf(x) === i);
      return m.length ? `<div class="note">${esc(p.nh)} còn thiếu ${m.length} câu: ${esc(m.join(', '))}. <a href="./#nha">Trả lời</a></div>` : ''; }).join('')}</section>
    <section class="card grp"><h2>Chuyến đi</h2>
    ${fld('Ai trả chi phí chuyến đi?', chips('pay', [['me','Tôi (người mời) trả'],['self','Người sang tự trả']]), 'Bạn trả: cần thêm thư bảo lãnh 身元保証書 và giấy tờ thu nhập của bạn.')}
    ${fld('Người sang nộp hồ sơ ở đâu?', chips('kan', [['hanoi','Hà Nội'],['hcm','TP.HCM'],['danang','Đà Nẵng']]), 'Nộp ở đâu theo vùng đang sống, có phải qua đại lý được chỉ định không: kiểm tra lại với Đại sứ quán Nhật.')}
    ${fld('Ngày viết giấy', inp('date', '', 'date'), 'Dùng chung cho thư mời, lịch trình, thư bảo lãnh.')}
    ${fld('Ngày đến Nhật', inp('trip.arr', '', 'date'))}
    ${fld('Ngày về Việt Nam', inp('trip.dep', '', 'date'), 'Tối đa 90 ngày.')}
    ${(() => { const n = P.days(S.trip.arr, S.trip.dep); return n > 90 ? `<div class="note">Từ ngày đến tới ngày về là ${n} ngày, quá 90 ngày.</div>` : ''; })()}
    ${fld('Sân bay đến', sel('trip.port', P.PORTS.map(p => [p[0], `${p[2]} · ${p[1]}`])))}
    ${fld('Hãng bay', inp('trip.air', 'VIETNAM AIRLINES'))}
    ${fld('Số chuyến bay đến (nếu đã biết)', inp('trip.fin', 'VN310'))}
    ${fld('Số chuyến bay về (nếu đã biết)', inp('trip.fout', 'VN311'))}
    ${fld('Ngày nộp hồ sơ (nếu đã biết)', inp('apply', '', 'date'), 'Ghi ở cuối tờ khai visa.')}</section>
    <section class="card grp"><h2>Con (cháu của người sang)</h2>
    ${fld('Tình trạng', chips('child.state', [['due','Sắp sinh'],['born','Đã sinh']]))}
    ${fld(S.child.state === 'born' ? 'Ngày sinh của con' : 'Ngày dự sinh', inp('child.date', '', 'date'))}
    ${fld('Con thứ mấy', chips('child.order', [['1','Con đầu'],['2','Con thứ hai'],['3','Con thứ ba']]))}
    ${fld('Vì sao cần người thân sang giúp (chọn nhiều)', chips('reasons', P.REASONS.map(r => [r[0], r[1]]), true))}</section>
    <section class="card grp"><h2>Những câu web tự ghép (khớp giữa các tờ)</h2>
    <div class="derived">Mục đích (tiếng Nhật, thư mời và lịch trình): <b class="jp">${esc(P.purposeJp(S))}</b></div>
    ${P.apps(S).map(p => `<div class="derived">${esc(p.nh)}, tờ khai visa: <b>${esc(P.purposeEn(S, p) || 'chọn giới tính của bạn ở Người nhà')}</b>${P.purposeVi(S, p) ? ` · ${esc(P.purposeVi(S, p))}` : ''}</div>`).join('')}
    <div class="derived">Thư mời: ${L.edited ? 'bạn đã sửa tay' : 'web tự viết'} · <a href="#thu">xem và sửa</a></div></section>`;
}

/* ---------- 3. Thư mời: hỏi vài câu, ghép văn bản ---------- */
const QS = [
  {k:'who', t:'1. Bạn mời ai?', help:'Chọn trong Người nhà. Chưa có thì thêm ở tab Người nhà.', show:() => { const o = HV.data.people.filter(p => !p.me), sl = new Set((S.invitees || []).map(String)); return o.length ? `<div class="chips">${o.map(p => `<button type="button" class="chip" data-inv="${p.id}" aria-pressed="${sl.has(String(p.id))}">${esc(p.nh)}</button>`).join('')}</div>` : '<div class="note">Chưa có ai. <a href="./#nha">Thêm người nhà</a>.</div>'; }, ans:() => P.apps(S).map(p => p.nh).join(', ')},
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
  return `<nav class="seg">${ap.map(p => `<a href="#${base}-${id}-${p.k}" class="${cur === p.k ? 'on' : ''}">Tờ của ${esc(p.nh)}</a>`).join('')}</nav>`;
}
const curP = id => { const k = location.hash.split('-')[2]; return P.apps(S).find(x => x.k === k) || P.apps(S)[0]; };
function vTyped(id){
  const F = P.FORMS[id], p = curP(id);
  return hero() + `<section class="card"><div class="crumb">Đánh máy</div><h2>${esc(F.t)} <span class="jp">${esc(F.j)}</span>${F.side === 'vn' ? '<span class="forpar">Người sang điền ở Việt Nam</span>' : ''}</h2>
    <p class="small">Chữ màu xanh lấy từ <a href="./#nha">Người nhà</a> và <a href="#tt">Người & chuyến đi</a>. Muốn sửa, vào đó${id === 'shohei' ? ' hoặc <a href="#thu">Thư mời</a>' : ''}. Ô trống thì PDF để trống.</p>${personTabs(id, 'f')}
    <div class="acts"><button class="btn pri" data-dl="${id}" data-p="${p.k}">Tải PDF đã điền</button><a class="btn" href="#h-${id}${F.perPerson && P.apps(S).length > 1 ? '-' + p.k : ''}">Hướng dẫn</a><a class="btn" href="#chup-${id}">Chụp giấy, in chữ đè</a><a class="btn" href="${F.file}" download>Mẫu trắng</a></div>
    ${F.acro ? '<p class="small">Tờ này có sẵn ô điền trong PDF: web điền thẳng vào ô, mở bằng máy tính vẫn sửa được. Chữ ký để trống để ký tay.</p>' : '<p class="small">Mẫu này không có ô điền sẵn: web đặt chữ đúng vị trí từng ô trên bản gốc của 外務省.</p>'}</section>
    ${F.pages.map((_, i) => `<section class="card">${sheetHtml(id, i, p)}</section>`).join('')}`;
}


/* ---------- Chụp tờ giấy, căn 4 góc, đặt chữ đen vào đúng ô ---------- */
/* Ma trận chiếu (homography) từ toạ độ tờ mẫu (pt) sang toạ độ ảnh */
function homography(src, dst){
  const A = [], b = [];
  for (let i = 0; i < 4; i++){ const [x, y] = src[i], [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); }
  for (let c = 0; c < 8; c++){ let m = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r;
    [A[c], A[m]] = [A[m], A[c]]; [b[c], b[m]] = [b[m], b[c]];
    for (let r = 0; r < 8; r++){ if (r === c) continue; const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; } }
  const h = b.map((v, i) => v / A[i][i]); return (x, y) => { const w = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; };
}
const SH = {img:null, cn:null, pg:0, mode:'print', drag:-1};
function vShot(id){
  const F = P.FORMS[id], p = curP(id);
  return hero() + `<section class="card"><div class="crumb">Chụp giấy</div><h2>Chụp tờ ${esc(F.t.toLowerCase())} <span class="jp">${esc(F.j)}</span>, web đặt chữ vào đúng ô</h2>
    <p class="small">3 bước: chụp hoặc chọn ảnh tờ giấy, kéo 4 chấm cam vào 4 góc của tờ giấy, xem kết quả. Ảnh chỉ xử lý trên máy, không gửi đi đâu; rời trang này là ảnh bị xoá.</p>${personTabs(id, 'chup')}
    ${F.pages.length > 1 ? `<nav class="seg">${F.pages.map((_, i) => `<a href="#" data-shpg="${i}" class="${SH.pg === i ? 'on' : ''}">Trang ${i + 1}</a>`).join('')}</nav>` : ''}
    <div class="mode2"><button data-shmode="print" class="${SH.mode === 'print' ? 'on' : ''}">In chữ lên tờ giấy</button><button data-shmode="guide" class="${SH.mode === 'guide' ? 'on' : ''}">Chỉ xem hướng dẫn</button></div></section>
    <div class="shot"><section class="card"><label class="upl">Chụp hoặc chọn ảnh tờ giấy: <input type="file" accept="image/*" capture="environment" data-shfile></label>
      <div class="stage"><canvas id="shc" aria-label="Ảnh tờ giấy và chữ web đặt vào"></canvas>${SH.img ? '' : '<p class="small" style="padding:16px">Chưa có ảnh. Chụp thẳng, đủ sáng, thấy đủ 4 góc tờ giấy.</p>'}</div>
      <p class="small">Kéo từng chấm cam vào đúng 4 góc của tờ giấy (trên trái, trên phải, dưới phải, dưới trái).</p></section>
    <section class="card">${SH.mode === 'print' ? `<h2>In chữ lên tờ giấy</h2><p class="small">Chữ màu đen trên ảnh là phần web sẽ in. Đặt tờ mẫu (đã in sẵn, chưa viết) vào máy in, in file "chỉ phần chữ" ở tỉ lệ 100% (Actual size) là chữ rơi vào đúng ô. Thử trước trên giấy thường rồi đặt chồng lên tờ mẫu để so.</p>
      <div class="acts"><button class="btn pri" data-shpdf="${id}" data-p="${p.k}">Tải PDF chỉ phần chữ</button><button class="btn" data-shpng ${SH.img ? '' : 'disabled'}>Tải ảnh đã điền</button></div><p class="small">Chữ ký bạn ký tay.</p>`
      : `<h2>Chỉ xem hướng dẫn</h2><p class="small">Tờ phải viết tay: chép y từng ô theo nội dung thật dưới đây.</p><ul class="gl">${guideItems(id, p).filter(x => x.g.pg === SH.pg).map(({g, show, sample}) => `<li><span class="n">${g.n}</span><div><div class="t">${esc(g.vi)}<span>${esc(g.lab)}</span></div><div class="ex ${sample ? 'sample' : ''}">${esc(show)}</div></div></li>`).join('')}</ul>`}</section></div>`;
}
function shDraw(withHandles){
  const c = $('#shc'); if (!c || !SH.img) return null; const id = (location.hash.split('-')[1]), F = P.FORMS[id], d = F.pages[SH.pg], p = curP(id);
  const W = SH.img.width, H = SH.img.height; c.width = W; c.height = H; const x = c.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(SH.img, 0, 0);
  const cn = SH.cn || (SH.cn = [[W * .06, H * .05], [W * .94, H * .05], [W * .94, H * .95], [W * .06, H * .95]]);
  const Hm = homography([[0, 0], [d.w, 0], [d.w, d.h], [0, d.h]], cn);
  if (SH.mode === 'print') (pagesOf(id, p)[SH.pg] || []).forEach(cell => {
    const [cx, cy, cw, ch] = cell.r, o = Hm(cx, cy), ex = Hm(cx + cw, cy), ey = Hm(cx, cy + ch);
    const a = (ex[0] - o[0]) / cw, b = (ex[1] - o[1]) / cw, cc = (ey[0] - o[0]) / ch, dd = (ey[1] - o[1]) / ch;
    x.setTransform(a, b, cc, dd, o[0] - a * cx - cc * cy, o[1] - b * cx - dd * cy); drawCells(x, [cell], 1, '#000000');
  });
  x.setTransform(1, 0, 0, 1, 0, 0);
  if (withHandles){ x.strokeStyle = 'rgba(224,90,43,.9)'; x.lineWidth = Math.max(2, W / 400); x.beginPath(); cn.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.stroke();
    cn.forEach(q => { x.fillStyle = 'rgba(224,90,43,.35)'; x.beginPath(); x.arc(q[0], q[1], Math.max(14, W / 45), 0, 7); x.fill(); x.stroke(); }); }
  return c;
}
async function shLoad(file){
  const url = URL.createObjectURL(file);
  try { const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); SH.img = c; SH.cn = null; } finally { URL.revokeObjectURL(url); }
}
function shWipe(){ if (SH.img){ SH.img.width = 1; SH.img = null; } SH.cn = null; }
async function textOnlyPdf(btn, id, pk){
  const F = P.FORMS[id], p = P.apps(S).find(x => x.k === pk) || P.apps(S)[0], old = btn.textContent; btn.disabled = true; btn.textContent = 'Đang tạo PDF…';
  try { const pdf = await PDFLib.PDFDocument.create(), cells = pagesOf(id, p);
    for (let i = 0; i < F.pages.length; i++){ const d = F.pages[i], page = pdf.addPage([d.w, d.h]); await overlayPng(pdf, page, cells[i] || [], d.w, d.h); }
    download(await pdf.save(), `${F.j}${F.perPerson ? '-' + slug(p) : ''}-chi-phan-chu.pdf`); btn.textContent = 'Đã tải xong'; }
  catch(e){ console.error(e); btn.textContent = 'Lỗi, thử lại'; }
  setTimeout(() => { btn.disabled = false; btn.textContent = old; }, 1800);
}
document.addEventListener('pointerdown', e => { const c = e.target.closest && e.target.closest('#shc'); if (!c || !SH.cn) return; const r = c.getBoundingClientRect(), k = c.width / r.width, px = (e.clientX - r.left) * k, py = (e.clientY - r.top) * k;
  let best = -1, bd = 1e9; SH.cn.forEach((q, i) => { const dd = Math.hypot(q[0] - px, q[1] - py); if (dd < bd){ bd = dd; best = i; } }); if (bd < 60 * k){ SH.drag = best; c.setPointerCapture(e.pointerId); e.preventDefault(); } });
document.addEventListener('pointermove', e => { if (SH.drag < 0) return; const c = $('#shc'); if (!c) return; const r = c.getBoundingClientRect(), k = c.width / r.width; SH.cn[SH.drag] = [Math.max(0, Math.min(c.width, (e.clientX - r.left) * k)), Math.max(0, Math.min(c.height, (e.clientY - r.top) * k))]; shDraw(true); });
document.addEventListener('pointerup', () => { SH.drag = -1; });

/* ---------- Hướng dẫn từng tờ ---------- */
const MATCH = {shinsei:{3:'Thư mời 招へい理由書, thư bảo lãnh (ngày sinh)', 9:'hộ chiếu thật: kiểm tra lại từng chữ', 12:'Thư mời ô 招へい目的', 13:'Lịch trình 滞在予定表 (ngày đến, ngày về)', 15:'Thư mời, thư bảo lãnh (người mời, địa chỉ)', 20:'Thư bảo lãnh 身元保証書'}, shohei:{6:'Tờ khai visa (họ tên)', 7:'Tờ khai visa (ngày sinh)'}, hosho:{3:'Thư mời (người sang)', 4:'Tờ khai visa ô 15'}};
function guideItems(id, p){
  return (P.G[id] || []).map(g => { const v = String(g.v(S, p) || '').trim(), vn = g.vn ? g.vn(S, p) : '';
    return {g, v, vn, show: v || g.ex, sample: !v}; });
}
function vGuide(id){
  const F = P.FORMS[id], p = curP(id), items = guideItems(id, p);
  const list = items.map(({g, show, sample, vn}) => { const mt = !sample && (MATCH[id] || {})[g.n]; return `<li><span class="n">${g.n}</span><div><div class="t">${esc(g.vi)}<span>${esc(g.lab)}</span><em class="stt ${sample ? 'ex' : mt ? 'link' : 'ok'}">${sample ? 'Ví dụ' : mt ? 'Phải trùng' : 'Chép y'}</em></div><p>${esc(g.help)}</p>${mt ? `<small class="from">Trùng với: ${esc(mt)}</small>` : ''}
    <div class="ex ${sample ? 'sample' : ''}"><i>${sample ? 'Ví dụ mẫu:' : 'Ví dụ:'}</i>${esc(show)}</div>${(vn || g.exvi) ? `<div class="exvi">Nghĩa: ${esc(vn || g.exvi)}</div>` : ''}${g.cx ? `<div class="note">${esc(g.cx)}</div>` : ''}</div></li>`; }).join('');
  return hero() + `<section class="card"><div class="crumb">Hướng dẫn</div><h2>Cách điền ${esc(F.t.toLowerCase())} <span class="jp">${esc(F.j)}</span>${F.side === 'vn' ? '<span class="forpar">Người sang điền ở Việt Nam</span>' : ''}</h2>
    <div class="legend"><span><i class="lg ok"></i>Đã có thông tin: chép y</span><span><i class="lg link"></i>Phải trùng với giấy khác</span><span><i class="lg ex"></i>Chưa có: đây là ví dụ, tự ghi của mình</span></div><p class="small">${F.lang === 'en' ? 'Viết chữ IN HOA, không dấu, giống hệt hộ chiếu. ' : ''}Mỗi ô có ví dụ: chép theo, thay bằng thông tin của mình. Ví dụ lấy từ thông tin bạn đã nhập; ô chưa nhập hiện ví dụ mẫu màu nhạt.</p>${personTabs(id, 'h')}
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
    download(await pdf.save(), `huong-dan-${id}${F.perPerson ? '-' + slug(p) : ''}.pdf`); btn.textContent = 'Đã tải xong';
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
    <div class="foot">In từ web "Giấy Tờ Thủ Tục Ở Nhật". Nguồn: 外務省「一次有効の短期滞在」査証申請のための提出書類一覧表 (2025年4月). Chỗ bảng kê không nói, hãy hỏi cơ quan đại diện Nhật.</div></div>`;
  doPrint();
}
function printGuide(id){
  const F = P.FORMS[id], p = curP(id), items = guideItems(id, p);
  $('#printArea').innerHTML = `<div class="pa"><h1>Cách điền ${esc(F.t.toLowerCase())} (${esc(F.j)})</h1><div class="sub">${F.side === 'vn' ? 'Bố mẹ điền ở Việt Nam. ' : ''}${F.lang === 'en' ? 'Viết chữ IN HOA, không dấu, giống hộ chiếu.' : ''}</div>
    ${F.pages.map((d, i) => `<div class="gimg"><img src="${d.img}" alt="">${(P.G[id] || []).filter(g => g.pg === i).map(g => `<span class="badge" style="position:absolute;transform:translate(-50%,-50%);left:${g.at[0] / d.w * 100}%;top:${g.at[1] / d.h * 100}%;width:16pt;height:16pt;border-radius:50%;background:#E05A2B;color:#fff;font-size:8pt;display:grid;place-items:center">${g.n}</span>`).join('')}</div>`).join('')}
    ${items.map(({g, show, sample, vn}) => `<div class="gi"><b>${g.n}. ${esc(g.vi)}</b> <span class="jp">${esc(g.lab)}</span><br>${esc(g.help)}<br><span class="exp" style="${sample ? 'color:#8A93AD' : ''}">${sample ? 'Ví dụ mẫu: ' : ''}${esc(show)}</span>${(vn || g.exvi) ? `<br>Nghĩa: ${esc(vn || g.exvi)}` : ''}</div>`).join('')}
    <div class="foot">Mẫu: 外務省. Hướng dẫn từ web "Giấy Tờ Thủ Tục Ở Nhật".</div></div>`;
  doPrint();
}
function doPrint(){ document.body.classList.add('pr'); setTimeout(() => { print(); }, 120); }
addEventListener('afterprint', () => document.body.classList.remove('pr'));

/* ---------- Điều hướng ---------- */
function render(){
  if (!S || !HV.unlocked) return; sync(); HV.header('hoso');
  const h = location.hash.slice(1) || 'ds', [v, id] = h.split('-');
  let html;
  if (v === 'tt') html = vInfo();
  else if (v === 'thu') html = vLetter();
  else if (v === 'to') html = vForms(false);
  else if (v === 'f' && P.FORMS[id]) html = vTyped(id);
  else if (v === 'h' && P.FORMS[id]) html = vGuide(id);
  else if (v === 'chup' && P.FORMS[id]) html = vShot(id);
  else html = vChecklist();
  if (v !== 'chup') shWipe();
  $('#app').innerHTML = html; paintSheets(); if (v === 'chup') shDraw(true);
}
addEventListener('hashchange', () => { editing = false; render(); scrollTo({top:0}); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.in){ set(t.dataset.in, t.value); paintSheets(); }
  if (t.dataset.letter){ S.letter[t.dataset.letter] = t.value; save(); }
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.shfile != null && t.files[0]){ await shLoad(t.files[0]); t.value = ''; render(); return; }
  if (t.dataset.ck){ S.done[t.dataset.ck] = t.checked; save(); render(); }
  else if (t.dataset.in && (t.type === 'date' || t.tagName === 'SELECT')){ set(t.dataset.in, t.value); render(); }
});
document.addEventListener('click', e => {
  const iv = e.target.closest('[data-inv]');
  if (iv){ const id = +iv.dataset.inv, a = S.invitees || (S.invitees = []), k = a.map(String).indexOf(String(id)); if (k < 0) a.push(id); else a.splice(k, 1); save(); render(); return; }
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
  const sm = e.target.closest('[data-shmode]'); if (sm){ SH.mode = sm.dataset.shmode; render(); return; }
  const sg = e.target.closest('[data-shpg]'); if (sg){ e.preventDefault(); SH.pg = +sg.dataset.shpg; SH.cn = null; render(); return; }
  const sp = e.target.closest('[data-shpdf]'); if (sp){ textOnlyPdf(sp, sp.dataset.shpdf, sp.dataset.p); return; }
  if (e.target.closest('[data-shpng]')){ const c = shDraw(false); if (c) c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'to-giay-da-dien.png'; document.body.appendChild(a); a.click(); a.remove(); shDraw(true); }); return; }
  const d = e.target.closest('[data-dl]'); if (d){ doDownload(d, d.dataset.dl, d.dataset.p); return; }
  const g = e.target.closest('[data-gpdf]'); if (g){ guidePdf(g, g.dataset.gpdf, g.dataset.p); return; }
  const pr = e.target.closest('[data-print]'); if (pr){ pr.dataset.print === 'checklist' ? printChecklist() : printGuide(location.hash.slice(1).split('-')[1]); }
});
function start(){
  const D = HV.data; D.cases.bome = deepFill(P.blank(), D.cases.bome || {}); S = D.cases.bome;
  if (!S.date){ const n = new Date(); S.date = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; }
  render();
}
document.addEventListener('hv-open', start);
document.addEventListener('hv-lock', () => { S = null; $('#app').innerHTML = ''; });
window.HS = {S:() => S, makePdf, render, shot:{SH, draw:shDraw}};
HV.header('hoso'); HV.boot();
})();
