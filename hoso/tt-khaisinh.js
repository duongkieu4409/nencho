/* Khai sinh và hộ chiếu Việt Nam lần đầu cho con sinh ở Nhật, cho tab Thủ Tục Ở Nhật. Nạp sau tt-sinhcon.js.
   Nguồn, xem ngày 31/12/2026:
   Tokyo: https://vnembassy-jp.org/vi/thu-tuc-cap-giay-khai-sinh, https://vnembassy-jp.org/vi/h%E1%BB%99-chi%E1%BA%BFu, https://vnembassy-jp.org/vi/thong-tin-chung-ve-thu-tuc-lanh-su (tỷ giá, giờ nhận)
   Osaka: https://vnconsulate-osaka.org/index.php/vi/thu-tuc-khai-sinh, .../thu-tuc-ho-chieu-pho-thong, .../phi-va-le-phi-lanh-su-0 (Thông tư 264/2016 và 113/2021)
   Fukuoka: https://vnconsulate-fukuoka.org/vi/nhom-cac-thu-tuc-ve-ho-tich/ (mẫu 12, 13, 38), https://vnconsulate-fukuoka.org/vi/thu-tuc-ho-chieu-pho-thong/ */
(() => {
'use strict';
const {DOC, FV, giup, ngayVN, hom, them} = window.TT, {link, lay, CON:{con, KIA, hoa, coKia, khongDau, TRUOC, cachNgay, congNgay, kiaQ}} = window.TT.C, KT = '2026-12-31';
DOC.email = t => { const v = String(t).normalize('NFKC').trim(); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? {v} : {loi:'Địa chỉ email chưa đúng. Bạn ghi lại nhé, ví dụ ten@gmail.com.'}; };
DOC.gio = t => { const m = String(t).normalize('NFKC').match(/(\d{1,2})\s*(?::|h|giờ|時)\s*(\d{1,2})?/i); return m && +m[1] < 24 && +(m[2] || 0) < 60 ? {v:`${m[1].padStart(2, '0')}:${(m[2] || '0').padStart(2, '0')}`} : {loi:'Bạn ghi giờ và phút, ví dụ 14:35.'}; };

/* ---------- Ba nơi nhận hồ sơ ---------- */
const V = 'https://vnembassy-jp.org/vi/', O = 'https://vnconsulate-osaka.org/index.php/vi/', F = 'https://vnconsulate-fukuoka.org/', FU = F + 'wp-content/uploads/';
const NOI = {
  tokyo:{ten:'Đại sứ quán Việt Nam tại Nhật Bản (Tokyo)', ks:V + 'thu-tuc-cap-giay-khai-sinh', hc:V + 'h%E1%BB%99-chi%E1%BA%BFu', dc:'東京都渋谷区元代々木町50-11', dt:'03-3466-3311', gio:'Thứ hai đến thứ sáu, 9:30 đến 12:00 và 14:00 đến 17:00.', anh:'Trang của Đại sứ quán không ghi cỡ ảnh. Bạn gọi 03-3466-3311 hỏi cỡ và số tấm. Ảnh nền trắng, chụp trong 6 tháng.'},
  osaka:{ten:'Tổng Lãnh sự quán Việt Nam tại Osaka', ks:O + 'thu-tuc-khai-sinh', hc:O + 'thu-tuc-ho-chieu-pho-thong', dc:'大阪府堺市堺区市之町東4-2-15', dt:'072-221-6666', gio:'Nhận hồ sơ thứ hai đến thứ sáu, 9:00 đến 12:00. Trả kết quả 15:30 đến 17:00.', anh:'2 tấm, 4 x 6 cm, chụp trong 6 tháng, nền trắng, nhìn thẳng, rõ hai tai.'},
  fukuoka:{ten:'Tổng Lãnh sự quán Việt Nam tại Fukuoka', ks:F + 'vi/nhom-cac-thu-tuc-ve-ho-tich/', hc:F + 'vi/thu-tuc-ho-chieu-pho-thong/', dc:'福岡市博多区中洲5-3-8 アクア博多4F', dt:'092-263-7668', gio:`Xem ${link(F + 'vi/lich-lam-viec/', 'lịch làm việc')}.`, anh:'2 tấm, 3,5 x 4,5 cm, ảnh màu, nền trắng, đủ khuôn mặt, mở mắt, không đội mũ.'},
};
const N = a => NOI[a.csq] || NOI.tokyo, DA = a => a.ksnhat === 'roi', LAI = a => a.qtcm === 'lai', TEN = a => DA(a) ? 'trích lục ghi chú khai sinh' : 'giấy khai sinh';
const HCM = 'https://passport.mofa.gov.vn/', KSM = a => a.csq === 'osaka' ? 'https://forms.office.com/r/' + (DA(a) ? 'fZi8TYyvpp' : 'zURed8Pdc8') : 'https://consul.vnembassy-jp.org/';

/* ---------- Câu hỏi ---------- */
const DT = [['Kinh', 'Kinh', /kinh/], ['Tày', 'Tày', /tay/], ['Thái', 'Thái', /thai/], ['Mường', 'Mường', /muong/], ['Khmer', 'Khmer', /khmer|kho me/], ['Hoa', 'Hoa', /^hoa/]];
const dantoc = (id, nhan, cau, x = {}) => ({id, chung:true, nhan, hoi:cau, chon:DT, khac:true, ...x});
const DICH = a => !DA(a) && a.dich === 'co', nhieu = l => l.map(q => ({...q, khi:DICH}));
const hoi = [
  {id:'csq', chung:true, boqua:false, nhan:'Nơi nộp', hoi:'Bạn nộp ở đâu?', giup:'Chọn nơi quản lý chỗ bạn ở. Không chắc thì gọi hỏi: Tokyo 03-3466-3311, Osaka 072-221-6666, Fukuoka 092-263-7668.', chon:[['tokyo', 'Đại sứ quán ở Tokyo', /tokyo|dai su/], ['osaka', 'Tổng lãnh sự quán Osaka', /osaka/], ['fukuoka', 'Tổng lãnh sự quán Fukuoka', /fukuoka/]]},
  {id:'ksnhat', boqua:false, nhan:'Khai sinh bên Nhật', hoi:'Bạn đã nộp giấy khai sinh của bé (出生届) ở 区役所 hoặc 市役所 chưa?', giup:'Chưa nộp thì bên Việt Nam cấp giấy khai sinh. Nộp rồi thì cấp trích lục ghi chú khai sinh. Hai loại đều dùng được để làm hộ chiếu cho bé.', chon:[['chua', 'Chưa nộp', /chua/], ['roi', 'Đã nộp', /roi|da /]], xoa:['dich'],
    nhac:v => v === 'chua' ? 'Bên Nhật vẫn bắt buộc nộp 出生届 trong 14 ngày, tính cả ngày sinh. Muốn lấy giấy khai sinh Việt Nam thì phải làm ở cơ quan Việt Nam trước, rồi kịp nộp bên Nhật.' : ''},
  ...con('vai', 'k_dau'),
  {id:'qtcm', khi:coKia, boqua:false, nhan:'Quốc tịch bố mẹ', hoi:'Bố và mẹ bé đều có quốc tịch Việt Nam phải không?', chon:[['vn', 'Đúng, cả hai', /dung|ca hai|phai/], ['lai', 'Một người có quốc tịch nước khác', /mot|khac|khong/]]},
  ...con('be_ten', 'be_sinh', 'be_gt'),
  {id:'be_noien', chung:true, nhan:'Nơi sinh viết chữ Latin', hoi:'Bé sinh ở quận hoặc thành phố nào, tỉnh nào của Nhật? Viết chữ Latin.', vd:'Shinjuku-ku, Tokyo'},
  dantoc('be_dantoc', 'Dân tộc của bé', 'Dân tộc của bé?'),
  {id:'be_tongiao', chung:true, nhan:'Tôn giáo của bé', hoi:'Tôn giáo của bé?', giup:'Không theo đạo nào thì chọn Không, đừng để trống.', chon:[['Không', 'Không', /khong/], ['Phật giáo', 'Phật giáo', /phat/], ['Công giáo', 'Công giáo', /cong giao|thien chua/]], khac:true},
  {id:'be_que', chung:true, nhan:'Quê quán của bé', hoi:'Quê quán của bé ở Việt Nam?', giup:'Theo quê bố hoặc quê mẹ. Ghi tên xã, tỉnh mới sau sáp nhập. Từ 1/7/2025 giấy tờ mới in theo địa danh mới.', vd:'xã Cẩm Bình, tỉnh Hà Tĩnh'},
  {id:'be_thuongtru', chung:true, nhan:'Địa chỉ thường trú ở Việt Nam', hoi:'Địa chỉ thường trú ở Việt Nam?', giup:'Tờ khai hộ chiếu bắt buộc có ô này. Ghi theo địa danh mới sau sáp nhập.', goiy:a => [a.be_que].filter(Boolean), vd:'thôn 3, xã Cẩm Bình, tỉnh Hà Tĩnh'},
  /* Bạn */
  {id:'tendau', chung:true, boqua:false, nhan:'Họ tên có dấu của bạn', kieu:'tenvn', hoi:'Họ tên của bạn, viết có dấu?', vd:'Nguyễn Văn A'}, ...lay('sinh'), {...lay('qt')[0], khi:LAI},
  dantoc('dantoc', 'Dân tộc của bạn', 'Dân tộc của bạn?'),
  {id:'dcen', chung:true, kieu:'latin', nhan:'Địa chỉ chữ Latin', hoi:'Địa chỉ ở Nhật, viết bằng chữ Latin?', vd:'1-6-1-101 YOTSUYA, SHINJUKU-KU, TOKYO'}, {...lay('dt')[0], hoi:'Số điện thoại di động của bạn?'},
  {id:'email', chung:true, kieu:'email', nhan:'Email', hoi:'Email của bạn?', giup:'Tờ khai trên mạng gửi mã và kết quả về email này.', vd:'ten@gmail.com'}, {...lay('hc')[0], hoi:'Số hộ chiếu của bạn?'},
  {id:'hcngay', chung:true, nhan:'Ngày cấp hộ chiếu', kieu:'ngay', hoi:'Hộ chiếu của bạn cấp ngày nào?', vd:'5/6/2024', xem:TRUOC},
  {id:'hcnoi', chung:true, nhan:'Nơi cấp hộ chiếu', hoi:'Nơi cấp hộ chiếu của bạn?', chon:[['Cục Quản lý xuất nhập cảnh', 'Cục Quản lý xuất nhập cảnh', /cuc|viet nam/], ['Đại sứ quán Việt Nam tại Nhật Bản', 'Đại sứ quán ở Nhật', /dai su/]], khac:true},
  /* Bố hoặc mẹ kia */
  ...[{id:'k_tendau', chung:true, boqua:false, nhan:a => 'Họ tên ' + KIA(a), kieu:'tenvn', hoi:a => `Họ tên của ${KIA(a)}, viết có dấu?`, vd:'Trần Thị B'}, kiaQ('sinh', {hoi:a => `Ngày sinh của ${KIA(a)}?`, nhan:a => 'Ngày sinh ' + KIA(a)}), kiaQ('qt', {hoi:a => `Quốc tịch của ${KIA(a)}?`, nhan:a => 'Quốc tịch ' + KIA(a), khi:LAI}),
    dantoc('k_dantoc', a => 'Dân tộc ' + KIA(a), a => `Dân tộc của ${KIA(a)}? Người nước ngoài thì bấm Bỏ qua.`, {nhe:true}),
    {id:'k_cung', nhan:'Ở cùng địa chỉ', boqua:false, hoi:a => `${hoa(KIA(a))} có ở cùng địa chỉ với bạn không?`, chon:[['co', 'Có', /^co|cung/], ['khong', 'Không', /khong/]], xoa:['k_dcen']},
    {id:'k_dcen', khi:a => coKia(a) && a.k_cung === 'khong', kieu:'latin', nhan:a => 'Địa chỉ ' + KIA(a), hoi:a => `Địa chỉ hiện nay của ${KIA(a)}, viết chữ Latin?`, vd:'1-1 UMEDA, KITA-KU, OSAKA'}, kiaQ('hc', {hoi:a => `Số hộ chiếu của ${KIA(a)}?`, nhan:a => 'Hộ chiếu ' + KIA(a)})].map(q => ({...q, khi:q.khi || coKia})),
  ...con('cm_kh', 'cm_ngay'),
  {id:'cm_so', khi:a => a.cm_kh === 'co', nhe:true, nhan:'Số giấy kết hôn', hoi:'Số giấy chứng nhận kết hôn?', giup:'Tờ khai trên mạng có hỏi. Không nhớ thì bấm Bỏ qua.', vd:'12/2025'},
  {id:'cm_noi', khi:a => a.cm_kh === 'co', nhe:true, nhan:'Nơi đăng ký kết hôn', hoi:'Đăng ký kết hôn ở đâu?', vd:'UBND xã Cẩm Bình, tỉnh Hà Tĩnh'},
  {id:'bansao', khi:a => a.csq === 'fukuoka', nhan:'Số bản sao', hoi:a => `Bạn cần thêm mấy bản sao ${TEN(a)}?`, giup:'Mỗi bản sao thu phí 5 USD. Không cần thì gõ 0.', vd:'2', xem:v => /^\d{1,2}$/.test(v) ? '' : 'Bạn chỉ ghi số, ví dụ 2.'},
  ...['zip', 'dc'].map(id => id === 'zip' ? {id:'zip', chung:true, kieu:'chu', nhan:'Mã bưu điện', hoi:'Mã bưu điện nhà bạn ở Nhật?', vd:'160-0004'} : lay('dc')[0]).map(q => ({...q, khi:a => a.csq === 'fukuoka'})),
  /* Bản dịch giấy chứng sinh */
  {id:'dich', khi:a => !DA(a), boqua:false, nhan:'Bản dịch giấy chứng sinh', hoi:'Web làm luôn bản dịch giấy chứng sinh (出生証明書) nhé?', giup:'Cần cầm giấy chứng sinh của bệnh viện để trả lời thêm khoảng 10 câu.', chon:[['co', 'Làm luôn', /co|lam|ok|dong y/], ['khong', 'Không cần', /khong/]]},
  ...nhieu([{id:'cs_gio', nhan:'Giờ sinh', kieu:'gio', hoi:'Giờ sinh ghi trên giấy (生まれたとき)?', giup:'午後 là buổi chiều, ví dụ 午後2時35分 thì ghi 14:35.', vd:'14:35'},
    {id:'cs_loai', nhan:'Loại nơi sinh', hoi:'Nơi sinh được khoanh loại nào (出生したところの種別)?', chon:[['Bệnh viện', '病院, bệnh viện', /benh vien/], ['Phòng khám', '診療所, phòng khám', /phong kham/], ['Nhà hộ sinh', '助産所, nhà hộ sinh', /ho sinh/], ['Nhà riêng', '自宅, nhà riêng', /nha rieng/]], khac:true},
    {id:'cs_ten', nhan:'Tên bệnh viện', hoi:'Tên bệnh viện, viết chữ Latin?', vd:'Shinjuku Hospital'}, {id:'cs_dc', nhan:'Địa chỉ bệnh viện', hoi:'Địa chỉ bệnh viện, viết chữ Latin?', vd:'1-2-3 Nishi-Shinjuku, Shinjuku-ku, Tokyo'},
    {id:'cs_can', nhan:'Cân nặng', hoi:'Cân nặng lúc sinh, tính bằng gam (体重)?', vd:'3150', xem:v => /^\d{3,4}$/.test(v) ? '' : 'Bạn chỉ ghi số gam, ví dụ 3150.'}, {id:'cs_dai', nhan:'Chiều dài', hoi:'Chiều dài lúc sinh, tính bằng cm (身長)?', vd:'49.5', xem:v => /^\d{2}([.,]\d)?$/.test(v) ? '' : 'Bạn ghi số cm, ví dụ 49.5.'},
    {id:'cs_don', nhan:'Sinh đơn hay sinh đôi', hoi:'Sinh một hay sinh đôi trở lên (単胎・多胎)?', chon:[['Sinh một', '単胎, sinh một', /mot/], ['Sinh đôi trở lên', '多胎, sinh đôi trở lên', /doi/]]},
    {id:'cs_tuan', nhan:'Tuổi thai', hoi:'Tuổi thai lúc sinh (妊娠週数)?', vd:'39 tuần 2 ngày'}, {id:'cs_con', nhan:'Số con đã sinh', hoi:'Mẹ đã sinh mấy con, tính cả bé này (出生子)?', vd:'1', xem:v => /^\d{1,2}$/.test(v) ? '' : 'Bạn chỉ ghi số, ví dụ 1.'},
    {id:'cs_ngay', nhan:'Ngày ký giấy chứng sinh', kieu:'ngay', hoi:'Bác sĩ ký giấy ngày nào?', vd:'6/12/2026', xem:TRUOC}, {id:'cs_ai', nhan:'Người ký giấy', hoi:'Ai ký giấy chứng sinh?', chon:[['Bác sĩ', '医師, bác sĩ', /bac si/], ['Nữ hộ sinh', '助産師, nữ hộ sinh', /ho sinh/]], khac:true}, {id:'cs_aiten', nhan:'Tên người ký', hoi:'Tên người ký, viết chữ Latin?', vd:'Yamada Taro'}]),
];

/* ---------- Giấy web tự vẽ, chữ tiếng Việt ---------- */
const SO = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
const chuSo = n => n < 10 ? SO[n] : n < 20 ? 'mười' + (n % 10 ? ' ' + (n === 15 ? 'lăm' : SO[n % 10]) : '') : SO[n / 10 | 0] + ' mươi' + (n % 10 ? ' ' + ({1:'mốt', 5:'lăm'}[n % 10] || SO[n % 10]) : '');
const chuNam = y => { const t = y % 1000 / 100 | 0, r = y % 100; return `${SO[y / 1000 | 0]} nghìn ${SO[t]} trăm` + (r ? ' ' + (r < 10 ? 'linh ' + SO[r] : chuSo(r)) : ''); };
const chuNgay = v => { if (!v) return ''; const [y, m, d] = v.split('-').map(Number); return `Ngày ${chuSo(d)}, tháng ${m === 4 ? 'tư' : chuSo(m)}, năm ${chuNam(y)}`; };
const GT = v => v === '男' ? 'Nam' : v === '女' ? 'Nữ' : '', QT = v => ({'ベトナム':'Việt Nam', '中国':'Trung Quốc', 'フィリピン':'Philippines', 'インドネシア':'Indonesia', 'ネパール':'Nepal', 'ミャンマー':'Myanmar', '日本':'Nhật Bản'}[v] || v || '');
const toi = a => ({ten:a.tendau, sinh:a.sinh, dt:a.dantoc, qt:LAI(a) ? QT(a.qt) : 'Việt Nam', dc:a.dcen, hc:a.hc}), kia = a => coKia(a) ? {ten:a.k_tendau, sinh:a.k_sinh, dt:a.k_dantoc, qt:LAI(a) ? QT(a.k_qt) : 'Việt Nam', dc:a.k_cung === 'co' ? a.dcen : a.k_dcen, hc:a.k_hc} : {};
const cha = a => a.vai === '父' ? toi(a) : kia(a), me = a => a.vai === '母' ? toi(a) : kia(a), LA = a => a.vai === '父' ? 'Cha' : 'Mẹ';
const L = 62, R = 533, trang = f => ({ve:(x, z) => { const g = giup(x, z, FV); f(g, x, z); }});
const giua = (g, t, y, s, b) => g.chu(t, (595.28 - g.rong(t, s, b)) / 2, y, s, b);
/* Dòng kẻ chấm: o = [[nhãn, nội dung, điểm cuối], ...]. Nội dung dài thì thu chữ, vẫn dài thì xuống dòng thứ hai. Trả về y dòng sau. */
function dong(g, x, z, y, o, buoc = 23){
  let X = L, them2 = 0;
  o.forEach(([nhan, v, cuoi = R]) => { g.chu(nhan, X, y, 11); const a = X + g.rong(nhan, 11) + 4, w = cuoi - a; v = String(v == null ? '' : v); let s = 11, l = [v];
    while (s > 9 && g.rong(v, s, 600) > w - 4) s -= .25; if (v && g.rong(v, s, 600) > w - 4){ g.rong(v, 10.5, 600); s = 10.5; const c = g.goi(v, w - 4)[0], du = v.slice(c.length).trim(); l = [c, du]; }
    x.save(); x.setLineDash([1.1 * z, 2 * z]); g.ke(a, y + 3, cuoi, y + 3, .8); if (l[1]){ g.ke(L, y + buoc + 3, R, y + buoc + 3, .8); them2 = buoc; } x.restore();
    if (l[0]) g.chu(l[0], a + 2, y, s, 600); if (l[1]){ let s2 = 10.5; while (s2 > 7 && g.rong(l[1], s2, 600) > R - L - 4) s2 -= .25; g.chu(l[1], L + 2, y + buoc, s2, 600); } X = cuoi + 6; });
  return y + buoc + them2;
}
const doan = (g, t, y, s = 11) => { g.rong(t, s); g.goi(t, R - L).forEach(l => { g.chu(l.trim(), L, y, s); y += s * 1.5; }); return y; };
const quocHieu = g => { giua(g, 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', 56, 12, 700); giua(g, 'Độc lập - Tự do - Hạnh phúc', 74, 12, 600); g.ke(222, 80, 373, 80); };
const o2 = (g, t, X, y, dau) => { g.chu(t, X, y, 11); const b = X + g.rong(t, 11) + 6; g.hop(b, y - 10, 12, 12); if (dau){ g.ke(b + 2.5, y - 4, b + 5, y - 1, 1.4); g.ke(b + 5, y - 1, b + 10, y - 8.5, 1.4); } return b + 24; };
/* Mẫu 12 (đăng ký khai sinh) và mẫu 13 (ghi vào sổ hộ tịch việc khai sinh) của Tổng lãnh sự quán Fukuoka */
const toKhai = a => trang((g, x, z) => { const d = DA(a), t = toi(a), c = cha(a), m = me(a), D = (y, ...o) => dong(g, x, z, y, o, 22); quocHieu(g);
  giua(g, d ? 'TỜ KHAI GHI VÀO SỔ HỘ TỊCH VIỆC KHAI SINH' : 'TỜ KHAI ĐĂNG KÝ KHAI SINH', 108, 15, 700); giua(g, 'Kính gửi: Tổng Lãnh sự quán Việt Nam tại Fukuoka, Nhật Bản', 130, 11.5, 600); let y = 158;
  const hc = [t.hc, a.hcngay && 'cấp ngày ' + ngayVN(a.hcngay), a.hcnoi].filter(Boolean).join(', '), nguoiTa = (p, l) => { y = D(y, [`Họ, chữ đệm, tên người ${l}:`, p.ten]); y = D(y, ['Năm sinh:', (p.sinh || '').slice(0, 4), 190], ['Dân tộc:', p.dt, 350], ['Quốc tịch:', p.qt]); y = D(y, [d ? 'Nơi cư trú hiện nay:' : 'Nơi cư trú (tại Nhật Bản):', p.dc]); };
  y = D(y, ['Họ, chữ đệm, tên người yêu cầu:', t.ten]);
  if (d){ y = D(y, ['Nơi cư trú tại Nhật Bản:', t.dc]); y = D(y, ['Số điện thoại:', a.dt]); y = D(y, ['Số hộ chiếu (ngày cấp, nơi cấp):', hc]); y = D(y, ['Quan hệ với người được ghi vào Sổ hộ tịch việc khai sinh:', LA(a)]); y = doan(g, 'Đề nghị cơ quan ghi vào Sổ hộ tịch việc khai sinh cho người có tên dưới đây:', y); }
  else { y = D(y, ['Nơi cư trú (tại Nhật Bản):', t.dc]); y = D(y, ['Giấy tờ tùy thân (số Hộ chiếu/CCCD):', t.hc && 'Hộ chiếu ' + hc]); y = D(y, ['Quan hệ với người được khai sinh:', LA(a)]); y = doan(g, 'Đề nghị cơ quan đăng ký khai sinh cho người dưới đây:', y); }
  y += 6; y = D(y, ['Họ, chữ đệm, tên:', a.be_ten]); y = D(y, ['Ngày, tháng, năm sinh:', ngayVN(a.be_sinh), 262], ['ghi bằng chữ:', chuNgay(a.be_sinh)]);
  y = D(y, ['Giới tính:', GT(a.be_gt), 190], ['Dân tộc:', a.be_dantoc, 350], ['Quốc tịch:', 'Việt Nam']); y = D(y, ['Nơi sinh:', a.be_noien && a.be_noien + ', Nhật Bản']); y = D(y, ['Quê quán:', a.be_que]); nguoiTa(m, 'mẹ'); nguoiTa(c, 'cha');
  if (d){ y = D(y, ['Đã được đăng ký khai sinh tại:', '']); y = D(y, ['Giấy khai sinh số:', '', 300], ['cấp ngày:', '']); }
  y = doan(g, d ? 'Tôi cam đoan những nội dung khai trên đây là đúng sự thật và chịu trách nhiệm trước pháp luật Việt Nam về cam đoan của mình.' : 'Tôi cam đoan nội dung đề nghị đăng ký khai sinh trên đây là đúng sự thật, được sự thỏa thuận nhất trí của các bên liên quan theo quy định pháp luật. Tôi chịu hoàn toàn trách nhiệm trước pháp luật về nội dung cam đoan của mình.', y + 2, 10.5) + 6;
  const n = +(a.bansao || 0), co = a.bansao !== '' && a.bansao != null; let X = o2(g, 'Đề nghị cấp bản sao:  Có', L, y, co && n > 0); X = o2(g, 'Không', X, y, co && !n); g.chu('Số lượng: ' + (n || '......') + ' bản', X, y, 11);
  y += 24; g.chu('Làm tại: Fukuoka, ngày ......... tháng ......... năm ..............', 250, y, 11); g.chu('Người yêu cầu', 356, y + 18, 11, 600); g.chu('(Ký, ghi rõ họ, chữ đệm, tên)', 320, y + 33, 10);
});
/* Mẫu 38: phiếu đề nghị của Fukuoka */
const phieu = a => trang((g, x, z) => { const D = (y, ...o) => dong(g, x, z, y, o, 26); giua(g, 'PHIẾU ĐỀ NGHỊ VÀ THÔNG TIN LIÊN HỆ', 70, 16, 700); giua(g, 'Mọi thông tin cần được khai đầy đủ để hồ sơ hợp lệ', 90, 10.5); let y = 124;
  y = D(y, ['Tên của người trong hồ sơ/Name:', a.be_ten]); y = D(y, ['Điện thoại* (Tel):', a.dt]); y = D(y, ['Email*:', a.email]); y = D(y, ['Ngày nộp hồ sơ*/Date:', '', 330]); y = D(y, ['Yupack Tracking Number:', '']); y = D(y, ['Địa chỉ gửi trả hồ sơ*: 〒', [a.zip, a.dc].filter(Boolean).join(' ')]);
  y = D(y, ['Loại giấy tờ yêu cầu được cấp:', DA(a) ? 'Trích lục ghi chú khai sinh, hộ chiếu lần đầu' : 'Giấy khai sinh, hộ chiếu lần đầu']); y = D(y, ['SỐ TIỀN GỬI KÈM THEO:', '', 330]); y += 10;
  g.chu('Giấy tờ có trong hồ sơ', L, y, 11.5, 700); g.chu('Đề nghị TLSQ dịch', 440, y, 9.5, 600); y += 10;
  ['Phiếu đề nghị và thông tin liên hệ (tiếng Việt)', DA(a) ? 'Tờ khai xin cấp trích lục ghi chú khai sinh (tiếng Việt)' : 'Tờ khai xin cấp Giấy khai sinh (tiếng Việt)', 'Tờ khai xin cấp hộ chiếu, 2 ảnh (tiếng Việt)', DA(a) ? 'Giấy thụ lý khai sinh của Shiyakusho (tiếng Nhật)' : 'Giấy chứng sinh 出生証明書 (tiếng Nhật)', 'Phiếu cư trú 住民票, bản sao thẻ cư trú (tiếng Nhật)', 'Bản sao hộ chiếu của cha, mẹ', a.cm_kh === 'co' ? 'Bản sao giấy chứng nhận kết hôn' : '', ''].forEach((t, i) => { g.hop(L, y, 368, 26); g.hop(430, y, 103, 26); g.chu(`${i + 1}/ ${t}`, L + 7, y + 17, 10.5); if (i === 3 || i === 4) o2(g, 'CÓ', 462, y + 17, false); y += 26; });
  doan(g, 'Giấy tờ bằng tiếng Nhật cần được dịch và công chứng sang tiếng Việt. Nếu chưa được dịch, đánh dấu vào cột đề nghị dịch.', y + 20, 10);
});
/* Bảng hai cột, tự sang trang */
function bang(ten, mo, nhom, cuoi){
  const m = giup(document.createElement('canvas').getContext('2d'), 1, FV), W1 = 172, W2 = R - L - W1, ps = [[]]; let y = 104;
  const cat = (t, w, b) => { m.rong(t || ' ', 10.5, b); return m.goi(String(t || ''), w - 12); };
  nhom.forEach(([n, ds]) => { if (y > 700){ ps.push([]); y = 56; } y += 16; ps.at(-1).push({n, y}); y += 8; ds.forEach(([k, v]) => { const a = cat(k, W1, 400), b = cat(v, W2, 600), h = Math.max(a.length, b.length) * 14 + 8; if (y + h > 795){ ps.push([]); y = 50; } ps.at(-1).push({a, b, y, h}); y += h; }); });
  if (cuoi && y > 660) { ps.push([]); y = 50; } const yc = y;
  return ps.map((p, i) => trang((g, x, z) => { if (!i){ giua(g, ten, 62, 15, 700); giua(g, mo, 82, 10); } p.forEach(r => { if (r.n) return g.chu(r.n, L, r.y, 12, 700); g.hop(L, r.y, W1, r.h, .5); g.hop(L + W1, r.y, W2, r.h, .5); r.a.forEach((l, j) => g.chu(l, L + 6, r.y + 15 + j * 14, 10.5)); r.b.forEach((l, j) => g.chu(l, L + W1 + 6, r.y + 15 + j * 14, 10.5, 600)); }); if (cuoi && i === ps.length - 1) cuoi(g, x, z, yc + 26); }));
}
const TRONG = '(để trống)', nguoiB = (p, l) => [[`Họ tên ${l}`, p.ten], ['Ngày sinh', ngayVN(p.sinh)], ['Dân tộc', p.dt], ['Quốc tịch', p.qt], ['Nơi cư trú', p.dc], ['Số hộ chiếu', p.hc]];
const bangKhai = a => { const c = cha(a), m = me(a), p = (a.be_ten || '').split(' '), mang = a.csq !== 'fukuoka';
  return bang('BẢNG CHÉP KHI KHAI TRÊN MẠNG', 'Mở tờ khai trên mạng rồi chép theo bảng này. Tờ này không phải nộp.', [
    ...(mang ? [[(a.csq === 'osaka' ? 'A. Tờ khai khai sinh, Osaka: ' : 'A. Tờ khai khai sinh, Đại sứ quán: ') + KSM(a).replace('https://', ''), [['Chọn thủ tục', DA(a) ? 'Cấp trích lục ghi chú khai sinh' : 'Đăng ký khai sinh'], ['Người yêu cầu', a.tendau], ['Ngày sinh người yêu cầu', ngayVN(a.sinh)], ['Giới tính người yêu cầu', a.vai === '父' ? 'Nam' : 'Nữ'], ['Email', a.email], ['Điện thoại', a.dt], ['Giấy tờ tùy thân', ['Hộ chiếu', a.hc].filter(Boolean).join(' ')], ['Ngày cấp, nơi cấp', [ngayVN(a.hcngay), a.hcnoi].filter(Boolean).join(', ')], ['Quan hệ với bé', LA(a)]]],
      ['Phần của bé', [['Họ, chữ đệm, tên', a.be_ten], ['Ngày sinh', ngayVN(a.be_sinh)], ['Ngày sinh bằng chữ', chuNgay(a.be_sinh)], ['Giới tính', GT(a.be_gt)], ['Dân tộc', a.be_dantoc], ['Quốc tịch', 'Việt Nam'], ['Nơi sinh', a.be_noien && a.be_noien + ', Nhật Bản'], ['Quê quán', a.be_que]]],
      ...(m.ten ? [['Phần của mẹ', nguoiB(m, 'mẹ')]] : []), ...(c.ten ? [['Phần của cha', nguoiB(c, 'cha')]] : []), ...(a.cm_kh === 'co' ? [['Kết hôn', [['Ngày đăng ký', ngayVN(a.cm_ngay)], ['Số giấy', a.cm_so], ['Nơi đăng ký', a.cm_noi]]]] : [])] : []),
    [(mang ? 'B. ' : '') + 'Tờ khai hộ chiếu: passport.mofa.gov.vn', [['Nội dung yêu cầu', 'Cấp hộ chiếu lần đầu'], ['Cấp hộ chiếu điện tử?', 'KHÔNG. Trang của Fukuoka ghi loại gắn chíp dành cho người từ 14 tuổi.'], ['Ảnh', 'File JPG, tỉ lệ 3 x 4, nền trắng, từ 300 dpi, chụp trong 6 tháng, rõ hai tai'], ['1. Họ', p[0]], ['Chữ đệm và tên', p.slice(1).join(' ')], ['2. Giới tính', GT(a.be_gt)], ['3. Ngày sinh', ngayVN(a.be_sinh)], ['Nơi sinh', 'Chọn "Sinh ở nước ngoài", rồi chọn Nhật Bản'], ['4. Số CCCD, định danh', TRONG + ' vì bé chưa có'], ['5. Dân tộc', a.be_dantoc], ['6. Tôn giáo', a.be_tongiao], ['Email', a.email], ['7. Số điện thoại', a.dt], ['8. Địa chỉ ở nước ngoài', a.dcen], ['9. Thường trú trong nước', a.be_thuongtru], ['10. Nghề nghiệp', 'Ô bắt buộc. Trang không hướng dẫn cách ghi cho trẻ nhỏ, bạn có thể ghi "Trẻ em".'], ['11. Cơ quan', TRONG], ['12. Gia đình, cha', c.ten ? `${c.ten}, sinh ${ngayVN(c.sinh)}` : TRONG], ['12. Gia đình, mẹ', m.ten ? `${m.ten}, sinh ${ngayVN(m.sinh)}` : TRONG], ['13. Thân nhân ở Việt Nam', 'Ghi ông bà hoặc người thân của bé, nếu có'], ['14. Xuất cảnh Việt Nam', TRONG + ' vì bé sinh ở Nhật'], ['15. Hộ chiếu cũ', TRONG]]],
  ]); };
const banDich = a => bang('GIẤY CHỨNG SINH', '(Bản dịch từ tiếng Nhật: 出生証明書)', [['Nội dung', [['Họ tên trẻ (子の氏名)', a.be_ten], ['Giới tính (男女の別)', GT(a.be_gt)], ['Thời gian sinh (生まれたとき)', [a.cs_gio && a.cs_gio.replace(':', ' giờ ') + ' phút', a.be_sinh && 'ngày ' + ngayVN(a.be_sinh)].filter(Boolean).join(', ')], ['Loại nơi sinh (種別)', a.cs_loai], ['Tên cơ sở (施設の名称)', a.cs_ten], ['Địa chỉ nơi sinh (出生したところ)', a.cs_dc], ['Cân nặng (体重)', a.cs_can && a.cs_can + ' gam'], ['Chiều dài (身長)', a.cs_dai && a.cs_dai + ' cm'], ['Sinh một, sinh nhiều (単胎・多胎)', a.cs_don], ['Họ tên mẹ (母の氏名)', me(a).ten], ['Tuổi thai (妊娠週数)', a.cs_tuan], ['Số con mẹ đã sinh (出生子)', a.cs_con && a.cs_con + ' người, tính cả trẻ này']]],
  ['Xác nhận', [['Ngày chứng nhận', ngayVN(a.cs_ngay)], ['Người chứng nhận', a.cs_ai], ['Họ tên người chứng nhận', a.cs_aiten]]]], (g, x, z, y) => { y = doan(g, 'Tôi cam đoan đã dịch đúng nội dung của giấy tờ gốc.', y, 11) + 6; dong(g, x, z, y, [['Người dịch:', a.tendau, 330]]); g.chu('Ngày ......... tháng ......... năm ..............', 320, y + 30, 11); g.chu('Người dịch ký tên', 376, y + 48, 11, 600); });
const giay = a => [{id:'bang-khai', ten:'Bảng chép khi khai trên mạng', trang:bangKhai(a)},
  {id:'to-khai-khai-sinh', khi:b => b.csq === 'fukuoka', ten:DA(a) ? 'Tờ khai ghi vào sổ hộ tịch việc khai sinh' : 'Tờ khai đăng ký khai sinh', trang:[toKhai(a)]},
  {id:'phieu-de-nghi', khi:b => b.csq === 'fukuoka', ten:'Phiếu đề nghị và thông tin liên hệ', trang:[phieu(a)]}, {id:'ban-dich-chung-sinh', khi:DICH, ten:'Bản dịch giấy chứng sinh', trang:banDich(a)}];

/* ---------- Danh sách giấy ---------- */
const canco = a => { const n = N(a), fk = a.csq === 'fukuoka', os = a.csq === 'osaka';
  return [
    {ten:'Web đã điền sẵn', web:true, ds:[{f:'bang-khai', t:'Bảng chép khi khai trên mạng', d:fk ? 'Dùng để khai tờ hộ chiếu. Không phải nộp.' : 'Dùng để khai tờ khai sinh và tờ hộ chiếu. Không phải nộp.'}, ...(fk ? [{f:'to-khai-khai-sinh', t:DA(a) ? 'Tờ khai ghi vào sổ hộ tịch việc khai sinh' : 'Tờ khai đăng ký khai sinh', d:'Web vẽ lại theo mẫu của Tổng lãnh sự quán Fukuoka. Bạn ký tên và ghi ngày.' + (DA(a) ? ' Chép thêm nơi cấp, số và ngày trên giấy thụ lý khai sinh.' : ''), l:FU + (DA(a) ? '2023/10/13.-TO-KHAI-GHI-VAO-SO-HO-TICH-VIEC-KHAI-SINH.doc' : '2023/10/12.-TO-KHAI-DANG-KY-KHAI-SINH.doc'), lt:'Mẫu gốc'}, {f:'phieu-de-nghi', t:'Phiếu đề nghị và thông tin liên hệ', d:'Bạn tự ghi ngày nộp và số tiền. Đánh dấu nếu muốn nhờ dịch.', l:FU + '2023/10/38.-PHIEU-DE-NGHI-VA-THONG-TIN-LIEN-HE.doc', lt:'Mẫu gốc'}] : []),
      ...(DICH(a) ? [{f:'ban-dich-chung-sinh', t:'Bản dịch giấy chứng sinh', j:'出生証明書の翻訳', d:a.csq === 'tokyo' ? 'Đại sứ quán cho tự dịch, rồi chứng thực chữ ký người dịch tại đó. Chưa ký trước, đợi tới quầy.' : `Nơi này ghi bản dịch phải do cơ quan có thẩm quyền làm. Bạn gọi ${n.dt} hỏi có nhận bản tự dịch không.`}] : [])]},
    {ten:'Bạn khai trên mạng rồi in ra', ds:[...(fk ? [] : [{t:DA(a) ? 'Tờ khai cấp trích lục ghi chú khai sinh' : 'Tờ khai đăng ký khai sinh', d:os ? 'Khai xong, tờ khai được gửi vào email. Bạn in ra để nộp.' : 'Khai xong có tờ khai và phiếu đề nghị kèm mã QR. Bạn in cả hai.', l:KSM(a), lt:'Khai'}]), {t:'Tờ khai hộ chiếu của bé, loại cấp lần đầu', d:'In ra, dán ảnh, ký tên. Ô có dấu * là bắt buộc.' + (fk ? ` Trang khai sinh của Fukuoka vẫn để mẫu giấy cũ, trang hộ chiếu thì ghi khai trên mạng. Bạn gọi ${n.dt} hỏi nộp mẫu nào.` : ''), l:HCM, lt:'Khai'}]},
    {ten:'Giấy của bé', ds:[DA(a) ? {t:os ? 'Bản sao giấy khai sinh do bên Nhật cấp' : 'Giấy thụ lý khai sinh, bản chính', j:'出生届受理証明書', d:'Xin ở nơi đã nộp 出生届. Kèm bản dịch tiếng Việt đã công chứng hoặc chứng thực chữ ký người dịch.'} : {t:'Giấy chứng sinh, bản gốc có dấu đỏ', j:'出生証明書', d:'Xin bệnh viện 2 bản: 1 bản nộp ở đây, 1 bản để nộp 出生届 bên Nhật. Kèm bản dịch tiếng Việt đã công chứng hoặc chứng thực chữ ký người dịch.'}, {t:'Ảnh của bé', j:'証明写真', d:n.anh},
      {t:`Bản sao ${TEN(a)}`, d:'Hộ chiếu cho trẻ dưới 14 tuổi cần giấy này. Làm hai việc cùng lúc thì hỏi quầy có phải nộp riêng không.'}]},
    {ten:'Giấy của bố mẹ', ds:[{t:'Phiếu cư trú, bản gốc', j:'住民票', d:'Của cả bố và mẹ nếu cùng ở Nhật. Xin ở 区役所 hoặc 市役所.' + (os ? ' Trang của Osaka ghi chung là giấy chứng minh nơi cư trú.' : '')}, {t:'Bản sao thẻ cư trú hai mặt', j:'在留カード（写し）', d:'Của bố và mẹ. Mang bản gốc để đối chiếu.'}, {t:'Bản sao hộ chiếu trang 2 và 3', j:'パスポート（写し）', d:'Của bố và mẹ. Mang bản gốc.'},
      ...(a.cm_kh === 'co' ? [{t:'Bản sao giấy chứng nhận kết hôn', j:'婚姻証明書', d:'Kết hôn ở nước ngoài thì dùng trích lục ghi chú kết hôn do cơ quan Việt Nam cấp.'}] : []), ...(fk ? [{t:'Bản sao căn cước công dân của bố mẹ, nếu có'}] : []),
      ...(LAI(a) ? [{t:'Văn bản thỏa thuận chọn quốc tịch Việt Nam cho con', d:a.csq === 'tokyo' ? 'Bố và mẹ ký tại Đại sứ quán. Không đến được thì ký ở phòng công chứng Nhật (公証役場).' : 'Không nộp trực tiếp thì chữ ký phải được chứng thực ở phòng công chứng Nhật (公証役場).', ...(fk ? {l:FU + '2026/06/14.-MAU-THOA-THUAN-LUA-CHON-QUOC-TICH-VIET-NAM-CHO-CON.docx', lt:'Mẫu'} : {})}, ...(fk ? [{t:'Bản cam đoan của bố hoặc mẹ là người Việt Nam', l:FU + '2026/06/Mau-cam-doan-cua-cha-me-tre-khi-xin-nhap.tro-lai-QT-VN-va-giu-QT-so-tai-2025.docx', lt:'Mẫu'}] : [])] : [])]},
    ...(fk ? [{ten:'Nếu muốn nhận kết quả qua bưu điện', ds:[{t:'Letter Pack ghi sẵn địa chỉ nhà bạn', j:'レターパック', d:'Chỉ dùng để nhận kết quả. Hồ sơ vẫn phải nộp trực tiếp.'}]}] : [])]; };

/* ---------- Lưu ý, tóm tắt, hỏi đáp ---------- */
const PHI = a => DA(a) ? 'Ghi chú khai sinh 20 USD (khoảng 3.100円)' : 'Đăng ký khai sinh 5 USD (khoảng 775円)';
const phi = a => `${PHI(a)}, hộ chiếu 70 USD (khoảng 10.850円). Dịch và chứng thực tính riêng. Tiền yên tính theo tỷ giá 155 mà Đại sứ quán đăng, bạn hỏi lại số chính xác khi nộp.`;
const TRUCTIEP = a => a.csq === 'fukuoka' ? 'Phải nộp trực tiếp, không nhận hồ sơ qua bưu điện.' : a.csq === 'tokyo' ? 'Bạn phải có mặt để ký vào sổ hộ tịch và nhận kết quả.' : 'Trang hộ chiếu ghi làm trực tiếp. Trang khai sinh có nhắc gửi bưu điện, nhưng bạn nên gọi hỏi trước.';
const luuy = a => { const o = [], n = cachNgay(a.be_sinh), m = a.be_sinh && congNgay(a.be_sinh, 13);
  if (!DA(a)) o.push(n < 14 ? `Bên Nhật phải nộp 出生届 muộn nhất ngày ${ngayVN(m)}. Đi ${N(a).ten} trước ngày đó thì mới kịp lấy giấy khai sinh Việt Nam. Không kịp thì cứ nộp bên Nhật đúng hạn, sau đó xin trích lục.` : 'Đã quá 14 ngày từ ngày sinh. Bạn nộp ngay 出生届 ở 区役所 hoặc 市役所, sau đó xin trích lục ghi chú khai sinh ở cơ quan Việt Nam.');
  if (n < 60) o.push(`Bé cần visa Nhật. Hạn nộp ở Cục Xuất nhập cảnh là 30 ngày từ ngày sinh, tức khoảng ${ngayVN(congNgay(a.be_sinh, 29))}, và phải xuất trình hộ chiếu. Nên làm hộ chiếu càng sớm càng tốt.`); else o.push('Bé sinh đã quá 60 ngày. Nếu bé chưa có visa Nhật, bạn gọi ngay 0570-013904.');
  o.push(TRUCTIEP(a));
  if (LAI(a)) o.push('Tên bé phải có chữ đệm và tên bằng tiếng Việt. Họ có thể theo họ nước ngoài. Ví dụ đúng: Watanabe Linh.');
  if (a.cm_kh && a.cm_kh !== 'co') o.push(`Bố mẹ chưa đăng ký kết hôn thì có thể phải làm thêm thủ tục nhận cha con. Bạn gọi ${N(a).dt} hỏi trước.`);
  return o; };
const tom = a => [['Khi nào nộp', DA(a) ? 'Càng sớm càng tốt, để kịp xin visa cho bé trong 30 ngày từ ngày sinh.' : 'Làm trước 出生届 bên Nhật, tức trong 14 ngày từ ngày sinh.'], ['Nộp ở đâu', `${N(a).ten}, ${N(a).dc}. Điện thoại ${N(a).dt}. ${N(a).gio}`], ['Thời gian làm', 'Trang chính thức không ghi. Bạn hỏi khi nộp, và nói bé cần hộ chiếu để xin visa.'], ['Lệ phí', phi(a)]];
const hoidap = [
  ['Nộp ở đâu?', /nop.*(o dau|cho nao)|o dau/, a => `${N(a).ten}, ${N(a).dc}. ${N(a).gio} Điện thoại ${N(a).dt}. ${link(N(a).ks, 'Trang khai sinh')} ${link(N(a).hc, 'Trang hộ chiếu')}`],
  ['Lệ phí bao nhiêu?', /le phi|\bphi\b|bao nhieu tien|may tien|ton bao/, a => `${phi(a)} Theo Thông tư 264/2016 và 113/2021 của Bộ Tài chính. ${link(O + 'phi-va-le-phi-lanh-su-0', 'Biểu phí')}`],
  ['Gửi bưu điện được không?', /buu dien|gui/, a => TRUCTIEP(a) + ` ${link(N(a).ks, 'Trang chính thức')}`],
  ['Nên nộp bên Nhật hay bên Việt Nam trước?', /truoc|thu tu|trich luc/, 'Nộp bên Việt Nam trước thì được cấp giấy khai sinh. Nộp bên Nhật trước thì được cấp trích lục ghi chú khai sinh. Làm hộ chiếu cho bé dùng loại nào cũng được. Hạn 14 ngày bên Nhật vẫn phải giữ.'],
  ['Ảnh của bé thế nào?', /anh|chup/, a => `${N(a).anh} Khi khai trên mạng cần thêm file JPG, tỉ lệ 3 x 4, nền trắng, từ 300 dpi.`],
  ['Giấy tiếng Nhật ai dịch?', /dich|cong chung|chung thuc/, a => a.csq === 'tokyo' ? 'Bạn tự dịch được, rồi công chứng bản dịch hoặc chứng thực chữ ký người dịch tại Đại sứ quán.' : 'Bản dịch phải công chứng hoặc chứng thực chữ ký người dịch. ' + (a.csq === 'fukuoka' ? 'Fukuoka nhận dịch, bạn đánh dấu trên phiếu đề nghị.' : 'Bạn gọi 072-221-6666 hỏi có nhận dịch không.')],
];
them({id:'khai-sinh-ho-chieu', ten:'Khai sinh và hộ chiếu Việt Nam cho con', jp:'出生登録・旅券申請（ベトナム公館）', nhom:'Giấy tờ Việt Nam', kiemtra:KT, tu:/khai sinh|chung sinh|trich luc|ho chieu.*(con|be|tre|lan dau)|(con|be|tre).*ho chieu/,
  mo:'Dành cho bố mẹ người Việt có con sinh ở Nhật. Tôi hỏi từng câu để lập danh sách giấy và điền sẵn những gì điền được. Câu nào chưa biết thì bấm Bỏ qua, điền sau.',
  hoi, dung:a => a.vai === 'khac' ? 'Web mới làm cho trường hợp bố hoặc mẹ đứng tên. Người khác đi thay thì cần văn bản ủy quyền, bạn gọi hỏi trước: Tokyo 03-3466-3311, Osaka 072-221-6666, Fukuoka 092-263-7668.' : null,
  giay, canco, luuy, tom, hoidap, han:() => '', xong:a => `Xong rồi. Giấy cần chuẩn bị để làm ${TEN(a)} và hộ chiếu cho bé:`,
  nguon:[['Đại sứ quán Việt Nam tại Nhật Bản', V + 'thu-tuc-cap-giay-khai-sinh'], ['Tổng lãnh sự quán Osaka', O + 'thu-tuc-khai-sinh'], ['Tổng lãnh sự quán Fukuoka', F + 'vi/nhom-cac-thu-tuc-ve-ho-tich/']]});
})();
