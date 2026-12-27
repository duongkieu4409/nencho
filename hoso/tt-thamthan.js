/* Thủ tục "Đón bố mẹ sang chăm cháu" (visa ngắn hạn thăm thân, 短期滞在・親族訪問) cho tab Thủ Tục Ở Nhật.
   Vị trí ô trên giấy lấy từ bo-me.js (HS_PROC), giống tab Đón bố mẹ. Chỉ đọc don3-v để điền giúp, không bao giờ ghi vào đó.
   Nguồn: trang 外務省, Đại sứ quán Nhật tại Hà Nội, Tổng lãnh sự quán Nhật tại TP.HCM, xem 19/12/2026. */
(() => {
'use strict';
const HS = window.HS_PROC, {DOC, nm, hom, ngayVN, FJ, goi} = window.TT;
const NG = {
  me:{nh:'Mẹ', rel:'m', sex:'女', cu:'me'}, bo:{nh:'Bố', rel:'f', sex:'男'}, mevo:{nh:'Mẹ vợ (mẹ chồng)', rel:'mil', sex:'女', cu:'mevo'}, bovo:{nh:'Bố vợ (bố chồng)', rel:'fil', sex:'男'},
  chivo:{nh:'Chị của vợ (chồng)', rel:'sil', sex:'女', cu:'chivo'}, ace:{nh:'Anh, chị, em ruột', rel:'sib', sex:''},
};
const NHOM = {me:['me'], bo:['bo'], bome:['bo', 'me'], mevo:['mevo'], bovo:['bovo'], bomevo:['bovo', 'mevo'], mevochi:['mevo', 'chivo'], chivo:['chivo'], ace:['ace']};
const AI = [['me', 'Mẹ tôi', /^me( toi| de| ruot|)$/], ['bo', 'Bố tôi', /^(bo|ba)( toi| de| ruot|)$/], ['mevochi', 'Mẹ vợ và chị của vợ', /me (vo|chong).*chi/], ['bomevo', 'Bố mẹ vợ (chồng)', /(bo|ba) me (vo|chong)|(bo|ba) (vo|chong) (va|voi|,)? ?me|me (vo|chong) (va|voi|,)? ?(bo|ba)/],
  ['mevo', 'Mẹ vợ (mẹ chồng)', /me (vo|chong)/], ['bovo', 'Bố vợ (bố chồng)', /(bo|ba) (vo|chong)/], ['chivo', 'Chị của vợ (chồng)', /chi.*(vo|chong)/], ['bome', 'Bố và mẹ tôi', /(bo|ba).*me|me.*(bo|ba)|ong ba/], ['ace', 'Anh, chị hoặc em ruột', /anh|chi|em/]];
const CQ = {
  hanoi:{ten:'Đại sứ quán Nhật tại Hà Nội', xet:'Ít nhất 6 ngày làm việc, có thể lâu hơn nếu cơ quan hỏi thêm', trang:'https://www.vn.emb-japan.go.jp/itpr_ja/JP_SVisaFAM.html', daily:'https://www.vn.emb-japan.go.jp/itpr_ja/JP_VisaAGCY.html', phi:'https://www.vn.emb-japan.go.jp/itpr_ja/JP_VisaFee.html', cu:'bac'},
  hcm:{ten:'Tổng lãnh sự quán Nhật tại TP.HCM', xet:'Ít nhất 5 ngày làm việc, có thể lâu hơn nếu cơ quan hỏi thêm', trang:'https://www.hcmcgj.vn.emb-japan.go.jp/itpr_ja/shinzoku_homon_mokuteki_de_tanki_taizai_sasho.html', daily:'https://www.hcmcgj.vn.emb-japan.go.jp/visa/RegisteredOutsourcingOffices.pdf', phi:'https://www.hcmcgj.vn.emb-japan.go.jp/visa/R8_Visa_Fee.pdf', cu:'nam'},
  danang:{ten:'Tổng lãnh sự quán Nhật tại Đà Nẵng', xet:'Hỏi đại lý khi nộp', trang:'https://www.danang.vn.emb-japan.go.jp/', daily:'https://www.danang.vn.emb-japan.go.jp/', phi:'https://www.danang.vn.emb-japan.go.jp/'},
};
const MOFA = 'https://www.mofa.go.jp/mofaj/files/', MAU = {shohei:MOFA + '000472928.pdf', taizai:MOFA + '000472934.pdf', hosho:MOFA + '000472926.pdf', meibo:MOFA + '000472930.pdf', shinsei:MOFA + '000124525.pdf'};
/* biết bạn là nam hay nữ thì gọi đúng bên vợ hay bên chồng */
const goiTen = (t, gt) => !gt ? t : / vợ \(/.test(t) ? t.replace(/ vợ \(.*/, gt === '女' ? ' chồng' : ' vợ') : t;
const ngui = a => (NHOM[a.ai] || []).map(k => Object.assign({k}, NG[k], {nh:goiTen(NG[k].nh, a.gt)}));
const lam = x => ['office', 'worker', 'self'].includes(x);
const link = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`;

/* ---------- Đọc thêm vài kiểu câu trả lời ---------- */
DOC.buudien = t => { const v = String(t).normalize('NFKC').replace(/\D/g, ''); return v.length === 7 ? {v:v.slice(0, 3) + '-' + v.slice(3)} : {loi:'Mã bưu điện ở Nhật có 7 số, ví dụ 160-0004.'}; };
DOC.cccd = t => { const v = String(t).replace(/\D/g, ''); return v.length === 12 || v.length === 9 ? {v} : {loi:'Số căn cước có 12 số (chứng minh cũ có 9 số). Bạn xem lại nhé.'}; };
DOC.dtvn = t => { const v = String(t).normalize('NFKC').replace(/[^\d+]/g, ''), m = /^(?:\+84|84|0)(\d{9,10})$/.exec(v); return m ? {v:'+84 ' + m[1].replace(/^(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3').replace(/^(\d{2})(\d{4})(\d{4})$/, '$1 $2 $3')} : {loi:'Số điện thoại Việt Nam chưa đúng, ví dụ 0912 345 678.'}; };
DOC.email = t => /^\S+@\S+\.\S+$/.test(String(t).trim()) ? {v:String(t).trim()} : {loi:'Email này chưa đúng, ví dụ ten@gmail.com.'};
DOC.bay = t => ({v:String(t).normalize('NFKC').toUpperCase().replace(/\s+/g, '')});

/* ---------- Thông tin đã nhập ở tab Đón bố mẹ (chỉ đọc) ---------- */
const cu = () => { try { return JSON.parse(localStorage.getItem('don3-v')) || {}; } catch(e){ return {}; } };
const TOI = {ten:'toi_ten', gt:'toi_gt', sinh:'toi_sinh', zip:'toi_zip', dc:'toi_dcn', dcen:'toi_dce', dt:'toi_dt', nghenhat:'toi_nghe', ctnhat:'toi_ct', tc:'toi_tc', be_tt:'be_tt', be_ngay:'be_ngay', be_thu:'be_thu'};
const CHUYEN = ['den', 've', 'sb', 'hang', 'bay_di', 'bay_ve'];
const NOI = ['ten', 'gt', 'sinh', 'noisinh', 'nghe', 'hn', 'cccd', 'hc', 'hccap', 'hchan', 'hcnoi', 'hccq', 'dc', 'dt', 'email', 'sang', 'tienan', 'ctten', 'ctdt', 'ctdc'];
function layCu(a){
  const V = cu(), o = {}, g = (k, f) => { const v = V[f]; if (typeof v === 'string' ? v.trim() : v && v.length) o[k] = typeof v === 'string' ? v.trim() : v; };
  Object.entries(TOI).forEach(([k, f]) => g(k, f)); g('ly_do', 'ly_do');
  const b = (CQ[a.noi] || {}).cu; if (b) CHUYEN.forEach(k => g(k, b + '_' + k));
  ngui(a).forEach((p, i) => { if (p.cu) NOI.forEach(f => g(`n${i + 1}_${f}`, p.cu + '_' + f)); });
  return o;
}

/* ---------- Câu hỏi ---------- */
const coNhat = v => /[\u3040-\u30ff\u4e00-\u9fff]/.test(v);
const SEX = [['女', 'Nữ', /^nu|gai/], ['男', 'Nam', /^nam|trai/]];
const daQua = v => v >= hom() ? 'Ngày này phải trước hôm nay. Bạn xem lại nhé.' : '', chuaToi = v => v < hom() ? 'Ngày này đã qua. Bạn xem lại năm nhé.' : '';
const hoi = [
  {id:'ai', boqua:false, nhan:'Ai sang', hoi:'Bạn muốn đón ai sang?', chon:AI, xoa:['don3'], giup:'Người ở hai miền khác nhau nộp ở hai nơi, nên làm mỗi nơi một cuộc chat.'},
  {id:'noi', boqua:false, nhan:'Nơi ở Việt Nam', hoi:'Người sang đang ở vùng nào của Việt Nam?', xoa:['don3'], chon:[['hanoi', 'Hà Tĩnh trở ra Bắc', /bac|ha noi|ha tinh|nghe an|thanh hoa|hai phong|nam dinh/], ['danang', 'Quảng Trị đến Gia Lai', /da nang|quang|hue|gia lai|mien trung/], ['hcm', 'Đắk Lắk trở vào Nam', /nam|sai gon|hcm|ho chi minh|dak lak|can tho/]], nhac:v => `Hồ sơ nộp ở <b>${CQ[v].ten}</b>, qua đại lý ủy thác.`},
  {id:'tra', boqua:false, nhan:'Ai trả chi phí', hoi:'Ai trả tiền ở, tiền về cho chuyến đi?', chon:[['toi', 'Tôi trả', /^toi|minh|nhat/], ['ho', 'Người sang tự trả', /tu tra|nguoi sang|bo me|viet nam/]], giup:'Bạn trả thì cần thêm thư bảo lãnh, giấy thu nhập và phiếu cư trú của bạn.'},
  {id:'don3', nhe:1, boqua:false, nhan:'Lấy từ tab Đón bố mẹ', khi:a => a.ai && a.noi && Object.keys(layCu(a)).length > 0, hoi:'Tab Đón bố mẹ trên máy này đã có thông tin bạn nhập. Dùng luôn cho cuộc chat này nhé?', giup:'Web chỉ đọc để chép sang, thông tin ở tab Đón bố mẹ giữ nguyên.', chon:[['co', 'Dùng luôn', /dung|duoc|ok|co|uh|yes/], ['khong', 'Nhập mới', /khong|moi|nhap/]],
    sau:(v, s) => { if (v !== 'co') return; const o = layCu(s.a); Object.keys(o).forEach(k => { if (!(k in s.a)){ s.a[k] = o[k]; s.tu[k] = 1; } }); s.co = []; }, nhac:v => v === 'co' ? 'Đã chép sang. Tôi chỉ hỏi tiếp những mục còn thiếu.' : ''},
  {id:'be_tt', boqua:false, nhan:'Bé đã sinh chưa', hoi:'Em bé đã sinh chưa?', chon:[['due', 'Chưa sinh', /chua|sap|bau/], ['born', 'Đã sinh', /roi|da/]]},
  {id:'be_ngay', kieu:'ngay', nhan:'Ngày sinh của bé', hoi:a => a.be_tt === 'born' ? 'Bé sinh ngày nào?' : 'Ngày dự sinh là ngày nào?', vd:'10/3/2027', xem:(v, a) => a.be_tt === 'born' ? (v > hom() ? 'Bé đã sinh thì ngày phải từ hôm nay trở về trước.' : '') : a.be_tt === 'due' ? chuaToi(v) : ''},
  {id:'be_thu', nhan:'Bé là con thứ mấy', hoi:'Bé là con thứ mấy?', chon:[['1', 'Con đầu', /dau|^1$|nhat/], ['2', 'Con thứ hai', /hai|^2$/], ['3', 'Con thứ ba', /ba|^3$/]]},
  {id:'ly_do', boqua:false, kieu:'nhieu', nhan:'Lý do mời', hoi:'Vì sao cần người sang giúp? Bấm các ý đúng rồi bấm Xong.', giup:'Web ghép các ý này thành đoạn tiếng Nhật trong thư mời.', chon:HS.REASONS.map(r => [r[0], r[1], {work:/di lam/, health:/nghi|hoi phuc|suc khoe/, norel:/nguoi than|mot minh/, kids:/con nho|con lon/, first:/lan dau|kinh nghiem/}[r[0]]])},
  {id:'den', kieu:'ngay', nhan:'Ngày đến Nhật', hoi:'Dự định đến Nhật ngày nào?', vd:'1/3/2027', xoa:['ve'], xem:chuaToi, nhac:v => `Hồ sơ nên nộp trong khoảng 3 tháng trước ngày ${ngayVN(v)}.`},
  {id:'ve', kieu:'ngay', nhan:'Ngày về Việt Nam', hoi:'Ngày về Việt Nam?', vd:'28/5/2027', giup:'Visa này cho ở tối đa 90 ngày, tính cả ngày đến và ngày về.', xem:(v, a) => { if (!a.den) return chuaToi(v); const n = HS.days(a.den, v); return v <= a.den ? 'Ngày về phải sau ngày đến.' : n > 90 ? `Từ ngày đến tới ngày này là ${n} ngày, quá mức 90 ngày. Bạn chọn ngày sớm hơn nhé.` : ''; }},
  {id:'sb', boqua:false, nhan:'Sân bay đến', hoi:'Đến sân bay nào?', chon:HS.PORTS.map(x => [x[0], x[2] + ' · ' + x[1], new RegExp(nm(x[0]) + '|' + nm(x[2].replace(/.*\(|\)/g, '')))])},
  {id:'hang', kieu:'latin', nhan:'Hãng bay', hoi:'Bay hãng nào?', goiy:['VIETNAM AIRLINES', 'VIETJET AIR', 'ANA', 'JAPAN AIRLINES'], giup:'Chưa chắc thì bấm Bỏ qua. Đừng mua vé trước khi có visa.'},
  {id:'bay_di', kieu:'bay', nhan:'Chuyến bay đi', hoi:'Số chuyến bay sang Nhật?', vd:'VN310'},
  {id:'bay_ve', kieu:'bay', nhan:'Chuyến bay về', hoi:'Số chuyến bay về?', vd:'VN311'},
  {id:'ten', chung:true, boqua:false, nhan:'Họ tên của bạn', kieu:'ten', hoi:'Giờ đến thông tin của bạn. Họ tên bạn như trên thẻ cư trú?', vd:'Nguyễn Văn A', nhac:v => `Tôi sẽ ghi <b>${v}</b> vào mọi giấy có ô họ tên của bạn.`},
  {id:'gt', chung:true, nhan:'Giới tính của bạn', hoi:'Bạn là nam hay nữ?', giup:'Để ghi đúng quan hệ: con trai, con gái, con rể hay con dâu.', chon:[SEX[1], SEX[0]]},
  {id:'sinh', chung:true, nhan:'Ngày sinh của bạn', kieu:'ngay', hoi:'Ngày sinh của bạn?', vd:'12/5/1993', xem:daQua},
  {id:'zip', chung:true, kieu:'buudien', nhan:'Mã bưu điện', hoi:'Mã bưu điện nhà bạn ở Nhật?', vd:'160-0004'},
  {id:'dc', chung:true, nhan:'Địa chỉ ở Nhật', hoi:'Địa chỉ ở Nhật, như trên thẻ cư trú?', giup:'Chép đúng chữ Nhật trên thẻ, gồm cả số phòng.', vd:'東京都新宿区四谷1-6-1 101号', nhac:v => coNhat(v) ? '' : 'Địa chỉ này chưa có chữ Nhật. Bạn bấm Sửa để ghi giống thẻ cư trú nhé.'},
  {id:'dcen', chung:true, kieu:'latin', nhan:'Địa chỉ chữ Latin', hoi:'Vẫn địa chỉ đó, viết bằng chữ Latin?', giup:'Dùng cho tờ khai visa tiếng Anh.', vd:'1-6-1-101 YOTSUYA, SHINJUKU-KU, TOKYO'},
  {id:'dt', chung:true, nhan:'Điện thoại của bạn', kieu:'dt', hoi:'Số điện thoại của bạn ở Nhật?', vd:'090-1234-5678'},
  {id:'nghenhat', chung:true, nhan:'Nghề của bạn', hoi:'Bạn làm nghề gì?', chon:HS.INV_JOBS.map(j => [j[0], j[1], {kaishain:/cong ty|van phong|cong nhan/, kaigo:/kaigo|dieu duong|ho ly/, eng:/ky su/, self:/kinh doanh|chu/, part:/ban thoi gian|lam them|baito/, house:/noi tro|o nha/}[j[0]]])},
  {id:'ctnhat', chung:true, nhan:'Tên công ty của bạn', khi:a => a.nghenhat && a.nghenhat !== 'house', hoi:'Tên công ty bạn bằng tiếng Nhật?', vd:'株式会社さくら'},
  {id:'tc', chung:true, nhan:'Tư cách lưu trú', hoi:'Bạn đang có visa gì?', chon:HS.STATUS.map(x => [x[0], {gijinkoku:'Kỹ sư, nhân văn, quốc tế (技人国)', kaigo:'Điều dưỡng (介護)', tokutei:'Kỹ năng đặc định số 1 (特定技能1号)', eiju:'Vĩnh trú (永住者)', teiju:'Định trú (定住者)', haigu:'Vợ, chồng hoặc con người Nhật', kazoku:'Gia đình (家族滞在)'}[x[0]] || x[1], {gijinkoku:/ky su|nhan van|技/, kaigo:/dieu duong|kaigo|介/, tokutei:/dac dinh|tokutei|特定/, eiju:/vinh tru|永/, teiju:/dinh tru|定住/, haigu:/nguoi nhat|配偶/, kazoku:/gia dinh|家族/}[x[0]]])},
];
[1, 2].forEach(n => {
  const p = a => ngui(a)[n - 1], ai = a => (p(a) || {nh:''}).nh.toLowerCase(), i = n - 1;
  const q = (id, nhan, cau, x = {}) => { const k = x.khi; hoi.push(Object.assign({}, x, {id:`n${n}_${id}`, nhan:a => `${(p(a) || {nh:''}).nh}: ${nhan}`, hoi:a => cau.replace('@', ai(a)), khi:a => !!p(a) && (!k || k(a))})); };
  const la = a => lam(a[`n${n}_nghe`]);
  q('ten', 'họ tên', i ? 'Đến người thứ hai. Họ tên của @ như trên hộ chiếu?' : 'Giờ đến người sang. Họ tên của @ như trên hộ chiếu?', {kieu:'ten', boqua:false, vd:'Nguyễn Thị B'});
  q('gt', 'giới tính', 'Người này là nam hay nữ?', {chon:SEX, khi:a => !p(a).sex});
  q('sinh', 'ngày sinh', 'Ngày sinh của @?', {kieu:'ngay', vd:'2/4/1965', xem:daQua});
  q('noisinh', 'nơi sinh', 'Nơi sinh của @ ghi trên hộ chiếu?', {kieu:'latin', vd:'HA NOI'});
  q('nghe', 'nghề nghiệp', 'Công việc hiện nay của @?', {chon:HS.APP_JOBS.map(j => [j[0], j[1], {retired:/huu/, farmer:/nong/, house:/noi tro/, self:/kinh doanh|buon ban/, office:/van phong|nhan vien/, worker:/cong nhan/, none:/khong/}[j[0]]])});
  q('ctten', 'nơi làm việc', 'Tên nơi làm việc của @?', {kieu:'latin', khi:la, vd:'CONG TY TNHH ABC'});
  q('ctdt', 'điện thoại nơi làm', 'Số điện thoại nơi làm việc đó?', {kieu:'dtvn', khi:la, vd:'028 1234 5678'});
  q('ctdc', 'địa chỉ nơi làm', 'Địa chỉ nơi làm việc đó?', {kieu:'latin', khi:la, vd:'SO 1 LE LOI, QUAN 1, TP HO CHI MINH'});
  q('hn', 'hôn nhân', 'Tình trạng hôn nhân của @?', {chon:[['m', 'Đã kết hôn', /^(da )?ket hon|co (vo|chong)/], ['w', 'Goá', /goa/], ['d', 'Ly hôn', /ly hon/], ['s', 'Độc thân', /doc than|chua/]]});
  q('cccd', 'số căn cước', 'Số căn cước của @?', {kieu:'cccd', vd:'036165001234'});
  q('hc', 'số hộ chiếu', 'Số hộ chiếu của @?', {kieu:'hochieu', vd:'C1234567', giup:'Chưa có hộ chiếu thì bấm Bỏ qua, có rồi quay lại điền.'});
  q('hccap', 'ngày cấp hộ chiếu', 'Hộ chiếu cấp ngày nào?', {kieu:'ngay', vd:'5/6/2024', xem:v => v > hom() ? daQua(v) : ''});
  q('hchan', 'hạn hộ chiếu', 'Hộ chiếu hết hạn ngày nào?', {kieu:'ngay', vd:'5/6/2034', xem:(v, a) => a.ve && v <= a.ve ? `Hộ chiếu hết hạn trước ngày về (${ngayVN(a.ve)}). Phải đổi hộ chiếu trước, hoặc bạn xem lại ngày.` : chuaToi(v)});
  q('hcnoi', 'nơi cấp hộ chiếu', 'Nơi cấp hộ chiếu?', {kieu:'latin', goiy:['CUC QUAN LY XUAT NHAP CANH'], giup:'Chép giống trang thông tin của hộ chiếu.'});
  q('hccq', 'cơ quan cấp', 'Cơ quan cấp hộ chiếu, viết bằng tiếng Anh?', {kieu:'latin', goiy:['IMMIGRATION DEPARTMENT']});
  q('dc', 'địa chỉ ở Việt Nam', 'Địa chỉ của @ ở Việt Nam?', {kieu:'latin', vd:'Số 12 Trần Hưng Đạo, Hà Nội'});
  q('dt', 'điện thoại', 'Số điện thoại di động của @?', {kieu:'dtvn', vd:'0912 345 678'});
  q('email', 'email', 'Email của @? Không có thì bấm Bỏ qua.', {kieu:'email', nhe:1});
  q('sang', 'lần sang Nhật trước', 'Đã từng sang Nhật chưa?', {kieu:'latin', khac:1, chon:[['NONE', 'Chưa từng', /^chua|khong/]], giup:'Từng sang rồi thì ghi ngày đến và ngày về lần gần nhất, ví dụ 01/03/2025 - 20/05/2025.'});
  q('tienan', 'tiền án', 'Người này từng bị kết án, trục xuất hoặc từ chối nhập cảnh ở nước nào chưa?', {chon:[['no', 'Chưa từng', /^chua|khong/], ['yes', 'Có', /^co|roi|tung/]], nhac:v => v === 'yes' ? 'Phần này trên tờ khai web để trống. Bạn tự đánh dấu đúng câu và ghi giải thích bằng tiếng Anh, vì khai sai sẽ bị từ chối.' : ''});
});

hoi[0].xoa = ['don3', ...hoi.filter(q => /^n\d_/.test(q.id)).map(q => q.id)]; // đổi người thì bỏ thông tin người cũ

/* ---------- Đổi câu trả lời thành dữ liệu cho bo-me.js ---------- */
const s_ = v => typeof v === 'string' ? v : '';
function ho(a){
  const S = HS.blank(), g = k => s_(a[k]);
  Object.assign(S, {kan:a.noi || 'hanoi', pay:a.tra === 'ho' ? 'self' : 'me', date:'', apply:'', reasons:Array.isArray(a.ly_do) ? a.ly_do : [], daily:a.noi === 'hanoi', child:{state:g('be_tt') || 'due', date:g('be_ngay'), order:g('be_thu') || '1'},
    trip:{arr:g('den'), dep:g('ve'), port:g('sb'), air:g('hang'), fin:g('bay_di'), fout:g('bay_ve')}});
  S.inv = {name:g('ten'), sex:g('gt'), birth:g('sinh'), zip:g('zip'), addrJp:g('dc'), addrEn:g('dcen'), tel:g('dt'), job:g('nghenhat'), company:a.nghenhat === 'house' ? '' : g('ctnhat'), status:g('tc')};
  S._apps = ngui(a).map((p, i) => { const f = k => g(`n${i + 1}_${k}`), l = lam(f('nghe')); return {k:p.k, nh:p.nh, rel:p.rel, sex:p.sex || f('gt') || '女', name:f('ten'), birth:f('sinh'), pob:f('noisinh'), job:f('nghe'), cccd:f('cccd'), passNo:f('hc'), passIssue:f('hccap'), passExp:f('hchan'), passPlace:f('hcnoi'), passAuth:f('hccq'), addrVn:f('dc'), mobile:f('dt'), tel:'', email:f('email'), prev:f('sang'), mar:f('hn'), crime:f('tienan'), empName:l ? f('ctten') : '', empTel:l ? f('ctdt') : '', empAddr:l ? f('ctdc') : ''}; });
  return S;
}

/* ---------- Vẽ chữ lên giấy và tạo PDF (cùng cách với tab Đón bố mẹ) ---------- */
const ROWS = 17, VAO = 'forms/';
function trang(id, S, p){
  const F = HS.FORMS[id];
  if (id === 'taizai'){
    const rows = HS.schedule(S), dau = HS.cellsTaizai(Object.assign({}, S, {trip:Object.assign({}, S.trip, {arr:'', dep:''})})), out = [];
    for (let i = 0; i < Math.max(1, rows.length); i += ROWS) out.push({img:F.pages[0].img, w:F.pages[0].w, h:F.pages[0].h, cells:dau.concat(rows.slice(i, i + ROWS).flatMap((row, r) => row.map((t, j) => ({r:[HS.COLX[j], HS.ROW0 + r * HS.ROWH + 1, 120, HS.ROWH - 2], t}))))});
    return out;
  }
  const cs = F.cells(S, p); return F.pages.map((pg, i) => ({img:pg.img, w:pg.w, h:pg.h, cells:cs[i] || []}));
}
function ve(ctx, cells, k){
  ctx.fillStyle = '#000'; ctx.strokeStyle = '#000'; ctx.textBaseline = 'alphabetic';
  cells.forEach(c => {
    const [x, y, w, h] = c.r.map(n => n * k);
    if (c.o){ ctx.lineWidth = 1.2 * k; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.stroke(); return; }
    const t = String(c.t == null ? '' : c.t).trim(); if (!t) return;
    const so = /^[\d,.]+$/.test(t) && w < 60 * k; let fs = Math.min(11 * k, h * .9), l;
    for (;;){ ctx.font = `500 ${fs}px ${FJ}`; l = goi(ctx, t, w - 4 * k); if (l.length * fs * 1.15 <= h + .5 || fs <= 4 * k) break; fs -= .25 * k; }
    const top = y + Math.max(0, (h - l.length * fs * 1.15) / 2) + fs * .9;
    l.forEach((d, i) => { const r = ctx.measureText(d).width; ctx.fillText(d, so ? x + w - 2 * k - r : t === '✓' ? x + (w - r) / 2 : x + 2 * k, top + i * fs * 1.15); });
  });
}
const kho = {};
const nap = async u => { if (!kho[u]){ const r = await fetch(u); if (!r.ok) throw new Error('Không tải được ' + u); kho[u] = await r.arrayBuffer(); } return kho[u]; };
async function chong(pdf, page, w, h, f){ const k = 3, c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); f(c.getContext('2d'), k); page.drawImage(await pdf.embedPng(c.toDataURL('image/png')), {x:0, y:0, width:w, height:h}); }
/* 別紙: thư mời dài quá ô thì in thêm trang này */
function vePhu(x, k, L){
  x.fillStyle = '#fff'; x.fillRect(0, 0, 596 * k, 842 * k); x.fillStyle = '#000'; let y = 70 * k; x.font = `700 ${16 * k}px ${FJ}`; x.fillText('別紙（招へい理由書）', 57 * k, y); y += 30 * k;
  [['1　招へい目的', L.purpose], ['2　招へい経緯', L.keii], ['3　申請人との関係', L.rel]].forEach(([h, t]) => { x.font = `700 ${11 * k}px ${FJ}`; x.fillText(h, 57 * k, y); y += 18 * k; x.font = `400 ${10.5 * k}px ${FJ}`; goi(x, t, 481 * k).forEach(l => { x.fillText(l, 57 * k, y); y += 17 * k; }); y += 12 * k; });
}
const canPhu = S => { const L = HS.letter(S); return ['purpose', 'keii', 'rel'].some(k => !HS.fits(k, L[k])) ? L : null; };
async function lamGiay(id, S, p){
  const F = HS.FORMS[id], L = window.PDFLib, src = await L.PDFDocument.load(await nap(F.file));
  if (F.acro){
    const form = src.getForm();
    for (const x of HS.visaFields(S, p)){
      try {
        if (x.radio){ if (x.v) form.getRadioGroup(x.radio).select(x.v); }
        else if (x.dd) form.getDropdown(x.dd).select(x.t);
        else if (String(x.t || '').trim()){ const f = form.getTextField(x.f), m = f.getMaxLength(); let t = String(x.t); if (m && t.length > m) t = t.replace(/\s+/g, ''); f.setText(m ? t.slice(0, m) : t); }
      } catch(e){ console.warn('Bỏ qua ô', x.f || x.radio, e.message); }
    }
    form.updateFieldAppearances(); form.flatten(); return src;
  }
  try { const f = src.getForm(); f.getFields().forEach(x => f.removeField(x)); } catch(e){}
  const pdf = await L.PDFDocument.create();
  for (const pg of trang(id, S, p)){ const [cp] = await pdf.copyPages(src, [0]); try { cp.node.delete(L.PDFName.of('Annots')); } catch(e){} pdf.addPage(cp); await chong(pdf, cp, pg.w, pg.h, (x, k) => ve(x, pg.cells, k)); }
  const phu = id === 'shohei' && canPhu(S); if (phu) await chong(pdf, pdf.addPage([595.3, 841.9]), 595.3, 841.9, (x, k) => vePhu(x, k, phu));
  return pdf;
}
const giay = a => {
  const S = ho(a), ds = [['shohei'], ['taizai']]; if (S.pay === 'me') ds.push(['hosho']); if (S._apps.length > 1) ds.push(['meibo']); S._apps.forEach(p => ds.push(['shinsei', p]));
  return ds.map(([id, p]) => { const F = HS.FORMS[id], phu = id === 'shohei' && canPhu(S);
    return {id:p ? id + '-' + p.k : id, ten:F.t + (p ? ' của ' + p.nh.toLowerCase() : '') + ' ' + F.j, trang:[...trang(id, S, p).map(pg => ({anh:pg.img, tren:(x, z) => ve(x, pg.cells, z)})), ...(phu ? [{ve:(x, z) => vePhu(x, z, phu)}] : [])], pdf:() => lamGiay(id, S, p)}; });
};

/* ---------- Danh sách giấy ---------- */
const COMBINI = 'https://www.lg-waps.go.jp/01-04.html', DVC = 'https://dichvucong.gov.vn/', BCA = 'https://dichvucong.bocongan.gov.vn/';
const QH = {me:'Giấy khai sinh của bạn (có tên mẹ).', bo:'Giấy khai sinh của bạn (có tên bố).', mevo:'Giấy khai sinh của vợ (chồng) bạn và giấy chứng nhận kết hôn của hai người.', bovo:'Giấy khai sinh của vợ (chồng) bạn và giấy chứng nhận kết hôn của hai người.', chivo:'Giấy khai sinh của chị, giấy khai sinh của vợ (chồng) bạn, giấy chứng nhận kết hôn của hai người.', ace:'Giấy khai sinh của bạn và của người sang (cùng bố mẹ).'};
function canco(a){
  const G = ngui(a), n = G.length, toi = a.tra !== 'ho', HN = a.noi === 'hanoi', HCM = a.noi === 'hcm';
  const web = [
    {t:'Thư mời', j:'招へい理由書', d:'1 bản. Bạn ghi ngày viết, in ra rồi kiểm tra đoạn lý do mời.', f:'shohei', l:MAU.shohei},
    {t:'Lịch trình ở Nhật', j:'滞在予定表', d:'1 bản. Web tự xếp theo ngày đến, ngày về. Bạn ghi ngày viết.', f:'taizai', l:MAU.taizai},
    ...(toi ? [{t:'Thư bảo lãnh', j:'身元保証書', d:'1 bản. Phải đủ mọi ô, thiếu một mục là không được nhận.', f:'hosho', l:MAU.hosho}] : []),
    ...(n > 1 ? [{t:'Danh sách người xin visa', j:'申請人名簿', d:'1 bản. Bắt buộc khi từ 2 người nộp cùng lúc.', f:'meibo', l:MAU.meibo}] : []),
    ...G.map(p => ({t:'Tờ khai xin visa của ' + p.nh.toLowerCase(), j:'査証申請書', d:'2 trang. Người sang tự ký ở cuối, giống chữ ký hộ chiếu, và ghi ngày nộp.', f:'shinsei-' + p.k, l:MAU.shinsei}))];
  const nhat = toi ? [
    {t:'Phiếu cư trú cả hộ', j:'住民票（世帯全員・続柄あり）', d:'1 bản, cấp trong 3 tháng. Xin ở 区役所/市役所, không lược mục nào, trừ số My Number và 住民票コード.', l:COMBINI, lt:'In ở cửa hàng tiện lợi'},
    {t:'Giấy chứng nhận thu nhập', j:'課税（所得）証明書', d:'1 bản, năm gần nhất, có ghi 総所得. Hoặc 納税証明書（その2）ở 税務署. Không dùng được 源泉徴収票.'},
    {t:'Bản chụp thẻ cư trú', j:'在留カード', d:'Chụp 2 mặt trên một tờ A4, thẻ còn hạn.' + (HCM ? ' Nên kèm thẻ của vợ (chồng) nếu người sang là người nhà bên đó.' : '')},
    {t:'Bản chụp hộ chiếu của bạn', j:'旅券', d:'Trang thông tin' + (HCM ? ' và các trang có dấu nhập cảnh, tem lưu trú. TP.HCM yêu cầu giấy này.' : '. Bộ Ngoại giao Nhật liệt kê giấy này, nên kèm theo.')},
  ] : [];
  nhat.push({t:'Giấy cho thấy lý do mời', j:'母子健康手帳 など', d:'Bản chụp trang dự sinh hoặc trang khai sinh trong sổ mẹ con. Bộ Ngoại giao Nhật có mục này nhưng không nêu rõ giấy nào, nên hỏi lại đại lý.'});
  const vn = p => [
    {t:'Hộ chiếu', j:'旅券', d:'Bản gốc, còn hạn đến sau ngày về.' + (HCM ? ' Kèm 1 bản chụp trang thông tin.' : ''), l:BCA, lt:'Làm trực tuyến'},
    {t:'Ảnh 4,5 × 3,5 cm', j:'写真', d:'1 tấm, nền trắng, chụp trong 6 tháng. Viết họ tên ra mặt sau rồi dán vào tờ khai.'},
    {t:'Giấy chứng minh quan hệ', d:QH[p.k] + ' Mang bản gốc để xem, nộp bản sao.', l:DVC, lt:'Xin trích lục'},
    ...(!toi || HN ? [{t:'Giấy chứng minh tài chính', j:'所得証明書 / 預金残高証明書', d:'Giấy xác nhận số dư của ngân hàng hoặc giấy xác nhận thu nhập, bản gốc.' + (toi ? ' Trang của Hà Nội vẫn để mục này ở phần người xin visa, kể cả khi bạn trả tiền.' : '')}] : []),
    ...(!HCM ? [{t:'Xác nhận đặt chỗ vé máy bay', d:'Chỉ giữ chỗ, chưa mua vé.'}] : [])];
  return [{ten:'Web đã điền, bạn in ra', web:1, ds:web}, {ten:'Bạn chuẩn bị ở Nhật', ds:nhat}, ...G.map(p => ({ten:p.nh + ' chuẩn bị ở Việt Nam', ds:vn(p)}))];
}
window.TT.them({
  id:'thamthan', ten:'Đón bố mẹ, người thân sang chăm cháu', jp:'短期滞在（親族訪問）', nhom:'Visa', kiemtra:'2026-12-19',
  tu:/cham (chau|con|be)|tham than|(don|moi|bao lanh|dua).*(bo|ba|me|ong|chi|anh|em|nguoi than|gia dinh)|(bo|ba|me|ong|chi).* sang|tanki|短期|親族/,
  mo:'Visa ngắn hạn thăm thân, ở tối đa 90 ngày một lần. Tôi hỏi từng câu rồi điền sẵn thư mời, lịch trình, thư bảo lãnh và tờ khai visa. Câu nào chưa biết thì bấm Bỏ qua.',
  doan(t){ const m = AI.slice(2).find(x => x[0] !== 'ace' && x[0] !== 'chivo' && x[2].test(t)) || (/\bme\b/.test(t) ? AI[0] : null); return m ? {ai:m[0]} : {}; },
  hoi, giay, canco,
  xong:a => `Xong rồi. Bộ này cho ${ngui(a).map(p => p.nh.toLowerCase()).join(' và ')}, nộp ở ${CQ[a.noi].ten}. Giấy cần chuẩn bị:`,
  luuy(a){ const o = [], n = a.den && a.ve ? HS.days(a.den, a.ve) : 0;
    if (n > 90) o.push('Ngày đến và ngày về cách nhau quá 90 ngày. Visa này chỉ cho ở tối đa 90 ngày.');
    if (a.noi === 'danang') o.push('Tôi chưa mở được trang của Tổng lãnh sự quán Đà Nẵng, nên danh sách này theo bảng chung của Bộ Ngoại giao Nhật. Bạn hỏi lại đại lý trước khi nộp.');
    if (ngui(a).some((p, i) => a[`n${i + 1}_tienan`] === 'yes')) o.push('Có người từng bị kết án hoặc từ chối nhập cảnh: phần câu hỏi này trên tờ khai để trống, bạn tự đánh dấu và giải thích bằng tiếng Anh.');
    return o; },
  tom:a => { const c = CQ[a.noi]; return [['Nộp ở', `${c.ten}, qua đại lý ủy thác. ${link(c.daily, 'Danh sách đại lý')}`], ['Thời gian xét', c.xet + '.'], ['Lệ phí', link(c.phi, 'Xem bảng lệ phí')], ['Hạn của giấy', 'Giấy phải cấp trong vòng 3 tháng tính đến ngày nộp.']]; },
  hoidap:[
    ['Mất bao lâu?', /bao lau|may ngay|thoi gian/, a => a.noi ? CQ[a.noi].xet + '. Tháng 2 đến tháng 4 và tháng 9 đến tháng 10 thường đông, nên nộp sớm.' : 'Thường từ 5 đến 6 ngày làm việc, có thể lâu hơn nếu cơ quan hỏi thêm.'],
    ['Lệ phí bao nhiêu?', /le phi|bao nhieu tien|may tien|phi /, a => `Lệ phí thay đổi theo năm và đại lý thu thêm phí dịch vụ. ${link(CQ[a.noi || 'hanoi'].phi, 'Xem bảng lệ phí')}`],
    ['Ở quá 90 ngày được không?', /90|180|o lau|gia han/, 'Không. Mỗi lần tối đa 90 ngày. Gia hạn chỉ được khi có lý do đặc biệt, phải xin ở Cục Xuất nhập cảnh. ' + link('https://www.moj.go.jp/isa/applications/procedures/16-3.html', 'Trang gia hạn')],
    ['Bị từ chối thì sao?', /tu choi|truot|rot/, 'Phải chờ 6 tháng mới được xin lại cùng mục đích. Khai đúng sự thật và nộp đủ giấy ngay từ đầu.'],
    ['Khi nào mua vé?', /mua ve|ve may bay/, 'Có visa rồi mới mua vé. Lúc nộp hồ sơ chỉ cần giữ chỗ. Visa một lần có hạn 3 tháng kể từ ngày cấp.'],
    ['Có phải dịch giấy tờ không?', /dich/, 'Trang chính thức không nói giấy tiếng Việt phải dịch. Bạn hỏi lại đại lý khi nộp.'],
  ],
  nguon:[['Bộ Ngoại giao Nhật', 'https://www.mofa.go.jp/mofaj/ca/fna/page23_002812.html'], ['Đại sứ quán Nhật tại Hà Nội', CQ.hanoi.trang], ['Tổng lãnh sự quán Nhật tại TP.HCM', CQ.hcm.trang]],
});
window.TT.mo();
})();
