/* Tiến độ làm thủ tục mới. Bước 1 do máy này tự ghi (tt-them). Từ bước 2, Claude ghi vào tien-do.json bằng ../ghi-tien-do.py rồi đăng lên.
   Phần trăm = số bước đã xong chia 6, không ước lượng. */
(() => {
'use strict';
const BUOC = ['Web tìm và tải mẫu đơn', 'Claude nhận việc', 'Đối chiếu trang chính thức', 'Làm câu hỏi và điền đơn', 'Chạy thử và xem lại PDF', 'Đăng lên web'];
const ten = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[（(].*$/, '').replace(/\s+/g, ' ').trim();
let S = [], hong = false;
const may = () => { try { const x = JSON.parse(localStorage.getItem('tt-them')); return Array.isArray(x) ? x : []; } catch(e){ return []; } };
/* gộp yêu cầu trên máy với tiến độ Claude đã ghi: khớp theo mã, không có thì theo tên */
function gop(){
  const con = [...S], dung = f => { const i = con.findIndex(f); return i < 0 ? null : con.splice(i, 1)[0]; }, L = may();
  const cap = L.map(y => dung(s => s.id === y.id)); L.forEach((y, i) => { if (!cap[i]) cap[i] = dung(s => ten(s.ten) === ten(y.ten)); });
  const lam = (y, s) => { const b = {}; ((s && s.buoc) || []).forEach(x => { b[x.n] = x; });
    if (y) b[1] = {n:1, luc:y.luc, ghi:`${y.trang.length} trang chính thức, ${y.file.filter(f => f.co).length} file`}; else if (!b[1]) b[1] = {n:1};
    let n = 1; while (n < 6 && b[n + 1]) n++;
    const jp = (s && s.jp) || ((/[（(]([^a-z]*[\u3040-\u9fff].*)[）)]\s*$/.exec(y ? y.ten : '') || [])[1] || '');
    return {id:y ? y.id : s.id, y, ten:((s && s.ten) || y.ten).replace(jp ? /\s*[（(][^（(]*[\u3040-\u9fff].*[）)]\s*$/ : /$^/, ''), jp, b, n, pt:Math.round(n / 6 * 100), tt:s && s.tt, hoi:n < 6 && s ? s.hoi || '' : '', loai:n === 6 ? 'xong' : n === 1 || (s && s.hoi) ? 'cho' : 'lam'}; };
  const ds = [...L.map((y, i) => lam(y, cap[i])), ...con.map(s => lam(null, s))], tt = {cho:0, lam:1, xong:2};
  return ds.sort((a, b) => tt[a.loai] - tt[b.loai]);
}
/* "2026-12-31T14:20" thành "14:20 hôm nay" hoặc "14:20 ngày 31/12/2026" */
function luc(t){ const m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d:\d\d))?/.exec(t || ''); if (!m) return ''; const n = new Date(), nay = +m[1] === n.getFullYear() && +m[2] === n.getMonth() + 1 && +m[3] === n.getDate(); return (m[4] ? m[4] + ' ' : '') + (nay ? 'hôm nay' : `${m[4] ? 'ngày ' : ''}${m[3]}/${m[2]}/${m[1]}`); }
const thanh = x => `<div class="pth" role="progressbar" aria-label="Tiến độ" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${x.pt}"><i style="width:${x.pt}%"></i></div>`;
function so(){ const a = document.querySelector('.bt a[href="them.html"]'); if (!a) return; const n = gop().filter(x => x.loai !== 'xong').length; a.innerHTML = n ? `Thêm<em aria-hidden="true">${n}</em>` : 'Thêm thủ tục'; if (n) a.setAttribute('aria-label', `Thêm thủ tục, ${n} thủ tục chưa xong`); else a.removeAttribute('aria-label'); }
async function nap(){ try { const r = await fetch('tien-do.json', {cache:'no-cache'}); if (!r.ok) throw 0; const j = await r.json(); S = Array.isArray(j) ? j.filter(x => x && x.id && x.ten) : []; hong = false; } catch(e){ hong = true; } so(); }
window.TienDo = {BUOC, gop, luc, thanh, so, nap, get hong(){ return hong; }};
})();
