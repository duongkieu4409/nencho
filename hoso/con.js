/* Tab "Thủ tục của con": nhập thông tin bố, mẹ, bé một lần; danh sách việc sau sinh kèm giấy; tải các đơn đã điền.
   Mọi thứ nằm trong localStorage 'tt-con' của máy này. My Number nằm ở D.mn, cùng chỗ đó, không gửi đi đâu.
   Nguồn, xem ngày 2/1/2027: trang của thành phố Osaka (lg.jp/kodomo, shimin), 出入国在留管理庁 16-10, 協会けんぽ, 日本年金機構. Link nằm ở từng việc. */
(() => {
'use strict';
const T = window.TT, {esc, DOC, ngayVN, hom} = T, {CON:{congNgay, cachNgay, khongDau}, GD, link} = T.C, CD = window.ConDon, {so, QH, kia} = CD, KHOA = 'tt-con', $ = s => document.querySelector(s);
const TRONG = () => ({bo:{}, me:{}, be:{}, ch:{}, viec:{}, giay:{}, bo1:{}, mn:{bo:'', me:'', be:''}});
const docKho = k => { try { return JSON.parse(localStorage.getItem(k)) || null; } catch(e){ return null; } };
let D = {...TRONG(), ...(docKho(KHOA) || {})}, MN = D.mn, loi = {}, mo = {}, file = [], hong = false;
const luu = () => { try { localStorage.setItem(KHOA, JSON.stringify(D)); hong = false; } catch(e){ hong = true; } };
const TEN = {bo:'Bố', me:'Mẹ', be:'Bé', ch:'Dùng chung'};

/* ---------- Cách đọc từng loại ô ---------- */
const KIEU = {...DOC,
  kana:t => { const v = String(t).normalize('NFKC').replace(/[\u3041-\u3096]/g, c => String.fromCharCode(c.charCodeAt(0) + 96)).replace(/\s+/g, ' ').trim(); return /^[\u30a0-\u30ff ]+$/.test(v) ? {v} : {loi:'Ô này chỉ ghi chữ Katakana, ví dụ グエン ヴァン アン.'}; },
  zip:t => { const v = so(t); return v.length === 7 ? {v:v.replace(/^(\d{3})/, '$1-')} : {loi:'Mã bưu điện gồm 7 số.'}; },
  thang:t => { const r = T.C.thangNam(t); return r.loi ? {loi:'Bạn ghi tháng/năm, ví dụ 7/2024.'} : {v:r.v.replace('/', '-')}; },
  so7:t => { const v = so(t); return v && v.length <= 7 ? {v} : {loi:'Số tài khoản có tối đa 7 số.'}; },
  so3:t => { const v = so(t); return v.length === 3 ? {v} : {loi:'Mã chi nhánh gồm 3 số.'}; },
  ky5:t => { const v = so(t); return /^1\d{3}0$/.test(v) ? {v} : {loi:'記号 gồm 5 số, bắt đầu bằng 1 và kết thúc bằng 0.'}; },
  ban8:t => { const v = so(t); return /^\d{1,7}1$/.test(v) ? {v} : {loi:'番号 có tối đa 8 số và kết thúc bằng 1.'}; },
  sodai:t => { const v = so(t); return v ? {v} : {loi:'Ô này chỉ ghi số.'}; },
};
const QT = ['ベトナム', '日本', '中国', 'フィリピン', 'インドネシア', 'ネパール', 'ミャンマー'], QTV = ['Việt Nam', 'Nhật', 'Trung Quốc', 'Philippines', 'Indonesia', 'Nepal', 'Myanmar'];
const VISA = [...GD.V1.map(x => x.slice(0, 2)), ['家族滞在', 'Visa gia đình (家族滞在)'], ['特定技能１号', 'Đặc định 1 (特定技能1号)'], ['技能実習', 'Thực tập sinh (技能実習)'], ['特定活動', 'Hoạt động đặc định (特定活動)'], ['定住者', 'Định trú (定住者)'], ['vt', 'Vĩnh trú (永住者)'], ['nhat', 'Là người Nhật'], ...GD.V2.filter(x => x[0] !== 'khong').map(x => x.slice(0, 2))];
const DT = ['Kinh', 'Tày', 'Thái', 'Mường', 'Khmer', 'Hoa'].map(x => [x, x]), T1 = [['same', 'Giống bây giờ'], ['shi', 'Ở chỗ khác trong Osaka'], ['ngoai', 'Ở nước ngoài'], ['khac', 'Ở tỉnh, thành phố khác của Nhật']];
/* Ô: {id, t nhãn, k loại, c lựa chọn, vd, g ghi chú, can: bắt buộc trên đa số đơn, khi} */
const nguoi = k => [
  ['', [{id:'ten', t:'Họ tên có dấu', k:'tenvn', vd:k === 'bo' ? 'Nguyễn Văn A' : 'Trần Thị B', can:1}, {id:'kana', t:'Họ tên Katakana', k:'kana', vd:k === 'bo' ? 'グエン ヴァン アー' : 'チャン ティ ビー', g:'Chép giống sổ ngân hàng hoặc thẻ bảo hiểm.', can:1}, {id:'sinh', t:'Ngày sinh', k:'ngay', vd:'1/1/1995', can:1}, {id:'qt', t:'Quốc tịch', c:QT.map((x, i) => [x, QTV[i]]), can:1}, {id:'the', t:'Số thẻ cư trú', k:'the', vd:'AB12345678CD', can:1, khi:() => CD.oNhat(D, k) && D[k].qt !== '日本'}, {id:'hc', t:'Số hộ chiếu', k:'hochieu', vd:'C1234567', can:1, khi:() => D[k].qt !== '日本'},
    {id:'nghe', t:'Công việc', c:[['nv', 'Nhân viên công ty'], ['tu', 'Tự kinh doanh'], ['cong', 'Công chức'], ['khong', 'Không đi làm'], ['khac', 'Khác']], can:1}, {id:'cty', t:'Tên công ty', k:'chu', vd:'株式会社さくら', can:1, khi:() => /nv|cong/.test(D[k].nghe || 'nv')}, {id:'bh', t:'Bảo hiểm y tế', c:[['cty', 'Bảo hiểm công ty'], ['kokuho', '国民健康保険 (ở 区役所)'], ['theo', k === 'bo' ? 'Theo bảo hiểm của vợ' : 'Theo bảo hiểm của chồng']], can:1}]],
  ['Thêm cho đơn trợ cấp và thẻ khám bệnh', [{id:'ctydt', t:'Điện thoại công ty', k:'dt', vd:'06-1234-5678'}, {id:'dt', t:'Di động riêng', k:'dt', vd:'090-1234-5678', g:'Bỏ trống thì dùng số ở phần Dùng chung.'}, {id:'dc', t:'Địa chỉ riêng ở Nhật', k:'chu', vd:'大阪市北区梅田1-1', khi:() => D.ch.o === kia(k)}, {id:'nenkin', t:'Ngày bắt đầu đóng nenkin này', k:'ngay', vd:'1/4/2022'}, {id:'t1', t:'Ngày 1 tháng 1 ở đâu', c:T1, g:'Nộp từ tháng 1 tới tháng 5 thì tính năm ngoái, từ tháng 6 thì tính năm nay.'}, {id:'t1dc', t:'Địa chỉ ngày 1 tháng 1', k:'chu', vd:'東京都新宿区四谷1-6-1', khi:() => D[k].t1 === 'khac'}]],
  ['Thêm cho khai sinh Việt Nam và thẻ ngoại kiều', [{id:'dantoc', t:'Dân tộc', c:DT, khac:1}, {id:'noisinh', t:'Nơi sinh', k:'chu', vd:'Hà Tĩnh'}, {id:'hcngay', t:'Ngày cấp hộ chiếu', k:'ngay', vd:'5/6/2024'}, {id:'hcnoi', t:'Nơi cấp hộ chiếu', k:'chu', vd:'Cục Quản lý xuất nhập cảnh'}, {id:'visa', t:'Loại visa', c:VISA}, {id:'thoihan', t:'Thời hạn visa', c:[['5年', '5 năm'], ['3年', '3 năm'], ['1年', '1 năm'], ['不明', 'Không rõ']]}, {id:'het', t:'Ngày hết hạn visa', k:'ngay', vd:'20/4/2028'}, {id:'vao', t:'Ngày nhập cảnh Nhật', k:'ngay', vd:'1/4/2022'}]],
  ...(k === 'me' ? [['Thêm cho tiền nghỉ sinh (出産手当金)', [{id:'kh', t:'Số 記号 trên giấy bảo hiểm', k:'sodai', vd:'21700023'}, {id:'so', t:'Số 番号 trên giấy bảo hiểm', k:'sodai', vd:'21', g:'Không ghi 枝番.'}, {id:'nghitu', t:'Nghỉ sinh từ ngày', k:'ngay', vd:'28/1/2027'}, {id:'nghiden', t:'Nghỉ sinh tới ngày', k:'ngay', vd:'5/5/2027'}, {id:'luong', t:'Có nhận lương trong lúc nghỉ không', c:[['2', 'Không'], ['1', 'Có']]}, ...[{id:'nhten', t:'Tên ngân hàng', k:'chu', vd:'さくら銀行'}, {id:'nhcn', t:'Chi nhánh', k:'chu', vd:'梅田支店'}, {id:'nhso', t:'Số tài khoản', k:'so7', vd:'1234567'}].map(x => ({...x, khi:() => D.ch.dung !== 'me'}))], () => D.me.bh === 'cty']] : []),
];
const KHOI = {bo:nguoi('bo'), me:nguoi('me'),
  be:[['', [{id:'sinh', t:'Ngày sinh', k:'ngay', vd:'10/3/2027', can:1}, {id:'ten', t:'Họ tên có dấu', k:'tenvn', vd:'Nguyễn Văn An', can:1}, {id:'kana', t:'Họ tên Katakana', k:'kana', vd:'グエン ヴァン アン', g:'Tên này in lên mọi giấy của bé ở Nhật, chọn kỹ cách đọc.', can:1}, {id:'gio', t:'Giờ sinh', k:'gio', vd:'14:35', can:1}, {id:'gt', t:'Giới tính', c:[['男', 'Trai'], ['女', 'Gái']], can:1}, {id:'thu', t:'Con trai hoặc con gái thứ mấy', c:[['長', 'Đầu lòng (長男, 長女)'], ['二', 'Thứ hai'], ['三', 'Thứ ba'], ['四', 'Thứ tư'], ['五', 'Thứ năm']], g:'Đếm riêng con trai, con gái của bố mẹ.', can:1}, {id:'bvdc', t:'Địa chỉ bệnh viện', k:'chu', vd:'大阪市北区梅田1丁目2番3号', can:1}]],
    ['Thêm cho khai sinh Việt Nam', [{id:'noien', t:'Nơi sinh, chữ Latin', k:'chu', vd:'Kita-ku, Osaka'}, {id:'dantoc', t:'Dân tộc', c:DT, khac:1}, {id:'tongiao', t:'Tôn giáo', k:'chu', vd:'Không'}, {id:'que', t:'Quê quán', k:'chu', vd:'xã Cẩm Bình, tỉnh Hà Tĩnh'}, {id:'tt', t:'Thường trú ở Việt Nam', k:'chu', vd:'thôn 3, xã Cẩm Bình, tỉnh Hà Tĩnh'}]],
    ['Chép từ giấy chứng sinh để web làm bản dịch', [{id:'cs_loai', t:'Loại nơi sinh', c:[['Bệnh viện', '病院, bệnh viện'], ['Phòng khám', '診療所, phòng khám'], ['Nhà hộ sinh', '助産所, nhà hộ sinh'], ['Nhà riêng', '自宅, nhà riêng']]}, {id:'cs_ten', t:'Tên bệnh viện, chữ Latin', k:'chu', vd:'Sakura Hospital'}, {id:'cs_dc', t:'Địa chỉ bệnh viện, chữ Latin', k:'chu', vd:'1-2-3 Umeda, Kita-ku, Osaka'}, {id:'cs_can', t:'Cân nặng (gam)', k:'sodai', vd:'3150'}, {id:'cs_dai', t:'Chiều dài (cm)', k:'chu', vd:'49.5'}, {id:'cs_don', t:'Sinh một hay sinh đôi', c:[['Sinh một', 'Sinh một'], ['Sinh đôi trở lên', 'Sinh đôi trở lên']]}, {id:'cs_tuan', t:'Tuổi thai', k:'chu', vd:'39 tuần 2 ngày'}, {id:'cs_con', t:'Số con mẹ đã sinh', k:'sodai', vd:'1'}, {id:'cs_ngay', t:'Ngày ký giấy', k:'ngay', vd:'11/3/2027'}, {id:'cs_ai', t:'Người ký', c:[['Bác sĩ', 'Bác sĩ'], ['Nữ hộ sinh', 'Nữ hộ sinh']]}, {id:'cs_aiten', t:'Tên người ký, chữ Latin', k:'chu', vd:'Yamada Taro'}]],
    ['Khi có hộ chiếu và bảo hiểm của bé', [{id:'hc', t:'Số hộ chiếu của bé', k:'hochieu', vd:'C1234567'}, {id:'hchan', t:'Hộ chiếu hết hạn ngày', k:'ngay', vd:'20/3/2032'}, {id:'bhai', t:'Bảo hiểm của bé', c:[['bo', 'Theo bảo hiểm công ty của bố'], ['me', 'Theo bảo hiểm công ty của mẹ'], ['kokuho', '国民健康保険']]}, {id:'kh', t:'記号', k:'chu', vd:'21700023'}, {id:'so', t:'番号', k:'chu', vd:'21'}, {id:'bhso', t:'保険者番号', k:'sodai', vd:'01270012'}, {id:'bhten', t:'Tên nơi bảo hiểm (保険者名)', k:'chu', vd:'全国健康保険協会 大阪支部'}, {id:'dusinh', t:'Ngày dự sinh', k:'ngay', vd:'12/3/2027', g:'Dùng cho đơn 出産手当金.'}, {id:'sobe', t:'Số bé trong lần sinh này', k:'sodai', vd:'1'}]]],
  ch:[['', [{id:'dc', t:'Địa chỉ, như trên thẻ cư trú', k:'chu', vd:'大阪市北区梅田1丁目2番3号 101', can:1}, {id:'zip', t:'Mã bưu điện', k:'zip', vd:'530-0001', can:1}, {id:'dt', t:'Điện thoại', k:'dt', vd:'090-1234-5678', can:1},
      {id:'o', t:'Bé ở với ai', c:[['ca', 'Cả bố và mẹ'], ['bo', 'Với bố, mẹ ở chỗ khác tại Nhật'], ['me', 'Với mẹ, bố ở chỗ khác tại Nhật'], ['bo1', 'Với bố, mẹ không ở Nhật'], ['me1', 'Với mẹ, bố không ở Nhật'], ['bo0', 'Bố nuôi một mình'], ['me0', 'Mẹ nuôi một mình']], can:1}, {id:'cuoi', t:'Bố mẹ đã đăng ký kết hôn', c:[['co', 'Đã đăng ký'], ['noi', 'Chưa, đang sống chung'], ['khong', 'Chưa, không sống chung']], can:1}, {id:'chuho', t:'Chủ hộ (世帯主)', c:[['bo', 'Bố'], ['me', 'Mẹ']], can:1}, {id:'dung', t:'Ai có thu nhập cao hơn', c:[['bo', 'Bố'], ['me', 'Mẹ']], g:'Người này đứng tên trợ cấp nuôi con và thẻ khám bệnh.', can:1, khi:() => !MOT()}, {id:'nop', t:'Ai đi nộp và ký đơn', c:[['bo', 'Bố'], ['me', 'Mẹ']], can:1, khi:() => !MOT()},
      {id:'songchung', t:'Bắt đầu sống chung', k:'thang', vd:'7/2024', g:'Lấy tháng cưới hoặc tháng về ở chung, cái nào sớm hơn.', can:1, khi:() => D.ch.o === 'ca'}, {id:'viec', t:'Việc chính của gia đình', c:[['3', 'Làm công ty dưới 100 người'], ['4', 'Làm công ty từ 100 người, hoặc là lãnh đạo công ty'], ['2', 'Tự kinh doanh'], ['5', 'Hợp đồng ngắn dưới 1 năm, việc khác'], ['1', 'Làm nông'], ['6', 'Không ai đi làm']], can:1}]],
    ['Tài khoản nhận trợ cấp, tên người có thu nhập cao hơn', [{id:'nh', t:'Ngân hàng', c:[['khac', 'Ngân hàng thường'], ['yucho', 'ゆうちょ銀行']]}, {id:'nhten', t:'Tên ngân hàng', k:'chu', vd:'さくら銀行', khi:() => D.ch.nh === 'khac'}, {id:'nhcn', t:'Chi nhánh', k:'chu', vd:'梅田支店', khi:() => D.ch.nh === 'khac'}, {id:'nhma', t:'Mã chi nhánh', k:'so3', vd:'123', khi:() => D.ch.nh === 'khac'}, {id:'nhloai', t:'Loại tài khoản', c:[['普通', '普通 (thường)'], ['当座', '当座']], khi:() => D.ch.nh === 'khac'}, {id:'nhky', t:'記号', k:'ky5', vd:'14080', khi:() => D.ch.nh === 'yucho'}, {id:'nhso', t:'Số tài khoản', k:() => D.ch.nh === 'yucho' ? 'ban8' : 'so7', vd:'1234567', khi:() => !!D.ch.nh}, {id:'nhchu', t:'Tên chủ tài khoản, như trong sổ', k:'chu', vd:'グエン ヴァン アー', khi:() => !!D.ch.nh}]],
    ['Thêm cho khai sinh Việt Nam và thẻ ngoại kiều', [{id:'csq', t:'Nơi làm giấy Việt Nam', c:[['osaka', 'Tổng lãnh sự quán Osaka'], ['tokyo', 'Đại sứ quán ở Tokyo'], ['fukuoka', 'Tổng lãnh sự quán Fukuoka']]}, {id:'dcen', t:'Địa chỉ ở Nhật, chữ Latin', k:'latin', vd:'1-2-3-101 UMEDA, KITA-KU, OSAKA'}, {id:'email', t:'Email', k:'email', vd:'ten@gmail.com'}, {id:'cm_ngay', t:'Ngày đăng ký kết hôn', k:'ngay', vd:'10/2/2025', khi:() => D.ch.cuoi === 'co'}, {id:'cm_so', t:'Số giấy kết hôn', k:'chu', vd:'12/2025', khi:() => D.ch.cuoi === 'co'}, {id:'cm_noi', t:'Nơi đăng ký kết hôn', k:'chu', vd:'UBND xã Cẩm Bình, tỉnh Hà Tĩnh', khi:() => D.ch.cuoi === 'co'}, {id:'que', t:'Tỉnh của gia đình ở Việt Nam', k:'chu', vd:'Hà Tĩnh'}, {id:'xin', t:'Xin visa cho bé mấy năm', c:[['5年', '5 năm'], ['3年', '3 năm'], ['1年', '1 năm']]}]]],
};
const oCua = (k, id) => KHOI[k].flatMap(x => x[1]).find(x => x.id === id), hien = (k, q) => !q.khi || q.khi(), coNg = k => k === 'be' || k === 'ch' || !(D.ch.o === kia(k) + '0');
const thieuKhoi = k => coNg(k) ? KHOI[k].flatMap(x => x[1]).filter(q => q.can && hien(k, q) && !D[k][q.id]) : [];

/* ---------- Chuyển sang câu trả lời của hai thủ tục đã có trong tab Thủ Tục Ở Nhật ---------- */
/* Chỉ một người ở Nhật hoặc nuôi bé một mình thì người đó đứng mọi đơn */
const MOT = () => (String(D.ch.o || '').match(/^(bo|me)[01]$/) || [])[1];
const DD = () => MOT() ? {...D, ch:{...D.ch, nop:MOT(), dung:MOT()}} : D;
const daKS = () => !!D.viec.ks && !D.viec.vn;
function traLoi(){
  const {be, ch} = DD(), n = ch.nop || 'bo', q = kia(n), p = D[n], k = D[q], nuoi = ch.dung || n, o = ch.o || 'ca';
  const ng = (x, w, t) => ({[t + 'ten']:khongDau(x.ten), [t + 'tendau']:x.ten, [t + 'sinh']:x.sinh, [t + 'qt']:x.qt, [t + 'noisinh']:x.noisinh, [t + 'dc']:CD.dcCua(D, w), [t + 'dt']:CD.dtCua(D, w), [t + 'hc']:x.hc, [t + 'the']:x.the, [t + 'vao']:x.vao, [t + 'thoihan']:x.thoihan, [t + 'het']:x.het, [t + 'cty']:/khong|tu/.test(x.nghe) ? '' : x.cty, [t + 'dantoc']:x.dantoc});
  const a = {vai:QH(n), k_dau:/0$/.test(o) ? 'khong' : /1$/.test(o) ? 'vn' : 'nhat', nn:nuoi === n ? 'toi' : 'kia', be_ten:be.ten, be_sinh:be.sinh, be_gt:be.gt, be_noi:String(be.bvdc || '').replace(/^((?:東京都|北海道|大阪府|京都府|.{2,3}県)?.+?[市区](?:.+?区)?).*$/, '$1'), be_hc:be.hc, be_hchan:be.hchan, be_o:o === 'ca' ? 'ca' : o.slice(0, 2) === n ? 'toi' : 'kia', ...ng(p, n, ''), ...ng(k, q, 'k_'), cm_kh:ch.cuoi, cm_ngay:ch.cm_ngay, cm_so:ch.cm_so, cm_noi:ch.cm_noi, que:ch.que, xin:ch.xin,
    csq:ch.csq, ksnhat:daKS() ? 'roi' : 'chua', qtcm:[D.bo.qt, D.me.qt].some(x => x && x !== 'ベトナム') ? 'lai' : 'vn', be_noien:be.noien, be_dantoc:be.dantoc, be_tongiao:be.tongiao, be_que:be.que, be_thuongtru:be.tt, dcen:ch.dcen, email:ch.email, hcngay:p.hcngay, hcnoi:p.hcnoi, k_cung:o === 'ca' ? 'co' : 'khong', zip:ch.zip, cs_gio:be.gio, dich:Object.keys(be).some(x => /^cs_/.test(x) && be[x]) ? 'co' : 'khong'};
  Object.keys(be).forEach(x => { if (/^cs_/.test(x)) a[x] = be[x]; });
  const s = D[nuoi], r = nuoi === n ? k : p; a.nvisa = s.visa; if (GD.V2.some(x => x[0] === a.nvisa)){ a.nvisak = a.nvisa; a.nvisa = 'khac'; } if (a.k_dau === 'nhat') a.pvisa = r.visa; else a.nvisa = p.visa;
  a.nchu = s.nghe === 'tu' ? 'chu' : 'nv'; a.be_lydo = a.k_dau === 'nhat' ? '父母とともに今後も日本で生活するため' : a.vai + 'とともに今後も日本で生活するため';
  Object.keys(a).forEach(x => { if (a[x] == null || a[x] === '') delete a[x]; }); return a;
}
const giayCua = id => { const t = T.lay(id), a = traLoi(); return t.giay(a).filter(d => !d.khi || d.khi(a)); };
const cancoCua = id => { const a = traLoi(); return T.lay(id).canco(a).flatMap(g => g.ds.map(x => ({k:x.f || x.t, t:x.t.replace(/^\d+\. /, ''), j:x.j, d:x.d, w:!!g.web, l:x.l, lt:x.lt}))); };
const khongVisa = () => { const a = traLoi(); return a.nvisa === '家族滞在' ? 'Người có thu nhập cao hơn đang chọn visa gia đình. Bé phải đi theo visa của người đi làm, bạn xem lại hai ô "Ai có thu nhập cao hơn" và "Loại visa". Nhà không có ai khác thì gọi 0570-013904.' : T.lay('visa-con').dung(a) || ''; };

/* ---------- Các đơn để tải ---------- */
const ng = (k, ...ids) => ids.map(i => [k, i]), caHai = (...ids) => [...ng('bo', ...ids), ...ng('me', ...ids)];
const thieu = ds => ds.filter(([k, i]) => coNg(k) && (q => q && hien(k, q) && !D[k][i])(oCua(k, i)));
const noi = ds => ds.map(([k, i]) => `${oCua(k, i).t.split(',')[0].toLowerCase().replace(/katakana/, 'Katakana').replace(/việt nam/g, 'Việt Nam').replace(/nhật/g, 'Nhật')}${k === 'ch' ? '' : ' ' + TEN[k].toLowerCase()}`);
const VC = () => D.ch.cuoi && D.ch.cuoi !== 'co' ? ' Bố mẹ chưa đăng ký kết hôn nên phần 配偶者 để trống, bạn hỏi quầy có phải ghi không.' : '';
const OS = () => CD.osaka(D) ? '' : 'Đơn này của thành phố Osaka. Nơi khác thì xin đơn ở quầy.';
const DON = [
  {id:'ds', t:'Danh sách việc và giấy cần mang', d:() => 'In ra để tick tay khi đi nộp.', can:() => ng('be', 'sinh'), lam:() => [dsPdf()]},
  {id:'vn', t:'Khai sinh và hộ chiếu Việt Nam', d:() => giayCua('khai-sinh-ho-chieu').map((x, i) => i ? x.ten[0].toLowerCase() + x.ten.slice(1) : x.ten).join(', ') + '.', can:() => [...ng('ch', 'csq', 'o', 'nop', 'cuoi', 'dcen', 'dt', 'email'), ...ng('be', 'ten', 'sinh', 'gt', 'noien', 'dantoc', 'que', 'tt'), ...caHai('ten', 'sinh', 'dantoc', 'hc')], lam:() => giayCua('khai-sinh-ho-chieu')},
  {id:'ks', t:'Khai sinh ở Nhật', j:'出生届', d:() => 'Khổ A3. Phần bên phải do bệnh viện ghi.', luu:OS, can:() => [...ng('be', 'ten', 'kana', 'sinh', 'gio', 'gt', 'thu', 'bvdc'), ...ng('ch', 'dc', 'dt', 'cuoi', 'chuho', 'nop', 'songchung', 'viec'), ...caHai('ten', 'sinh', 'qt')], lam:() => [{id:'shussho', ten:'出生届', trang:CD.shussho(DD())}]},
  {id:'jido', t:'Trợ cấp nuôi con', j:'児童手当 認定請求書', d:() => 'Khổ A4.' + VC(), luu:OS, can:() => [...ng('ch', 'dc', 'dt', 'dung', 'cuoi', 'nh', 'nhten', 'nhcn', 'nhma', 'nhky', 'nhso', 'nhchu'), ...ng('be', 'ten', 'kana', 'sinh', 'gt'), ...caHai('ten', 'kana', 'sinh', 'nghe', 't1'), ...(DD().ch.dung ? ng(DD().ch.dung, 'cty', 'bh') : [])], mn:1, lam:() => [{id:'jido', ten:'児童手当 認定請求書', trang:CD.jido(DD(), MN)}]},
  {id:'iryo', t:'Thẻ khám bệnh cho trẻ', j:'こども医療証 申請書', d:() => 'Khổ A4. Làm khi đã có bảo hiểm của bé.' + VC(), luu:OS, can:() => [...ng('ch', 'dc', 'zip', 'dt', 'dung', 'cuoi'), ...ng('be', 'ten', 'kana', 'sinh', 'bhai', 'kh', 'so', 'bhso', 'bhten'), ...caHai('ten', 'kana', 'sinh', 't1')], mn:1, lam:() => [{id:'iryo', ten:'こども医療証 申請書', trang:CD.iryo(DD(), MN)}]},
  {id:'visa', t:'Xin thẻ ngoại kiều cho bé', j:'在留資格取得', d:() => 'Đơn xin và phiếu câu hỏi.', khi:() => !khongVisa(), can:() => [...ng('be', 'ten', 'sinh', 'gt', 'bvdc', 'hc', 'hchan'), ...ng('ch', 'dc', 'dt', 'o', 'nop', 'cuoi', 'dung', 'que', 'xin', 'cm_ngay'), ...['bo', 'me'].flatMap(k => ng(k, 'ten', 'sinh', 'qt', 'noisinh', 'hc', ...(CD.oNhat(D, k) ? ['the', 'visa', 'thoihan', 'het', 'vao'] : [])))], lam:() => giayCua('visa-con')},
  {id:'shussan', t:'Tiền nghỉ sinh của mẹ', j:'出産手当金', d:() => 'Mẫu của 協会けんぽ, khổ A4, in một mặt. Mẹ có loại bảo hiểm công ty khác thì dùng mẫu của nơi đó.', khi:() => D.me.bh === 'cty' && coNg('me'), can:() => [...ng('me', 'ten', 'kana', 'sinh', 'kh', 'so', 'nghitu', 'nghiden', 'luong', 'nhten', 'nhcn', 'nhso'), ...ng('ch', 'dc', 'zip', 'dt'), ...ng('be', 'sinh', 'dusinh')], lam:() => [{id:'shussan', ten:'出産手当金支給申請書', trang:CD.shussan(DD())}]},
];
const donHien = () => DON.filter(d => !d.khi || d.khi()), bat = d => D.bo1[d.id] == null ? !(d.luu && d.luu()) : !D.bo1[d.id];

/* ---------- Việc cần làm ---------- */
const CITY = 'https://www.city.osaka.lg.jp/', han = n => D.be.sinh ? congNgay(D.be.sinh, n) : '';
const g = (k, t, j, d, w) => ({k, t, j, d, w}), THE = g('the', 'Thẻ cư trú của người đi nộp', '在留カード'), SO = g('so', 'Sổ mẹ và bé', '母子健康手帳');
const CSQ = () => ({osaka:'Tổng lãnh sự quán Việt Nam ở Osaka', tokyo:'Đại sứ quán Việt Nam ở Tokyo', fukuoka:'Tổng lãnh sự quán Việt Nam ở Fukuoka'}[D.ch.csq] || 'Đại sứ quán hoặc Tổng lãnh sự quán Việt Nam');
const coCty = k => coNg(k) && (!D[k].bh || D[k].bh === 'cty'), coKoku = () => !['bo', 'me'].some(k => D[k].bh === 'cty');
const BUOC = [
  ['Bước 1. Ở bệnh viện', '', [{id:'cs', t:'Xin 2 bản giấy chứng sinh', j:'出生証明書', d:'1 bản nộp 区役所, 1 bản làm khai sinh Việt Nam.', giay:() => [], ve:'2 bản 出生証明書 có chữ ký hoặc dấu của bác sĩ'}]],
  ['Bước 2. Ra 区役所 lần đầu', 'chưa nộp khai sinh vội', [{id:'jm', t:'Xin phiếu cư trú chưa có tên bé', j:'住民票', d:() => `1 bản, nộp cho ${CSQ()}.`, giay:() => [THE], ve:'住民票 của bố và mẹ, loại không in My Number'}]],
  [() => `Bước 3. ${CSQ()}`, '', [{id:'vn', t:'Giấy khai sinh và hộ chiếu cho bé', d:() => D.be.sinh ? `Nên đi trước ngày ${ngayVN(han(13))} để còn kịp bước 4.` : 'Nên đi sớm để còn kịp bước 4.', giay:() => cancoCua('khai-sinh-ho-chieu'), don:'vn', ve:'Giấy khai sinh Việt Nam và hộ chiếu của bé', y:'Chưa xong mà sắp hết hạn 14 ngày thì cứ nộp 出生届 đúng hạn. Khi đó bên Việt Nam cấp trích lục ghi chú khai sinh, vẫn dùng làm hộ chiếu được.'}]],
  ['Bước 4. Ra 区役所 lần hai', 'gộp nhiều việc trong một buổi', [
    {id:'ks', t:'Khai sinh ở Nhật', j:'出生届', d:'Bố hoặc mẹ đứng tên khai.', han:() => han(13), don:'ks', giay:() => [g('don', 'Đơn 出生届, khổ A3', '', '', 1), g('cs', 'Giấy chứng sinh bệnh viện ghi', '出生証明書', 'Nằm ở nửa bên phải của tờ 出生届. Bệnh viện đã đưa tờ có sẵn phần này thì chép phần bên trái theo bản web điền.'), SO, THE], ve:'出生届受理証明書 (giấy thụ lý) và 住民票 có tên bé', y:'Hạn 14 ngày tính cả ngày sinh. Ngày cuối trùng ngày 区役所 nghỉ thì nộp được vào ngày làm việc kế tiếp.', l:CITY + 'shimin/page/0000369742.html'},
    {id:'bh', t:'Bảo hiểm cho bé', j:'健康保険', d:() => coKoku() ? 'Làm ở quầy bảo hiểm của 区役所.' : 'Bảo hiểm công ty thì báo công ty của bố hoặc mẹ, không làm ở 区役所.', han:() => coKoku() ? han(13) : '', som:'Báo công ty sớm', giay:() => coKoku() ? [SO, g('id', 'Giấy tờ của chủ hộ', '本人確認書類'), g('mn', 'My Number của chủ hộ và của bé', 'マイナンバー', 'Bé chưa có số thì hỏi quầy.')] : [g('cty', 'Giấy công ty đưa để thêm bé vào bảo hiểm', '被扶養者（異動）届', 'Công ty nộp cho cơ quan bảo hiểm.'), g('jm', 'Giấy công ty cần, hỏi trước', '', 'Thường là 住民票 có tên bé hoặc bản sao sổ mẹ và bé.')], ve:'Giấy có số bảo hiểm của bé', l:CITY + 'fukushi/page/0000369726.html'},
    {id:'jido', t:'Trợ cấp nuôi con', j:'児童手当', d:'Dưới 3 tuổi 15.000円 một tháng, từ 3 tuổi 10.000円. Con thứ ba trở đi 30.000円.', han:() => han(15), don:'jido', giay:() => [g('don', 'Đơn 認定請求書', '', '', 1), g('nh', 'Sổ hoặc thẻ ngân hàng của người đứng tên', '通帳・キャッシュカード'), g('mn', 'My Number của bố và mẹ', 'マイナンバー'), g('bh', 'Giấy bảo hiểm của người đứng tên', '健康保険の情報'), THE], y:'Tiền vào tài khoản các tháng chẵn, mỗi lần 2 tháng. Hạn 15 ngày tính từ hôm sau ngày sinh. Nộp trễ thì mất tiền của những tháng bị trễ. Nhà đang nhận trợ cấp cho con lớn thì dùng đơn 額改定請求書, không dùng đơn này. Công chức nộp ở nơi làm việc.', l:CITY + 'kodomo/page/0000370608.html'},
    {id:'iryo', t:'Thẻ khám bệnh cho trẻ', j:'こども医療証', d:'Ở Osaka mỗi nơi khám trả tối đa 500円 một ngày, 2 ngày một tháng.', som:'Khi có bảo hiểm của bé', don:'iryo', giay:() => [g('don', 'Đơn 申請書', '', 'Bạn tự tick 3 ô đồng ý ở cuối đơn.', 1), g('bh', 'Giấy có số bảo hiểm của bé', '健康保険の情報'), g('id', 'Giấy tờ của người đứng tên', '本人確認書類'), g('mn', 'My Number của bố và mẹ', 'マイナンバー')], ve:'こども医療証, đưa kèm giấy bảo hiểm mỗi lần đi khám', l:CITY + 'shimin/page/0000369443.html'},
    {id:'mn', t:'Thẻ My Number cho bé', j:'マイナンバーカード', d:'Xin cùng lúc với 出生届, khoảng 1 tuần có thẻ.', som:'Cùng ngày', giay:() => [g('don', 'Phần xin thẻ ở góc dưới bên phải tờ 出生届', '', 'Web để trống phần này vì có mã PIN. Bạn tự ghi.')], y:'Thẻ gửi về nhà.', l:CITY + 'shimin/page/0000369742.html'},
    {id:'rr', t:'Gửi phiếu báo sinh', j:'新生児出生連絡票', d:'Bưu thiếp nằm trong sổ mẹ và bé. Nhân viên y tế sẽ tới nhà thăm.', som:'Gửi sớm', giay:() => [g('the', 'Bưu thiếp 出生連絡票 đã ghi', '', 'Gửi bưu điện hoặc đưa quầy 保健福祉.')]}]],
  ['Bước 5. Cục Xuất nhập cảnh', '', [{id:'visa', t:'Xin thẻ ngoại kiều cho bé', j:'在留資格取得', d:() => khongVisa() || 'Không mất phí. Bé dưới 1 tuổi không cần ảnh.', html:1, han:() => han(29), don:'visa', giay:() => khongVisa() ? [] : cancoCua('visa-con'), ve:'Thẻ cư trú của bé', y:'Nộp trong 30 ngày kể từ ngày sinh.', l:T.C.ISA + 'applications/procedures/16-10.html'}]],
  ['Bước 6. Tiền và nghỉ làm', 'chỉ hiện mục hợp với nhà bạn', [
    {id:'shussan', khi:() => coCty('me'), t:'Tiền nghỉ sinh của mẹ', j:'出産手当金', d:'Mẹ có bảo hiểm công ty và không nhận lương lúc nghỉ. Khoảng 2/3 lương ngày.', som:'Sau kỳ nghỉ sinh', don:'shussan', giay:() => [g('don', 'Đơn 出産手当金, trang 1 và nửa trên trang 2', '', '', 1), g('bs', 'Nửa dưới trang 2 do bác sĩ hoặc nữ hộ sinh ghi', '医師・助産師の証明'), g('ct', 'Trang 3 do công ty ghi', '事業主の証明')], y:'Tính từ 42 ngày trước ngày dự sinh tới 56 ngày sau sinh. Chỉ nộp được khi thời gian ghi trên đơn đã qua. Bảo hiểm không phải 協会けんぽ thì xin mẫu ở công ty.', l:'https://www.kyoukaikenpo.or.jp/application_form/benefit/009/'},
    {id:'ikukyu', khi:() => coCty('bo') || coCty('me'), t:'Tiền nghỉ chăm con', j:'育児休業給付金', d:'Bố hoặc mẹ có 雇用保険 và xin nghỉ chăm con.', som:'Báo công ty trước khi nghỉ', giay:() => [g('so', 'Bản sao sổ mẹ và bé', '母子健康手帳（写し）'), g('nh', 'Sổ ngân hàng của người nghỉ', '通帳'), g('ct', 'Giấy khác công ty yêu cầu')], y:'Công ty nộp cho ハローワーク.'},
    {id:'ichiji', t:'Tiền sinh con 50 vạn', j:'出産育児一時金', d:'Thường trả thẳng cho bệnh viện. Viện phí thấp hơn thì xin nhận phần còn lại.', han:() => D.be.sinh ? congNgay(`${+D.be.sinh.slice(0, 4) + 2}${D.be.sinh.slice(4) === '-02-29' ? '-03-01' : D.be.sinh.slice(4)}`, 0) : '', giay:() => [g('hd', 'Giấy đồng ý trả thẳng ký với bệnh viện', '直接支払制度の合意文書'), g('hoa', 'Hoá đơn viện phí', '領収・明細書')], y:'50 vạn áp dụng cho nơi sinh có tham gia chế độ bồi thường 産科医療補償制度, nơi khác 48,8 vạn.', l:CITY + 'fukushi/page/0000369680.html'},
    {id:'shien', t:'Tiền hỗ trợ 5 vạn cho bé', j:'妊婦支援給付金', d:'Nhận hướng dẫn khi có người tới nhà thăm.', som:'Làm ngay lúc đó', giay:() => [g('hd', 'Giấy hướng dẫn nhận khi thăm nhà'), g('nh', 'Tài khoản ngân hàng của mẹ', '通帳')], y:'Nộp qua mạng hoặc phong bì kèm theo, 区役所 không nhận tại quầy.', l:CITY + 'kodomo/page/0000647360.html'}]],
];
const va = x => typeof x === 'function' ? x() : x || '', viecHien = () => BUOC.map(([t, s, v]) => [va(t), s, v.filter(x => !x.khi || x.khi())]);
const giayOk = (v, x) => !!D.giay[v.id + ':' + x.k], demGiay = v => { const l = v.giay(); return [l.filter(x => giayOk(v, x)).length, l.length]; };
const boThe = s => String(s || '').replace(/<[^>]+>/g, '').replace(/ ↗/g, '');
function dsPdf(){
  const rows = []; viecHien().forEach(([t, , vs]) => { rows.push([t]); vs.forEach(v => { rows.push([v.t + (v.j ? '　' + v.j : ''), [va(v.han) ? 'Muộn nhất ' + ngayVN(va(v.han)) + '.' : v.som ? v.som + '.' : '', boThe(va(v.d))].filter(Boolean).join(' '), D.viec[v.id]]); v.giay().forEach(x => rows.push(['Mang theo: ' + x.t + (x.j ? '　' + x.j : ''), '', giayOk(v, x)])); if (v.ve) rows.push(['Lấy về: ' + v.ve, '', false]); }); });
  const k = T.bangTick('Việc cần làm sau khi sinh con', 'Thủ tục của con' + (D.be.ten ? ': ' + D.be.ten : ''), `Bé sinh ngày ${ngayVN(D.be.sinh) || '........'}. Theo trang chính thức xem ngày 2/1/2027. Trang này không phải nộp.`, rows); k.ten = 'Danh sách việc và giấy'; k.id = 'danh-sach'; return k;
}

/* ---------- Vẽ ---------- */
const TAB = [['tt', '1. Thông tin'], ['viec', '2. Việc cần làm'], ['tai', '3. Tải hồ sơ']];
const tab = () => { const h = location.hash.slice(1); return TAB.some(x => x[0] === h) ? h : 'tt'; };
function oNhap(k, q){
  const v = D[k][q.id] || '', id = `o-${k}-${q.id}`, l = loi[k + '.' + q.id], kq = va(q.k), x = l ? l.t : kq === 'ngay' ? ngayVN(v) : kq === 'thang' && v ? v.split('-').reverse().join('/') : v;
  const at = `id="${id}" data-k="${k}" data-i="${q.id}"${q.can && !v ? ' class="tr"' : ''}${l ? ` aria-invalid="true"` : ''}${l || q.g ? ` aria-describedby="${id}-g"` : ''}`;
  const c = q.c && (q.khac && v && !q.c.some(y => y[0] === v) ? [...q.c, [v, v]] : q.c);
  return `<div class="ko"><label for="${id}">${esc(q.t)}</label>${q.c && !(q.khac && mo[id]) ? `<select ${at}><option value="">Chọn</option>${c.map(y => `<option value="${esc(y[0])}"${y[0] === v ? ' selected' : ''}>${esc(y[1])}</option>`).join('')}${q.khac ? '<option value="\u0001">Khác, tự ghi</option>' : ''}</select>` : `<input ${at} value="${esc(x)}" placeholder="${esc(q.vd || '')}" autocomplete="off"${/^(ngay|dt|zip|so7|so3|ky5|ban8|sodai|thang)$/.test(kq) ? ' inputmode="text"' : ''}>`}<small id="${id}-g" class="${l ? 'kl' : ''}">${esc(l ? l.l : q.g || '')}</small></div>`;
}
const nhanDu = k => { const n = thieuKhoi(k).length; return n ? `<span class="kthi">Thiếu ${n}</span>` : '<span class="kdu">Đủ</span>'; };
function khoi(k){
  if (!coNg(k)) return '';
  return `<section class="kk${k === 'ch' ? ' kch' : ''}" aria-labelledby="h-${k}"><h2 id="h-${k}"><span>${TEN[k]}</span> <span data-du="${k}">${nhanDu(k)}</span></h2>${KHOI[k].map(([t, qs, khi], i) => { if (khi && !khi()) return ''; const l = qs.filter(q => hien(k, q)); if (!t) return `<div class="kl1">${l.map(q => oNhap(k, q)).join('')}</div>`; const n = l.filter(q => !D[k][q.id]).length; return `<details data-mo="${k}${i}"${mo[k + i] ? ' open' : ''}><summary>${esc(t)} <small>${n ? `${l.length - n}/${l.length}` : 'Đủ'}</small></summary><div class="kl1">${l.map(q => oNhap(k, q)).join('')}</div></details>`; }).join('')}</section>`;
}
const coSan = () => { const P = docKho('tt-nguoi'); return P && P.ten && !D.bo.ten && !D.me.ten && !D.daHoi ? P : null; };
function veTt(){
  const P = coSan();
  return (P ? `<div class="kk"><b>Web đã có thông tin của ${esc(P.ten)}</b><p>Bạn nhập ở tab Thủ Tục Ở Nhật. Người này là ai?</p><div class="tc"><button type="button" class="btn" data-kdien="bo">Bố của bé</button><button type="button" class="btn" data-kdien="me">Mẹ của bé</button><button type="button" class="btn" data-kdien="0">Không dùng</button></div></div>` : '')
    + `<p class="kp">Nhập một lần, web dùng cho tất cả giấy tờ. Ô vàng là còn thiếu.</p><div class="kg3">${khoi('bo')}${khoi('me')}${khoi('be')}</div>${khoi('ch')}<div class="tc knut"><button type="button" class="btn" data-kanh="1">Chụp giấy tờ để tự điền</button><button type="button" class="btn pri" data-kluu="1">Lưu, xem việc cần làm</button></div><p class="kp"><button type="button" class="linkb" data-kxoa="1">Xoá hết thông tin ở tab này</button></p>`;
}
const tickO = (at, on, nhan) => `<input type="checkbox" class="ktick" ${at}${on ? ' checked' : ''} aria-label="${esc(nhan)}">`;
function veViec(){
  const B = viecHien(), vs = B.flatMap(x => x[2]), x = vs.filter(v => D.viec[v.id]).length, gan = vs.filter(v => !D.viec[v.id] && va(v.han)).sort((a, b) => va(a.han) < va(b.han) ? -1 : 1)[0];
  return `<div class="kk"><b>Xong ${x}/${vs.length} việc</b><p>${gan ? `Gần nhất: ${esc(gan.t)}, muộn nhất ${ngayVN(va(gan.han))}${va(gan.han) < hom() ? '. <span class="kthi">Đã quá hạn, bạn làm ngay.</span>' : ''}` : D.be.sinh ? 'Không còn việc nào có hạn.' : 'Nhập ngày sinh của bé để web tính hạn. <a href="#tt">Nhập ngay</a>'}</p><div class="kth"><i style="width:${Math.round(x / vs.length * 100)}%"></i></div></div>`
    + B.map(([t, s, l]) => l.length ? `<div class="kgd"><h2>${esc(t)}</h2><span>${esc(s)}</span></div><div class="kds">${l.map(veV).join('')}</div>` : '').join('');
}
function veV(v){
  const [a, n] = demGiay(v), h = va(v.han), ok = D.viec[v.id], d = va(v.d), don = v.don && donHien().find(x => x.id === v.don), tre = h && !ok && cachNgay(h) >= -3;
  return `<div class="kviec${ok ? ' x' : ''}">${tickO(`data-kv="${v.id}"`, ok, 'Xong việc: ' + v.t)}<div><details data-mo="v${v.id}"${mo['v' + v.id] ? ' open' : ''}><summary><b>${esc(v.t)}</b> <span class="kjp">${v.j || ''}</span><small>${v.html ? d : esc(d)}</small><span class="khn">${n ? `Giấy mang theo: ${a}/${n}. ` : ''}${h ? `Muộn nhất <strong class="${tre ? 'kthi' : ''}">${ngayVN(h)}</strong>` : v.som ? `<strong>${esc(v.som)}</strong>` : ''}</span></summary>
    <div class="ktrong">${v.giay().map(x => `<label class="kcon">${tickO(`data-kg="${esc(v.id + ':' + x.k)}"`, giayOk(v, x), x.t)}<span>${esc(x.t)} <span class="kjp">${x.j || ''}</span>${x.w ? ' <em>Web điền sẵn</em>' : ''}${x.d ? `<small>${x.d}</small>` : ''}${x.l ? `<small>${link(x.l, x.lt || 'Mở')}</small>` : ''}</span></label>`).join('')}${v.ve ? `<p><b>Lấy về:</b> ${esc(v.ve)}</p>` : ''}${v.y ? `<p>${esc(v.y)}</p>` : ''}<div class="tc">${don ? `<button type="button" class="btn sm pri" data-kt="${don.id}">Tải đơn</button><button type="button" class="btn sm" data-kx="${don.id}">Xem đơn</button>` : ''}<button type="button" class="btn sm" data-kxong="${v.id}">${ok ? 'Chưa xong' : 'Xong việc này'}</button>${v.l ? link(v.l, 'Trang chính thức') : ''}</div></div></details></div></div>`;
}
function veTai(){
  const ds = donHien(), ch = ds.filter(bat), kv = khongVisa();
  return `<div class="kds"><label class="kt2">${tickO('data-kall="1"', ch.length === ds.length, 'Chọn toàn bộ hồ sơ')}<span><b>Chọn toàn bộ hồ sơ</b><small>Bỏ tick thủ tục nào chưa cần.</small></span></label></div><div class="kds">${ds.map(d => { const t = noi(thieu(d.can())), l = d.luu && d.luu(); return `<div class="kt2">${tickO(`data-kc="${d.id}"`, bat(d), d.t)}<div><b>${esc(d.t)}</b> <span class="kjp">${d.j || ''}</span><small>${esc(d.d())}</small>${l ? `<small class="kthi">${l}</small>` : ''}${t.length ? `<small class="kthi">Còn thiếu ${esc(t.slice(0, 4).join(', '))}${t.length > 4 ? ` và ${t.length - 4} mục nữa` : ''}. <a href="#tt" data-kmo="${d.id}">Nhập thêm</a></small>` : ''}</div><div class="tc"><button type="button" class="btn sm" data-kx="${d.id}" aria-label="Xem ${esc(d.t)}">Xem</button><button type="button" class="btn sm" data-kt="${d.id}" aria-label="Tải ${esc(d.t)}">Tải</button></div></div>`; }).join('')}</div>${kv ? `<div class="kk"><b>Chưa có đơn xin thẻ ngoại kiều</b><p>${kv}</p></div>` : ''}`
    + (ch.some(d => d.mn) ? `<div class="kk"><b>My Number</b><p>Nhập một lần, web lưu trên máy này và in vào đơn. Bỏ trống thì viết tay.</p><div class="kl1 kmn">${['bo', 'me', 'be'].filter(coNg).map(k => `<div class="ko"><label for="mn-${k}">${TEN[k]}</label><input id="mn-${k}" data-mn="${k}" value="${esc(MN[k])}" inputmode="numeric" autocomplete="off" maxlength="14" placeholder="12 số"><small class="kl">${mnLoi(k)}</small></div>`).join('')}</div></div>` : '')
    + `<div class="kk"><p>Chữ ký, ngày nộp và phần của bệnh viện, công ty được để trống. Bạn xem lại từng tờ trước khi in.</p><button type="button" class="btn pri kw" data-ktai="1"${ch.length ? '' : ' disabled'}>Tải ${ch.length} mục đã chọn (1 file PDF)</button><button type="button" class="btn kw" data-krieng="1"${ch.length ? '' : ' disabled'}>Tải riêng từng file</button><div id="kfile" aria-live="polite">${veFile()}</div></div>`;
}
const mnLoi = k => MN[k] && so(MN[k]).length !== 12 ? 'My Number gồm 12 số.' : '';
const veFile = () => file.length ? `<p>Bấm từng file để tải:</p><ul>${file.map(f => `<li><a href="${f.u}" download="${esc(f.n)}">${esc(f.t)}</a></li>`).join('')}</ul>` : '';
function ve(){
  const t = tab();
  $('#kapp').innerHTML = `<nav class="kb3" aria-label="Các phần">${TAB.map(([i, n]) => `<a href="#${i}"${i === t ? ' class="on" aria-current="page"' : ''}>${n}</a>`).join('')}</nav>${hong ? '<div class="kk kthi" role="alert">Máy không cho lưu. Bạn tắt chế độ riêng tư rồi nhập lại, nếu không thông tin sẽ mất khi đóng trang.</div>' : ''}${t === 'viec' ? veViec() : t === 'tai' ? veTai() : veTt()}`;
}
/* vẽ lại mà giữ chỗ con trỏ */
function veGiu(){ const e = document.activeElement, id = e && e.id, d = e && e.dataset && ['kv', 'kg', 'kc', 'kall'].map(k => e.dataset[k] && `[data-${k}="${CSS.escape(e.dataset[k])}"]`).find(Boolean), y = scrollY; ve(); const n = (id && document.getElementById(id)) || (d && $(d)); if (n) n.focus({preventScroll:true}); scrollTo(0, y); }

/* ---------- Tạo và tải file ---------- */
const boFile = () => { file.forEach(f => URL.revokeObjectURL(f.u)); file = []; };
const taiVe = (b, ten) => { const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = ten; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); };
async function chay(b, f){ const t = b.textContent; b.disabled = true; b.textContent = 'Đang tạo…'; try { await f(); b.textContent = 'Đã xong'; } catch(e){ console.error(e); b.textContent = navigator.onLine === false ? 'Cần có mạng, thử lại' : 'Lỗi, thử lại'; } setTimeout(() => { b.disabled = false; b.textContent = t; }, 2200); }
const lam = ds => T.lamFile(ds.flatMap(d => d.lam())), lay1 = id => DON.find(d => d.id === id);
const mnSai = () => tab() === 'tai' && ['bo', 'me', 'be'].some(mnLoi);

/* ---------- Thao tác ---------- */
function doi(k, i, t){
  const q = oCua(k, i), key = k + '.' + i; delete loi[key]; t = t.trim();
  if (t === '\u0001'){ mo[`o-${k}-${i}`] = 1; D[k][i] = ''; luu(); veGiu(); return; }
  if (!t) delete D[k][i];
  else if (q.c && !mo[`o-${k}-${i}`]) D[k][i] = t;
  else { const r = (KIEU[va(q.k)] || DOC.chu)(t); const tl = !r.loi && /^(sinh|hcngay|vao|cm_ngay|cs_ngay)$/.test(i) && r.v > hom() && !(k === 'be' && i === 'sinh') ? 'Ngày này chưa tới. Bạn xem lại nhé.' : ''; if (r.loi || tl){ loi[key] = {t, l:tl || r.loi}; delete D[k][i]; } else D[k][i] = r.v; }
  boFile(); luu(); veGiu();
}
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset; if (!t.closest('#kapp')) return;
  if (d.k) return doi(d.k, d.i, t.value);
  if (d.mn){ MN[d.mn] = t.value.trim(); boFile(); luu(); return veGiu(); }
  if (d.kv){ if (t.checked) D.viec[d.kv] = hom(); else delete D.viec[d.kv]; }
  else if (d.kg){ if (t.checked) D.giay[d.kg] = 1; else delete D.giay[d.kg]; }
  else if (d.kc) D.bo1[d.kc] = t.checked ? 0 : 1;
  else if (d.kall) donHien().forEach(x => { D.bo1[x.id] = t.checked ? 0 : 1; });
  else return;
  boFile(); luu(); veGiu();
});
document.addEventListener('toggle', e => { const m = e.target.dataset && e.target.dataset.mo; if (m) mo[m] = e.target.open ? 1 : 0; }, true);
document.addEventListener('click', e => {
  const a = e.target.closest('[data-kmo]'); if (a){ const ds = thieu(lay1(a.dataset.kmo).can()); ds.forEach(([k, i]) => KHOI[k].forEach((x, n) => { if (x[1].some(q => q.id === i)) mo[k + n] = 1; })); if (ds[0]) setTimeout(() => { const o = document.getElementById(`o-${ds[0][0]}-${ds[0][1]}`); if (o){ o.scrollIntoView({block:'center'}); o.focus({preventScroll:true}); } }, 60); return; }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.kanh) return $('#anh').click();
  if (d.kluu){ luu(); location.hash = 'viec'; return scrollTo(0, 0); }
  if (d.kdien != null){ if (d.kdien !== '0') tuP(d.kdien); D.daHoi = 1; luu(); return ve(); }
  if (d.kxoa){ if (confirm('Xoá hết thông tin bố, mẹ, bé, My Number và các ô đã tick ở tab này? Không lấy lại được.')){ D = TRONG(); D.daHoi = 1; MN = D.mn; loi = {}; mo = {}; boFile(); luu(); ve(); scrollTo(0, 0); } return; }
  if (d.kxong){ if (D.viec[d.kxong]) delete D.viec[d.kxong]; else { D.viec[d.kxong] = hom(); mo['v' + d.kxong] = 0; } luu(); return veGiu(); }
  if (d.kx){ const x = lay1(d.kx), ds = x.lam(); return T.phong().then(() => T.xemTo({ten:x.t, trang:ds.flatMap(y => y.trang)}, `data-kt="${x.id}"`)); }
  if (d.kt || d.ktai || d.krieng){ if (mnSai()){ const i = ['bo', 'me', 'be'].find(mnLoi); return document.getElementById('mn-' + i).focus(); } }
  if (d.kt) return chay(b, async () => taiVe(await lam([lay1(d.kt)]), `${d.kt}.pdf`));
  if (d.ktai) return chay(b, async () => taiVe(await lam(donHien().filter(bat)), 'thu-tuc-cua-con.pdf'));
  if (d.krieng) return chay(b, async () => { boFile(); const l = []; for (const [i, x] of donHien().filter(bat).entries()) l.push({u:URL.createObjectURL(await lam([x])), n:`${i + 1}-${x.id}.pdf`, t:`${i + 1}. ${x.t}${x.j ? ' ' + x.j : ''}`}); file = l; $('#kfile').innerHTML = veFile(); });
});
addEventListener('hashchange', () => { ve(); scrollTo(0, 0); });
/* Lấy từ thông tin đã nhập ở tab Thủ Tục Ở Nhật. Chỉ chép sang, không sửa bên đó. */
function tuP(k){
  const P = docKho('tt-nguoi') || {}, chep = (o, x, m) => m.forEach(([i, p]) => { if (P[x + p] && !o[i]) o[i] = P[x + p]; }), N = [['ten', 'tendau'], ['ten', 'ten'], ['sinh', 'sinh'], ['qt', 'qt'], ['the', 'the'], ['hc', 'hc'], ['cty', 'cty'], ['ctydt', 'ctydt'], ['noisinh', 'noisinh'], ['dantoc', 'dantoc'], ['hcngay', 'hcngay'], ['hcnoi', 'hcnoi'], ['vao', 'vao']];
  chep(D[k], '', N); if (P.vai === QH(k)) chep(D[kia(k)], 'k_', N);
  chep(D.ch, '', ['dc', 'zip', 'dt', 'csq', 'dcen', 'email', 'cm_ngay', 'que'].map(x => [x, x])); chep(D.be, 'be_', [['ten', 'ten'], ['sinh', 'sinh'], ['gt', 'gt'], ['noien', 'noien'], ['dantoc', 'dantoc'], ['tongiao', 'tongiao'], ['que', 'que'], ['tt', 'thuongtru'], ['hc', 'hc'], ['hchan', 'hchan']]); if (P.cm_kh && !D.ch.cuoi) D.ch.cuoi = P.cm_kh;
}
/* Ảnh giấy tờ: dùng lại tt-anh.js, chỉ đổi chỗ nhận kết quả */
Object.assign(T.anh, {nhan:'Giấy này của ai', cur:() => null, ds:() => [{id:'bo', ten:'Bố'}, {id:'me', ten:'Mẹ'}].filter(x => coNg(x.id)), dien(k, v){
  ['ten', 'sinh', 'qt', 'the', 'hc', 'het', 'ctydt'].forEach(i => { if (v[i]) { D[k][i] = v[i]; delete loi[k + '.' + i]; } }); if (v.cty) D[k].cty = v.cty;
  if (VISA.some(x => x[0] === v.visa)) D[k].visa = v.visa; ['dc', 'zip'].forEach(i => { if (v[i] && !D.ch[i]) D.ch[i] = v[i]; }); if (v.dt && !D.ch.dt) D.ch.dt = v.dt; boFile(); luu(); ve(); }});
window.ConTab = {get D(){ return D; }, set(x){ D = {...TRONG(), ...x}; MN = D.mn; luu(); ve(); }, traLoi, DON, thieu, lam};
ve();
})();
