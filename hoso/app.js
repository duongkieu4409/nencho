/* Trang chính của Bộ hồ sơ: Các bộ hồ sơ, Người nhà, Kế hoạch, Bảo mật. */
(function(){
'use strict';
const $ = s => document.querySelector(s), esc = HV.esc;
const nm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const D = () => HV.data;
const view = () => (location.hash.slice(1) || 'lib').split('?')[0];
const app = $('#app');

/* ================= CÁC BỘ HỒ SƠ ================= */
let lc = 'Tất cả', ls = 0, lq = '', aiBusy = false, aiErr = '';
/* Hồ sơ AI tìm: lưu không mã hoá vì không có thông tin cá nhân. */
const AIK = 'bhs-ai-dos';
const aiRaw = () => { try { const a = JSON.parse(localStorage.getItem(AIK) || '[]'); return Array.isArray(a) ? a : []; } catch(e){ return []; } };
/* Thư viện chung trên máy chủ (tự tìm mỗi ngày + hồ sơ người dùng dán từ Gemini), giữ bản sao để mở khi mất mạng. */
const TVK = 'bhs-thuvien';
const tvRaw = () => { try { const a = JSON.parse(localStorage.getItem(TVK) || '[]'); return Array.isArray(a) ? a : []; } catch(e){ return []; } };
let tvDone = false;
async function tvLoad(){
  if (tvDone || !window.AITim || !window.AITim.thuVien) return; tvDone = true;
  try { const a = await window.AITim.thuVien(); if (Array.isArray(a)){ localStorage.setItem(TVK, JSON.stringify(a)); if (HV.unlocked && view() === 'lib') render(); } } catch(e){}
}
const ANK = 'bhs-an'; // tên hồ sơ đã xoá (ẩn); chưa có thì ẩn hết hồ sơ mẫu
const anSet = () => { try { const a = JSON.parse(localStorage.getItem(ANK)); if (Array.isArray(a)) return new Set(a); } catch(e){} return new Set(HL.DOS.map(x => nm(x.n))); };
let aiTmp = null; // kết quả AI tìm: chỉ xem, không lưu
if (!localStorage.getItem('bhs-mig1')){ try { localStorage.setItem(AIK, JSON.stringify(aiRaw().filter(y => y && y.tu === 'gemini'))); } catch(e){} localStorage.setItem('bhs-mig1', '1'); }
const ALL = () => {
  const an = anSet(), tmp = aiTmp ? [Object.assign(aiTmp, {tmp:true})] : [];
  const mine = tmp.concat(aiRaw().map(HL.nhan).filter(Boolean).map(x => Object.assign(x, {mine:true}))), have = new Set(HL.DOS.concat(mine).map(x => nm(x.n)));
  return mine.concat(HL.DOS.filter(x => !an.has(nm(x.n))), tvRaw().map(o => HL.nhan(Object.assign({}, o, {ai:true}))).filter(x => x && !have.has(nm(x.n)) && !an.has(nm(x.n))));
};
const aiTag = y => `<span class="aitag${y.tu === 'gemini' ? ' gm' : ''}">${y.tu === 'gemini' ? 'Gemini' : y.tmp ? 'AI tìm · chưa lưu' : 'AI tìm'}</span>`;
function vLib(){
  const DS = ALL(); if (ls >= DS.length) ls = 0;
  const q = nm(lq), L = DS.map((x, i) => [x, i]).filter(([x]) => (lc === 'Tất cả' || x.cat === lc) && (!q || nm(x.n + ' ' + x.jp + ' ' + x.cat).includes(q)));
  if (L.length && !L.some(([, i]) => i === ls)) ls = L[0][1];
  const x = DS[ls];
  const nAn = HL.DOS.filter(y => anSet().has(nm(y.n))).length, unB = nAn ? `<p class="small" style="padding:8px 4px"><button class="linkb" data-act="unhide">Hiện lại ${nAn} hồ sơ mẫu đã xoá</button></p>` : '';
  const aiB = q && !L.length && window.AITim ? `<button class="li new" data-act="aitim"${aiBusy ? ' disabled' : ''}><b>${aiBusy ? 'Đang tìm trên mạng… khoảng 1 phút, đừng đóng trang' : `AI tìm thủ tục "${esc(lq.trim())}" trên mạng`}</b><span></span><small>${aiErr ? esc(aiErr) : 'Chỉ gửi tên thủ tục, không gửi thông tin người nhà.'}</small></button>` : '';
  return `<nav class="sub2" aria-label="Bộ hồ sơ"><a class="on" href="#lib">Các bộ hồ sơ</a><a href="#nha">Người nhà</a><a href="#dan">Dán từ Gemini</a></nav>
  <div class="libs"><div class="nl"><div class="hd"><b>Bạn muốn làm hồ sơ gì?</b></div>
    <input id="lq" class="lq" placeholder="Ví dụ: gia hạn visa, vĩnh trú, đón vợ sang" autocomplete="off" value="${esc(lq)}" aria-label="Tìm hồ sơ">
    <div class="chips2 lcat">${HL.CATS.map(c => `<button data-c2="${esc(c)}" class="${c === lc ? 'on' : ''}">${esc(c)}</button>`).join('')}</div>
    <div>${L.map(([y, i]) => `<button class="li${i === ls ? ' on' : ''}" data-ls="${i}"><b>${esc(y.n)}${y.ai ? ' ' + aiTag(y) : ''}${y.ai && y.st ? ` <span class="aitag warn">${esc(y.st)}</span>` : ''}</b>${y.st && !y.ai ? `<span class="src">${esc(y.st)}</span>` : '<span></span>'}<small>${esc(y.jp)} · ${y.d.length} giấy</small></button>`).join('') || '<p class="small" style="padding:8px">Không thấy hồ sơ khớp.</p>'}
    <button class="li new" data-ls="-1"><b>+ Tự tạo bộ hồ sơ khác${lq ? ` "${esc(lq)}"` : ''}</b><span></span><small>Chưa có hướng dẫn sẵn: bạn tự ghi bước và giấy tờ trong Kế hoạch</small></button>${aiB}${unB}</div></div>
  ${!x ? '<div class="grp"><h2>Chưa có hồ sơ nào</h2><p class="small">Mở tab <a href="#dan">Dán từ Gemini</a>, chép mẫu gửi Gemini kèm video, rồi dán câu trả lời vào để lưu hồ sơ.</p></div></div>' : ''}
${x ? `  <div class="grp">${savedMsg ? `<p class="${savedMsg === 'saved' ? 'ok2' : 'warn2'}" style="margin:0 0 10px">${savedMsg === 'saved' ? 'Đã lưu hồ sơ này. Hồ sơ bạn lưu nằm đầu danh sách, có nhãn Gemini.' : esc(savedMsg)}</p>` : ''}<div class="gh"><h2>${esc(x.n)}</h2>${x.ai ? aiTag(x) : ''}${x.st ? `<span class="${x.ai ? 'aitag warn' : 'src'}">${esc(x.st)}</span>` : ''}</div><p class="gsub">${esc(x.jp)} · ${esc(x.cat)}</p>
    <div class="kv3"><div><small>Nộp ở</small><b>${esc(x.noi)}</b></div><div><small>Thời gian</small><b>${esc(x.tg)}</b></div><div><small>Giấy tờ</small><b>${x.d.length} giấy</b></div></div>
    <h3>Các bước</h3><ol class="stps">${stepsHtml(x.b)}</ol>
    <h3>Giấy tờ cần có</h3>${docsHtml(x.d)}
    ${x.note ? `<p class="warn2" style="margin-top:12px">${esc(x.note)}</p>` : ''}
    ${x.meo && x.meo.length ? `<h3>Mẹo từ video <span class="small">(không chính thức)</span></h3><ul class="meo">${x.meo.map(m => `<li>${m.u ? `<a href="${esc(m.u)}" target="_blank" rel="noopener noreferrer">V${m.v} · ${Math.floor(m.s / 60)}:${String(m.s % 60).padStart(2, '0')}</a>` : `<span class="t">V${m.v} · ${Math.floor(m.s / 60)}:${String(m.s % 60).padStart(2, '0')}</span>`} ${esc(m.m)}${m.khac ? `<br><b class="kh">Trang chính thức: ${esc(m.khac)}. Làm theo trang chính thức.</b>` : ''}</li>`).join('')}</ul>` : ''}
    ${x.src.length ? `<p class="src2">Nguồn: ${x.src.map(s => `<a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.t)}</a>`).join(' · ')}</p>` : ''}
    ${x.ai ? `<p class="small">${x.tu === 'gemini' ? 'Gemini viết từ video' : 'AI tìm'} ngày ${esc(x.ngay || '?')}${x.mine ? '' : x.tmp ? ' · chỉ để xem, không lưu. Muốn lưu thì dùng Dán từ Gemini' : ' · thư viện chung'}. Bấm vào nguồn để đối chiếu trước khi nộp.</p>` : ''}
    <div class="dl">${x.ai && !x.tmp ? `<a class="btn pri" href="#lam?n=${encodeURIComponent(x.n)}">Bắt đầu hồ sơ này</a>` : x.go ? `<a class="btn pri" href="${x.go}">${x.kind === 'visit' ? 'Bắt đầu hồ sơ này' : 'Xem hướng dẫn chi tiết'}</a>` : `<button class="btn pri" data-plan="${ls}">Bắt đầu hồ sơ này</button>`}<button class="btn" data-plan="${ls}">Thêm vào Kế hoạch</button>${x.kind === 'visit' ? '<a class="btn" href="#nha">Chọn người nhà để điền</a>' : ''}<button class="btn" data-act="aidel">${x.tmp ? 'Bỏ kết quả này' : 'Xoá hồ sơ này'}</button></div></div></div>` : ''}`;
}
const T = (t, c = [], o = {}) => ({t, d:o.d || '', g:o.g || '', ok:!!o.ok, open:!!o.o, c});
function addPlanFrom(i){
  const x = ALL()[i], id = Date.now(), gi = Math.max(0, x.b.findIndex(s => /giấy/i.test(s)));
  D().plan.unshift({id, t:x.n, k:x.kind, items:x.b.map((s, j) => T(s, j === gi ? x.d.map(([a, s2]) => T(a, [], {g:s2})) : [], {o:j === gi}))});
  HV.save(); cur = id; location.hash = '#plan';
}

/* ================= NGƯỜI NHÀ ================= */
let pc = null, qi = null, reveal = false, curI = 0, scanMsg = '', scanBusy = '';
const P = () => D().people;
function ensureMe(){ if (!P().some(p => p.me)) P().unshift({id:1, nh:'Tôi', me:1, v:{}}); if (pc == null || !P().some(p => p.id === pc)) pc = (P().find(p => !p.me) || P()[0]).id; }
const per = () => P().find(x => x.id === pc) || P()[0];
function inputFor(Q, v){
  if (Q[5] === 'choice') return `<div class="opts">${Q[6].map(([k, l]) => `<button data-o="${esc(k)}" class="${v === k ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>`;
  if (Q[5] === 'date') return `<input id="qa" type="date" value="${esc(v || '')}" aria-label="${esc(Q[1])}">`;
  return `<input id="qa" autocomplete="off" value="${esc(v || '')}" placeholder="${esc(Q[3])}" aria-label="${esc(Q[1])}"${Q[0] === 'zip' ? ' inputmode="numeric"' : ''}>`;
}
function vPeople(){
  ensureMe(); const p = per(), q = HP.qsOf(p), n = q.filter(x => p.v[x[0]]).length;
  let i = qi ?? q.findIndex(x => !p.v[x[0]] && x[0] !== 'email'); const full = i < 0; if (full) i = 0; curI = i; const Q = q[i];
  const list = P().map(x => { const qq = HP.qsOf(x), k = qq.filter(y => x.v[y[0]]).length;
    return `<button class="ni${x.id === pc ? ' on' : ''}" data-pp="${x.id}"><b>${esc(x.nh)}</b><small>${esc(x.v.ten || 'Chưa có tên')} · ${k}/${qq.length} câu</small><div class="pbar"><i style="width:${k / qq.length * 100}%"></i></div></button>`; }).join('');
  return `<nav class="sub2" aria-label="Bộ hồ sơ"><a href="#lib">Các bộ hồ sơ</a><a class="on" href="#nha">Người nhà</a><a href="#dan">Dán từ Gemini</a></nav>
  <div class="hs"><div class="nl"><div class="hd"><b>Người nhà</b><button class="newn" data-act="addp">+ Thêm người</button></div>${list}
    <div class="lockn"><span>${HV.mode === 'a' ? 'Chế độ A: không lưu, đóng web là mất.' : HV.mode === 'b' ? 'Chế độ B: chỉ cất trong file .hoso của bạn.' : 'Lưu trên máy này, đã mã hoá.'} Không gửi lên mạng. <a href="#bm">Xem bảo mật</a></span></div></div>
  <div class="grp" id="pd"><div class="gh"><h2><span id="pnh" class="ed" contenteditable="${p.me ? 'false' : 'true'}" spellcheck="false">${esc(p.nh)}</span></h2><span class="cnt">${n}/${q.length} câu đã trả lời</span></div>
    <p class="gsub">${p.me ? 'Thông tin của bạn, dùng cho phần người mời, người bảo lãnh.' : 'Bấm vào tên để đổi, ví dụ "Bố vợ", "Chị A".'}</p>
    <div class="dl" style="margin:6px 0 12px">${p.me ? '' : '<label class="btn">Tải ảnh CCCD (đọc mã QR)<input type="file" accept="image/*" data-scan="cccd" hidden></label><label class="btn">Tải ảnh hộ chiếu (đọc 2 dòng mã)<input type="file" accept="image/*" data-scan="mrz" hidden></label>'}
      <button class="btn" data-act="rev">${reveal ? 'Che số giấy tờ' : 'Hiện số giấy tờ'}</button>${p.me ? '' : '<button class="btn" data-act="del">Xoá người này</button>'}</div>
    ${scanBusy ? `<div class="ok2">${esc(scanBusy)}</div>` : ''}${scanMsg ? `<div class="${/không|chưa/i.test(scanMsg) ? 'warn2' : 'ok2'}" style="margin-bottom:10px">${esc(scanMsg)}</div>` : ''}
    ${full && qi == null ? `<div class="pq ok"><b>Đã trả lời đủ ${q.length} câu.</b><small>Bấm vào một dòng bên dưới để sửa.</small></div>` :
    `<div class="pq"><small>Câu ${i + 1}/${q.length}</small><label for="qa">${esc(Q[2])}</label>${inputFor(Q, p.v[Q[0]])}
      ${Q[0] === 'zip' ? '<p class="small" id="zipres"></p>' : ''}
      <div class="qn"><button data-q="prev" ${i ? '' : 'disabled'}>← Trước</button><button data-q="skip">Bỏ qua</button><button data-q="next" class="pri">Lưu, câu tiếp →</button></div></div>`}
    <dl class="ans">${q.map((x, k) => { const v = p.v[x[0]]; return `<div data-k="${k}" class="${k === i && !(full && qi == null) ? 'cur' : ''}"><dt>${esc(x[1])}</dt><dd>${v ? esc(x[4] && !reveal && HV.SET.mask ? HP.mk(HP.lab(x, v)) : HP.lab(x, v)) : '<span class="miss">Chưa trả lời</span>'}</dd></div>`; }).join('')}</dl></div></div>
  ${vFill()}`;
}
function goQ(d){
  const p = per(), q = HP.qsOf(p), inp = $('#qa');
  if (inp){ const v = inp.value.trim(); if (v) p.v[q[curI][0]] = v; else if (d === 'next') delete p.v[q[curI][0]]; }
  if (inp && q[curI][0] === 'zip' && inp.value.trim()){ HP.zipLookup(inp.value).then(ad => { if (ad && !p.v.dcn){ p.v.dcn = ad; HV.save(); render(); } }).catch(() => {}); }
  let ni = d === 'prev' ? curI - 1 : curI + 1;
  if (d === 'next' && qi == null){ const f = q.findIndex((x, k) => k > curI && !p.v[x[0]] && x[0] !== 'email'); ni = f < 0 ? null : f; }
  qi = ni == null || ni >= q.length ? null : Math.max(0, ni); HV.save(); render(); const a = $('#qa'); if (a) a.focus();
}
/* Điền giấy tờ bằng thông tin người nhà */
const FORMS = [['shohei','招へい理由書','Thư mời'],['taizai','滞在予定表','Lịch trình'],['hosho','身元保証書','Bảo lãnh'],['meibo','申請人名簿','Danh sách (từ 2 người)'],['shinsei','査証申請書','Tờ khai visa']];
let fsel = 'shohei';
const fpick = () => { const c = (D().cases.bome = D().cases.bome || {}); c.invitees = (c.invitees || []).filter(id => P().some(p => String(p.id) === String(id) && !p.me)); return c; };
function vFill(){
  const me = P().find(x => x.me), c = fpick(), sel = new Set(c.invitees.map(String)), f = FORMS.find(x => x[0] === fsel);
  const chk = [me, ...P().filter(p => sel.has(String(p.id)))].filter(Boolean).map(p => { const m = HP.missing(fsel, p);
    return m.length ? `<div class="warn2">${esc(p.nh)} còn thiếu ${m.length} câu cho ${f[1]}: ${esc(m.join(', '))}. <a href="#nha" data-go="${p.id}">Trả lời ngay</a></div>` : `<div class="ok2">${esc(p.nh)}: đủ thông tin cho ${f[1]}.</div>`; }).join('');
  return `<div class="grp" style="margin-top:16px"><div class="gh"><h2>Điền giấy tờ bằng thông tin người nhà</h2><span class="cnt">Visa thăm thân · chọn giấy, chọn người</span></div>
    <div class="fstep"><b>1. Giấy tờ</b><div class="opts">${FORMS.map(x => `<button data-f="${x[0]}" class="${x[0] === fsel ? 'on' : ''}">${x[1]}<small>${x[2]}</small></button>`).join('')}</div></div>
    <div class="fstep"><b>2. Người mời</b><div class="opts"><button class="on" disabled>${esc(me ? me.nh : 'Tôi')}<small>${esc((me && me.v.ten) || 'chưa có tên')}</small></button></div></div>
    <div class="fstep"><b>3. Người được mời (chọn một hoặc nhiều người; mỗi lần mời chọn lại)</b><div class="opts">${P().filter(p => !p.me).map(p => `<button data-fp="${p.id}" class="${sel.has(String(p.id)) ? 'on' : ''}">${esc(p.nh)}<small>${esc(p.v.ten || 'chưa có tên')}</small></button>`).join('') || '<span class="small">Chưa có ai. Bấm "+ Thêm người".</span>'}</div></div>
    <div class="fchk">${sel.size ? chk : '<div class="warn2">Chọn ít nhất một người được mời.</div>'}</div>
    <div class="dl" style="margin-top:12px"><a class="btn pri${sel.size ? '' : ' dis'}" href="${sel.size ? `bo-me.html#f-${fsel}` : '#nha'}">Điền và xem trước ${f[1]}</a><a class="btn" href="bo-me.html#ds">Mở checklist hồ sơ</a></div></div>`;
}

/* ================= KẾ HOẠCH ================= */
let cur = null, vw = 'list', dp = '';
const note = () => D().plan.find(n => n.id === cur);
const ixs = p => String(p).split('.').map(Number);
function at(p){ let arr = note().items, x; for (const i of ixs(p)){ x = arr[i]; arr = x.c; } return x; }
function par(p){ const a = ixs(p), l = a.pop(); let arr = note().items; for (const i of a) arr = arr[i].c; return [arr, l]; }
const cnt = xs => xs.reduce((a, x) => { const c = cnt(x.c); return [a[0] + (x.ok ? 1 : 0) + c[0], a[1] + 1 + c[1]]; }, [0, 0]);
function rowH(x, p, lv){ const k = x.c.length;
  return `<div class="node lv${lv}" data-p="${p}"><div class="r2${x.ok ? ' done' : ''}"><span class="grip" aria-label="Giữ để kéo">⋮⋮</span><button class="car${k ? '' : ' em'}" data-tg aria-label="Mở hoặc gập">${k ? (x.open ? '▾' : '▸') : '·'}</button><input type="checkbox" ${x.ok ? 'checked' : ''} aria-label="Xong"><div class="tx" contenteditable="true" spellcheck="false">${esc(x.t)}</div><span class="m3">${x.g ? `<span class="tag">${esc(x.g)}</span>` : ''}${k ? `<span class="cn">${x.c.filter(y => y.ok).length}/${k}</span>` : ''}${x.d ? `<span class="due">${esc(x.d)}</span>` : ''}</span><button class="addc" data-add title="Thêm list con" aria-label="Thêm list con">+</button></div>${k && x.open ? `<div class="kids">${x.c.map((y, i) => rowH(y, p + '.' + i, lv + 1)).join('')}</div>` : ''}</div>`; }
function mmH(x, p){ const k = x.c.length; return `<li><span class="lb${x.ok ? ' done' : ''}"><span contenteditable="true" data-e="${p}" spellcheck="false">${esc(x.t)}</span>${k ? `<button data-o="${p}" title="Mở hoặc gập">${x.open ? '−' : '+' + k}</button>` : ''}<button class="ma" data-a="${p}" title="Thêm nhánh con">＋</button></span>${k && x.open ? `<ul>${x.c.map((y, i) => mmH(y, p + '.' + i)).join('')}</ul>` : ''}</li>`; }
function boardH(n){ return `<div class="bd">${n.items.map((x, i) => { const p = '' + i; return `<div class="col"><div class="ch"><input type="checkbox" data-c="${p}" ${x.ok ? 'checked' : ''} aria-label="Xong"><b contenteditable="true" data-e="${p}">${esc(x.t)}</b>${x.d ? `<span class="due">${esc(x.d)}</span>` : ''}</div>${x.c.map((y, j) => { const q = p + '.' + j; return `<div class="card3${y.ok ? ' done' : ''}"><label><input type="checkbox" data-c="${q}" ${y.ok ? 'checked' : ''}><span contenteditable="true" data-e="${q}">${esc(y.t)}</span></label>${y.c.length ? `<ul>${y.c.map((z, k) => `<li class="${z.ok ? 'done' : ''}"><input type="checkbox" data-c="${q}.${k}" ${z.ok ? 'checked' : ''}><span contenteditable="true" data-e="${q}.${k}">${esc(z.t)}</span>${z.c.length ? `<i>+${z.c.length}</i>` : ''}</li>`).join('')}</ul>` : ''}<button class="a3" data-a="${q}">+ mục con</button></div>`; }).join('')}<button class="addcard" data-a="${p}">+ Thêm thẻ</button></div>`; }).join('')}<button class="addcol" data-a="">+ Thêm cột</button></div>`; }
function timeH(n){ return `<div class="tl">${n.items.map((x, i) => { const p = '' + i, c = x.c.length, dn = x.c.filter(y => y.ok).length; return `<div class="tli${x.ok ? ' done' : ''}"><div class="tdate">${esc(x.d || 'Chưa có hạn')}</div><div class="tdot"></div><div class="tcard"><div class="th"><input type="checkbox" data-c="${p}" ${x.ok ? 'checked' : ''} aria-label="Xong"><b contenteditable="true" data-e="${p}">${esc(x.t)}</b>${x.g ? `<span class="tg3">${esc(x.g)}</span>` : ''}</div><input class="dued" data-d="${p}" value="${esc(x.d)}" placeholder="Hạn (ví dụ 10/5/2027)" aria-label="Hạn">${c ? `<div class="pbar"><i style="width:${dn / c * 100}%"></i></div><div class="tchips">${x.c.map(y => `<span class="${y.ok ? 'done' : ''}">${esc(y.t)}</span>`).join('')}</div>` : ''}<button class="a3" data-in="${p}">Mở bên trong ›</button></div></div>`; }).join('')}</div><button class="a3" data-a="">+ Thêm việc</button>`; }
function stepH(n){ if (dp){ try { at(dp).c; } catch(e){ dp = ''; } } const arr = dp ? at(dp).c : n.items, cr = [['', n.t]]; if (dp){ const a = ixs(dp); for (let k = 1; k <= a.length; k++){ const q = a.slice(0, k).join('.'); cr.push([q, at(q).t]); } }
  return `<div class="crumb">${cr.map(([q, t], k) => k < cr.length - 1 ? `<button data-cr="${q}">${esc(t)}</button><span>›</span>` : `<b>${esc(t)}</b>`).join('')}</div>
  <div class="stp">${arr.map((x, i) => { const p = (dp ? dp + '.' : '') + i, c = x.c.length; return `<div class="srow${x.ok ? ' done' : ''}"><input type="checkbox" data-c="${p}" ${x.ok ? 'checked' : ''} aria-label="Xong"><span class="stx" contenteditable="true" data-e="${p}">${esc(x.t)}</span><span class="due">${esc(x.d || '')}</span><button class="go" data-in="${p}">${c ? x.c.filter(y => y.ok).length + '/' + c + ' ' : ''}›</button></div>`; }).join('')}</div><button class="a3" data-a="${dp}">+ Thêm dòng ở đây</button>`; }
const VW = [['list','Danh sách'],['board','Thẻ'],['time','Dòng thời gian'],['step','Từng bước'],['mm','Sơ đồ']];
const HINT = {list:'Bấm ▸ để mở list bên trong · + thêm list con · Enter thêm dòng, Tab đẩy vào trong · giữ ⋮⋮ để kéo trong cùng tầng', board:'Mỗi việc lớn là một cột, việc con là thẻ. Bấm vào chữ để sửa.', time:'Ghi hạn cho từng việc. Thanh ngang cho biết đã xong bao nhiêu phần bên trong.', step:'Bấm › để đi vào trong, bấm tên ở trên để quay ra. Hợp với điện thoại.', mm:'Bấm vào chữ để sửa · ＋ thêm nhánh con · nút số để mở hoặc gập nhánh'};
function vPlan(){
  const N = D().plan; if (cur == null || !N.some(n => n.id === cur)) cur = N[0] ? N[0].id : null;
  const left = `<div class="nl"><div class="hd"><b>Sự kiện</b><button class="newn" data-act="newn">+ Mới</button></div>${N.map(n => { const c = cnt(n.items); return `<button class="ni${n.id === cur ? ' on' : ''}" data-n="${n.id}"><b>${esc(n.t)}</b><small>${n.items.length} việc · ${c[0]}/${c[1]} mục xong</small></button>`; }).join('') || '<p class="small" style="padding:8px">Chưa có sự kiện nào.</p>'}
    <div class="lockn"><span>Muốn làm thủ tục mới? Hỏi ở <a href="thu-tuc.html">Thủ Tục Ở Nhật</a> rồi bấm "Chuyển sang Kế hoạch", hoặc chọn ở <a href="#lib">Bộ hồ sơ</a>.</span></div></div>`;
  const n = note(); if (!n) return `<div class="notes">${left}<div class="nd"><p class="small">Bấm "+ Mới" để tạo sự kiện, hoặc thêm từ Bộ hồ sơ.</p></div></div>`;
  const body = vw === 'list' ? `<div id="tree">${n.items.map((x, i) => rowH(x, '' + i, 0)).join('')}</div><div class="bar2"><button data-a="">+ Thêm việc</button><button data-act="deln">Xoá sự kiện này</button></div>` : vw === 'board' ? boardH(n) : vw === 'time' ? timeH(n) : vw === 'step' ? stepH(n) :
    `<div class="mm"><div class="root"><span class="lb"><span contenteditable="true" data-e="#">${esc(n.t)}</span><button class="ma" data-a="" title="Thêm nhánh">＋</button></span><ul>${n.items.map((x, i) => mmH(x, '' + i)).join('')}</ul></div></div>`;
  const sug = (HL.SUG[n.k] || []);
  return `<div class="notes">${left}<div class="nd"><div class="gh2"><div class="ttl" contenteditable="true" id="ttl" spellcheck="false">${esc(n.t)}</div></div>
    <div class="vt" style="margin:8px 0 6px">${VW.map(([k, t]) => `<button data-v="${k}" class="${vw === k ? 'on' : ''}">${t}</button>`).join('')}</div><div class="meta2">${HINT[vw]}</div>${body}
    ${sug.length && vw === 'list' ? `<div class="sug"><h3>Gợi ý nên làm thêm</h3><div class="chips2">${sug.map(t => `<button data-s="${esc(t)}">+ ${esc(t)}</button>`).join('')}</div></div>` : ''}</div></div>`;
}
function focusTx(p){ const el = app.querySelector(`.node[data-p="${p}"]>.r2 .tx`) || app.querySelector(`[data-e="${p}"]`); if (el){ el.focus(); document.getSelection().selectAllChildren(el); } }
/* Giữ để kéo trong cùng tầng. Vị trí thả = số anh em (trừ dòng đang kéo) có tâm nằm trên con trỏ, đo lúc bắt đầu kéo. */
let drag = null, timer = null, st = 0;
app.addEventListener('pointerdown', e => {
  if (view() !== 'plan' || vw !== 'list') return; const r = e.target.closest('.r2'); if (!r) return;
  const g = e.target.classList.contains('grip'); if (!g && e.target.closest('input,button,.tx')) return;
  const node = r.parentElement; st = e.clientY;
  timer = setTimeout(() => {
    const sib = [...node.parentElement.children].filter(x => x.classList.contains('node') && x !== node);
    drag = {node, p:node.dataset.p, mids:sib.map(x => { const b = x.firstElementChild.getBoundingClientRect(); return b.top + b.height / 2; }), to:null};
    node.classList.add('lift'); try { node.setPointerCapture(e.pointerId); } catch(_){} if (navigator.vibrate) navigator.vibrate(15);
  }, g ? 120 : 450);
});
app.addEventListener('pointermove', e => {
  if (!drag){ if (timer && Math.abs(e.clientY - st) > 8){ clearTimeout(timer); timer = null; } return; }
  e.preventDefault(); drag.node.style.transform = `translateY(${e.clientY - st}px)`;
  drag.to = drag.mids.filter(m => m < e.clientY).length;
});
const endDrag = () => { clearTimeout(timer); timer = null; if (!drag) return; const [arr, i] = par(drag.p), to = drag.to ?? i; const [m] = arr.splice(i, 1); arr.splice(to, 0, m); drag = null; HV.save(); render(); };
app.addEventListener('pointerup', endDrag); app.addEventListener('pointercancel', endDrag);

/* ================= BẢO MẬT ================= */
function vSec(){
  const m = HV.mode, opt = (k, b, s, em, rc) => `<button data-lv="${k}" class="${m === k ? 'on' : ''}">${rc ? `<span class="rc">${rc}</span>` : ''}<b>${b}</b><small>${s}</small><em>${em}</em></button>`;
  return `<div class="grp"><div class="gh"><h2>Bảo mật</h2><span class="cnt">⚙ Cài đặt › Bảo mật</span></div>
    <p class="gsub">Đang dùng: <b>${m === 'a' ? 'A. Không lưu gì' : m === 'b' ? 'B. Cất trong file của bạn' : 'C. Lưu trên máy, mở bằng Face ID'}</b>${m === 'c' ? (HV.hasPrf() ? ' · có Face ID' : ' · chỉ mật khẩu') : ''}</p>
    <h3>Chọn cách giữ thông tin người nhà</h3><div class="lv3">
      ${opt('a', 'A. Không lưu gì', 'Nhập, điền giấy, in xong là xoá sạch khi đóng web.', 'An toàn nhất. Lần sau phải nhập lại.')}
      ${opt('b', 'B. Cất trong file của bạn', 'Web xuất một file đã mã hoá (.hoso), bạn cất trong app Tệp hoặc iCloud. Lần sau mở file rồi dùng.', 'Trình duyệt không giữ gì. Phải tự giữ file.')}
      ${opt('c', 'C. Lưu trên máy, mở bằng Face ID', 'Dữ liệu mã hoá AES-GCM 256 trên máy. Mở bằng Face ID qua passkey (cần iOS 18 trở lên), kèm mật khẩu dự phòng.', 'Tiện nhất.', 'Đề xuất')}</div>
    ${m === 'c' && !HV.hasPrf() ? '<div class="dl"><button class="btn" data-act="addpk">Thêm mở khoá bằng Face ID</button></div>' : ''}
    <h3>Ai có thể lấy được thông tin của bạn?</h3><div class="risk">
      <div><b>Hacker tấn công web</b><span>Web không có máy chủ, không có kho dữ liệu chung. Thông tin chỉ nằm trên máy bạn, nên tấn công web không lấy được dữ liệu đã lưu.</span><i class="lvl g">Không lấy được</i></div>
      <div><b>Mất điện thoại</b><span>Dữ liệu đã mã hoá. Người nhặt được còn phải qua mã khoá iPhone, rồi Face ID hoặc mật khẩu của bạn.</span><i class="lvl g">Không lấy được</i></div>
      <div><b>Ai đó chép được dữ liệu ra</b><span>Khoá lấy từ Face ID (passkey) hoặc từ mật khẩu dài qua 600.000 vòng PBKDF2. Đoán thử rất chậm, nên web không dùng mã PIN ngắn.</span><i class="lvl g">Rất khó mở</i></div>
      <div><b>Kẻ gian chiếm tài khoản GitHub, sửa code web</b><span>Code xấu có thể đọc thông tin lúc bạn đang mở khoá. Đã chặn bớt: web chỉ chạy code và font của chính nó (CSP), không tải gì từ nơi khác. Nên bật khoá 2 lớp cho GitHub. Chọn A hoặc B thì gần như không còn gì để lấy.</span><i class="lvl y">Ít khả năng</i></div>
      <div><b>Máy nhiễm phần mềm độc hại, hoặc người khác biết mật khẩu</b><span>Không web hay app nào chống được trường hợp này.</span><i class="lvl r">Không bảo vệ được</i></div></div>
    <h3>Cài đặt thêm</h3><div class="sw">
      <label><span><b>Tự khoá sau</b><small>Khi để máy, không dùng web. Chỉ áp dụng cho chế độ B, C.</small></span><select data-set="autolock">${[1, 5, 15].map(n => `<option value="${n}" ${HV.SET.autolock === n ? 'selected' : ''}>${n} phút</option>`).join('')}</select></label>
      <label><span><b>Che số hộ chiếu, số thẻ, ngày sinh</b><small>Hiện dạng C1•••67. Bấm "Hiện số giấy tờ" khi cần xem.</small></span><input type="checkbox" class="tg2" data-set="mask" ${HV.SET.mask ? 'checked' : ''}></label>
      <label><span><b>Nhắc sao lưu sau khi sửa</b><small>Hiện dòng nhắc ở đầu trang khi có thay đổi chưa xuất file.</small></span><input type="checkbox" class="tg2" data-set="remind" ${HV.SET.remind ? 'checked' : ''}></label>
      <label><span><b>Xoá ảnh giấy tờ ngay sau khi đọc</b><small>Luôn bật: web chỉ giữ chữ đọc ra, xoá ảnh CCCD, hộ chiếu khỏi bộ nhớ.</small></span><input type="checkbox" class="tg2" checked disabled></label></div>
    <div class="dl"><button class="btn" data-act-export>Xuất file sao lưu (đã mã hoá)</button><label class="btn">Mở file sao lưu<input type="file" accept=".hoso,application/octet-stream" data-imp hidden></label>${m !== 'a' ? '<button class="btn" data-act="lock">Khoá ngay</button>' : ''}<button class="btn danger" data-act="wipe">Xoá toàn bộ dữ liệu trên máy này</button></div></div>`;
}

/* ================= ĐIỀU HƯỚNG + SỰ KIỆN ================= */
/* ================= DÁN TỪ GEMINI ================= */
let djText = '', djDos = null, djErr = '', djMsg = '', savedMsg = '';
function vDan(){
  const x = djDos, mm = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const pv = x ? `<div class="grp dj"><div class="gh"><span class="djn">3</span><h2>Xem trước rồi lưu</h2>${aiTag(x)}</div>
    <h3 style="margin-top:6px">${esc(x.n)}</h3><p class="gsub">${esc(x.jp)} · ${esc(x.cat)}</p>
    <div class="kv3"><div><small>Nộp ở</small><b>${esc(x.noi)}</b></div><div><small>Thời gian</small><b>${esc(x.tg)}</b></div><div><small>Giấy tờ</small><b>${x.d.length} giấy</b></div></div>
    <h3>Các bước</h3><ol class="stps">${stepsHtml(x.b)}</ol>
    <h3>Giấy tờ cần có</h3>${docsHtml(x.d)}
    <h3>Kiểm tra giấy tờ</h3>${djKiem === 'busy' ? '<p class="small">Đang mở từng link và tìm file mẫu trên trang chính thức…</p>' : djKiem && djKiem !== 'done' ? `<p class="warn2">${esc(djKiem)}</p>` : ''}
    <ul class="kq">${x.d.map(d => { const I = HLam.info(d); return `<li><b>${esc(d[0])}</b> ${I.file ? '<span class="tg okk">File mẫu</span>' : I.page ? '<span class="tg okk">Trang lấy giấy</span>' : I.K && I.K.nolink ? '<span class="tg okk">Giấy có sẵn</span>' : '<span class="tg miss">Chưa có link</span>'} ${I.cd.length || I.bome || I.vb ? '<span class="tg okk">Hướng dẫn viết</span>' : I.lay.length ? '<span class="tg okk">Cách lấy giấy</span>' : '<span class="tg miss">Chưa có hướng dẫn</span>'}</li>`; }).join('')}</ul>
    ${x.d.some(d => HLam.info(d).thieu.length) ? '<p class="small">Lưu xong, mở hồ sơ và bấm "Chép câu hỏi bổ sung" để Gemini tìm phần còn thiếu.</p>' : ''}
    ${x.note ? `<p class="warn2" style="margin-top:12px">${esc(x.note)}</p>` : ''}
    ${x.meo.length ? `<h3>Mẹo từ video <span class="small">(không chính thức)</span></h3><ul class="meo">${x.meo.map(m => `<li>${m.u ? `<a href="${esc(m.u)}" target="_blank" rel="noopener noreferrer">${mm(m.s)}</a>` : `<span class="t">${mm(m.s)}</span>`} ${esc(m.m)}</li>`).join('')}</ul>` : ''}
    ${x.nguon.length ? `<p class="src2">Nguồn: ${x.nguon.map(s => `<a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.t)}</a>`).join(' · ')}</p>` : ''}
    <div class="dl"><button class="btn pri" data-act="djsave">Lưu vào Bộ hồ sơ</button><button class="btn" data-act="djclear">Bỏ</button></div>
    <p class="small">${window.AITim && window.AITim.nguoiDung() ? 'Lưu trên máy này và gửi lên thư viện chung (tài khoản ' + esc(window.AITim.nguoiDung()) + ').' : 'Chưa đăng nhập tài khoản AI tìm: hồ sơ chỉ lưu trên máy này.'}</p></div>`
    : `<div class="grp dj djempty"><div class="gh"><span class="djn">3</span><h2>Xem trước rồi lưu</h2></div><p class="small">Dán câu trả lời của Gemini ở bước 2 rồi bấm "Đọc câu trả lời".</p></div>`;
  return `<nav class="sub2" aria-label="Bộ hồ sơ"><a href="#lib">Các bộ hồ sơ</a><a href="#nha">Người nhà</a><a class="on" href="#dan">Dán từ Gemini</a></nav>
  <div class="djw"><div>
    <div class="grp dj"><div class="gh"><span class="djn">1</span><h2>Chép mẫu, gửi Gemini cùng video</h2></div>
      <pre class="djm">${esc(HG.MAU)}</pre>
      <div class="dl"><button class="btn pri" data-act="djcopy">Chép mẫu</button><a class="btn" href="https://gemini.google.com/app" target="_blank" rel="noopener noreferrer">Mở Gemini ↗</a></div>
      <p class="small">Mẫu dùng chung cho mọi thủ tục. Trong Gemini: dán mẫu, gửi kèm link video (YouTube, TikTok), ảnh hoặc PDF về thủ tục, rồi bấm gửi.</p>${djMsg === 'copy' ? '<p class="ok2">Đã chép mẫu.</p>' : ''}</div>
    <div class="grp dj"><div class="gh"><span class="djn">2</span><h2>Dán câu trả lời của Gemini</h2></div>
      <textarea id="dj" rows="8" placeholder="Dán cả câu trả lời của Gemini vào đây">${esc(djText)}</textarea>
      <div class="dl"><button class="btn pri" data-act="djread">Đọc câu trả lời</button><button class="btn" data-act="djpaste">Dán từ bộ nhớ</button></div>
      ${localStorage.getItem('bhs-bosung') ? `<p class="small">Đang chờ câu trả lời bổ sung cho hồ sơ "${esc(localStorage.getItem('bhs-bosung'))}". Dán câu trả lời bổ sung vào đây, web tự ghép.</p>` : ''}
      ${djErr ? `<p class="warn2">${esc(djErr)}</p>` : x && djBs ? `<p class="ok2">Đã ghép bổ sung cho ${djBs} giấy vào hồ sơ "${esc(x.n)}". Kiểm tra rồi bấm Lưu.</p>` : x ? `<p class="ok2">Đọc được: ${x.b.filter(s => !/^\s*↳/.test(s)).length} bước · ${x.d.length} giấy tờ · ${x.meo.length} mẹo · ${x.nguon.length} nguồn</p>` : ''}
      ${djMsg === 'saved' ? '<p class="ok2">Đã lưu. Mở "Các bộ hồ sơ" để xem.</p>' : djMsg && djMsg !== 'copy' ? `<p class="warn2">${esc(djMsg)}</p>` : ''}</div>
  </div>${pv}</div>`;
}
let djKiem = '', djBs = 0;
function djRead(){
  djText = ($('#dj') || {}).value || djText; djErr = ''; djMsg = ''; djDos = null; djBs = 0;
  try {
    let o; const b = HG.laBoSung(djText);
    if (b){ // câu trả lời bổ sung: ghép vào hồ sơ đã lưu
      const want = localStorage.getItem('bhs-bosung') || '', a = aiRaw(), raw = a.find(y => nm(y.n) === nm(want)) || (a.length === 1 ? a[0] : null);
      if (!raw) throw new Error('Không biết bổ sung cho hồ sơ nào. Mở hồ sơ, bấm "Bắt đầu hồ sơ này" rồi "Chép câu hỏi bổ sung" trước.');
      const g = HG.ghep(raw, b); o = g.raw; djBs = g.n;
    } else o = HG.doc(djText);
    djDos = HL.nhan(o); if (!djDos) throw new Error('Không đọc được hồ sơ, kiểm tra lại câu trả lời.'); djDos.tu = 'gemini'; djDos.raw = o;
  }
  catch(e){ djErr = e.message; }
  render();
  if (djDos && window.AITim && AITim.kiem){ // bước kiểm tra: mở từng link, tìm file mẫu chính thức
    const cur = djDos; djKiem = 'busy'; render();
    HLam.kiemRaw(cur.raw).then(() => { if (djDos !== cur) return; const raw = cur.raw; djDos = HL.nhan(raw); djDos.tu = 'gemini'; djDos.raw = raw; djKiem = 'done'; render(); })
      .catch(e => { djKiem = 'Không kiểm tra được link: ' + (e.message || ''); render(); });
  }
}
const lamX = () => { const n = decodeURIComponent((location.hash.split('?n=')[1] || '')); return n ? ALL().find(y => y.n === n) : null; };
function render(){
  if (!HV.unlocked) return;
  const v = view(); HV.header(v === 'plan' ? 'plan' : 'hoso');
  app.innerHTML = v === 'nha' ? vPeople() : v === 'plan' ? vPlan() : v === 'bm' ? vSec() : v === 'dan' ? vDan() : v === 'lam' && lamX() ? HLam.view(lamX(), D, P) : vLib();
  if (v === 'lam' && lamX()) HLam.auto(lamX(), render);
  if (v === 'lib') tvLoad();
  if (v === 'nha'){ const z = $('#qa'); if (z && per().v && HP.qsOf(per())[curI][0] === 'zip') zipHint(z.value); }
}
async function zipHint(v){ const r = $('#zipres'); if (!r) return; const a = await HP.zipLookup(v).catch(() => ''); r.textContent = a ? 'Địa chỉ: ' + a + ' (web sẽ điền vào câu tiếp)' : ''; }
addEventListener('hashchange', () => { dp = ''; render(); scrollTo(0, 0); });
/* Danh sách giấy chuyển từ tab Thủ Tục Ở Nhật: chỉ có tên thủ tục và tên giấy */
function nhanTT(){
  let l; try { l = JSON.parse(localStorage.getItem('tt-ke-hoach')) || []; } catch(e){ return; }
  if (!Array.isArray(l) || !l.length) return;
  l.forEach((x, i) => { const id = Date.now() + i; D().plan.unshift({id, t:String(x.t), k:'free', items:(x.items || []).map((g, j) => T(String(g.t), (g.c || []).map(c => T(String(c.t), [], {ok:c.ok})), {o:1, d:j ? '' : x.han}))}); cur = id; });
  HV.save(); localStorage.removeItem('tt-ke-hoach');
}
document.addEventListener('hv-open', () => { nhanTT();
  const d = D(); if (d.legacyBome && !d.people.length){ d.people = HP.fromLegacy(d.legacyBome); d.cases.bome = Object.assign({}, d.legacyBome, {invitees:d.people.filter(p => !p.me).map(p => p.id)}); delete d.legacyBome; HV.save(); }
  render();
});
document.addEventListener('aitim-san-sang', () => { if (HV.unlocked && view() === 'lib') render(); });
document.addEventListener('hv-lock', () => { app.innerHTML = ''; });
// bước có ý con "↳ ..." thì gộp vào bước ngay trước
function stepsHtml(b){
  const out = [];
  for (const s of b){ const m = /^\s*↳\s*(.*)$/.exec(s); if (m && out.length) out[out.length - 1].sub.push(m[1]); else out.push({t:s.replace(/^Bước \d+:\s*/, ''), sub:[]}); }
  return out.map(x => { const m = /^\[(Nhật|Việt Nam|Cả hai)\]\s*/.exec(x.t), bn = m ? m[1] : ''; if (m) x.t = x.t.slice(m[0].length);
    return `<li>${bn ? `<span class="ben ${bn === 'Nhật' ? 'jp' : bn === 'Việt Nam' ? 'vn' : 'ca'}">${bn === 'Nhật' ? 'Bên Nhật' : bn === 'Việt Nam' ? 'Bên Việt Nam' : 'Cả hai bên'}</span> ` : ''}${esc(x.t)}${x.sub.length ? `<ul class="sub">${x.sub.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}</li>`; }).join('');
}
// giấy tờ chia theo bên chuẩn bị (người ở Nhật / người ở Việt Nam) nếu hồ sơ có ghi
function docsHtml(d){
  const one = ([a, s, n, , lk, vb]) => `<div><span>${esc(a)}${n ? `<small class="dn">${esc(n)}</small>` : ''}${lk ? `<a class="dlk" href="${esc(lk)}" target="_blank" rel="noopener noreferrer">Mẫu, hướng dẫn ↗</a>` : ''}${vb ? `<details class="vb"><summary>Văn bản mẫu</summary><pre>${esc(vb)}</pre><button class="btn sm" data-cpvb>Chép văn bản</button></details>` : ''}</span>${s ? `<span class="tg3${String(s).startsWith('Web') ? ' w' : ''}">${esc(s)}</span>` : ''}</div>`;
  if (!d.some(x => x[3])) return `<div class="dlist">${docsSorted(d).map(one).join('')}</div>`;
  return [['Nhật', 'Bên Nhật chuẩn bị', 'người mời, người bảo lãnh đang ở Nhật', 'jp'], ['Việt Nam', 'Bên Việt Nam chuẩn bị', 'người được mời ở Việt Nam', 'vn'], ['Cả hai', 'Cả hai bên', '', 'ca'], ['', 'Khác', 'chưa rõ bên nào chuẩn bị', '']]
    .map(([k, t, sub, c]) => { const g = docsSorted(d.filter(x => (x[3] || '') === k)); return g.length ? `<h4 class="bh"><span class="ben ${c}">${t}</span> ${g.length} giấy${sub ? ` <small>· ${sub}</small>` : ''}</h4><div class="dlist">${g.map(one).join('')}</div>` : ''; }).join('');
}
// giấy tờ xếp theo nơi lấy: web điền trước, rồi của bạn, người nhà, cơ quan
const DORD = s => /^Web/.test(s) ? 0 : /^Bạn/.test(s) ? 1 : /Người nhà/.test(s) ? 2 : /区役所|市役所/.test(s) ? 3 : 4;
const docsSorted = d => d.map((x, i) => [x, i]).sort((a, b) => DORD(a[0][1]) - DORD(b[0][1]) || a[1] - b[1]).map(x => x[0]);
let lqT = 0, lqComp = false;
function lqFilter(){
  const t = $('#lq'); if (!t || lqComp) return;
  lq = t.value; const q = nm(lq), f = ALL().findIndex(x => nm(x.n + ' ' + x.jp).includes(q)); if (q && f >= 0) ls = f;
  const had = document.activeElement === t, pos = t.selectionStart; render(); const n = $('#lq');
  if (n && had){ n.focus(); n.setSelectionRange(pos, pos); }
}
app.addEventListener('compositionstart', e => { if (e.target.id === 'lq'){ lqComp = true; clearTimeout(lqT); } });
app.addEventListener('compositionend', e => { if (e.target.id === 'lq'){ lqComp = false; lq = e.target.value; clearTimeout(lqT); lqT = setTimeout(lqFilter, 450); } });
app.addEventListener('focusout', e => { if (e.target.id === 'lq' && !lqComp){ clearTimeout(lqT); lq = e.target.value; } });
app.addEventListener('input', e => {
  const t = e.target;
  if (view() === 'lam' && lamX() && HLam.input(e, lamX(), D, P)) return;
  if (t.id === 'lq'){ lq = t.value; aiErr = '';
    // bộ gõ tiếng Việt (Telex, VNI) đang ghép dấu thì không vẽ lại, chờ gõ xong mới lọc
    clearTimeout(lqT); if (e.isComposing || lqComp) return;
    lqT = setTimeout(lqFilter, 450); return; }
  if (t.id === 'dj'){ djText = t.value; return; }
  if (t.id === 'pnh'){ per().nh = t.textContent.trim() || 'Không tên'; HV.save(); return; }
  if (t.id === 'qa' && HP.qsOf(per())[curI][0] === 'zip') zipHint(t.value);
  if (view() === 'plan'){ const n = note(), ep = t.dataset.e; if (!n) return;
    if (ep != null){ if (ep === '#') n.t = t.textContent; else at(ep).t = t.textContent; }
    else if (t.id === 'ttl') n.t = t.textContent; else if (t.classList.contains('tx')) at(t.closest('.node').dataset.p).t = t.textContent;
    else if (t.dataset.d != null) at(t.dataset.d).d = t.value;
    HV.save(); }
});
app.addEventListener('change', async e => {
  const t = e.target;
  if (view() === 'lam' && t.dataset && t.dataset.tk){ render(); return; }
  if (t.type === 'checkbox' && view() === 'plan'){ const p = t.dataset.c ?? t.closest('.node')?.dataset.p; if (p == null) return; at(p).ok = t.checked; HV.save(); render(); return; }
  if (t.dataset.set){ HV.SET[t.dataset.set] = t.type === 'checkbox' ? t.checked : +t.value; HV.saveSet(); HV.resetIdle(); HV.banner(); return; }
  if (t.dataset.imp != null && t.files[0]){ const pw = prompt('Mật khẩu của file sao lưu:'); if (!pw) return; try { await HV.importFile(t.files[0], pw); render(); } catch(err){ alert('Không mở được: sai mật khẩu hoặc file hỏng.'); } return; }
  if (t.dataset.scan && t.files[0]){ const p = per(), file = t.files[0]; t.value = '';
    scanBusy = t.dataset.scan === 'cccd' ? 'Đang đọc mã QR trên máy…' : 'Đang đọc 2 dòng mã cuối hộ chiếu trên máy (lần đầu tải bộ đọc chữ khoảng 6 MB)…'; scanMsg = ''; render();
    try {
      if (t.dataset.scan === 'cccd'){ const o = await HP.readCCCD(file); Object.assign(p.v, o); scanMsg = `Đã đọc mã QR trên CCCD: điền ${Object.keys(o).length} câu (họ tên, số CCCD, ngày sinh, giới tính, địa chỉ). Ảnh đã xoá. Kiểm tra lại từng dòng.`; }
      else { const {out, bad} = await HP.readMRZ(file); Object.assign(p.v, out); scanMsg = `Đã đọc 2 dòng mã cuối hộ chiếu: điền ${Object.keys(out).length} câu. Ảnh đã xoá.` + (bad.length ? ` Chưa chắc phần ${bad.join(', ')} (số kiểm tra không khớp): hãy gõ tay.` : ''); }
      HV.save();
    } catch(err){ scanMsg = t.dataset.scan === 'cccd' ? 'Không đọc được mã QR. Chụp rõ, thẳng, đủ sáng mặt trước CCCD (có mã QR góc trên bên phải), hoặc gõ tay.' : 'Không đọc được 2 dòng mã. Chụp thẳng trang thông tin hộ chiếu, đủ sáng, thấy rõ 2 dòng chữ có dấu <<<, hoặc gõ tay.'; }
    scanBusy = ''; render(); }
});
app.addEventListener('keydown', e => {
  const t = e.target;
  if (t.id === 'qa' && e.key === 'Enter'){ e.preventDefault(); goQ('next'); return; }
  if (t.id === 'pnh' && e.key === 'Enter'){ e.preventDefault(); t.blur(); render(); return; }
  if (view() !== 'plan') return;
  if (t.dataset.e != null && e.key === 'Enter'){ e.preventDefault(); t.blur(); return; }
  if (!t.classList.contains('tx')) return; const p = t.closest('.node').dataset.p, [arr, i] = par(p);
  if (e.key === 'Enter'){ e.preventDefault(); arr.splice(i + 1, 0, T('')); HV.save(); render(); const a = ixs(p); a[a.length - 1]++; focusTx(a.join('.')); }
  else if (e.key === 'Tab' && !e.shiftKey && i > 0){ e.preventDefault(); const [m] = arr.splice(i, 1), prev = arr[i - 1]; prev.c.push(m); prev.open = true; HV.save(); render(); const a = ixs(p); a[a.length - 1] = i - 1; a.push(prev.c.length - 1); focusTx(a.join('.')); }
  else if (e.key === 'Tab' && e.shiftKey){ const a = ixs(p); if (a.length < 2) return; e.preventDefault(); const [m] = arr.splice(i, 1), [parr, pi] = par(a.slice(0, -1).join('.')); parr.splice(pi + 1, 0, m); HV.save(); render(); focusTx(a.slice(0, -2).concat(pi + 1).join('.')); }
  else if (e.key === 'Backspace' && !t.textContent && !at(p).c.length){ e.preventDefault(); arr.splice(i, 1); HV.save(); render(); }
});
app.addEventListener('focusout', e => { if (e.target.id === 'pnh') render(); });
app.addEventListener('click', async e => {
  const cp = e.target.closest('[data-cpvb]'); if (cp){ const t = cp.previousElementSibling.textContent; try { await navigator.clipboard.writeText(t); cp.textContent = 'Đã chép'; } catch(err){ getSelection().selectAllChildren(cp.previousElementSibling); cp.textContent = 'Bấm Cmd/Ctrl+C để chép'; } return; }
  const t = e.target, v = view();
  if (v === 'lam' && lamX() && await HLam.click(e, lamX(), D, P, render)) return;
  const a = t.closest('[data-act]'), act = a && a.dataset.act;
  if (act === 'lock'){ HV.lock(); return; }
  if (act === 'wipe'){ if (confirm('Xoá toàn bộ thông tin người nhà và kế hoạch trên máy này? Không lấy lại được.') && confirm('Xác nhận lần nữa: xoá hết?')) HV.wipe(); return; }
  if (act === 'addpk'){ try { await HV.addPasskey(); render(); } catch(err){ alert('Chưa thêm được Face ID: máy hoặc trình duyệt chưa hỗ trợ, hoặc đã huỷ.'); } return; }
  if (v === 'dan'){
    if (act === 'djcopy'){ try { await navigator.clipboard.writeText(HG.MAU); djMsg = 'copy'; } catch(err){ const p = $('.djm'); const r = document.createRange(); r.selectNodeContents(p); getSelection().removeAllRanges(); getSelection().addRange(r); djMsg = ''; alert('Máy chưa cho chép tự động: đã bôi đen mẫu, hãy bấm Sao chép.'); return; } render(); return; }
    if (act === 'djpaste'){ try { djText = await navigator.clipboard.readText(); } catch(err){ alert('Máy chưa cho đọc bộ nhớ: hãy bấm giữ vào ô rồi chọn Dán.'); return; } djRead(); return; }
    if (act === 'djread'){ djRead(); return; }
    if (act === 'djclear'){ djText = ''; djDos = null; djErr = ''; djMsg = ''; render(); return; }
    if (act === 'djsave' && djDos){ const o = djDos.raw;
      const a = aiRaw().filter(y => nm(y.n) !== nm(o.n)); a.unshift(o); localStorage.setItem(AIK, JSON.stringify(a));
      djMsg = 'saved';
      if (window.AITim && window.AITim.nguoiDung()) try { await window.AITim.them(o); tvDone = false; } catch(err){ djMsg = 'Đã lưu trên máy, nhưng chưa gửi được lên thư viện chung: ' + err.message; }
      localStorage.removeItem('bhs-bosung'); djDos = null; djText = ''; djKiem = ''; djBs = 0; lq = ''; lc = 'Tất cả'; ls = 0; savedMsg = djMsg; djMsg = ''; location.hash = '#lam?n=' + encodeURIComponent(o.n); return; }
  }
  if (v === 'lib'){
    if (act === 'aitim' && window.AITim && !aiBusy){ const q0 = lq.trim(); aiBusy = true; aiErr = ''; render();
      try { const o = HL.nhan(Object.assign({}, await window.AITim.tim(q0), {ai:true})); if (!o) throw new Error('Kết quả AI không đúng định dạng, thử lại sau.');
        aiTmp = o; lq = ''; lc = 'Tất cả'; ls = 0; }
      catch(err){ aiErr = (err && err.message) || 'Không tìm được, thử lại sau.'; }
      aiBusy = false; render(); return; }
    if (act === 'aidel'){ const x = ALL()[ls]; if (!x) return;
      if (x.tmp){ aiTmp = null; ls = 0; render(); return; }
      if (!confirm('Xoá hồ sơ "' + x.n + '"?')) return;
      if (x.mine) localStorage.setItem(AIK, JSON.stringify(aiRaw().filter(y => nm(y.n) !== nm(x.n))));
      else { const an = anSet(); an.add(nm(x.n)); localStorage.setItem(ANK, JSON.stringify([...an])); }
      if (x.ai && window.AITim && window.AITim.nguoiDung()) try { await window.AITim.xoa(x.n); } catch(err){}
      ls = 0; savedMsg = ''; render(); return; }
    if (act === 'unhide'){ localStorage.setItem(ANK, '[]'); render(); return; }
    const c = t.closest('[data-c2]'); if (c){ savedMsg = ''; lc = c.dataset.c2; render(); return; }
    const l = t.closest('[data-ls]'); if (l){ savedMsg = ''; const i = +l.dataset.ls; if (i < 0){ const id = Date.now(); D().plan.unshift({id, t:lq.trim() || 'Bộ hồ sơ mới', k:'free', items:[T('Bước 1', [T('Giấy tờ cần có')], {o:1})]}); HV.save(); cur = id; location.hash = '#plan'; return; } ls = i; render(); return; }
    const pl = t.closest('[data-plan]'); if (pl){ addPlanFrom(+pl.dataset.plan); return; }
  }
  if (v === 'nha'){
    if (act === 'addp'){ const id = Date.now(); P().push({id, nh:'Người mới', v:{}}); pc = id; qi = null; HV.save(); render(); const n = $('#pnh'); if (n){ n.focus(); document.getSelection().selectAllChildren(n); } return; }
    if (act === 'rev'){ reveal = !reveal; render(); return; }
    if (act === 'del'){ const p = per(); if (confirm('Xoá ' + p.nh + ' và toàn bộ thông tin của người này?')){ D().people = P().filter(x => x !== p); pc = null; HV.save(); render(); } return; }
    const pp = t.closest('[data-pp]'); if (pp){ pc = +pp.dataset.pp; qi = null; scanMsg = ''; render(); return; }
    const q = t.closest('[data-q]'); if (q){ goQ(q.dataset.q); return; }
    const o = t.closest('[data-o]'); if (o){ const p = per(), key = HP.qsOf(p)[curI][0]; p.v[key] = o.dataset.o; if (key === 'qh' && HP.SEXREL[o.dataset.o] && !p.v.gt) p.v.gt = HP.SEXREL[o.dataset.o]; goQ('next'); return; }
    const k = t.closest('[data-k]'); if (k){ qi = +k.dataset.k; render(); const f = $('#qa'); if (f) f.focus(); return; }
    const f = t.closest('[data-f]'); if (f){ fsel = f.dataset.f; render(); return; }
    const fp = t.closest('[data-fp]'); if (fp){ const c = fpick(), id = String(fp.dataset.fp), s = c.invitees.map(String), j = s.indexOf(id); if (j < 0) c.invitees.push(+id); else c.invitees.splice(j, 1); HV.save(); render(); return; }
    const g = t.closest('[data-go]'); if (g){ e.preventDefault(); pc = +g.dataset.go; qi = null; render(); $('#pd').scrollIntoView({behavior:'smooth'}); return; }
    if (t.closest('.btn.dis')){ e.preventDefault(); return; }
  }
  if (v === 'bm'){ const lv = t.closest('[data-lv]'); if (lv){ const m = lv.dataset.lv; if (m === HV.mode) return;
      const msg = {a:'Chuyển sang A: xoá dữ liệu đã lưu trên máy, chỉ giữ đến khi đóng web. Tiếp tục?', b:'Chuyển sang B: web tải về file .hoso đã mã hoá, rồi xoá dữ liệu trên máy. Tiếp tục?', c:'Chuyển sang C: lưu trên máy, đã mã hoá. Cần đặt mật khẩu dự phòng. Tiếp tục?'}[m];
      if (!confirm(msg)) return;
      try { let pw = ''; if (m !== 'a'){ pw = prompt('Mật khẩu (câu dài, ít nhất 4 từ):') || ''; if (!HV.pwOk(pw)) { alert('Mật khẩu cần ít nhất 4 từ và 16 ký tự.'); return; } }
        const r = await HV.setMode(m, pw); if (r) alert(r); render(); } catch(err){ alert('Chưa đổi được chế độ.'); }
      return; } }
  if (v === 'plan'){
    if (act === 'newn'){ const id = Date.now(); D().plan.unshift({id, t:'Sự kiện mới', k:'free', items:[T('Việc đầu tiên')]}); cur = id; HV.save(); render(); const tt = $('#ttl'); if (tt){ tt.focus(); document.getSelection().selectAllChildren(tt); } return; }
    if (act === 'deln'){ const n = note(); if (n && confirm('Xoá sự kiện "' + n.t + '"?')){ D().plan = D().plan.filter(x => x !== n); cur = null; HV.save(); render(); } return; }
    const nn = t.closest('[data-n]'); if (nn){ cur = +nn.dataset.n; render(); return; }
    if (t.dataset.v){ vw = t.dataset.v; if (vw !== 'step') dp = ''; render(); return; }
    const n = note(); if (!n) return;
    const g = t.closest('[data-o],[data-a],[data-in],[data-cr],[data-s]');
    if (g && !g.closest('.node')){ const d = g.dataset;
      if (d.s != null){ n.items.push(T(d.s)); HV.save(); render(); return; }
      if (d.o != null){ const x = at(d.o); x.open = !x.open; }
      else if (d.a != null){ const arr = d.a === '' ? n.items : at(d.a).c; if (d.a !== '') at(d.a).open = true; arr.push(T('Mục mới')); HV.save(); render(); focusTx((d.a === '' ? '' : d.a + '.') + (arr.length - 1)); return; }
      else if (d.in != null){ dp = d.in; vw = 'step'; } else if (d.cr != null) dp = d.cr;
      HV.save(); render(); return; }
    const node = t.closest('.node');
    if (t.closest('[data-tg]') && node){ const x = at(node.dataset.p); if (x.c.length){ x.open = !x.open; HV.save(); render(); } }
    else if (t.closest('[data-add]') && node){ const p = node.dataset.p, x = at(p); x.c.push(T('Mục mới')); x.open = true; HV.save(); render(); focusTx(p + '.' + (x.c.length - 1)); }
    else if (g && g.dataset.a != null && node){ /* nút + Thêm việc trong list */ }
  }
});

HV.header(view() === 'plan' ? 'plan' : 'hoso');
HV.boot();
})();
