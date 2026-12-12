/* Dán từ Gemini: mẫu kết quả cố định để người dùng nhờ Gemini điền (từ video, trang web),
   rồi đọc câu trả lời dán vào thành một bộ hồ sơ. Không gửi gì lên mạng. */
(function(){
'use strict';
const CATS = ['Visa, lưu trú', 'Gia đình', 'Nhà ở, xe', 'Thuế, tiền'];

const MAU = `Hãy xem video / đọc tài liệu tôi gửi về một thủ tục hành chính ở Nhật Bản, rồi trả lời DUY NHẤT một khối JSON đúng mẫu dưới đây. Không viết gì ngoài khối JSON.

{
  "ten": "tên thủ tục bằng tiếng Việt, ngắn",
  "ten_nhat": "tên tiếng Nhật chính thức của thủ tục",
  "nhom": "một trong: ${CATS.join(' | ')}",
  "noi_nop": "nộp ở đâu",
  "thoi_gian": "thời hạn phải nộp hoặc thời gian xét duyệt",
  "cac_buoc": [
    { "ben": "Nhật | Việt Nam | Cả hai", "buoc": "tên bước ngắn", "chi_tiet": ["làm gì, ở đâu", "mang gì", "mất bao lâu, tốn bao nhiêu"] }
  ],
  "giay_to": [
    { "ben": "Nhật | Việt Nam", "ten": "tên giấy tờ ngắn, ví dụ 住民票", "lay_o": "nơi lấy cụ thể, ví dụ 区役所, Công ty, Ngân hàng, Web điền, Tự chuẩn bị, UBND xã", "ghi_chu": "bản gốc hay bản sao, có cần dịch", "cach_lay": ["xin ở đâu (tên cơ quan, quầy)", "mang gì", "lệ phí, mất bao lâu"], "link": "link tải mẫu (ưu tiên file PDF/Excel/Word) hoặc trang hướng dẫn chính thức", "van_ban": "nội dung mẫu nếu là giấy phải tự viết, không thì để trống",
      "cach_dien": [ { "o": "tên ô trên tờ (giữ tiếng Nhật)", "ghi": "ghi gì vào ô này, bằng tiếng gì", "khoa": "khoá trong thong_tin nếu ô này lấy từ đó, không thì để trống" } ] }
  ],
  "thong_tin": [
    { "khoa": "moi_ten", "nhan": "Họ tên người mời", "ben": "Nhật", "vi_du": "NGUYEN VAN A" }
  ],
  "luu_y": "1-2 câu về điều quan trọng nhất hoặc hay bị sai",
  "meo": [
    { "meo": "mẹo thực tế hoặc lỗi hay bị trả hồ sơ", "phut": "3:20" }
  ],
  "video": "link video tôi gửi (nếu có)",
  "nguon": [
    { "ten": "tên trang chính thức", "link": "https://..." }
  ]
}

Quy tắc:
- Viết tiếng Việt đơn giản, câu ngắn. Tên giấy tờ, tên tờ khai giữ nguyên tiếng Nhật.
- "ben" cho biết ai làm: "Nhật" = người đang ở Nhật (người mời, người bảo lãnh) làm; "Việt Nam" = người ở Việt Nam (người được mời) làm; "Cả hai" nếu cả hai cùng làm. Ghi cho MỌI bước và MỌI giấy tờ.
- "cac_buoc" theo đúng thứ tự trong video, đủ hết các bước, mỗi bước có chi tiết cụ thể.
- "giay_to" liệt kê ĐỦ giấy tờ của mọi bên (ví dụ người mời và người được mời). Tên để ngắn, cách xin và cách điền ghi vào "ghi_chu".
- "link": hãy TỰ TÌM TRÊN MẠNG link chính thức để tải mẫu hoặc xem hướng dẫn của từng giấy tờ (trang mofa.go.jp, moj.go.jp, isa.go.jp, trang 区役所/市役所, vn.emb-japan.go.jp, trang đại lý nhận hồ sơ...). Chỉ ghi link bạn chắc chắn có thật và đúng giấy đó; không tìm được thì để "".
- "van_ban": với giấy phải tự viết (招へい理由書, 滞在予定表, thư giải trình, thư mời...), viết sẵn bản mẫu đầy đủ bằng đúng ngôn ngữ phải nộp (thường là tiếng Nhật), theo trường hợp trong video. Chỗ người dùng phải tự điền viết {khoa} theo quy tắc "thong_tin" bên dưới; chỗ không có khoá thì ghi 〇〇. Xuống dòng như văn bản thật. Giấy xin ở cơ quan (住民票, 課税証明書...) thì để "".
- "thong_tin": liệt kê MỌI thông tin cá nhân người dùng phải điền vào các tờ (họ tên, ngày sinh, địa chỉ, số hộ chiếu, ngày đến, ngày về...), mỗi thông tin một lần. Dùng đúng các khoá chuẩn sau nếu hợp, web sẽ tự điền từ dữ liệu người dùng đã lưu:
  người ở Nhật (người mời, người bảo lãnh, người làm thủ tục): moi_ten, moi_gioi_tinh, moi_ngay_sinh, moi_ma_buu_dien, moi_dia_chi_nhat, moi_dia_chi_latin, moi_dien_thoai, moi_tu_cach, moi_nghe, moi_cong_ty
  người ở Việt Nam (người được mời): duoc_ten, duoc_gioi_tinh, duoc_ngay_sinh, duoc_noi_sinh, duoc_quan_he, duoc_nghe, duoc_ho_chieu, duoc_han_ho_chieu, duoc_dia_chi, duoc_dien_thoai
  chuyến đi: ngay_den, ngay_ve, so_ngay, muc_dich, noi_o
  Thông tin khác thì tự đặt khoá chữ thường không dấu, nối bằng dấu gạch dưới.
- "cach_lay": với MỖI giấy, ghi các bước để có được giấy đó (giấy do cơ quan cấp: xin ở đâu, mang gì, lệ phí; giấy tự viết: tải mẫu ở đâu).
- "cach_dien": với MỖI tờ phải điền, liệt kê từng ô theo thứ tự trên tờ: tên ô, ghi gì, ví dụ. Ô nào lấy từ "thong_tin" thì ghi "khoa" tương ứng.
- Trong "van_ban", chỗ cần điền viết {khoa} theo khoá trong "thong_tin" (ví dụ {moi_ten}, {duoc_ten}, {ngay_den}), để web tự điền.
- "phut" là phút:giây trong video nơi nói mẹo đó.
- "nguon" chỉ ghi link trang chính thức (có thể tự tìm thêm trên mạng) (go.jp, lg.jp, đại sứ quán) mà video hoặc tài liệu nhắc tới; không có thì để [].
- Điều gì video không nói thì để "" hoặc [], không tự đoán con số, lệ phí, thời hạn.
- Nếu tên người dùng gọi không phải tên chính thức (ví dụ "visa chăm cháu"), câu đầu của "luu_y" nói rõ ở Nhật gọi là gì.`;

const S = (v, n = 300) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : (typeof v === 'number' ? String(v) : '');
const url = u => { try { const x = new URL(String(u).trim()); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch(e){ return ''; } };
const ben = v => { const s = String(v || '').toLowerCase(); return /cả|ca hai|both/.test(s) ? 'Cả hai' : /việt|viet|vn/.test(s) ? 'Việt Nam' : /nhật|nhat|jp/.test(s) ? 'Nhật' : ''; };
const khoa = v => String(v || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 40);
const lay = v => (Array.isArray(v) ? v : v ? [v] : []).map(t => S(t, 250)).filter(Boolean).slice(0, 10);
const sec = p => { const m = /(?:(\d+):)?(\d+):(\d{1,2})|(\d+)/.exec(String(p || '')); if (!m) return 0; return m[4] ? +m[4] : (+m[1] || 0) * 3600 + +m[2] * 60 + +m[3]; };

/* Lấy khối JSON trong câu trả lời: bỏ ```json, dấu nháy cong, dấu phẩy thừa. */
function layJson(text){
  let t = String(text || '').replace(/```(?:json)?/gi, '').replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  const a = t.indexOf('{'), z = t.lastIndexOf('}');
  if (a < 0 || z < a) throw new Error('Không thấy khối JSON. Hãy chép cả câu trả lời của Gemini, có dấu { ở đầu và } ở cuối.');
  t = t.slice(a, z + 1);
  try { return JSON.parse(t); } catch(e){}
  try { return JSON.parse(t.replace(/,\s*([}\]])/g, '$1')); }
  catch(e){ throw new Error('Câu trả lời bị thiếu hoặc lỗi dấu (JSON hỏng). Nhờ Gemini "trả lại đúng khối JSON" rồi dán lại.'); }
}

/* Đổi câu trả lời theo mẫu thành bộ hồ sơ của web. Trả {dos, thieu:[...]} */
function doc(text){
  const o = layJson(text), thieu = [];
  const n = S(o.ten, 120) || S(o.n, 120); if (!n) thieu.push('ten');
  const b = [];
  for (const x of (Array.isArray(o.cac_buoc) ? o.cac_buoc : []).slice(0, 15)){
    if (typeof x === 'string'){ if (S(x)) b.push(S(x)); continue; }
    const t = S(x && (x.buoc || x.ten), 120); if (!t) continue; const bn = ben(x.ben); b.push((bn ? '[' + bn + '] ' : '') + t);
    for (const c of (Array.isArray(x.chi_tiet) ? x.chi_tiet : [x.chi_tiet]).slice(0, 6)) if (S(c)) b.push('↳ ' + S(c));
  }
  if (!b.length) thieu.push('cac_buoc');
  const d = (Array.isArray(o.giay_to) ? o.giay_to : []).slice(0, 40).map(x => typeof x === 'string' ? [S(x, 120), 'Kiểm tra lại', ''] :
    [S(x && x.ten, 120), /^nơi khác$/i.test(S(x && x.lay_o)) ? '' : S(x && x.lay_o, 40), S(x && x.ghi_chu, 250), ben(x && x.ben), url(x && x.link), typeof (x && x.van_ban) === 'string' ? x.van_ban.replace(/\r/g, '').trim().slice(0, 3000) : '',
    (Array.isArray(x && x.cach_dien) ? x.cach_dien : []).slice(0, 40).map(c => c && [S(c.o, 80), S(c.ghi, 250), khoa(c.khoa)]).filter(c => c && c[0]), '', lay(x && x.cach_lay)]).filter(x => x[0]);
  if (!d.length) thieu.push('giay_to');
  if (thieu.length) throw new Error('Câu trả lời thiếu mục: ' + thieu.join(', ') + '. Nhờ Gemini điền đủ rồi dán lại.');
  const vid = url(o.video);
  const meo = (Array.isArray(o.meo) ? o.meo : []).slice(0, 12).map(x => {
    const m = typeof x === 'string' ? S(x) : S(x && x.meo), s = sec(x && x.phut);
    return m && {m, khac:'', v:1, s, u: vid && /youtu/.test(vid) ? vid + (vid.includes('?') ? '&' : '?') + 't=' + s + 's' : vid};
  }).filter(Boolean);
  const nguon = (Array.isArray(o.nguon) ? o.nguon : []).map(x => x && {t:S(x.ten || x.t, 120) || 'Nguồn', u:url(x.link || x.u)}).filter(x => x && x.u).slice(0, 8);
  if (vid) nguon.push({t:'Video đã gửi cho Gemini (không chính thức)', u:vid});
  const ngay = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
  return {n, jp:S(o.ten_nhat, 120), cat:window.HL && HL.nhom ? HL.nhom(S(o.nhom, 40), S(o.ten) + ' ' + S(o.ten_nhat)) : (CATS.includes(o.nhom) ? o.nhom : 'Visa, lưu trú'), noi:S(o.noi_nop) || 'Kiểm tra lại với nơi nộp', tg:S(o.thoi_gian) || 'Kiểm tra lại với nơi nộp',
    b, d, tt:(Array.isArray(o.thong_tin) ? o.thong_tin : []).slice(0, 60).map(x => x && {k:khoa(x.khoa), l:S(x.nhan, 80), b:ben(x.ben), v:S(x.vi_du, 80)}).filter(x => x && x.k && x.l),
    note:S(o.luu_y, 600), meo, nguon, ai:true, tu:'gemini', ngay};
}
/* Câu trả lời bổ sung: {"bo_sung": true, "giay_to": [...]} → ghép vào hồ sơ đã lưu (dạng thô) theo tên giấy */
const nmz = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]/g, '');
function laBoSung(text){ let o; try { o = layJson(text); } catch(e){ return null; } return o && (o.bo_sung || (!o.ten && Array.isArray(o.giay_to))) ? o : null; }
function ghep(raw, o){
  const r = JSON.parse(JSON.stringify(raw)), d = r.d || (r.d = []); let n = 0;
  for (const g of (Array.isArray(o.giay_to) ? o.giay_to : [])){
    const k = nmz(g && g.ten); if (!k) continue;
    let i = d.findIndex(x => nmz(x[0]) === k); if (i < 0) i = d.findIndex(x => nmz(x[0]).includes(k) || k.includes(nmz(x[0])));
    if (i < 0){ d.push([S(g.ten, 120), S(g.lay_o, 40), S(g.ghi_chu, 250), ben(g.ben), '', '', [], '', []]); i = d.length - 1; }
    const x = d[i]; while (x.length < 9) x.push(x.length === 6 || x.length === 8 ? [] : '');
    if (url(g.link)){ x[4] = url(g.link); x[7] = ''; }
    if (typeof g.van_ban === 'string' && g.van_ban.trim()) x[5] = g.van_ban.replace(/\r/g, '').trim().slice(0, 3000);
    const cd = (Array.isArray(g.cach_dien) ? g.cach_dien : []).map(c => c && [S(c.o, 80), S(c.ghi, 250), khoa(c.khoa)]).filter(c => c && c[0]); if (cd.length) x[6] = cd;
    const cl = lay(g.cach_lay); if (cl.length) x[8] = cl;
    if (g.ghi_chu) x[2] = S(g.ghi_chu, 250); if (ben(g.ben)) x[3] = ben(g.ben);
    n++;
  }
  (Array.isArray(o.thong_tin) ? o.thong_tin : []).forEach(t => { const k = khoa(t && t.khoa); if (k && !(r.tt || (r.tt = [])).some(y => y.k === k)) r.tt.push({k, l:S(t.nhan, 80) || k, b:ben(t.ben), v:S(t.vi_du, 80)}); });
  r.kiem = ''; return {raw:r, n};
}
window.HG = {MAU, doc, laBoSung, ghep};
})();
