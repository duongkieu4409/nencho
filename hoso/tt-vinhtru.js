/* Xin visa vĩnh trú (永住許可申請), diện đang có visa đi làm và diện vợ chồng của người Nhật, người vĩnh trú, cho tab Thủ Tục Ở Nhật.
   Nguồn, xem ngày 31/12/2026:
   https://www.moj.go.jp/isa/applications/procedures/16-4.html (lệ phí, thời gian xét), zairyu_eijyu03.html (danh sách giấy)
   https://www.moj.go.jp/isa/content/001422070.xlsx (bảng kiểm, có số thứ tự), https://www.moj.go.jp/isa/content/001428363.xlsx (bảng tự kiểm tra)
   https://www.moj.go.jp/isa/applications/resources/nyukan_nyukan50.html (điều kiện), https://www.nta.go.jp/taxes/nozei/nozei-shomei/01.htm (giấy của sở thuế)
   Diện vợ chồng: https://www.moj.go.jp/isa/applications/procedures/zairyu_eijyu01.html, bảng kiểm 001422063.xlsx (người Nhật), 001422065.xlsx (vĩnh trú), bảng tự kiểm tra 001428358.xlsx
   eiju-check.pdf và eiju-check-vc.pdf được chuyển từ file Excel chính thức sang PDF, nội dung giữ nguyên. */
(() => {
'use strict';
const {DOC, nm, ngayVN, hom, luiThang, them} = window.TT, {ISA, link, coNhat, thangNam, nhacNhat, CK, lay, ngay3, ho, que} = window.TT.C, D = 'forms/isa/', KT = '2026-12-31', K = 1 / 1.6;
const NTA = 'https://www.nta.go.jp/taxes/nozei/nozei-shomei/', TRANG = ISA + 'applications/procedures/zairyu_eijyu03.html', TRANGVC = ISA + 'applications/procedures/zairyu_eijyu01.html';

DOC.tien = t => { const s = nm(String(t).normalize('NFKC')).replace(/万/g, ' man'), m = s.match(/(\d[\d.,]*)\s*man/), n = m ? Math.round(parseFloat(m[1].replace(/,/g, '.')) * 1e4) : +s.replace(/\D/g, ''); return n >= 1e5 && n < 1e10 ? {v:String(n).replace(/\B(?=(\d{3})+$)/g, ',')} : {loi:'Bạn ghi số tiền cả năm, ví dụ 350 man hoặc 3500000.'}; };
/* số năm tròn từ ngày v đến hôm nay */
/* Diện vợ chồng: a.dien là 'jp' (người Nhật) hoặc 'vt' (vĩnh trú). Hai diện hỏi khác nhau nên gom về cùng tên ô trước khi điền. */
const vc = a => a.dien === 'jp' || a.dien === 'vt', dilam = a => a.dien === 'khong', visaVc = a => vc(a) && /配偶者等$/.test(a.visav || '');
const gom = a => vc(a) ? {...a, visa:a.visav, kethon:'有', gd:a.gdv} : a;
const soNam = v => { if (!v) return null; const h = hom(); return +h.slice(0, 4) - +v.slice(0, 4) - (h.slice(5) < v.slice(5) ? 1 : 0); };

/* ---------- Câu hỏi ---------- */
const VISA = [['技術・人文知識・国際業務', 'Kỹ sư, nhân văn (技人国)', /ky su|nhan van|gijinkoku|技術/], ['介護', 'Điều dưỡng (介護)', /dieu duong|kaigo|介護/], ['技能', 'Tay nghề, đầu bếp (技能)', /dau bep|tay nghe|^技能$/], ['特定技能２号', 'Kỹ năng đặc định số 2', /dac dinh.*2|特定技能2|特定技能２/], ['経営・管理', 'Kinh doanh, quản lý (経営・管理)', /kinh doanh|quan ly|経営/], ['企業内転勤', 'Điều chuyển nội bộ (企業内転勤)', /dieu chuyen|転勤/], ['tts', 'Thực tập sinh, đặc định số 1', /thuc tap|dac dinh.*1|技能実習|特定技能1|特定技能１/], ['con', 'Con của người Nhật hoặc vĩnh trú', /^con/], ['khac', 'Loại khác', /khac|定住|家族|高度|留学|特定活動|配偶者/]];
const CHU = [['本人', 'Bạn', /^(toi|ban|minh)/, 325], ['夫', 'Chồng', /chong/, 403], ['妻', 'Vợ', /^vo/, 501], ['父', 'Bố', /^bo|^ba$/, 579], ['母', 'Mẹ', /^me/, 658], ['子', 'Con', /^con/, 736]];
const QH = [['夫', 'Chồng', /^chong$/, 0, 0], ['妻', 'Vợ', /^vo$/, 1, 0], ['雇用主', 'Chủ công ty nơi bạn làm', /chu|sep|cong ty|giam doc/, 2, 2], ['友人', 'Bạn bè', /ban/, 4, 2], ['同僚', 'Đồng nghiệp', /dong nghiep/, 4, 2], ['父', 'Bố', /^bo$/, 2, 0], ['母', 'Mẹ', /^me$/, 3, 0], ['子', 'Con', /^con$/, 4, 0]];
const NAM = a => vc(a) ? 3 : 5;
const minh = a => !a.chinh || a.chinh === '本人';
const nv = a => a.viec === 'nv';
const GD = lay('gd')[0], RUOT = ['夫', '妻', '子', '父', '母', '兄', '姉', '弟', '妹'];
const cua = t => ({...lay(t)[0], khi:nv});
const chuNha = [{id:'ccty', khi:a => !minh(a), nhan:'Nơi làm của người đó', hoi:'Tên công ty người đó đang làm (chữ Nhật)?', vd:'株式会社さくら', nhac:nhacNhat}, {id:'cctydc', khi:a => !minh(a), nhan:'Địa chỉ nơi làm của người đó', hoi:'Địa chỉ công ty của người đó?', vd:'東京都新宿区西新宿1-1-1'}, {id:'cctydt', khi:a => !minh(a), nhan:'Điện thoại nơi làm của người đó', kieu:'dt', hoi:'Số điện thoại công ty của người đó?', vd:'03-1234-5678'}];
const hoi = [
  {id:'dien', nhan:'Diện xin', boqua:false, hoi:'Vợ hoặc chồng của bạn có phải người Nhật, hoặc người có visa vĩnh trú không?', giup:'Nếu phải thì điều kiện nhẹ hơn: 3 năm sống đời vợ chồng và 1 năm ở Nhật. Vĩnh trú gồm 永住者 và 特別永住者.', chon:[['jp', 'Phải, là người Nhật', /nhat/], ['vt', 'Phải, có visa vĩnh trú', /vinh tru|永住/], ['khong', 'Không, hoặc chưa kết hôn', /khong|chua|doc than/]]},
  {id:'visav', khi:vc, nhan:'Loại visa', hoi:'Bạn đang có visa gì?', giup:'Dòng 在留資格 trên thẻ cư trú.', chon:[['日本人の配偶者等', 'Vợ chồng người Nhật (日本人の配偶者等)', /nhat|日本人/], ['永住者の配偶者等', 'Vợ chồng người vĩnh trú (永住者の配偶者等)', /vinh tru|永住者/], ...VISA.slice(0, 3), ['家族滞在', 'Gia đình (家族滞在)', /gia dinh|家族/]], khac:true, nhac:nhacNhat, boqua:false},
  {id:'visa', khi:dilam, nhan:'Loại visa', boqua:false, hoi:'Bạn đang có visa gì?', giup:'Dòng 在留資格 trên thẻ cư trú.', chon:VISA},
  {id:'diem', khi:dilam, nhan:'Nhân lực trình độ cao', boqua:false, hoi:'Bạn có xin theo diện nhân lực trình độ cao (từ 70 điểm) không?', giup:'Diện này được rút ngắn 10 năm xuống 3 năm hoặc 1 năm. Không biết bảng điểm là gì thì chọn Không.', chon:[['khong', 'Không', /khong|chua/], ['co', 'Có, từ 70 điểm', /^co|70|80/]]},
  {id:'vao', nhan:'Ngày sang Nhật', kieu:'ngay', boqua:false, hoi:'Bạn sang Nhật sống từ ngày nào?', giup:'Tính lần sang ở liên tục đến nay. Về thăm nhà rồi quay lại bằng visa cũ vẫn là liên tục.', vd:'5/4/2015', xem:v => v >= hom() ? 'Ngày này phải trước hôm nay. Bạn xem lại nhé.' : '', nhac:v => `Đến nay được ${soNam(v)} năm.`},
  {id:'lam5', khi:dilam, nhan:'Từ 5 năm visa đi làm', boqua:false, hoi:'Trong đó, bạn có visa đi làm liên tục từ 5 năm trở lên chưa?', giup:'Không tính thời gian thực tập sinh (技能実習) và kỹ năng đặc định số 1 (特定技能１号).', chon:[['co', 'Từ 5 năm trở lên', /^co|roi|tu 5|du/], ['khong', 'Chưa đủ 5 năm', /khong|chua/]]},
  {id:'chung3', khi:vc, nhan:'Từ 3 năm sống đời vợ chồng', boqua:false, hoi:'Hai vợ chồng đã thật sự sống đời vợ chồng liên tục từ 3 năm trở lên chưa?', giup:'Tính cả thời gian sống với nhau ở nước ngoài sau khi kết hôn. Ly thân thì không tính.', chon:[['co', 'Từ 3 năm trở lên', /^co|roi|tu 3|du/], ['khong', 'Chưa đủ 3 năm', /khong|chua/]]},
  ...lay('thoihan'),
  {id:'het', nhan:'Ngày hết hạn visa', kieu:'ngay', boqua:false, hoi:'Visa hiện tại hết hạn ngày nào?', giup:'Dòng 在留期間の満了日 trên thẻ cư trú.', vd:'20/4/2029'},
  {id:'viec', nhan:'Công việc', boqua:false, hoi:'Hiện bạn làm việc theo hình thức nào?', chon:[['nv', 'Nhân viên công ty', /nhan vien|cong ty|di lam/], ['tu', 'Tự kinh doanh', /kinh doanh|chu|tu lam/], ['khac', 'Khác, đang nghỉ việc', /khac|nghi|that nghiep/]]},
  {id:'chubh', khi:a => a.viec === 'tu', nhan:'Cơ sở có đóng bảo hiểm xã hội', boqua:false, hoi:'Trong 2 năm gần đây, bạn có là chủ một cơ sở tham gia bảo hiểm xã hội (社会保険適用事業所) không?', chon:CK},
  {id:'thue5', nhan:'Cách đóng thuế cư trú', boqua:false, hoi:a => `Trong ${NAM(a)} năm gần nhất, thuế cư trú (住民税) có luôn được công ty trừ vào lương không?`, giup:a => 'Có tháng nào tự cầm giấy đi đóng thì chọn ý thứ hai.' + (vc(a) ? ' Vợ hoặc chồng nuôi bạn thì trả lời theo người đó, cả ở 3 câu sau.' : ''), chon:[['co', 'Luôn trừ vào lương', /luon|^co$|tru vao/], ['khong', 'Có lúc tự đóng', /khong|tu dong|co luc|co thang/]]},
  {id:'nenkin', nhan:'Lương hưu 2 năm', boqua:false, hoi:'Trong 2 năm gần nhất, bạn đóng lương hưu (年金) loại nào?', chon:[['cty', 'Qua công ty suốt (厚生年金)', /cong ty|厚生|suot/], ['lan', 'Có lúc tự đóng (国民年金)', /co luc|xen|lan/], ['kokumin', 'Tự đóng suốt 2 năm', /tu dong|国民/]]},
  {id:'yte', nhan:'Bảo hiểm y tế 2 năm', boqua:false, hoi:'Trong 2 năm gần nhất, bạn có bảo hiểm y tế loại nào?', chon:[['cty', 'Của công ty suốt (健康保険)', /suot|健康/], ['lan', 'Giờ của công ty, trước có 国民健康保険', /truoc|gio/], ['kokuho', 'Hiện là 国民健康保険', /hien|国民|quoc dan/]]},
  {id:'tre', nhan:'Khoản từng đóng trễ', kieu:'nhieu', hoi:'Có khoản nào bạn từng đóng trễ hạn hoặc chưa đóng không? Chọn hết các ý đúng rồi bấm Xong.', giup:a => `Thuế cư trú tính ${NAM(a)} năm gần nhất, lương hưu và bảo hiểm y tế tính 2 năm. Đóng bù rồi vẫn tính là trễ. Câu này dùng để điền bảng tự kiểm tra, nên trả lời đúng sự thật.`, chon:[['khong', 'Không có khoản nào', /khong|chua tung/], ['juminzei', 'Thuế cư trú', /cu tru|juminzei/], ['kokuzei', 'Thuế quốc gia còn nợ', /quoc gia|thue thu nhap/], ['nenkin', 'Lương hưu', /luong huu|nenkin/], ['yte', 'Bảo hiểm y tế', /y te|bao hiem/]]},
  {id:'chuyen', nhan:'Chuyển nhà', boqua:false, hoi:a => `Trong ${NAM(a)} năm gần nhất, bạn có chuyển sang thành phố hoặc quận khác không?`, chon:[['khong', 'Không', /khong|chua/], ['co', 'Có', /^co|roi/]]},
  ...lay('ten', 'sinh', 'gt', 'qt'),
  {id:'noisinh', chung:true, nhan:'Nơi sinh', kieu:'latin', hoi:'Nơi sinh ghi trên hộ chiếu?', vd:'Hà Nội'},
  {...lay('kethon')[0], khi:dilam, xoa:['cuoi']},
  {id:'cuoi', chung:true, khi:a => vc(a) || a.kethon === '有', nhan:'Ngày kết hôn', kieu:'ngay', hoi:'Ngày đăng ký kết hôn?', vd:'1/4/2020'},
  {id:'nghe', chung:true, nhan:'Nghề nghiệp', hoi:'Nghề nghiệp ghi trên đơn?', chon:[['会社員', 'Nhân viên công ty', /cong ty|van phong|nhan vien$/], ['介護福祉士', 'Điều dưỡng (介護福祉士)', /dieu duong|kaigo/], ['自営業', 'Tự kinh doanh', /kinh doanh/], ['無職', 'Không đi làm', /khong|nghi/]], khac:true, nhac:nhacNhat},
  ...lay('que', 'dc', 'dt', 'hc', 'hchan', 'the'),
  ...['cty', 'cn', 'ctydc', 'ctydt'].map(cua),
  {id:'chinh', nhan:'Người kiếm tiền chính', hoi:'Ai là người kiếm tiền chính trong nhà bạn?', chon:CHU, xoa:['ccty', 'cctydc', 'cctydt']}, ...chuNha,
  {id:'thunhap', nhan:'Thu nhập năm', kieu:'tien', hoi:a => minh(a) ? 'Thu nhập cả năm của bạn, trước thuế?' : 'Thu nhập cả năm của người đó, trước thuế?', giup:'Xem ô 支払金額 trên 源泉徴収票.', vd:'350 man'},
  {...lay('phat')[0], hoi:'Bạn từng bị kết án hoặc phạt tiền hình sự chưa?', chon:[['無', 'Chưa từng', /chua|khong/], ['jp', 'Có, ở Nhật', /nhat/], ['nn', 'Có, ở nước khác', /nuoc|viet/]], giup:'Gồm phạt tiền hình sự (罰金) và án tù. Không chắc giấy phạt giao thông của mình thuộc loại nào thì gọi 0570-013904 để hỏi.'},
  {...lay('phatgi')[0], khi:a => a.phat === 'jp' || a.phat === 'nn'},
  {id:'khacten', nhan:'Từng dùng thông tin khác', boqua:false, hoi:'Bạn từng ra vào Nhật bằng họ tên, ngày sinh hoặc quốc tịch khác bây giờ chưa?', chon:[['無', 'Chưa', /chua|khong/], ['有', 'Có', /^co|roi|tung/]]},
  {id:'cu', khi:a => a.khacten === '有', nhan:'Thông tin đã dùng', kieu:'bang', dong:'Lần gần nhất', max:1, hoi:'Bạn điền thông tin đã dùng lúc đó:', cot:[{id:'qt', ten:'Quốc tịch', vd:'ベトナム', doc:t => ({v:/viet/.test(nm(t)) ? 'ベトナム' : t})}, {id:'ten', ten:'Họ tên', can:true, vd:'Nguyễn Văn B', doc:DOC.latin}, {id:'sinh', ten:'Ngày sinh', vd:'12/5/1990', doc:DOC.ngay}, {id:'vao', ten:'Ngày vào Nhật gần nhất', vd:'1/4/2010', doc:DOC.ngay}, {id:'ra', ten:'Ngày rời Nhật gần nhất', vd:'1/4/2013', doc:DOC.ngay}]},
  {id:'ls', chung:true, nhan:'Học và làm ở Nhật', kieu:'bang', dong:'Mốc', max:16, hoi:'Từ khi sang Nhật, bạn đã học và làm ở đâu? Ghi theo thứ tự thời gian, mỗi lần vào hoặc ra là một mốc.', cot:[{id:'tu', ten:'Tháng/năm', can:true, vd:'04/2015', doc:thangNam}, {id:'ten', ten:'Tên trường hoặc công ty', can:true, vd:'東京日本語学校'}, {id:'gi', ten:'Việc gì', can:true, chon:[['入学', 'Nhập học'], ['卒業', 'Tốt nghiệp'], ['退学', 'Thôi học'], ['入社', 'Vào làm'], ['退社', 'Nghỉ việc']]}]},
  {...lay('cogd')[0], khi:dilam}, {...GD, khi:a => dilam(a) && a.cogd === 'co', max:8},
  {...GD, id:'gdv', khi:vc, max:8, hoi:'Bạn điền vợ hoặc chồng, người thân ở Nhật và người ở chung nhà:', cot:[...GD.cot, {id:'dt', ten:'Điện thoại', vd:'090-1234-5678', doc:DOC.dt}, {id:'dc', ten:'Địa chỉ, nếu không ở chung', vd:'大阪市北区梅田1-1'}]},
  {id:'nn', khi:visaVc, nhan:'Người thân ở nước ngoài', kieu:'bang', dong:'Người thứ', max:12, hoi:'Con, bố mẹ, anh chị em ruột của bạn đang ở nước ngoài gồm những ai?', giup:'Để điền bảng họ hàng (親族一覧表). Ghi đủ mọi người. Địa chỉ chỉ cần đến thành phố hoặc tỉnh.', cot:[{...GD.cot[0], chon:GD.cot[0].chon.filter(x => RUOT.includes(x[0]))}, GD.cot[1], GD.cot[2], GD.cot[3], {id:'dt', ten:'Điện thoại', vd:'+84 912 345 678'}, {id:'dc', ten:'Tỉnh, thành', vd:'Hà Tĩnh', doc:t => ({v:coNhat(t) ? t : DOC.latin(t).v + (/viet ?nam/.test(nm(t)) ? '' : ', VIET NAM')})}]},
  {id:'lydo', nhan:'Lý do xin vĩnh trú', nhac:nhacNhat, hoi:'Lý do xin vĩnh trú (ghi tiếng Nhật trên đơn)?', giup:'Câu 1: để tiếp tục sống ở Nhật. Câu 2: để ổn định cuộc sống và làm việc lâu dài ở Nhật. Câu 3: để cùng gia đình sống lâu dài ở Nhật.', goiy:['今後も日本で生活するため', '日本で安定して長く働き、生活するため', '家族とともに日本で長く暮らすため']},
  {id:'them', nhe:true, khi:dilam, nhan:'Kể thêm trong thư lý do', nhac:nhacNhat, hoi:'Bạn muốn kể thêm gì trong thư lý do (理由書)? Ví dụ kế hoạch mua nhà, con đi học, công việc.', giup:'Viết tiếng Nhật. Không thêm gì thì bấm Bỏ qua.', vd:'子どもが日本の小学校に通っています。'},
  {id:'blten', nhan:'Người bảo lãnh', nhac:nhacNhat, hoi:'Họ tên người bảo lãnh (身元保証人)?', giup:a => vc(a) ? 'Với diện này, thường là vợ hoặc chồng của bạn.' : 'Thường là người Nhật, hoặc người có visa vĩnh trú (永住者, 特別永住者) sống ở Nhật.', vd:'山田太郎'},
  {id:'blqt', nhan:'Quốc tịch người bảo lãnh', hoi:'Quốc tịch của người bảo lãnh?', chon:[['日本', 'Nhật Bản', /nhat/], ['ベトナム', 'Việt Nam', /viet/]], khac:true, nhac:nhacNhat, xoa:['bltc']},
  {id:'bltc', khi:a => a.blqt && a.blqt !== '日本', nhan:'Visa của người bảo lãnh', hoi:'Người bảo lãnh có visa gì?', chon:[['永住者', 'Vĩnh trú (永住者)', /^vinh tru|永住者/], ['特別永住者', 'Vĩnh trú đặc biệt (特別永住者)', /dac biet/], ['khac', 'Visa khác', /khac/]]},
  {id:'blqh', nhan:'Quan hệ với người bảo lãnh', hoi:'Người bảo lãnh là gì của bạn?', chon:QH, khac:true, nhac:nhacNhat},
  {id:'bldc', nhan:'Địa chỉ người bảo lãnh', hoi:'Địa chỉ của người bảo lãnh?', vd:'東京都新宿区四谷2-2-2'},
  {id:'bldt', nhan:'Điện thoại người bảo lãnh', kieu:'dt', hoi:'Số điện thoại của người bảo lãnh?', vd:'090-8765-4321'},
  {id:'blnghe', nhan:'Nghề của người bảo lãnh', hoi:'Nghề nghiệp của người bảo lãnh?', chon:[['会社員', 'Nhân viên công ty', /nhan vien|cong ty/], ['会社役員', 'Lãnh đạo công ty', /lanh dao|giam doc/], ['自営業', 'Tự kinh doanh', /kinh doanh/], ['主婦', 'Nội trợ', /noi tro/]], khac:true, nhac:nhacNhat},
  {id:'blcty', nhe:true, nhan:'Nơi làm của người bảo lãnh', nhac:nhacNhat, hoi:'Tên nơi làm việc của người bảo lãnh? Không đi làm thì bấm Bỏ qua.', vd:'株式会社みどり'},
  {id:'blctydt', nhe:true, khi:a => !!a.blcty, nhan:'Điện thoại nơi làm của người bảo lãnh', kieu:'dt', hoi:'Số điện thoại nơi làm của người bảo lãnh?', vd:'03-8765-4321'},
];

/* ---------- Bảng tự kiểm tra: true = はい, false = いいえ, null = chưa đủ câu trả lời ---------- */
const tuKiem = a => { const t = Array.isArray(a.tre) ? a.tre : null, no = k => t && t.length ? !t.includes(k) && (t.includes('khong') || t.some(x => x !== 'khong')) : null;
  return [vc(a) ? (a.vao && a.chung3 ? soNam(a.vao) >= 1 && a.chung3 === 'co' : null) : a.vao && a.lam5 ? soNam(a.vao) >= 10 && a.lam5 === 'co' : null, no('juminzei'), no('kokuzei'), no('nenkin'), no('yte'), a.thoihan && a.thoihan !== '不明' ? ['3年', '5年'].includes(a.thoihan) : null, a.phat ? a.phat !== 'jp' : null]; };
const kiemO = a => tuKiem(a).flatMap((v, i) => v == null ? [] : [{o:[v ? 771 : 863, (vc(a) ? [303, 369, 499, 564, 706, 848, 914] : [295, 465, 650, 715, 874, 1032, 1098])[i], 32, 24]}]);

/* ---------- Tờ khai ---------- */
const moc = r => r.ten + r.gi;
function don1(a){
  const [h, t] = ho(a), N = [[566, 78], [672, 50], [752, 50]], c = [
    {x:243, w:195, y:360, t:a.qt}, ...ngay3(a.sinh, 360, N), {x:243, w:220, y:395, t:h}, {x:485, w:337, y:395, t}, {x:404, w:195, y:447, t:a.noisinh}, {x:202, w:136, y:483, t:a.nghe}, {x:525, w:297, y:483, t:que(a)},
    {x:243, w:578, y:518, t:a.dc}, {x:585, w:237, y:554, t:a.dt}, {x:264, w:175, y:589, t:a.hc}, ...ngay3(a.hchan, 589, N), {x:283, w:216, y:624, t:a.visa}, {x:625, w:197, y:624, t:a.thoihan}, ...ngay3(a.het, 659, [[284, 76], [390, 50], [470, 50]]),
    {x:283, w:258, y:695, t:a.the}, {x:363, w:458, y:781, t:a.lydo}];
  if (a.gt) c.push({o:[a.gt === '男' ? 209 : 250, 424, 12, 11.5]}); if (a.kethon) c.push({o:[a.kethon === '有' ? 763 : 805, 424, 12, 11.5]});
  if (a.phat) c.push({o:[a.phat === '無' ? 757 : 149, 725, 12, 11.5]}); if (a.phatgi) c.push({x:262, w:458, y:747, t:a.phatgi});
  if (a.khacten) c.push({o:[a.khacten === '有' ? 693 : 734, 823, 12, 11.5]});
  const u = (a.khacten === '有' && a.cu || [])[0]; if (u) c.push({x:283, w:195, y:891, t:u.qt}, {x:222, w:258, y:927, t:u.ten}, ...ngay3(u.sinh, 927, [[584, 60], [672, 50], [752, 50]]), ...ngay3(u.vao, 963, [[284, 56], [370, 50], [450, 50]]), ...ngay3(u.ra, 998, [[284, 56], [370, 50], [450, 50]]));
  (a.ls || []).slice(0, 6).forEach((r, i) => { const X = i < 4 ? [97, 138, 179, 461] : [461, 501, 541, 844], y = [1100, 1134, 1168, 1202][i % 4] - 6, p = r.tu.split('/'); [p[0], +p[1], moc(r)].forEach((t, j) => c.push({x:X[j] + 3, w:X[j + 1] - X[j] - 6, y, t:String(t), s:9, a:'g'})); });
  if (a.vao) c.push({x:705, w:90, y:1163, t:String(soNam(a.vao)), a:'g'}); if (a.kethon === '有') c.push(...ngay3(a.cuoi, 1197, [[586, 58], [672, 50], [752, 50]]));
  return c;
}
const diDong = s => /^0[5-9]0/.test(s || '');
function don2(a){
  const m = minh(a), c = [{x:220, w:230, y:252, t:m ? a.cty : a.ccty}, {x:573, w:250, y:252, t:m ? a.cn : ''}, {x:220, w:367, y:287, t:m ? a.ctydc : a.cctydc}, {x:690, w:133, y:287, t:m ? a.ctydt : a.cctydt}, {x:240, w:188, y:323, t:a.thunhap, a:'p'},
    {x:220, w:268, y:631, t:a.blten}, {x:632, w:190, y:631, t:a.blqt}, {x:220, w:602, y:666, t:a.bldc}, {x:diDong(a.bldt) ? 612 : 240, w:210, y:702, t:a.bldt}, {x:240, w:230, y:737, t:a.blnghe}];
  const h = CHU.find(x => x[0] === a.chinh); if (h) c.push({v:[h[3], 148]});
  if (a.blqh){ const q = QH.find(x => x[0] === a.blqh) || [a.blqh, '', 0, 4, 2]; c.push({v:[[187, 285, 403, 501, 619][q[3]], [766, 798, 830][q[4]]]}); if (q[3] === 4 && q[4] === 2) c.push({x:686, w:128, y:839, t:a.blqh}); }
  const X = [118, 197, 373, 452, 530, 609, 726, 844];
  (a.gd || []).slice(0, 5).forEach((r, i) => { const y = 447 + 33 * i; [r.qh, r.ten, r.sinh ? r.sinh.replace(/-/g, '/') : '', r.qt, null, r.lam, r.the].forEach((t, j) => c.push(t == null && j === 4 ? {o:[r.chung === '有' ? 545 : 586, y - 25, r.chung === '有' ? 14 : 19, 9]} : {x:X[j] + 3, w:X[j + 1] - X[j] - 6, y:y - 7, t, s:8.5, a:'g'})); });
  return c;
}
const baoLanh = a => [{x:282, w:530, y:397, t:a.qt}, {x:282, w:530, y:454, t:a.ten}, {x:216, w:386, y:850, t:a.bldc}, {x:634, w:182, y:850, t:a.bldt}, {x:300, w:304, y:907, t:[a.blnghe, a.blcty && `（${a.blcty}）`].filter(Boolean).join('')}, {x:634, w:182, y:907, t:a.blctydt},
  {x:450, w:364, y:963, t:[a.blqt, a.blqt !== '日本' && a.bltc && a.bltc !== 'khac' ? `（${a.bltc}）` : ''].filter(Boolean).join('')}, {x:322, w:492, y:1020, t:a.blqh}];
const ngayNhat = v => v ? v.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1年$2月$3日') : '';
const kyTen = (g, y) => { g.chu('年　　　　月　　　　日', 77, y, 10.5); g.chu('署名', 330, y, 10.5); g.ke(362, y + 4, 538, y + 4); };
/* Thư lý do: chỉ ghép những gì người dùng đã trả lời */
const thu = a => (x, z, g) => {
  g.chu('理　由　書', 252, 90, 18, 700); g.chu('法務大臣　殿', 57, 130, 11); let y = 160;
  [['国籍・地域', a.qt], ['氏名', a.ten], ['生年月日', ngayNhat(a.sinh)], ['住所', a.dc]].forEach(([k, v]) => { g.chu(k, 57, y, 10.5); g.chu(v || '', 135, y, 10.5, 500); y += 19; });
  const nha = (a.gd || []).some(r => r.chung === '有' && r.qh !== '同居人'), D2 = ['　私は、永住許可を申請いたします。理由は次のとおりです。'];
  if (a.vao) D2.push(`　私は${a.vao.slice(0, 4)}年${+a.vao.slice(5, 7)}月に来日し、日本での生活は${soNam(a.vao)}年になります。` + (nv(a) && a.cty ? `現在は${a.cty}に勤務しております。` : '') + (nha ? '日本で家族と一緒に暮らしております。' : ''));
  D2.push(a.lydo ? `　${a.lydo.replace(/[。．.]$/, '')}、永住許可を希望いたします。` : '　'); if (a.them) D2.push('　' + a.them);
  D2.push('　今後も日本の法令を守り、納税などの義務を果たしてまいります。どうぞよろしくお願いいたします。'); y += 22;
  D2.forEach(p => { x.font = `400 ${11 * z}px ${g.FONT}`; g.goi(p, 481).forEach(l => { g.chu(l, 57, y, 11); y += 21; }); y += 6; });
  kyTen(g, Math.max(y + 40, 640));
};
/* Mẫu đơn chỉ có 6 dòng quá trình và 5 dòng người thân: phần còn lại sang tờ kèm theo */
const toKem = (a, ten, lam) => (x, z, g) => {
  g.chu('別　紙', 270, 80, 17, 700); g.chu(`${ten}　氏名：${a.ten || ''}`, 57, 110, 10.5); let y = 140;
  lam((t, cot, ds) => { g.chu(t, 57, y, 12, 700); y += 8; [cot.map(c => c[0]), ...ds].forEach((r, i) => { let X = 57; r.forEach((v, j) => { const w = cot[j][1]; g.hop(X, y, w, 22); let s = 9.5; while (s > 6 && g.rong(v || '', s, i ? 500 : 600) > w - 10) s -= .5; g.chu(v || '', X + 5, y + 15, s, i ? 500 : 600); X += w; }); y += 22; }); y += 30; });
};
const kem = a => toKem(a, '永住許可申請書', bang => {
  if ((a.ls || []).length > 6) bang('16　経歴（続き）', [['年月', 90], ['経歴', 391]], a.ls.slice(6).map(r => [r.tu.replace(/^(\d+)\/0?(\d+)$/, '$1年$2月'), moc(r)]));
  if ((a.gd || []).length > 5) bang('18　在日親族及び同居者（続き）', [['続柄', 45], ['氏名', 125], ['生年月日', 65], ['国籍', 55], ['同居', 36], ['勤務先・通学先', 80], ['在留カード番号', 75]], a.gd.slice(5).map(r => [r.qh, r.ten, (r.sinh || '').replace(/-/g, '/'), r.qt, r.chung === '有' ? 'はい' : 'いいえ', r.lam, r.the]));
});
/* 親族一覧表: 7 dòng ở Nhật, 7 dòng ở nước ngoài. Người ở Nhật lấy từ bảng người thân đã hỏi. */
const hoHang = a => {
  const nha = (a.gd || []).filter(r => RUOT.includes(r.qh)).map(r => [r.qh, r.ten, r.sinh, r.qt, r.dt, r.chung === '有' ? a.dc : r.dc]), xa = (a.nn || []).map(r => [r.qh, r.ten, r.sinh, r.qt, r.dt, r.dc]);
  const X = [109, 203, 445, 545, 645, 814, 1306], tuoi = r => r.map((t, j) => j === 2 ? (t ? String(soNam(t)) : '') : t || '');
  const o = [[nha, 240], [xa, 534.5]].flatMap(([l, y0]) => l.slice(0, 7).flatMap((r, i) => tuoi(r).map((t, j) => ({x:X[j] + 4, w:X[j + 1] - X[j] - 8, y:y0 + 34.35 * (i + 1) - 6, t, s:9.5, a:'g'})))), cot = [['続柄', 40], ['氏名', 130], ['年齢', 36], ['国籍・地域', 65], ['電話番号', 90], ['住所', 120]];
  const du = [['在日親族（続き）', nha.slice(7)], ['在外親族（続き）', xa.slice(7)]].filter(x => x[1].length);
  return [{file:D + 'shinzoku.pdf', so:1, anh:D + 'shinzoku.jpg', k:K, ngang:true, o}, ...(du.length ? [{ve:toKem(a, '親族一覧表', bang => du.forEach(([t, l]) => bang(t, cot, l.map(tuoi))))}] : [])];
};
const dai = a => (a.ls || []).length > 6 || (a.gd || []).length > 5;
const giay = a0 => { const a = gom(a0), CF = D + (vc(a) ? 'eiju-check-vc' : 'eiju-check'); return [
  {id:'bang-tu-kiem-tra', ten:'Bảng tự kiểm tra', trang:[{file:CF + '.pdf', so:1, anh:CF + '.jpg', k:K, o:kiemO(a)}]},
  {id:'don-xin-vinh-tru', ten:'Đơn xin vĩnh trú', trang:[{file:D + 'eiju.pdf', so:1, anh:D + 'eiju-1.jpg', k:K, o:don1(a)}, {file:D + 'eiju.pdf', so:2, anh:D + 'eiju-2.jpg', k:K, o:don2(a)}, ...(dai(a) ? [{ve:kem(a)}] : [])]},
  ...(vc(a) ? [] : [{id:'thu-ly-do', ten:'Thư lý do', trang:[{ve:thu(a)}]}]),
  ...(visaVc(a) ? [{id:'bang-ho-hang', ten:'Bảng họ hàng', trang:hoHang(a)}] : []),
  {id:'giay-bao-lanh', ten:'Giấy bảo lãnh', trang:[{file:D + 'eiju-hosho.pdf', so:1, anh:D + 'eiju-hosho.jpg', k:K, o:baoLanh(a)}]},
  {id:'giay-cam-ket', ten:'Giấy cam kết', trang:[{file:D + 'ryokai.pdf', so:1}, {file:D + 'ryokai-vi.pdf', so:1}]},
]; };

/* ---------- Danh sách giấy: số đầu dòng là số trong bảng kiểm của Cục ---------- */
const DEN = 'Che đen 基礎年金番号 để không đọc được.', DENY = 'Che đen 保険者番号 và 被保険者等記号・番号 để không đọc được.';
/* Số đầu dòng viết theo bảng kiểm diện đi làm. Bảng kiểm diện vợ chồng đánh số khác: người Nhật có thêm 1 giấy ở đầu, sau đó có bảng họ hàng. */
const SO = {jp:n => n < 3 ? n : n < 17 ? n + 1 : n < 20 ? n + 1 : n, vt:n => n < 20 ? n : n - 1};
const doiSo = (a, G) => { if (vc(a)) G.forEach(g => g.ds.forEach(x => { x.t = x.n ? `${x.n}. ${x.t}` : x.t.replace(/^(\d+)( hoặc (\d+))?\. /, (_, m, h, k) => SO[a.dien](+m) + (h ? ` hoặc ${SO[a.dien](+k)}` : '') + '. '); })); return G; };
const canco = a0 => {
  const a = gom(a0), V = vc(a), Y = NAM(a), jp = a.dien === 'jp';
  const noi = 'Xin ở 区役所, 市役所 hoặc 役場.' + (a.chuyen === 'co' ? ' Bạn từng chuyển nhà nên năm nào ở đâu vào ngày 1/1 thì xin ở nơi đó. Ở xa thì hỏi nơi đó cách xin qua bưu điện.' : ''), T = [];
  const web = [{f:'bang-tu-kiem-tra', t:'Bảng tự kiểm tra', j:'永住許可申請セルフチェックシート', d:'Web khoanh theo câu trả lời của bạn. Ký tên và ghi ngày.'},
    {f:'don-xin-vinh-tru', t:'1. Đơn xin vĩnh trú', j:'永住許可申請書', d:`2 trang${dai(a) ? ' và 1 tờ kèm theo' : ''}. Ký tên và ghi ngày ở trang 2. In một mặt, khổ A4.`},
    !V && {f:'thu-ly-do', t:'3. Thư lý do', j:'理由書', d:'Mẫu ngắn, ghép từ câu trả lời của bạn. Cục không có mẫu riêng, bạn có thể tự viết dài hơn.'},
    visaVc(a) && {f:'bang-ho-hang', n:jp ? 18 : 17, t:'Bảng họ hàng', j:'親族一覧表', d:'Vợ hoặc chồng, con, bố mẹ, anh chị em ruột, cả người ở nước ngoài. Kiểm tra đủ người rồi ký tên, ghi ngày.'},
    {f:'giay-bao-lanh', t:'18. Giấy bảo lãnh', j:'身元保証書', d:'Người bảo lãnh tự tay viết tên và ghi ngày.'},
    {f:'giay-cam-ket', t:'21. Giấy cam kết', j:'了解書', d:'Ký tên và ghi ngày vào bản tiếng Nhật. Bản tiếng Việt của Cục để bạn đọc hiểu.'}].filter(Boolean);
  T.push({t:'2. Ảnh cao 4 cm, rộng 3 cm', j:'写真', d:'Chụp trong 6 tháng gần đây, không đội mũ, nền trơn. Ghi tên ở mặt sau rồi dán vào đơn.', l:ISA + 'applications/status/photo_info_00002.html', lt:'Quy cách'});
  if (jp) T.push({n:3, t:'Sổ hộ tịch của vợ hoặc chồng người Nhật', j:'戸籍謄本（全部事項証明書）', d:'Vợ hoặc chồng bạn xin ở 市役所 hoặc 区役所.'}, {n:4, t:'Giấy chứng nhận kết hôn do cơ quan nước bạn cấp', j:'婚姻証明書', d:'Giấy tiếng nước ngoài phải kèm bản dịch tiếng Nhật.'});
  else if (V) T.push({n:3, t:'Giấy chứng nhận kết hôn', j:'婚姻証明書', d:'Không có thì nộp giấy khác chứng minh hai người là vợ chồng. Giấy tiếng nước ngoài phải kèm bản dịch tiếng Nhật.'});
  if (nv(a)) T.push({t:'5. Giấy chứng nhận đang làm việc', j:'在職証明書', d:'Xin ở công ty.'});
  else if (a.viec === 'tu') T.push({t:'5. Bản chụp tờ khai thuế và giấy phép kinh doanh', j:'確定申告書控えの写し・営業許可書の写し', d:'Giấy phép kinh doanh chỉ nộp khi có. Bạn tự chứng minh công việc, ví dụ bằng 登記事項証明書.'});
  else T.push({t:'5. Giấy giải thích về công việc, kèm giấy chứng minh', j:'職業に係る説明書', d:'Tự viết, không có mẫu. Cả hai vợ chồng đều không đi làm thì cũng ghi rõ vào giấy này.'});
  if (V) T.push({t:'Giấy chứng minh thu nhập', j:'預貯金通帳の写し', d:'Bản chụp sổ ngân hàng, hoặc bản in ngân hàng trên mạng thấy rõ các lần gửi, rút.'}); else T.push({t:'17. Giấy chứng minh tài sản', j:'預貯金通帳の写し / 不動産の登記事項証明書', d:'Chọn một: bản chụp sổ ngân hàng, bản in ngân hàng trên mạng, hoặc giấy đăng ký nhà đất.'});
  T.push({t:'19. Giấy tờ của người bảo lãnh', d:'Bản chụp bằng lái xe hoặc thẻ cư trú.'}, ...(V ? [] : [{t:'20. Bằng khen, thư giới thiệu', j:'表彰状・推薦状', d:'Chỉ nộp khi có.'}]), {t:'Hộ chiếu và thẻ cư trú', j:'パスポート・在留カード', d:'Mang bản gốc để xuất trình. Có giấy phép làm thêm (資格外活動許可書) thì mang theo.'});
  const thue = [{t:'4. Phiếu cư trú của cả nhà', j:'世帯全員の住民票', d:'Xin loại ghi đủ mọi mục, trừ số My Number.'}, {t:`6. Giấy chứng nhận thuế cư trú, ${Y} năm gần nhất`, j:'住民税の課税（非課税）証明書', d:noi + ' Nơi cấp không có đủ số năm đó thì lấy số năm nhiều nhất có thể.'},
    {t:`7. Giấy chứng nhận đã nộp thuế cư trú, ${Y} năm gần nhất`, j:'住民税の納税証明書', d:'Xin cùng chỗ. Một tờ ghi đủ cả thu nhập và tình trạng nộp thuế thì chỉ cần tờ đó.'}];
  if (a.thue5 === 'khong') thue.push({t:'8. Giấy chứng minh đóng thuế cư trú đúng hạn', j:'通帳の写し・領収証書', d:'Cho những tháng bạn tự đóng: biên lai hoặc bản chụp sổ ngân hàng. Không còn thì viết giấy giải thích.'});
  thue.push({t:'9. Giấy chứng nhận không nợ thuế quốc gia, đủ 5 loại thuế', j:'納税証明書（その３）', l:'https://www.nta.go.jp/law/tsutatsu/kobetsu/chosyu/020523/pdf/09.pdf', lt:'Tải đơn xin', d:`Xin ở sở thuế (税務署) quản lý nơi bạn ở, 400円 mỗi tờ ở quầy. File đơn của sở thuế bị khoá nên web không điền giúp được. Trên đơn, đánh dấu ô その３, rồi 申告所得税, 消費税 và その他. Trong ngoặc của ô その他 ghi 源泉所得税, 相続税, 贈与税. Ở mục đích, đánh dấu 永住許可・在留資格. Chưa chắc chỗ nào thì hỏi quầy, nói là để xin vĩnh trú. ${link(NTA + '02.htm', 'Xin bằng điện thoại')}`});
  const bh = [];
  if (a.nenkin !== 'kokumin') bh.push({t:'10. Giấy ghi quá trình đóng lương hưu 2 năm', j:'被保険者記録照会回答票・被保険者記録照会（納付Ⅰ・納付Ⅱ）', d:`Xin ở văn phòng 年金事務所. Có thể thay bằng bản in "各月の年金記録" trên ねんきんネット. ${DEN}`, l:'https://www.nenkin.go.jp/n_net/index.html', lt:'ねんきんネット'});
  if (a.nenkin !== 'cty') bh.push({t:'10. Bản chụp biên lai đóng 国民年金', j:'国民年金保険料領収証書', d:(a.nenkin === 'kokumin' ? 'Đủ 24 tháng. Thiếu tháng nào thì viết giấy giải thích và nộp thêm giấy ghi quá trình đóng ở 年金事務所.' : 'Cho mọi tháng bạn tự đóng trong 2 năm. Không còn thì viết giấy giải thích.') + ' ' + DEN});
  bh.push({t:(a.yte === 'kokuho' ? '12' : '11') + '. Giấy chứng minh bảo hiểm y tế của cả nhà', j:'マイナポータルの健康保険証情報 / 資格確認書の写し', d:`Có マイナ保険証 thì in màn hình マイナポータル thấy rõ ngày 資格取得年月日, trong vòng 3 tháng. Không có thì chụp 資格確認書. ${DENY}`});
  if (a.yte !== 'cty') bh.push({t:'13. Giấy chứng nhận đã đóng 国民健康保険', j:'国民健康保険料（税）納付証明書', d:'Cho thời gian bạn có 国民健康保険 trong 2 năm. Xin ở 区役所 hoặc 市役所. ' + DENY}, {t:'14. Bản chụp biên lai đóng 国民健康保険', j:'国民健康保険料（税）領収証書', d:'Đủ các tháng trong thời gian đó. Không còn thì viết giấy giải thích. ' + DENY});
  if (a.chubh === 'co') bh.push({t:'15 hoặc 16. Giấy đóng bảo hiểm xã hội của cơ sở bạn làm chủ', j:'健康保険・厚生年金保険料領収証書 / 社会保険料納入証明書', d:'Cho thời gian làm chủ trong 2 năm gần nhất. Chọn một trong hai loại. Loại thứ hai hỏi ở 年金事務所.'});
  return doiSo(a, [{ten:'Web đã điền sẵn, bạn in và ký', web:true, ds:web}, {ten:'Bạn chuẩn bị', ds:T}, {ten:'Xin ở 区役所 và sở thuế', ds:thue}, {ten:'Lương hưu và bảo hiểm y tế', ds:bh},
    {ten:'Không bắt buộc, có thì nộp thêm', ds:[{t:'Lý lịch học và làm việc', j:'経歴書'}, {t:`Giấy thu nhập ${Y} năm`, j:'源泉徴収票・確定申告書の控え'}, {t:'Giấy chứng nhận lái xe', j:'運転記録証明書', d:'Chỉ khi bạn có bằng lái. Ba giấy này không có trong danh sách của Cục, một số người nộp thêm để hồ sơ rõ hơn.'}]}]);
};
const KIEMVC = ['Chưa đủ 3 năm sống đời vợ chồng, hoặc chưa ở Nhật đủ 1 năm.', 'Từng đóng trễ hoặc chưa đóng thuế cư trú trong 3 năm.'];
const KIEM = ['Chưa đủ 10 năm sống liên tục ở Nhật, hoặc chưa đủ 5 năm visa đi làm.', 'Từng đóng trễ hoặc chưa đóng thuế cư trú trong 5 năm.', 'Còn nợ thuế quốc gia.', 'Từng đóng trễ hoặc chưa đóng lương hưu trong 2 năm.', 'Từng đóng trễ hoặc chưa đóng bảo hiểm y tế trong 2 năm.', 'Visa hiện tại không phải loại 3 năm hoặc 5 năm.', 'Từng bị phạt tiền hình sự hoặc án tù ở Nhật.'];
const luuy = a0 => { const a = gom(a0), o = [], k = tuKiem(a), sai = KIEM.map((t, i) => vc(a) && KIEMVC[i] || t).filter((_, i) => k[i] === false);
  if (sai.length) o.push(`<b>Hồ sơ có khả năng cao bị từ chối.</b> Theo bảng tự kiểm tra của Cục, chỉ một ý không đạt đã dễ bị từ chối. Ý chưa đạt: ${sai.join(' ')} Bạn nên hỏi 0570-013904 hoặc 行政書士 trước khi làm tiếp.`);
  if (a.het < hom()) o.push('Visa đã quá ngày hết hạn. Bạn gọi ngay 0570-013904.');
  else if (luiThang(a.het, 6) <= hom()) o.push(`Visa hết hạn ngày ${ngayVN(a.het)}, có thể trước khi có kết quả. Xin vĩnh trú không kéo dài visa đang có, nên bạn phải nộp riêng đơn gia hạn trước ngày đó.`);
  if (a.thoihan === '3年') o.push('Visa 3 năm được coi là đủ điều kiện đến hết ngày 31/3/2027. Sau ngày đó phải có visa 5 năm. Người đang có visa 3 năm vào ngày 31/3/2027 vẫn được tính một lần, nếu có kết quả khi visa đó còn hạn.');
  if (a.bltc === 'khac') o.push('Người bảo lãnh thường phải là người Nhật hoặc người có visa vĩnh trú. Bạn nên tìm người khác, hoặc hỏi 0570-013904.');
  if (visaVc(a) && (a.gd || []).some(r => RUOT.includes(r.qh) && r.chung !== '有' && !r.dc)) o.push('Trong bảng họ hàng còn người ở Nhật chưa có địa chỉ. Bạn bấm Sửa để thêm, hoặc viết tay.');
  if (vc(a) && !visaVc(a)) o.push('Bạn xin theo diện vợ chồng nhưng đang có visa loại khác. Bạn gọi 0570-013904 hỏi xem dùng bảng tự kiểm tra nào, và có phải nộp bảng họ hàng (親族一覧表) không.');
  if (vc(a)) o.push('Giấy về công việc, thuế, lương hưu và bảo hiểm: bảng kiểm của Cục đánh dấu cả bạn và vợ hoặc chồng, nên chuẩn bị giấy của cả hai người.');
  else if (!minh(a)) o.push('Bạn không phải người kiếm tiền chính, nên giấy về công việc, thuế, lương hưu và bảo hiểm phải có cả của người đó.');
  return o; };
const PHI = '200.000円, trả bằng tem 収入印紙 khi được cấp. Không được cấp thì không phải trả.';
const tom = () => [['Khi nào nộp', 'Khi đủ điều kiện và visa hiện tại còn hạn.'], ['Nộp ở đâu', `Cục Xuất nhập cảnh quản lý nơi bạn ở. ${link(ISA + 'about/region/index.html', 'Danh sách')}`], ['Thời gian xét', 'Khoảng 4 đến 6 tháng.'], ['Lệ phí', PHI]];
const hoidap = [
  ['Điều kiện là gì?', /dieu kien|du dieu kien/, 'Diện đi làm: sống liên tục ở Nhật từ 10 năm, trong đó từ 5 năm có visa đi làm, không tính thực tập sinh và đặc định số 1. Đóng đúng hạn thuế, lương hưu, bảo hiểm. Không có án phạt. Thu nhập ổn định. Visa đang có là loại dài hạn nhất. Diện vợ chồng của người Nhật hoặc người vĩnh trú: sống đời vợ chồng từ 3 năm và ở Nhật liên tục từ 1 năm. ' + link(ISA + 'applications/resources/nyukan_nyukan50.html', 'Hướng dẫn của Cục')],
  ['Lệ phí bao nhiêu?', /le phi|\bphi\b|bao nhieu tien|may tien|ton bao/, PHI + ' Mức này áp dụng cho hồ sơ nộp từ ngày 1/10/2026.'],
  ['Bao lâu có kết quả?', /bao lau|may thang|ket qua/, 'Cục ghi thời gian xét thông thường là 4 đến 6 tháng. Thực tế có thể lâu hơn tuỳ nơi.'],
  ['Nộp ở đâu?', /nop.*(o dau|cho nao)|o dau/, 'Nộp ở Cục Xuất nhập cảnh quản lý nơi bạn ở, ngày thường 9:00 đến 12:00 và 13:00 đến 16:00. Có nơi nhận loại đơn này theo ngày riêng, nên gọi hỏi trước: 0570-013904. ' + link(ISA + 'about/region/index.html', 'Danh sách văn phòng')],
  ['Che số nào trên thẻ bảo hiểm?', /che|boi den|to den|so nao/, 'Trên giấy bảo hiểm y tế: 保険者番号 và 被保険者等記号・番号. Trên giấy lương hưu: 基礎年金番号. Che sao cho không đọc lại được.'],
  ['Giấy có hạn bao lâu?', /han bao lau|3 thang|may thang.*giay/, 'Giấy do cơ quan Nhật cấp phải trong vòng 3 tháng tính đến ngày nộp. Giấy tiếng nước ngoài phải kèm bản dịch tiếng Nhật.'],
];
const dungLai = a => {
  if (vc(a)) return null;
  if (a.visa === 'tts') return `Thời gian làm thực tập sinh và đặc định số 1 không được tính vào 5 năm visa đi làm, nên với visa này tôi chưa lập hồ sơ được. Bạn xem ${link(ISA + 'applications/resources/nyukan_nyukan50.html', 'điều kiện vĩnh trú')} hoặc gọi 0570-013904.`;
  if (a.visa === 'con') return `Diện con của người Nhật hoặc người vĩnh trú có điều kiện nhẹ hơn và danh sách giấy riêng. Phần này tôi chưa làm. Bạn xem ${link(TRANGVC, 'trang chính thức')}.`;
  if (a.visa === 'khac') return `Phần này chỉ làm cho visa đi làm, và vợ chồng của người Nhật hoặc người vĩnh trú. Bạn chọn đúng diện của mình ở ${link(ISA + 'applications/procedures/16-4.html', 'trang chính thức')} hoặc gọi 0570-013904.`;
  if (a.diem === 'co') return `Diện nhân lực trình độ cao có danh sách giấy riêng, phần này tôi chưa làm. Bạn xem ${link(ISA + 'applications/procedures/nyuukokukanri07_00131.html', 'trang chính thức')}.`;
  return null; };

them({id:'vinhtru', ten:'Xin visa vĩnh trú', jp:'永住許可申請', nhom:'Visa', kiemtra:KT, tu:/vinh tru|vinh vien|eiju|eijuu|永住/,
  mo:'Dành cho người đang có visa đi làm, và vợ chồng của người Nhật hoặc người vĩnh trú. Tôi hỏi điều kiện trước, rồi lập danh sách giấy và điền đơn. Câu nào chưa biết thì bấm Bỏ qua, điền sau.',
  hoi, dung:dungLai, giay, canco, luuy, tom, hoidap, xong:() => 'Xong rồi. Giấy cần chuẩn bị để xin vĩnh trú, số đầu dòng là thứ tự trong bảng kiểm của Cục:',
  nguon:[['Cục Xuất nhập cảnh Nhật', ISA + 'applications/procedures/16-4.html'], ['Trang của diện đi làm', TRANG], ['Trang của diện vợ chồng', TRANGVC]]});
})();
