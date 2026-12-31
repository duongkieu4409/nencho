/* Đổi sang visa gia đình (在留資格変更許可申請, 在留資格「家族滞在」) cho tab Thủ Tục Ở Nhật.
   Nguồn, xem ngày 31/12/2026:
   https://www.moj.go.jp/isa/applications/status/dependent.html (ai được xin, danh sách giấy, mẫu đơn), https://www.moj.go.jp/isa/content/001367761.pdf (bảng kiểm)
   https://www.moj.go.jp/isa/applications/procedures/16-2.html (hạn nộp, lệ phí, thời gian xét), https://www.moj.go.jp/isa/content/001459534.pdf (mẫu ghi thử) */
(() => {
'use strict';
const {DOC, nm, ngayVN, hom, them} = window.TT, {ISA, link, tinh, coNhat, nhacNhat, HAN, CK, lay, ngay3, ho, que, toKem, PHI, PHIOL} = window.TT.C, D = 'forms/isa/', KT = '2026-12-31', K = 1 / 1.6;
const TT_ISA = ISA + 'applications/status/', sua = (q, o) => ({...lay(q)[0], ...o});

/* Số tiền nhỏ hoặc bằng 0 cũng nhận: lương làm thêm theo ngày, người nuôi chưa có thu nhập */
DOC.yen = t => { const v = nm(String(t).normalize('NFKC')).replace(/万/g, ' man'), m = v.match(/(\d[\d.,]*)\s*man/), d = v.replace(/\D/g, ''), n = m ? Math.round(parseFloat(m[1].replace(/,/g, '.')) * 1e4) : +d; return d && n < 1e10 ? {v:String(n).replace(/\B(?=(\d{3})+$)/g, ',')} : {loi:'Bạn ghi số tiền, ví dụ 350 man hoặc 3500000.'}; };

/* ---------- Bảng tra ---------- */
const QH = {'夫':['chồng', [141, 513]], '妻':['vợ', [272, 513]], '父':['bố', [404, 513]], '母':['mẹ', [535, 513]], '養父':['bố nuôi', [141, 557]], '養母':['mẹ nuôi', [272, 557]]};
const VC = a => a.nqh === '夫' || a.nqh === '妻', CON = a => !!a.nqh && !VC(a), NG = a => (QH[a.nqh] || ['người nuôi'])[0];
/* Visa của người nuôi được phép đón gia đình, theo trang 家族滞在 của Cục */
const V1 = [['技術・人文知識・国際業務', 'Kỹ sư, nhân văn (技人国)', /ky su|nhan van|gijin|技人国|van phong/], ['介護', 'Điều dưỡng (介護)', /dieu duong|kaigo|介護/], ['特定技能２号', 'Đặc định 2 (特定技能2号)', /(dac dinh|tokutei).*2|2号/], ['技能', 'Tay nghề, đầu bếp (技能)', /tay nghe|dau bep/], ['留学', 'Du học (留学)', /du hoc/], ['経営・管理', 'Kinh doanh, quản lý (経営・管理)', /kinh doanh|quan ly/], ['高度専門職', 'Nhân lực trình độ cao (高度専門職)', /trinh do cao|kodo/], ['企業内転勤', 'Chuyển công tác nội bộ (企業内転勤)', /noi bo|chuyen cong tac/]];
const V2 = [['教授', 'Giáo sư (教授)', /giao su/], ['芸術', 'Nghệ thuật (芸術)', /nghe thuat/], ['宗教', 'Tôn giáo (宗教)', /ton giao/], ['報道', 'Báo chí (報道)', /bao chi/], ['法律・会計業務', 'Luật, kế toán (法律・会計業務)', /luat|ke toan/], ['医療', 'Y tế (医療)', /y te|bac si/], ['研究', 'Nghiên cứu (研究)', /nghien cuu/], ['教育', 'Giáo dục (教育)', /giao duc|giao vien/], ['興行', 'Biểu diễn (興行)', /bieu dien/], ['文化活動', 'Hoạt động văn hoá (文化活動)', /van hoa/], ['khong', 'Không có trong các loại này', /khong/]];
const KO = {tokutei1:'Đặc định 1 (特定技能1号)', jisshu:'Thực tập sinh (技能実習)', vt:'Vĩnh trú, hoặc là người Nhật', teiju:'Định trú (定住者)', tokkatsu:'Hoạt động đặc định (特定活動)'};
const nvisa = a => a.nvisa === 'khac' ? a.nvisak : a.nvisa, KHONGLUONG = a => ['留学', '文化活動'].includes(nvisa(a)), DILAM = a => !!nvisa(a) && !KHONGLUONG(a);
/* Visa hiện tại của người làm đơn */
const VD = [['特定技能１号', 'Đặc định 1 (特定技能1号)', /dac dinh|tokutei/], ['技能実習', 'Thực tập sinh (技能実習)', /thuc tap/], ['留学', 'Du học (留学)', /du hoc/], ['技術・人文知識・国際業務', 'Kỹ sư, nhân văn (技人国)', /ky su|nhan van|技人国/], ['介護', 'Điều dưỡng (介護)', /dieu duong|kaigo/], ['特定活動', 'Hoạt động đặc định (特定活動)', /tokutei katsudo|hoat dong/], ['短期滞在', 'Ngắn hạn, thăm thân (短期滞在)', /ngan han|tham than|du lich/], ['家族滞在', 'Đang là visa gia đình (家族滞在)', /gia dinh/]];
const LAODONG = a => !!a.visac && !['留学', '特定活動', '短期滞在', '家族滞在'].includes(a.visac);
const tuoi = v => { if (!v) return 99; const h = hom(); return +h.slice(0, 4) - +v.slice(0, 4) - (h.slice(5) < v.slice(5) ? 1 : 0); };
const nhoTuoi = a => tuoi(a.sinh) < 18;

/* ---------- Câu hỏi ---------- */
const dk = a => VC(a) ? 'kết hôn' : /養/.test(a.nqh) ? 'nhận con nuôi' : 'khai sinh';
const hoi = [
  {id:'nqh', nhan:'Người nuôi bạn là', boqua:false, hoi:'Người nuôi bạn ở Nhật (扶養者) là gì của bạn?', giup:'Bạn là người đổi sang visa gia đình. Visa này chỉ dành cho vợ, chồng hoặc con. Làm cho con thì trả lời thay con.', chon:[['夫', 'Chồng tôi', /chong/], ['妻', 'Vợ tôi', /^vo\b/], ['父', 'Bố', /^(bo|ba|cha)$/], ['母', 'Mẹ', /^(me|ma)$/], ['養父', 'Bố nuôi', /(bo|ba|cha) nuoi/], ['養母', 'Mẹ nuôi', /(me|ma) nuoi/], ['khac', 'Người khác', /khac|anh|chi|em|ong/]]},
  {id:'nvisa', nhan:'Visa của người nuôi', boqua:false, hoi:a => `${NG(a)[0].toUpperCase() + NG(a).slice(1)} bạn đang có visa gì?`, giup:'Xem dòng 在留資格 trên thẻ cư trú của người đó.', chon:[...V1, ...Object.entries(KO).map(([k, t]) => [k, t, {tokutei1:/(dac dinh|tokutei).*1|1号/, jisshu:/thuc tap/, vt:/vinh tru|nguoi nhat/, teiju:/dinh tru/, tokkatsu:/hoat dong/}[k]]), ['khac', 'Loại khác', /khac/]], xoa:['nvisak']},
  {id:'nvisak', khi:a => a.nvisa === 'khac', nhan:'Visa của người nuôi', boqua:false, hoi:'Là loại nào trong các loại sau?', chon:V2},
  {id:'visac', nhan:'Visa hiện tại của bạn', boqua:false, hoi:'Visa hiện tại của bạn là gì?', giup:'Dòng 在留資格 trên thẻ cư trú của bạn. Loại không có ở đây thì gõ đúng chữ Nhật trên thẻ.', chon:VD, khac:true, nhac:nhacNhat, xoa:['nghi', 'giaynghi']},
  {id:'het', nhan:'Ngày hết hạn visa', kieu:'ngay', boqua:false, hoi:'Visa hiện tại của bạn hết hạn ngày nào?', giup:'Ngày ghi trên thẻ cư trú, dòng 在留期間の満了日.', vd:'20/4/2027'},
  lay('thoihan')[0],
  {id:'nghi', khi:LAODONG, nhan:'Việc làm hiện tại', boqua:false, hoi:'Bạn đã nghỉ việc ở công ty theo visa hiện tại chưa?', chon:[['roi', 'Đã nghỉ', /roi|da nghi/], ['chua', 'Chưa nghỉ', /chua|dang|con lam/]], xoa:['giaynghi']},
  {id:'giaynghi', khi:a => LAODONG(a) && a.nghi === 'roi', nhan:'Giấy nghỉ việc', boqua:false, hoi:'Công ty có cấp giấy nghỉ việc cho bạn không?', giup:'Là 退職証明書 hoặc 離職票.', chon:[['co', 'Có rồi', /^co|roi/], ['khong', 'Chưa có, hoặc công ty không cấp', /khong|chua/]]},
  ...lay('ten', 'sinh', 'gt', 'qt'),
  {id:'noisinh', chung:true, nhan:'Nơi sinh', hoi:'Nơi sinh ghi trên hộ chiếu?', vd:'Hà Tĩnh', nhac:v => tinh(v) ? `Trên đơn tôi ghi bằng chữ Nhật: <b>${tinh(v)}</b>.` : ''},
  sua('kethon', {khi:CON}),
  {id:'nghe', chung:true, nhan:'Nghề nghiệp', hoi:'Hiện nay bạn làm gì?', giup:'Ghi vào ô nghề nghiệp (職業) trên đơn.', chon:[['無職', 'Không đi làm', /khong|that nghiep|nghi/], ['アルバイト', 'Làm thêm', /lam them|baito/], ['会社員', 'Nhân viên công ty', /nhan vien|cong ty|cong nhan/], ['学生', 'Học sinh, sinh viên', /hoc|sinh vien/]], khac:true, nhac:nhacNhat},
  ...lay('que', 'dc', 'dt', 'hc', 'hchan', 'the'),
  {id:'xin', nhan:'Thời hạn muốn xin', hoi:'Bạn muốn xin visa gia đình mấy năm?', giup:'Cục xét duyệt có thể cấp khác với mong muốn.', chon:[['5年', '5 năm', /5/], ['3年', '3 năm', /3 nam|^3$/], ['1年', '1 năm', /1 nam|^1$/]]},
  {id:'lydo', nhac:nhacNhat, nhan:'Lý do đổi visa', hoi:'Lý do đổi visa (ghi tiếng Nhật trên đơn)?', giup:a => `Câu gợi ý lấy theo mẫu ghi thử của Cục, nghĩa là: để tiếp tục sống ở Nhật cùng ${NG(a)}.`, goiy:a => [`${a.nqh}と今後も日本で生活するため`]},
  ...lay('phat', 'phatgi'),
  /* Mục 17 của đơn */
  {id:'dkjp', nhan:a => 'Nơi ' + dk(a) + ' ở Nhật', hoi:a => `Đã nộp giấy ${dk(a)} ở Nhật chưa? Nộp rồi thì ghi tên nơi nhận.`, giup:'Ví dụ 新宿区役所. Chưa nộp ở Nhật thì chọn Không có, đơn sẽ ghi なし như mẫu của Cục.', chon:[['なし', 'Không có', /^(khong|chua|なし)/]], khac:true, vd:'新宿区役所', nhac:nhacNhat, xoa:['dkjpngay']},
  {id:'dkjpngay', khi:a => !!a.dkjp && a.dkjp !== 'なし', nhan:a => 'Ngày ' + dk(a) + ' ở Nhật', kieu:'ngay', hoi:a => `Nộp giấy ${dk(a)} ở Nhật ngày nào?`, vd:'1/4/2025'},
  {id:'dkvn', nhan:a => 'Nơi ' + dk(a) + ' ở nước mình', hoi:a => `Đã đăng ký ${dk(a)} ở Việt Nam hoặc với Đại sứ quán chưa? Có thì ghi tên nơi đăng ký.`, giup:'Ghi bằng tiếng Nhật hoặc chữ Latin, ví dụ ベトナム ハティン省. Đại sứ quán ghi 在日ベトナム大使館.', chon:[['なし', 'Không có', /^(khong|chua|なし)/]], khac:true, nhac:nhacNhat, xoa:['dkvnngay']},
  {id:'dkvnngay', khi:a => !!a.dkvn && a.dkvn !== 'なし', nhan:a => 'Ngày ' + dk(a) + ' ở nước mình', kieu:'ngay', hoi:a => `Ngày đăng ký ${dk(a)} ở đó?`, vd:'10/2/2025'},
  {id:'chiphi', nhan:'Tiền sinh hoạt', hoi:'Tiền sinh hoạt của bạn ở Nhật do đâu?', chon:[['親族負担', 'Người thân ở Nhật lo', /than|chong|vo|bo|me/], ['外国からの送金', 'Gửi từ nước ngoài sang', /nuoc ngoai|viet nam|gui/], ['身元保証人負担', 'Người bảo lãnh lo', /bao lanh/]]},
  {id:'lamthem', nhan:'Làm thêm', boqua:false, hoi:'Bạn có đang làm thêm bằng giấy phép làm thêm (資格外活動許可) không?', giup:'Việc làm chính theo visa hiện tại, như việc của đặc định hay thực tập sinh, không tính vào đây.', chon:CK, xoa:['ltviec', 'ltten', 'ltcn', 'ltdt', 'ltgio', 'ltluong', 'ltkieu']},
  ...[{id:'ltviec', nhan:'Việc làm thêm', hoi:'Bạn làm thêm việc gì?', chon:[['飲食店のホール', 'Phục vụ quán ăn', /phuc vu/], ['飲食店の調理補助', 'Phụ bếp', /bep/], ['コンビニの店員', 'Bán hàng combini', /combini|konbini/], ['工場の作業', 'Làm ở xưởng', /xuong|nha may/]], khac:true, nhac:nhacNhat},
    {id:'ltten', nhan:'Nơi làm thêm', hoi:'Tên công ty nơi bạn làm thêm?', giup:'Làm nhiều nơi thì ghi nơi chính. Các nơi còn lại bạn viết ra giấy kèm theo.', vd:'株式会社さくら', nhac:nhacNhat},
    {id:'ltcn', nhe:true, nhan:'Cửa hàng làm thêm', hoi:'Tên cửa hàng hoặc chi nhánh? Không có thì bấm Bỏ qua.', vd:'新宿店'},
    {id:'ltdt', nhan:'Điện thoại nơi làm thêm', kieu:'dt', hoi:'Số điện thoại nơi làm thêm?', vd:'03-1234-5678'},
    {id:'ltgio', nhan:'Giờ làm thêm', hoi:'Mỗi tuần bạn làm thêm mấy giờ?', vd:'20', xem:v => /^\d{1,2}$/.test(String(v).normalize('NFKC')) ? '' : 'Bạn chỉ ghi số giờ, ví dụ 20.'},
    {id:'ltkieu', nhan:'Cách tính lương', hoi:'Bạn muốn ghi lương làm thêm theo tháng hay theo ngày?', chon:[['月額', 'Theo tháng', /thang/], ['日額', 'Theo ngày', /ngay/]]},
    {id:'ltluong', nhan:'Lương làm thêm', kieu:'yen', hoi:a => a.ltkieu === '日額' ? 'Lương làm thêm mỗi ngày?' : 'Lương làm thêm mỗi tháng?', vd:'80000'}].map(q => ({...q, khi:a => a.lamthem === 'co'})),
  /* Người nuôi */
  {id:'nten', nhan:'Họ tên người nuôi', kieu:'ten', boqua:false, hoi:a => `Họ tên của ${NG(a)} như trên thẻ cư trú?`, vd:'Trần Văn B'},
  {id:'nsinh', nhan:'Ngày sinh người nuôi', kieu:'ngay', hoi:a => `Ngày sinh của ${NG(a)}?`, vd:'3/4/1995', xem:v => v >= hom() ? 'Ngày sinh phải trước hôm nay. Bạn xem lại nhé.' : ''},
  sua('qt', {id:'nqt', chung:false, nhan:'Quốc tịch người nuôi', hoi:a => `Quốc tịch của ${NG(a)}?`}),
  {id:'nthe', nhan:'Thẻ cư trú người nuôi', kieu:'the', hoi:a => `Số thẻ cư trú của ${NG(a)}?`, vd:'AB12345678CD'},
  {id:'nhan', nhan:'Thời hạn visa người nuôi', hoi:a => `Thẻ cư trú của ${NG(a)} cấp cho mấy năm?`, giup:'Dòng 在留期間. Không biết thì chọn Không biết, đơn sẽ ghi 不明 như Cục hướng dẫn.', chon:HAN.concat([['不明', 'Không biết', /khong|chua ro/]]), khac:true, kieu:'han'},
  {id:'nhet', nhan:'Hạn visa người nuôi', kieu:'ngay', hoi:a => `Visa của ${NG(a)} hết hạn ngày nào?`, vd:'20/4/2028', nhac:v => v < hom() ? 'Ngày này đã qua. Bạn xem lại thẻ của người đó.' : ''},
  {id:'nchung', nhan:'Ở chung với người nuôi', hoi:a => `Bạn có ở cùng nhà với ${NG(a)} không?`, chon:[['有', 'Có', /^co|chung|cung/], ['無', 'Không', /khong/]]},
  ...[{id:'nchu', nhan:'Cách làm việc của người nuôi', boqua:false, hoi:a => `${NG(a)[0].toUpperCase() + NG(a).slice(1)} đi làm cho công ty hay tự kinh doanh?`, chon:[['nv', 'Đi làm công ty', /cong ty|nhan vien|di lam/], ['chu', 'Tự kinh doanh', /kinh doanh|chu|tu/]]},
    {id:'ncty', nhan:'Công ty người nuôi', hoi:'Tên công ty của người đó?', vd:'株式会社みどり', nhac:nhacNhat},
    {id:'nphap', nhe:true, nhan:'Mã số pháp nhân', hoi:'Mã số 13 chữ số của công ty đó (法人番号)?', giup:`Tra theo tên công ty ở ${link('https://www.houjin-bangou.nta.go.jp/', 'trang của Cục Thuế')}. Không có thì bấm Bỏ qua.`, vd:'1234567890123', xem:v => /^\d{13}$/.test(String(v).normalize('NFKC').replace(/[\s-]/g, '')) ? '' : 'Mã này gồm đúng 13 chữ số. Bạn xem lại nhé.'},
    {id:'ncn', nhe:true, nhan:'Chi nhánh người nuôi', hoi:'Chi nhánh nơi người đó làm? Không có thì bấm Bỏ qua.', vd:'東京支店'},
    {id:'nctydc', nhan:'Địa chỉ nơi làm của người nuôi', hoi:'Địa chỉ nơi người đó làm việc chính?', vd:'東京都港区芝1-2-3'},
    {id:'nctydt', nhan:'Điện thoại nơi làm của người nuôi', kieu:'dt', hoi:'Số điện thoại nơi người đó làm?', vd:'03-1234-5678'}].map(q => ({...q, khi:DILAM})),
  {id:'nthu', nhan:'Thu nhập năm của người nuôi', kieu:'yen', hoi:'Thu nhập cả năm của người đó, trước thuế?', giup:'Xem ô 支払金額 trên 源泉徴収票. Không có thu nhập thì gõ 0.', vd:'350 man'},
  sua('cogd', {hoi:a => `Ngoài ${NG(a)}, bạn còn người thân nào ở Nhật, hoặc ở chung nhà với ai nữa không?`, giup:a => `Người thân gồm bố mẹ, con, anh chị em, ông bà, cô dì chú bác. Người ở chung tính cả bạn cùng phòng. ${NG(a)[0].toUpperCase() + NG(a).slice(1)} thì web tự ghi vào dòng đầu.`}),
  sua('gd', {max:10}),
  /* Mục 20: con dưới 18 tuổi do bố mẹ đứng đơn */
  ...[{id:'ddten', nhan:'Người đứng đơn thay con', kieu:'ten', hoi:'Con dưới 18 tuổi nên bố hoặc mẹ đứng đơn thay. Họ tên người đứng đơn?', goiy:a => [a.nten].filter(Boolean), vd:'Trần Văn B'},
    {id:'ddqh', nhan:'Quan hệ của người đứng đơn', hoi:'Người đứng đơn là gì của con?', chon:[['父', 'Bố', /^(bo|ba|cha)/], ['母', 'Mẹ', /^me/], ['未成年後見人', 'Người giám hộ', /giam ho/]]},
    {id:'dddc', nhan:'Địa chỉ người đứng đơn', hoi:'Địa chỉ của người đứng đơn?', goiy:a => [a.dc].filter(Boolean), vd:'東京都新宿区四谷1-6-1 101号'},
    {id:'dddt', nhan:'Điện thoại người đứng đơn', kieu:'dt', hoi:'Số di động của người đứng đơn?', goiy:a => [a.dt].filter(Boolean), vd:'090-1234-5678'}].map(q => ({...q, khi:nhoTuoi})),
];

/* ---------- Tờ khai ---------- */
const kh = (dk, x, y) => dk ? [{o:[x, y, 12, 11]}] : [];
const NT = a => a.kethon && CON(a) ? a.kethon : VC(a) ? '有' : '';
const nha = a => [{qh:a.nqh, ten:a.nten, sinh:a.nsinh, qt:a.nqt, chung:a.nchung, lam:DILAM(a) ? a.ncty : '', the:a.nthe}, ...(a.gd || [])];
const X6 = [87, 151, 338, 421, 483, 566, 712, 864];
const trang1 = a => { const [h, t] = ho(a); return [
  {x:215, w:203, y:309, t:a.qt}, ...ngay3(a.sinh, 309, [[547, 92], [662, 60], [746, 54]]), {x:220, w:250, y:349, t:h}, {x:484, w:354, y:349, t},
  ...kh(a.gt, a.gt === '男' ? 182 : 225, 380), {x:381, w:224, y:398, t:a.noisinh ? tinh(a.noisinh) || (coNhat(a.noisinh) ? a.noisinh : DOC.latin(a.noisinh).v) : ''}, ...kh(NT(a), NT(a) === '有' ? 776 : 821, 380),
  {x:174, w:162, y:433, t:a.nghe}, {x:506, w:334, y:433, t:que(a)}, {x:216, w:623, y:469, t:a.dc}, {x:589, w:250, y:506, t:a.dt},
  {x:257, w:182, y:543, t:a.hc}, ...ngay3(a.hchan, 543, [[568, 92], [686, 60], [771, 50]]), {x:257, w:223, y:581, t:a.visac}, {x:609, w:230, y:581, t:a.thoihan},
  ...ngay3(a.het, 619, [[257, 92], [374, 58], [456, 48]]), {x:257, w:285, y:657, t:a.the}, {x:257, w:285, y:694, t:'家族滞在'}, {x:257, w:182, y:732, t:a.xin}, {x:319, w:520, y:770, t:a.lydo},
  ...kh(a.phat, a.phat === '有' ? 141 : 810, 822), ...(a.phatgi ? [{x:257, w:496, y:843, t:a.phatgi}] : []), ...kh(1, 141, 898),
  ...nha(a).slice(0, 6).flatMap((r, i) => { const y0 = 983 + 32.7 * i; return [r.qh, r.ten, (r.sinh || '').replace(/-/g, '/'), r.qt, null, r.lam, r.the].flatMap((v, j) =>
    v === null ? (r.chung ? [{o:[r.chung === '有' ? 514 : 536, y0 + 9, 9, 9]}] : []) : [{x:X6[j] + 3, w:X6[j + 1] - X6[j] - 6, y:y0 + 26, t:v, s:8.5, a:'g'}]); })]; };
const BOX = {'親族負担':[122, 358], '外国からの送金':[335, 358], '身元保証人負担':[591, 358]};
const trang2 = a => { const o = [{x:262, w:337, y:179, t:a.dkjp}, ...ngay3(a.dkjpngay, 220, [[262, 92], [382, 58], [466, 50]]), {x:262, w:337, y:261, t:a.dkvn}, ...ngay3(a.dkvnngay, 302, [[262, 92], [382, 58], [466, 50]])];
  if (a.chiphi) o.push({v:BOX[a.chiphi]}); o.push(...kh(a.lamthem, a.lamthem === 'co' ? 702 : 735, 438));
  if (a.lamthem === 'co'){ o.push({x:220, w:613, y:552, t:a.ltviec}, {x:177, w:230, y:592, t:a.ltten}, {x:540, w:293, y:592, t:a.ltcn}, {x:241, w:230, y:633, t:a.ltdt}, {x:241, w:81, y:674, t:a.ltgio, a:'g'}, {x:454, w:123, y:674, t:a.ltluong, a:'g'}); if (a.ltkieu) o.push({v:a.ltkieu === '月額' ? [633, 652] : [697, 652]}); }
  if (nhoTuoi(a)) o.push({x:198, w:230, y:737, t:a.ddten}, {x:625, w:187, y:737, t:a.ddqh}, {x:198, w:614, y:779, t:a.dddc}, {x:582, w:230, y:820, t:a.dddt});
  return o; };
const trang3 = a => [{x:197, w:412, y:187, t:a.ten}, {x:285, w:324, y:231, t:a.the}, {x:197, w:412, y:295, t:a.nten}, ...ngay3(a.nsinh, 339, [[219, 92], [342, 58], [428, 50]]), {x:657, w:170, y:339, t:a.nqt},
  {x:285, w:324, y:382, t:a.nthe}, {x:219, w:214, y:426, t:nvisa(a)}, {x:570, w:257, y:426, t:a.nhan}, ...ngay3(a.nhet, 470, [[285, 90], [406, 60], [492, 52]]), {v:(QH[a.nqh] || QH['夫'])[1]},
  ...(DILAM(a) ? [{x:132, w:235, y:657, t:a.ncty}, ...[...String(a.nphap || '').normalize('NFKC').replace(/\D/g, '')].slice(0, 13).map((s, i) => ({x:501 + 21.9 * i, w:21.9, y:638, t:s, a:'g'})), {x:241, w:236, y:731, t:a.ncn}, {x:219, w:608, y:811, t:a.nctydc}, {x:220, w:235, y:854, t:a.nctydt}] : []), {x:219, w:192, y:899, t:a.nthu, a:'g'}];
const kem = a => toKem(a, '在留資格変更許可申請書', bang => bang('16　在日親族及び同居者（続き）', [['続柄', 45], ['氏名', 125], ['生年月日', 65], ['国籍', 55], ['同居', 36], ['勤務先・通学先', 80], ['在留カード番号', 75]], nha(a).slice(6).map(r => [r.qh, r.ten, (r.sinh || '').replace(/-/g, '/'), r.qt, r.chung, r.lam, r.the])));
const giay = a => { const f = D + 'henko-r.pdf', p = (so, n, o) => ({file:f, so, anh:`${D}henko-r-${n}.jpg`, k:K, o}); return [
  {id:'don-doi-visa', ten:'Đơn xin đổi visa, phần của bạn', trang:[p(1, 1, trang1(a)), p(3, 2, trang2(a)), ...(nha(a).length > 6 ? [{ve:kem(a)}] : [])]},
  {id:'phan-don-nguoi-nuoi', ten:'Đơn xin đổi visa, phần của người nuôi', trang:[p(4, 3, trang3(a))]}]; };

/* ---------- Danh sách giấy, đánh số theo bảng kiểm 001367761 ---------- */
const DICH = 'Kèm bản dịch tiếng Nhật nếu giấy bằng tiếng nước ngoài. Trang của Cục không ghi bản dịch phải công chứng.';
const quanHe = a => { const jp = a.dkjp && a.dkjp !== 'なし', vn = a.dkvn && a.dkvn !== 'なし', o = [];
  if (VC(a)){
    if (jp) o.push({t:'4. Giấy chứng nhận đã nhận đăng ký kết hôn', j:'婚姻届受理証明書', d:'1 bản, xin ở nơi đã nộp giấy kết hôn tại Nhật.' + (vn ? ' Có giấy này hoặc giấy kết hôn của Việt Nam là đủ theo danh sách.' : '')});
    if (vn || !jp) o.push({t:'4. Giấy chứng nhận kết hôn, bản sao', j:'結婚証明書（写し）', d:DICH});
  } else o.push({t:'4. Giấy khai sinh, bản sao', j:'出生証明書（写し）', d:DICH}, ...(/養/.test(a.nqh) ? [{t:'4. Giấy chứng nhận nhận con nuôi', j:'養子縁組を証する文書', d:'Danh sách của Cục chỉ ghi chung là giấy tương đương chứng minh quan hệ. Bạn hỏi 0570-013904 để chắc giấy nào dùng được.'}] : []));
  return o; };
const NOI = 'Xin ở 区役所, 市役所 hoặc 役場 nơi người đó đăng ký ở vào ngày 1/1. Cấp trong vòng 3 tháng.';
const nuoi = (a, s5 = '5', s6 = '6') => [{t:s5 + '. Bản sao thẻ cư trú hoặc hộ chiếu', j:'在留カード又は旅券の写し', d:'Cục yêu cầu 1 trong 2. Có người đã nộp sao cả hai để dễ đối chiếu.'}, ...(KHONGLUONG(a) ? [
    {t:s6 + '. Giấy số dư ngân hàng đứng tên người đó, hoặc giấy học bổng', j:'預金残高証明書 / 奨学金給付に関する証明書', d:'Giấy học bổng phải ghi số tiền và thời gian nhận.'}, {t:s6 + '. Giấy khác cho thấy đủ tiền nuôi bạn, nếu có', j:'生活費用を支弁できることを証するもの'}] : [
    a.nchu === 'chu' ? {t:s6 + '. Bản sao giấy phép kinh doanh hoặc giấy tương tự', j:'営業許可書の写し等', d:'Giấy cho biết người đó làm nghề gì.'} : {t:s6 + '. Giấy chứng nhận đang làm việc', j:'在職証明書', d:'Xin ở công ty.'},
    {t:s6 + '. Giấy thuế cư trú, có tổng thu nhập 1 năm', j:'住民税の課税（非課税）証明書', d:NOI + ' Nếu nơi đó không cấp được vì mới sang Nhật hoặc mới chuyển nhà, bạn hỏi Cục Xuất nhập cảnh gần nhất.'},
    {t:s6 + '. Giấy chứng nhận đã nộp thuế cư trú', j:'住民税の納税証明書', d:'Xin cùng chỗ. Nếu một tờ ghi đủ cả thu nhập và tình trạng nộp thuế thì chỉ cần tờ đó.'}])];
const LVH = 'https://www.hellowork.mhlw.go.jp/insurance/insurance_procedure.html', LTN = 'https://www.check-roudou.mhlw.go.jp/qa/roudousya/kaiko/q9.html';
const canco = a => { const be = tuoi(a.sinh) < 1, them2 = [];
  if (a.nghi === 'roi') them2.push(a.giaynghi === 'co' ? {t:'Giấy nghỉ việc của bạn', j:'退職証明書 / 離職票', d:'Có ghi ngày nghỉ việc.'} : {t:'Giấy nghỉ việc của bạn', j:'退職証明書 / 離職票', d:`Công ty phải cấp 退職証明書 khi bạn yêu cầu. Không cấp thì hỏi 労働基準監督署. ${link(LTN, 'Bộ Lao động')} Còn 離職票 mà công ty không đưa thì hỏi Hello Work quản lý nơi bạn ở. ${link(LVH, 'Hello Work')}`});
  if (LAODONG(a) || a.lamthem === 'co') them2.push({t:'Giấy thuế cư trú của bạn', j:'住民税の課税証明書・納税証明書', d:'Xin ở nơi bạn đăng ký ở vào ngày 1/1.'});
  if (!KHONGLUONG(a)) them2.push({t:'Giấy số dư ngân hàng của người nuôi', j:'残高証明書', d:'Không bắt buộc. Nộp thêm để cho thấy đủ tiền sinh hoạt.'});
  return [
    {ten:'Web đã điền sẵn, bạn in và ký', web:true, ds:[{f:'don-doi-visa', t:'1. Đơn xin đổi visa, phần của bạn', j:'在留資格変更許可申請書（申請人等作成用）', d:`${nhoTuoi(a) ? 'Người đứng đơn thay con' : 'Bạn'} ký tên và ghi ngày ở cuối trang 2. In một mặt, khổ A4.`}, {f:'phan-don-nguoi-nuoi', t:'1. Đơn xin đổi visa, phần của người nuôi', j:'扶養者等作成用', d:`${NG(a)[0].toUpperCase() + NG(a).slice(1)} đọc lại, ký tên và tự ghi ngày.`}]},
    {ten:'Bạn chuẩn bị', ds:[...(be ? [] : [{t:'2. Ảnh cao 4 cm, rộng 3 cm', j:'写真', d:'Chụp trong 6 tháng gần đây, không đội mũ, nền trơn. Ghi tên ở mặt sau rồi dán vào đơn. Ảnh đã chỉnh mắt, làm trắng da hoặc xoá nốt ruồi sẽ không được nhận.', l:TT_ISA + 'photo_info_00002.html', lt:'Quy cách'}]), {t:'3. Hộ chiếu và thẻ cư trú của bạn', j:'パスポート・在留カード', d:'Mang bản gốc để xuất trình.'}, ...quanHe(a),
      {t:'Giấy bảo hiểm y tế của bạn', j:'資格確認書 / 資格情報のお知らせ', d:'Quầy có thể hỏi xem. Mở màn hình 資格情報 trên マイナポータル cũng được. Không có giấy này thì hồ sơ không bị từ chối vì lý do đó.', l:ISA + 'applications/resources/nyuukokukanri07_00058.html', lt:'Quy định'}]},
    {ten:`Giấy của ${NG(a)}`, ds:nuoi(a)},
    ...(them2.length ? [{ten:'Nên mang thêm. Danh sách của Cục không có, theo người đã tự nộp', ds:them2}] : [])]; };

/* ---------- Lưu ý, tóm tắt, hỏi đáp ---------- */
const luuy = a => { const o = [], P = ISA + 'applications/procedures/nyuukokukanri10_000';
  if (a.het < hom()) o.push('Visa đã quá ngày hết hạn. Bạn gọi ngay Trung tâm thông tin 0570-013904, đừng chờ chuẩn bị đủ giấy.');
  if (a.nghi === 'roi') o.push(`Nghỉ việc phải báo Cục Xuất nhập cảnh trong 14 ngày. Nếu chưa báo, bạn báo ngay. ${link(P + (a.visac === '技能実習' ? '14.html' : '15.html'), 'Cách báo')}`);
  if (LAODONG(a) && a.nghi === 'chua') o.push('Khi được cấp visa gia đình, bạn không làm tiếp công việc hiện tại được nếu chưa có giấy phép làm thêm.');
  o.push(`Có visa gia đình rồi, muốn đi làm thêm phải xin giấy phép riêng (資格外活動許可), tối đa 28 giờ một tuần, không mất phí. ${link(ISA + 'applications/procedures/16-8.html', 'Trang xin phép')}`);
  if (a.phat === '有') o.push('Bạn từng bị xử phạt. Nên hỏi 行政書士 hoặc 0570-013904 trước ngày nộp.');
  if (CON(a) && !nhoTuoi(a)) o.push('Con đã đủ 18 tuổi. Trang của Cục không ghi giới hạn tuổi, nhưng con phải đang được bố mẹ nuôi. Bạn gọi 0570-013904 hỏi trước khi nộp.');
  if (a.nhet && a.nhet < a.het) o.push('Visa của người nuôi hết hạn trước visa của bạn. Người đó nên gia hạn sớm.');
  return o; };
const NHO = ['Nhờ người khác nộp được không?', /nho|nop (ho|thay)/, `Thường bạn phải tự đi nộp. Người nhà chỉ nộp thay được khi bạn dưới 16 tuổi, bị bệnh hoặc có lý do đặc biệt, và phải có giấy chứng minh. Bận làm hoặc bận học không được tính. ${link(ISA + 'applications/procedures/16-2.html', 'Quy định')}`];
const tom = a => [['Khi nào nộp', `Ngay khi có lý do đổi visa, muộn nhất ngày ${ngayVN(a.het)}.`], ['Nộp ở đâu', `Cục Xuất nhập cảnh quản lý nơi bạn ở, hoặc nộp online. ${link(ISA + 'about/region/index.html', 'Danh sách')}`], ['Thời gian xét', 'Khoảng 1 đến 2 tháng.'], ['Lệ phí khi được cấp, nộp ở quầy', PHI]];
const hoidap = [
  ['Nộp ở đâu?', /nop.*(o dau|cho nao)|o dau/, `Nộp ở Cục Xuất nhập cảnh (地方出入国在留管理官署) quản lý nơi bạn ở. Nhận hồ sơ ngày thường 9:00 đến 12:00 và 13:00 đến 16:00. ${link(ISA + 'about/region/index.html', 'Danh sách văn phòng')} Cũng nộp online được. ${link(ISA + 'applications/online/onlineshinsei.html', 'Trang nộp online')}`],
  ['Lệ phí bao nhiêu?', /le phi|\bphi\b|bao nhieu tien|may tien|ton bao/, `Trả khi được cấp, tính theo thời hạn được cấp. Nộp ở quầy: ${PHI} Nộp online: ${PHIOL}`],
  ['Bao lâu có kết quả?', /bao lau|may (ngay|tuan|thang)|ket qua/, `Thường 1 đến 2 tháng. Nộp trước ngày hết hạn mà chưa có kết quả thì bạn được ở tiếp với visa cũ, tối đa 2 tháng sau ngày hết hạn. ${link(ISA + 'applications/procedures/tokureikikan_00001.html', 'Quy định')}`],
  ['Công ty không cấp giấy nghỉ việc?', /nghi viec|離職|退職|hello/, `Giấy 退職証明書 thì công ty phải cấp khi bạn yêu cầu, không cấp thì hỏi 労働基準監督署. ${link(LTN, 'Bộ Lao động')} Giấy 離職票 mà công ty không đưa thì hỏi Hello Work quản lý nơi bạn ở. ${link(LVH, 'Hello Work')}`],
  ['Giấy tiếng Việt có phải dịch không?', /dich|tieng viet/, 'Có. Giấy bằng tiếng nước ngoài phải kèm bản dịch tiếng Nhật. Trang của Cục không ghi phải công chứng.'], NHO,
  ['Hỏi thêm ở đâu?', /hoi them|dien thoai|tong dai|goi/, 'Trung tâm thông tin của Cục Xuất nhập cảnh: 0570-013904. Gọi bằng điện thoại IP hoặc từ nước ngoài: 03-5796-7112.'],
];
const GOI = ' Bạn cũng có thể gọi 0570-013904 để hỏi.';
const dung = a => {
  if (a.nqh === 'khac') return `Visa gia đình (家族滞在) chỉ dành cho vợ, chồng hoặc con của người nuôi. Quan hệ khác thì không xin được loại này. ${link(TT_ISA + 'dependent.html', 'Trang của Cục')}` + GOI;
  if (a.nvisa === 'vt') return `Vợ, chồng, con của người Nhật hoặc người vĩnh trú dùng loại visa khác, mẫu đơn và giấy cũng khác. Bạn xem trang ${link(TT_ISA + 'spouseorchildofjapanese.html', 'người Nhật')} hoặc ${link(TT_ISA + 'spouseorchildofpermanentresident.html', 'người vĩnh trú')}.` + GOI;
  if (a.nvisa === 'teiju') return `Gia đình của người có visa 定住者 dùng loại visa khác. Bạn xem ${link(TT_ISA + 'longtermresident.html', 'trang 定住者')}.` + GOI;
  if (a.nvisa === 'tokkatsu') return `Gia đình của người có visa 特定活動 thường theo diện 特定活動 riêng, tuỳ loại hoạt động. Bạn xem ${link(TT_ISA + 'designatedactivities.html', 'trang 特定活動')}.` + GOI;
  if (KO[a.nvisa] || a.nvisak === 'khong') return `Visa của người nuôi không nằm trong các loại được đón gia đình theo visa 家族滞在. Với kỹ năng đặc định, trang của Cục chỉ ghi 特定技能2号. ${link(TT_ISA + 'dependent.html', 'Trang của Cục')}` + GOI;
  if (a.visac === '家族滞在') return `Bạn đã có visa gia đình nên không cần đổi. Sắp hết hạn thì làm thủ tục gia hạn, mẫu đơn khác. ${link(TT_ISA + 'dependent.html', 'Trang của Cục')}` + GOI;
  if (a.visac === '短期滞在') return 'Từ visa ngắn hạn, luật chỉ cho đổi khi có lý do đặc biệt bất khả kháng (入管法 điều 20 khoản 3). Web không làm trường hợp này. Bạn gọi 0570-013904 hỏi trước khi chuẩn bị giấy.';
  return null; };

/* Bảng visa và giấy của người nuôi, dùng lại ở tt-sinhcon.js */
window.TT.C.GD = {V1, V2, nvisa, KHONGLUONG, nuoi};
them({id:'doi-gia-dinh', ten:'Đổi sang visa gia đình', jp:'在留資格変更（家族滞在）', nhom:'Visa', kiemtra:KT, tu:/(visa|doi|chuyen|tu cach).*(gia dinh|phu thuoc)|kazoku|家族滞在/,
  mo:'Dành cho người đang ở Nhật, muốn đổi sang visa gia đình theo vợ, chồng hoặc bố mẹ. Tôi hỏi từng câu để lập danh sách giấy và điền đơn. Câu nào chưa biết thì bấm Bỏ qua, điền sau.',
  hoi, dung, giay, canco, luuy, tom, hoidap, han:a => a.het || '',
  xong:a => `Xong rồi. Giấy cần chuẩn bị để đổi sang visa gia đình, theo ${NG(a)}:`,
  nguon:[['Cục Xuất nhập cảnh Nhật', TT_ISA + 'dependent.html'], ['Trang đổi visa', ISA + 'applications/procedures/16-2.html']]});
})();
