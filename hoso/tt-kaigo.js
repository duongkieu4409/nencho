/* Gia hạn visa điều dưỡng (在留期間更新許可申請, 在留資格「介護」) cho tab Thủ Tục Ở Nhật.
   Nguồn, xem ngày 31/12/2026:
   https://www.moj.go.jp/isa/applications/status/nursingcare.html (danh sách giấy), https://www.moj.go.jp/isa/content/001460245.pdf (bảng kiểm)
   https://www.moj.go.jp/isa/applications/procedures/16-3.html (thời điểm nộp, lệ phí, thời gian xét), https://www.moj.go.jp/isa/content/001459430.pdf (mẫu ghi thử)
   https://www.moj.go.jp/isa/11_00107.html (lệ phí nộp online) */
(() => {
'use strict';
const {nm, ngayVN, luiThang, hom, them} = window.TT, ISA = 'https://www.moj.go.jp/isa/', D = 'forms/isa/', KT = '2026-12-31';
const link = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`;

/* ---------- Bảng tra ---------- */
const TINH = {'ha noi':'ハノイ市','ho chi minh':'ホーチミン市','sai gon':'ホーチミン市','hai phong':'ハイフォン市','da nang':'ダナン市','can tho':'カントー市','hue':'フエ市','thua thien hue':'フエ市','ha tinh':'ハティン省','nghe an':'ゲアン省','thanh hoa':'タインホア省','quang binh':'クアンビン省','quang tri':'クアンチ省','quang nam':'クアンナム省','quang ngai':'クアンガイ省','binh dinh':'ビンディン省','phu yen':'フーイエン省','khanh hoa':'カインホア省','ninh thuan':'ニントゥアン省','binh thuan':'ビントゥアン省','gia lai':'ザライ省','kon tum':'コントゥム省','dak lak':'ダクラク省','dac lac':'ダクラク省','dak nong':'ダクノン省','lam dong':'ラムドン省','dong nai':'ドンナイ省','binh duong':'ビンズオン省','binh phuoc':'ビンフオック省','tay ninh':'タイニン省','ba ria vung tau':'バリア・ブンタウ省','vung tau':'バリア・ブンタウ省','long an':'ロンアン省','tien giang':'ティエンザン省','ben tre':'ベンチェ省','tra vinh':'チャーヴィン省','vinh long':'ヴィンロン省','dong thap':'ドンタップ省','an giang':'アンザン省','kien giang':'キエンザン省','hau giang':'ハウザン省','soc trang':'ソクチャン省','bac lieu':'バクリエウ省','ca mau':'カマウ省','nam dinh':'ナムディン省','thai binh':'タイビン省','ninh binh':'ニンビン省','ha nam':'ハナム省','hung yen':'フンイエン省','hai duong':'ハイズオン省','quang ninh':'クアンニン省','bac ninh':'バクニン省','bac giang':'バクザン省','vinh phuc':'ヴィンフック省','phu tho':'フート省','thai nguyen':'タイグエン省','hoa binh':'ホアビン省','son la':'ソンラ省','dien bien':'ディエンビエン省','lai chau':'ライチャウ省','lao cai':'ラオカイ省','yen bai':'イエンバイ省','ha giang':'ハザン省','tuyen quang':'トゥエンクアン省','cao bang':'カオバン省','bac kan':'バクカン省','lang son':'ランソン省'};
const tinh = t => TINH[nm(t).replace(/^(tinh|thanh pho|tp\.?)\s*/, '').replace(/[-,.]/g, ' ').replace(/\s+/g, ' ').trim()];
const coNhat = t => /[\u3040-\u30ff\u4e00-\u9fff]/.test(t);
const thangNam = t => { const s = String(t).normalize('NFKC'), m = s.match(/(\d{4})\D+(\d{1,2})/) || (s.match(/(\d{1,2})\D+(\d{4})/) || []).slice().reverse(), y = +(m[0] && m[0].length > 4 ? m[1] : m[0]), th = +(m[0] && m[0].length > 4 ? m[2] : m[1]); return y > 1950 && y < 2100 && th >= 1 && th <= 12 ? {v:`${y}/${String(th).padStart(2, '0')}`} : {loi:'ghi tháng/năm, ví dụ 07/2020.'}; };
const nhacNhat = v => coNhat(v) || /^[\x20-\x7e]+$/.test(v) ? '' : 'Phần này ghi thẳng lên đơn, nên dùng tiếng Nhật hoặc tiếng Anh. Bạn bấm Sửa để ghi lại nếu biết.';
const HOC = [['大学院（博士）', 'Tiến sĩ', /tien si/, [178, 350]], ['大学院（修士）', 'Thạc sĩ', /thac si/, [367, 350]], ['大学', 'Đại học', /dai hoc/, [556, 350]], ['短期大学', 'Cao đẳng', /cao dang/, [691, 350]], ['専門学校', 'Trường nghề (専門学校)', /nghe|senmon|trung cap/, [853, 350]], ['高等学校', 'Trung học phổ thông', /pho thong|cap 3|thpt/, [178, 395]], ['中学校', 'Trung học cơ sở', /co so|cap 2|thcs/, [367, 395]]];
const NG1 = [['法学', 'Luật', /luat/, [152, 522]], ['経済学', 'Kinh tế', /kinh te|ke toan|tai chinh/, [286, 522]], ['政治学', 'Chính trị', /chinh tri/, [449, 522]], ['商学', 'Thương mại', /thuong mai|marketing/, [583, 522]], ['経営学', 'Quản trị kinh doanh', /quan tri/, [718, 522]], ['文学', 'Văn học', /van hoc/, [910, 522]], ['語学', 'Ngôn ngữ', /ngon ngu|tieng/, [152, 564]], ['社会学', 'Xã hội học', /xa hoi/, [286, 564]], ['歴史学', 'Lịch sử', /lich su/, [449, 564]], ['心理学', 'Tâm lý', /tam ly/, [583, 564]], ['教育学', 'Sư phạm, giáo dục', /su pham|giao duc/, [718, 564]], ['芸術学', 'Nghệ thuật, thiết kế', /nghe thuat|thiet ke/, [853, 564]], ['理学', 'Khoa học tự nhiên', /tu nhien|toan|vat ly/, [583, 607]], ['化学', 'Hoá học', /hoa hoc/, [718, 607]], ['工学', 'Kỹ thuật, xây dựng, CNTT', /ky thuat|xay dung|co khi|dien|cong nghe|cntt|\bit\b|phan mem/, [853, 607]], ['農学', 'Nông nghiệp', /nong/, [152, 650]], ['水産学', 'Thuỷ sản', /thuy san/, [286, 650]], ['薬学', 'Dược', /duoc/, [449, 650]], ['医学', 'Y khoa', /\by\b|y khoa|dieu duong/, [583, 650]], ['介護福祉', 'Điều dưỡng, phúc lợi', /dieu duong|kaigo|phuc loi/, [609, 691]], ['その他', 'Ngành khác', /khac/, [743, 691]]];
const NG2 = [['工業', 'Kỹ thuật, CNTT', /ky thuat|cong nghe|\bit\b/, [152, 755]], ['農業', 'Nông nghiệp', /nong/, [286, 755]], ['医療・衛生', 'Y tế', /y te/, [449, 755]], ['教育・社会福祉', 'Giáo dục, phúc lợi', /giao duc/, [664, 755]], ['法律', 'Luật', /luat/, [910, 755]], ['商業実務', 'Kinh doanh, văn phòng', /kinh doanh|van phong|thuong mai/, [152, 798]], ['服飾・家政', 'May mặc, gia chánh', /may/, [340, 798]], ['文化・教養', 'Văn hoá, ngôn ngữ', /van hoa|ngon ngu|tieng/, [556, 798]], ['介護福祉', 'Điều dưỡng', /dieu duong|kaigo/, [691, 798]], ['その他', 'Ngành khác', /khac/, [853, 797]]];
const HAN = [['5年', '5 năm', /\b5\b/], ['3年', '3 năm', /\b3 nam|^3$/], ['1年', '1 năm', /\b1\b/], ['3月', '3 tháng', /\b3 thang/]];
const CK = [['co', 'Có', /^co|dung|roi/], ['khong', 'Không', /khong|chua/]];
/* học trường đào tạo 介護福祉士 ở Nhật thì đơn ghi trường đó, không thì ghi bằng cao nhất */
const bac = a => a.yosei === 'co' ? a.hocy : a.hoc, SEN = a => bac(a) === '専門学校', DH = a => ['大学院（博士）', '大学院（修士）', '大学', '短期大学'].includes(bac(a));
const nganh = a => (SEN(a) ? NG2 : NG1).find(x => x[0] === (a.yosei === 'co' ? '介護福祉' : a.nganh));

/* ---------- Câu hỏi ---------- */
const dau = [
  {id:'visa', nhan:'Loại visa', boqua:false, hoi:'Dòng 在留資格 trên thẻ cư trú của bạn ghi gì?', giup:'Làm điều dưỡng ở Nhật có nhiều loại visa, giấy tờ mỗi loại khác nhau.', chon:[['介護', '介護', /^介護$|^kaigo$/], ['tokutei', '特定技能 (kỹ năng đặc định)', /特定技能|dac dinh|tokutei/], ['khac', 'Loại khác', /khac|thuc tap|技能実習|特定活動|留学/]]},
  {id:'het', nhan:'Ngày hết hạn visa', kieu:'ngay', boqua:false, hoi:'Visa hiện tại hết hạn ngày nào?', giup:'Ngày ghi trên thẻ cư trú, dòng 在留期間の満了日.', vd:'20/4/2027'},
  {id:'doiviec', nhan:'Chuyển việc', boqua:false, hoi:'Từ lần được cấp visa gần nhất đến nay, bạn có chuyển sang công ty khác không?', giup:'Lần gia hạn đầu tiên sau khi chuyển việc phải nộp thêm giấy.', chon:[['khong', 'Vẫn công ty cũ', /khong|cu|chua/], ['co', 'Đã chuyển công ty', /co|roi|doi|moi|chuyen/]]},
  {id:'haken', khi:a => a.doiviec === 'co', nhan:'Phái cử', boqua:false, hoi:'Bạn ký hợp đồng với công ty phái cử (派遣) rồi được đưa đến cơ sở khác làm phải không?', chon:[['khong', 'Không, ký thẳng với nơi làm', /khong|thang|truc tiep/], ['co', 'Có, qua phái cử', /^co|haken|phai cu/]]},
  {id:'thue', nhan:'Thuế cư trú', boqua:false, hoi:'Năm gần nhất bạn có phải đóng thuế cư trú (住民税) không?', giup:'Xem dòng 住民税 trên bảng lương. Có bị trừ tiền là có đóng.', chon:[['co', 'Có đóng', /^co|dong/], ['mien', 'Được miễn', /mien|khong phai|khong dong/], ['x', 'Không biết', /khong biet|chua ro/]]},
];
const nguoi = [
  {id:'ten', chung:true, boqua:false, nhan:'Họ tên', kieu:'ten', hoi:'Họ tên của bạn như trên hộ chiếu?', vd:'Nguyễn Văn A', nhac:v => `Tôi sẽ ghi <b>${v}</b> vào mọi giấy có ô họ tên.`},
  {id:'sinh', chung:true, nhan:'Ngày sinh', kieu:'ngay', hoi:'Ngày sinh của bạn?', vd:'12/5/1998', xem:v => v >= hom() ? 'Ngày sinh phải trước hôm nay. Bạn xem lại nhé.' : ''},
  {id:'gt', chung:true, nhan:'Giới tính', hoi:'Giới tính ghi trên hộ chiếu?', chon:[['男', 'Nam', /^nam|trai/], ['女', 'Nữ', /^nu|gai/]]},
  {id:'qt', chung:true, nhan:'Quốc tịch', hoi:'Quốc tịch của bạn?', chon:[['ベトナム', 'Việt Nam', /viet/], ['中国', 'Trung Quốc', /trung quoc/], ['フィリピン', 'Philippines', /phil/], ['インドネシア', 'Indonesia', /indo/], ['ネパール', 'Nepal', /nepal/], ['ミャンマー', 'Myanmar', /myanmar/]], khac:true, nhac:nhacNhat},
  {id:'kethon', chung:true, nhan:'Hôn nhân', hoi:'Bạn đã kết hôn chưa?', chon:[['無', 'Chưa', /chua|doc than|khong/], ['有', 'Đã kết hôn', /roi|da |co/]]},
  {id:'nghe', chung:true, nhan:'Nghề nghiệp', hoi:'Nghề nghiệp ghi trên đơn?', giup:'Mẫu ghi thử của Cục Xuất nhập cảnh cho visa này ghi 介護福祉士.', chon:[['介護福祉士', '介護福祉士 (điều dưỡng có chứng chỉ)', /dieu duong|kaigo/]], khac:true, nhac:nhacNhat},
  {id:'que', chung:true, nhan:'Nơi ở tại Việt Nam', hoi:'Quê bạn ở tỉnh, thành nào?', vd:'Hà Tĩnh', nhac:v => tinh(v) ? `Trên đơn tôi ghi bằng chữ Nhật: <b>${tinh(v)}</b>.` : ''},
  {id:'dc', chung:true, nhan:'Địa chỉ ở Nhật', hoi:'Địa chỉ ở Nhật, như trên thẻ cư trú?', giup:'Chép đúng chữ Nhật trên thẻ, gồm cả số phòng.', vd:'東京都新宿区四谷1-6-1 101号', nhac:v => coNhat(v) ? '' : 'Địa chỉ này chưa có chữ Nhật. Đơn nộp ở Nhật nên ghi giống thẻ cư trú, bạn bấm Sửa để ghi lại nhé.'},
  {id:'dt', chung:true, nhan:'Điện thoại', kieu:'dt', hoi:'Số điện thoại di động ở Nhật?', vd:'090-1234-5678'},
  {id:'hc', chung:true, nhan:'Số hộ chiếu', kieu:'hochieu', hoi:'Số hộ chiếu?', vd:'C1234567'},
  {id:'hchan', chung:true, nhan:'Hạn hộ chiếu', kieu:'ngay', hoi:'Hộ chiếu hết hạn ngày nào?', vd:'30/8/2032', nhac:v => v < hom() ? 'Hộ chiếu đã hết hạn. Bạn nên làm hộ chiếu mới ở Đại sứ quán hoặc Tổng lãnh sự quán Việt Nam trước ngày nộp.' : ''},
  {id:'the', chung:true, nhan:'Số thẻ cư trú', kieu:'the', hoi:'Số thẻ cư trú (在留カード)?', giup:'12 ký tự ở góc trên bên phải mặt trước thẻ.', vd:'AB12345678CD'},
  {id:'thoihan', boqua:false, nhan:'Thời hạn visa hiện tại', hoi:'Thẻ cư trú hiện tại cấp cho mấy năm?', giup:'Dòng 在留期間. Thẻ mới có thể không in dòng này, khi đó xem bằng ứng dụng đọc thẻ của Cục. Không xem được thì chọn Không biết, đơn sẽ ghi 不明 như Cục hướng dẫn.', chon:HAN.concat([['不明', 'Không biết', /khong|chua ro/]])},
];
const viec = [
  {id:'cty', chung:true, nhan:'Tên công ty', hoi:'Tên công ty hoặc cơ sở bạn đang làm (chữ Nhật, như trong hợp đồng)?', vd:'社会福祉法人さくら会', nhac:nhacNhat},
  {id:'cn', chung:true, nhe:true, nhan:'Chi nhánh', hoi:'Chi nhánh hoặc văn phòng nơi bạn làm? Không có thì bấm Bỏ qua.', vd:'さくら苑'},
  {id:'ctydc', chung:true, nhan:'Địa chỉ nơi làm việc', hoi:'Địa chỉ nơi bạn làm việc chính?', vd:'東京都新宿区西新宿1-1-1'},
  {id:'ctydt', chung:true, nhan:'Điện thoại công ty', kieu:'dt', hoi:'Số điện thoại nơi làm việc?', vd:'03-1234-5678'},
  {id:'xin', nhan:'Thời hạn muốn xin', hoi:'Bạn muốn xin visa mấy năm?', giup:'Cục xét duyệt có thể cấp khác với mong muốn.', chon:[['5年', '5 năm', /5/], ['3年', '3 năm', /3 nam|^3$/], ['1年', '1 năm', /1 nam|^1$/]]},
  {id:'lydo', nhac:nhacNhat, nhan:'Lý do', hoi:'Lý do gia hạn (ghi tiếng Nhật trên đơn)?',
    giup:'Câu gợi ý nghĩa là: để tiếp tục làm điều dưỡng ở nơi này.',
    goiy:a => a.doiviec === 'co' ? [`転職先の${a.cty || '施設'}で介護福祉士として引き続き勤務するため`] : [`${a.cty || '現在の勤務先'}で介護福祉士として引き続き勤務するため`]},
  {id:'phat', nhan:'Từng bị xử phạt', hoi:'Bạn từng bị kết án hoặc phạt tiền hình sự chưa, ở Nhật hay nước khác?', giup:'Tính cả vi phạm giao thông bị xử phạt. Phải khai đúng sự thật.', chon:[['無', 'Chưa từng', /chua|khong/], ['有', 'Có', /^co|roi/]], boqua:false, xoa:['phatgi']},
  {id:'phatgi', khi:a => a.phat === '有', nhan:'Nội dung xử phạt', hoi:'Bạn ghi ngày tháng và nội dung bị phạt, tốt nhất bằng tiếng Nhật.', vd:'2024年3月 スピード違反 罰金', nhac:() => 'Trường hợp này bạn nên hỏi 行政書士 hoặc Trung tâm thông tin 0570-013904 trước ngày nộp.'},
  {id:'cogd', nhan:'Người thân ở Nhật', hoi:'Bạn có người thân ở Nhật, hoặc đang ở chung nhà với ai không?', giup:'Người thân gồm bố mẹ, vợ chồng, con, anh chị em, ông bà, cô dì chú bác. Người ở chung tính cả bạn cùng phòng.', chon:CK, xoa:['gd']},
  {id:'gd', khi:a => a.cogd === 'co', nhan:'Danh sách người thân', kieu:'bang', dong:'Người thứ', max:6, hoi:'Bạn điền từng người:', cot:[
    {id:'qh', ten:'Quan hệ với bạn', can:true, chon:[['夫', 'Chồng'], ['妻', 'Vợ'], ['子', 'Con'], ['父', 'Bố'], ['母', 'Mẹ'], ['兄', 'Anh trai'], ['姉', 'Chị gái'], ['弟', 'Em trai'], ['妹', 'Em gái'], ['祖父', 'Ông'], ['祖母', 'Bà'], ['叔父', 'Chú, bác, cậu'], ['叔母', 'Cô, dì'], ['同居人', 'Người ở chung']]},
    {id:'ten', ten:'Họ tên', can:true, vd:'Trần Thị B', doc:t => coNhat(t) ? {v:t} : window.TT.DOC.latin(t)}, {id:'sinh', ten:'Ngày sinh', vd:'3/4/1999', doc:window.TT.DOC.ngay}, {id:'qt', ten:'Quốc tịch', vd:'ベトナム', doc:t => ({v:/viet/.test(nm(t)) ? 'ベトナム' : /nhat/.test(nm(t)) ? '日本' : t})},
    {id:'chung', ten:'Ở chung nhà?', can:true, chon:[['有', 'Có'], ['無', 'Không']]}, {id:'lam', ten:'Nơi làm hoặc trường học', vd:'株式会社みどり'}, {id:'the', ten:'Số thẻ cư trú', vd:'AB12345678CD', doc:window.TT.DOC.the}]},
];
let NGH = NG1;
const hocvan = [
  {id:'yosei', chung:true, nhan:'Trường đào tạo điều dưỡng', boqua:false, hoi:'Bạn có tốt nghiệp trường đào tạo 介護福祉士 ở Nhật (介護福祉士養成施設) không?', giup:'Đơn yêu cầu người làm điều dưỡng ghi trường này.', chon:CK, nhac:v => v === 'khong' ? 'Trên đơn tôi sẽ ghi bằng cấp cao nhất của bạn.' : ''},
  {id:'hocy', chung:true, khi:a => a.yosei === 'co', nhan:'Loại trường', hoi:'Trường đó thuộc loại nào?', chon:HOC.filter(x => ['専門学校', '短期大学', '大学'].includes(x[0])).reverse()},
  {id:'hoco', chung:true, khi:a => a.yosei !== 'co', nhan:'Nơi học', hoi:'Bằng cao nhất của bạn học ở Nhật hay nước ngoài?', chon:[['外国', 'Nước ngoài', /nuoc ngoai|viet/], ['本邦', 'Ở Nhật', /nhat/]]},
  {id:'hoc', chung:true, khi:a => a.yosei !== 'co', nhan:'Bằng cấp', hoi:'Bằng cao nhất là gì?', chon:HOC, xoa:['nganh', 'nganhten']},
  {id:'nganh', chung:true, khi:a => a.yosei !== 'co' && (NGH = SEN(a) ? NG2 : NG1, SEN(a) || DH(a)), nhan:'Chuyên ngành', hoi:'Bạn học ngành gì?', get chon(){ return NGH; }, xoa:['nganhten']},
  {id:'nganhten', khi:a => a.yosei !== 'co' && a.nganh === 'その他' && (SEN(a) || DH(a)), nhan:'Tên ngành', hoi:'Tên ngành bạn học?', vd:'観光', nhac:nhacNhat},
  {id:'truong', chung:true, nhac:nhacNhat, nhan:'Tên trường', hoi:'Tên trường?', giup:'Ghi tiếng Nhật hoặc tiếng Anh, giống trên bằng.', vd:'さくら介護福祉専門学校'},
  {id:'totnghiep', chung:true, nhan:'Ngày tốt nghiệp', kieu:'ngay', hoi:'Ngày tốt nghiệp?', vd:'20/3/2022'},
  {id:'lamviec', chung:true, nhan:'Quá trình làm việc', kieu:'bang', dong:'Nơi làm thứ', max:10, hoi:'Bạn đã làm ở những đâu, kể cả ở Việt Nam? Chưa đi làm thì bấm Bỏ qua.', cot:[{id:'tu', ten:'Vào làm (tháng/năm)', can:true, vd:'07/2020', doc:thangNam}, {id:'den', ten:'Nghỉ (để trống nếu đang làm)', vd:'03/2023', doc:thangNam}, {id:'ten', ten:'Tên công ty', can:true, vd:'社会福祉法人さくら会'}]},
];

/* ---------- Tờ khai ---------- */
const cat = (v, a) => v ? v.split('-').map(Number) : ['', '', ''];
const ngay3 = (v, y, X) => { const d = cat(v); return X.map(([x, w], i) => ({x, w, y, t:d[i], a:'g'})); };
const ho = a => { const p = (a.ten || '').split(' '); return [p[0] || '', p.slice(1).join(' ')]; };
const que = a => a.que ? tinh(a.que) || window.TT.DOC.latin(a.que).v : '';
const gdinh = (a, X, y0, dy, cx) => (a.gd || []).slice(0, 6).flatMap((r, i) => { const y = y0 + dy * (i + 1) - 7, T = [r.qh, r.ten, r.sinh ? r.sinh.replace(/-/g, '/') : '', r.qt, null, r.lam, r.the];
  return T.map((t, j) => t == null ? {o:[cx[r.chung === '有' ? 0 : 1], y0 + dy * i + cx[2], cx[3], cx[3]]} : {x:X[j] + 3, w:X[j + 1] - X[j] - 6, y, t, s:8.5, a:'g'}); });
const K1 = 1 / 2.0833, K2 = 1 / 1.6;
function koshin1(a){
  const [h, t] = ho(a), c = [
    {x:205, w:205, y:323, t:a.qt}, ...ngay3(a.sinh, 323, [[542, 94], [660, 64], [752, 58]]), {x:215, w:255, y:365, t:h}, {x:480, w:372, y:365, t}, {x:162, w:162, y:451, t:a.nghe}, {x:502, w:352, y:451, t:que(a)},
    {x:205, w:648, y:488, t:a.dc}, {x:588, w:266, y:527, t:a.dt}, {x:247, w:184, y:565, t:a.hc}, ...ngay3(a.hchan, 565, [[564, 92], [682, 62], [776, 56]]), {x:247, w:226, y:604, t:a.visa}, {x:608, w:246, y:604, t:a.thoihan},
    ...ngay3(a.het, 643, [[244, 92], [360, 58], [450, 48]]), {x:247, w:290, y:682, t:a.the}, {x:247, w:184, y:721, t:a.xin}, {x:247, w:607, y:760, t:a.lydo}];
  if (a.gt) c.push({o:[a.gt === '男' ? 167 : 210, 391, 12, 11.5]}); if (a.kethon) c.push({o:[a.kethon === '有' ? 603 : 648, 390, 12, 11.5]});
  if (a.phat) c.push({o:[a.phat === '有' ? 124 : 821, 810, 12, 11.5]}); if (a.phatgi) c.push({x:247, w:508, y:836, t:a.phatgi});
  if (a.cogd) c.push({o:[a.cogd === 'co' ? 124 : 660, 885, 12, 11.5]});
  return c.concat(gdinh(a, [70, 135, 327, 412, 476, 561, 711, 881], 973, 33.8, [508, 530, 9, 9]));
}
function phan2(a){
  const c = [{x:250, w:288, y:219, t:a.cty}, {x:710, w:370, y:219, t:a.cn}, {x:250, w:368, y:262, t:a.ctydc}, {x:790, w:290, y:262, t:a.ctydt}, {x:277, w:288, y:459, t:a.truong}, ...ngay3(a.totnghiep, 459, [[706, 68], [806, 72], [914, 64]])];
  const hoco = a.yosei === 'co' ? '本邦' : a.hoco;
  if (hoco) c.push({v:[hoco === '本邦' ? 178 : 286, 305]}); const h = HOC.find(x => x[0] === bac(a)), n = nganh(a); if (h) c.push({v:[h[3][0], h[3][1]]}); if (n) c.push({v:[n[3][0], n[3][1]]});
  if (n && n[0] === 'その他' && a.nganhten) c.push(SEN(a) ? {x:964, w:118, y:811, t:a.nganhten, s:9} : {x:842, w:215, y:705, t:a.nganhten, s:9});
  (a.lamviec || []).slice(0, 6).forEach((r, i) => { const X = i < 3 ? [110, 164, 218, 272, 326, 596] : [596, 650, 704, 758, 812, 1111], y = [1086, 1126, 1165][i % 3] - 6, p = (r.tu || '').split('/'), q = (r.den || '').split('/');
    [p[0], +p[1] || '', q[0], +q[1] || '', r.ten].forEach((t, j) => c.push({x:X[j] + 3, w:X[j + 1] - X[j] - 6, y, t, s:8.5, a:'g'})); });
  return c;
}
const congty1 = a => [{x:148, w:280, y:142, t:a.ten}, {x:148, w:256, y:319, t:a.cty}, {x:220, w:280, y:350, t:a.cn}, {x:172, w:352, y:531, t:a.ctydc}, {x:652, w:208, y:531, t:a.ctydt}];
const lePhi = a => [{x:660, w:188, y:1219, t:a.ten, s:9}, {o:[253, 843, 11, 11]}];
const giay = a => { const f = D + 'koshin.pdf'; return [
  {id:'don-gia-han-visa', ten:'Đơn xin gia hạn visa', trang:[{file:f, so:1, anh:D + 'koshin-1.jpg', k:K2, o:koshin1({...a, visa:'介護'})}, {file:f, so:3, anh:D + 'koshin-2.jpg', k:K1, o:phan2(a)}]},
  {id:'phan-don-cua-cong-ty', ten:'Phần đơn của công ty', trang:[{file:f, so:4, anh:D + 'koshin-ct1.jpg', k:K2, o:congty1(a)}, {file:f, so:5}, {file:f, so:6}, {file:f, so:7}]},
  {id:'to-khai-nguoi-dai-dien', ten:'Tờ khai về người đại diện công ty', trang:[{file:D + 'daihyo.pdf', so:1}]},
  {id:'to-nop-le-phi', ten:'Tờ nộp lệ phí', trang:[{file:D + 'tesuryo.pdf', so:1, anh:D + 'tesuryo.jpg', k:K2, o:lePhi(a)}]},
]; };

/* ---------- Danh sách giấy ---------- */
const NOI = 'Xin ở 区役所, 市役所 hoặc 役場 nơi bạn đăng ký ở vào ngày 1/1. Giấy cấp trong vòng 3 tháng.';
const THUE = {
  co:[{t:'Giấy chứng nhận thuế cư trú, có tổng thu nhập 1 năm', j:'住民税の課税証明書', d:NOI}, {t:'Giấy chứng nhận đã nộp thuế cư trú', j:'住民税の納税証明書', d:'Xin cùng chỗ. Nếu một tờ ghi đủ cả tổng thu nhập và tình trạng nộp thuế thì chỉ cần tờ đó.'}],
  mien:[{t:'Giấy chứng nhận miễn thuế cư trú, có tổng thu nhập 1 năm', j:'住民税の非課税証明書', d:NOI}, {t:'Giấy chứng nhận nộp thuế cư trú, nếu nơi cấp có', j:'住民税の納税証明書', d:'Danh sách của Cục Xuất nhập cảnh vẫn ghi giấy này. Tờ miễn thuế đã ghi đủ thu nhập và tình trạng nộp thuế thì không cần. Bạn hỏi quầy thuế khi xin.'}],
};
THUE.x = [{t:'Giấy thuế cư trú, có tổng thu nhập 1 năm', j:'住民税の課税（非課税）証明書', d:NOI + ' Quầy sẽ cấp đúng loại có đóng hoặc được miễn.'}, THUE.co[1]];
const canco = a => {
  const moi = a.doiviec === 'co', ct = [
    {f:'phan-don-cua-cong-ty', t:'Phần đơn của công ty', j:'所属機関等作成用１・２', d:'Web điền sẵn tên bạn và thông tin nơi làm. Công ty viết phần còn lại. Hai trang 別紙 chỉ để tra số, không phải nộp.'},
    {f:'to-khai-nguoi-dai-dien', t:'Tờ khai về người đại diện công ty', j:'所属機関の代表者に関する申告書', d:'Bắt buộc từ ngày 15/4/2026. Công ty điền.'}];
  if (moi) ct.push({t:'Giấy điều kiện lao động ở công ty mới', j:'労働条件通知書（雇用契約書）'}, {t:'Tài liệu giới thiệu công ty mới', j:'会社案内 等', d:'Có lịch sử, ban lãnh đạo, tổ chức, hoạt động. Không có thì công ty tự soạn một bản tương tự.'});
  if (moi && a.haken === 'co') ct.push({t:'Giấy ghi rõ công việc ở nơi được phái đến', j:'派遣先の労働条件通知書 等'});
  return [
    {ten:'Web đã điền sẵn, bạn in và ký', web:true, ds:[{f:'don-gia-han-visa', t:'Đơn xin gia hạn visa', j:'在留期間更新許可申請書', d:'2 trang phần của bạn. Ký tên và ghi ngày ở cuối trang 2. In một mặt, khổ A4.'}]},
    {ten:'Bạn chuẩn bị', ds:[{t:'Ảnh cao 4 cm, rộng 3 cm', j:'写真', d:'Chụp trong 6 tháng gần đây, không đội mũ, nền trơn. Ghi tên ở mặt sau rồi dán vào đơn.', l:ISA + 'applications/status/photo_info_00002.html', lt:'Quy cách'}, {t:'Hộ chiếu và thẻ cư trú', j:'パスポート・在留カード', d:'Mang bản gốc để xuất trình.'}, ...THUE[a.thue || 'x']]},
    {ten:'Nhờ công ty chuẩn bị', ds:ct},
    {ten:'Khi được cấp phép', ds:[{f:'to-nop-le-phi', t:'Tờ nộp lệ phí', j:'手数料納付書', d:'Chỉ dùng khi nộp hồ sơ ở quầy. Dán tem 収入印紙, để trống số tiền và ngày đến lúc biết được cấp mấy năm.'}]}];
};
const PHI = '1 năm 33.000円, 3 năm 64.000円, 5 năm 75.000円. Loại 3 tháng 10.000円.';
const PHIOL = '1 năm 27.000円, 3 năm 56.000円, 5 năm 65.000円. Loại 3 tháng 10.000円. Cộng phí thanh toán 330円 hoặc 550円.';
const BAO = ISA + 'applications/procedures/nyuukokukanri10_00015.html';
const luuy = a => { const o = [];
  if (a.het < hom()) o.push('Visa đã quá ngày hết hạn. Bạn gọi ngay Trung tâm thông tin 0570-013904, đừng chờ chuẩn bị đủ giấy.');
  else if (a.thoihan !== '3月' && hom() < luiThang(a.het, 3)) o.push(`Chưa đến lúc nộp. Quầy nhận hồ sơ từ ngày ${ngayVN(luiThang(a.het, 3))}. Xin giấy thuế sau ngày này để không quá 3 tháng.`);
  if (a.doiviec === 'co') o.push(`Chuyển việc phải báo Cục Xuất nhập cảnh trong 14 ngày. Nếu chưa báo, bạn làm ngay trước ngày nộp đơn này. ${link(BAO, 'Cách báo')}`);
  if (a.phat === '有') o.push('Bạn từng bị xử phạt. Nên hỏi 行政書士 hoặc 0570-013904 trước ngày nộp.');
  if ((a.lamviec || []).length > 6) o.push('Đơn chỉ có 6 dòng cho quá trình làm việc nên các nơi còn lại chưa ghi vào đơn. Bạn viết thêm ra giấy kèm theo.');
  return o; };
const tom = a => [['Khi nào nộp', a.thoihan === '3月' ? `Trước ngày hết hạn ${ngayVN(a.het)}.` : `Từ ${ngayVN(luiThang(a.het, 3))} đến ${ngayVN(a.het)}.`],
  ['Nộp ở đâu', `Cục Xuất nhập cảnh quản lý nơi bạn ở, hoặc nộp online. ${link(ISA + 'about/region/index.html', 'Danh sách')}`], ['Thời gian xét', 'Khoảng 2 tuần đến 1 tháng.'], ['Lệ phí khi được cấp, nộp ở quầy', PHI]];
const hoidap = [
  ['Nộp ở đâu?', /nop.*(o dau|cho nao)|o dau/, 'Nộp ở Cục Xuất nhập cảnh (地方出入国在留管理官署) quản lý nơi bạn ở. Nhận hồ sơ ngày thường 9:00 đến 12:00 và 13:00 đến 16:00. ' + link(ISA + 'about/region/index.html', 'Danh sách văn phòng') + ' Cũng nộp online được. ' + link(ISA + 'applications/online/onlineshinsei.html', 'Trang nộp online')],
  ['Lệ phí bao nhiêu?', /le phi|\bphi\b|bao nhieu tien|may tien|ton bao/, `Trả khi được cấp, tính theo thời hạn được cấp. Nộp ở quầy: ${PHI} Nộp online: ${PHIOL}`],
  ['Bao lâu có kết quả?', /bao lau|may (ngay|tuan|thang)|ket qua/, 'Thường 2 tuần đến 1 tháng. Cục có thể yêu cầu nộp thêm giấy, khi đó lâu hơn.'],
  ['Có cần 源泉徴収票 không?', /源泉|gensen|thu nhap/, 'Danh sách của Cục Xuất nhập cảnh cho visa 介護 không có giấy này. Có sẵn thì bạn mang theo, phòng khi được hỏi.'],
  ['Giấy tiếng Việt có phải dịch không?', /dich|tieng viet/, 'Có. Giấy bằng tiếng nước ngoài phải kèm bản dịch tiếng Nhật.'],
  ['Hỏi thêm ở đâu?', /hoi them|dien thoai|tong dai|goi/, 'Trung tâm thông tin của Cục Xuất nhập cảnh: 0570-013904. Gọi bằng điện thoại IP hoặc từ nước ngoài: 03-5796-7112.'],
];
const dungLai = a => a.visa && a.visa !== '介護' ? `Phần này chỉ làm được visa <b>介護</b>. Visa ${a.visa === 'tokutei' ? '特定技能' : 'khác'} dùng mẫu đơn và danh sách giấy riêng nên tôi không đoán. Bạn xem ${link(ISA + (a.visa === 'tokutei' ? 'applications/status/specifiedskilledworker.html' : 'applications/procedures/16-3.html'), 'trang chính thức')} hoặc gọi 0570-013904.` : null;

them({id:'gia-han-kaigo', ten:'Gia hạn visa điều dưỡng', jp:'在留期間更新（介護）', nhom:'Visa', kiemtra:KT,
  tu:/gia han|koshin|keo dai|sap het han|het han visa|(visa|tu cach).*(dieu duong|kaigo)|更新|介護/,
  mo:'Dành cho người có visa 介護. Tôi hỏi từng câu để lập danh sách giấy và điền đơn. Câu nào chưa biết thì bấm Bỏ qua, điền sau.',
  hoi:[...dau, ...nguoi, ...viec, ...hocvan], dung:dungLai, giay, canco, luuy, tom, hoidap, han:a => a.het || '',
  xong:a => `Xong rồi. Giấy cần chuẩn bị để gia hạn visa điều dưỡng, trường hợp ${a.doiviec === 'co' ? 'đã chuyển công ty' : 'vẫn làm công ty cũ'}:`,
  nguon:[['Cục Xuất nhập cảnh Nhật', ISA + 'applications/status/nursingcare.html'], ['Trang gia hạn', ISA + 'applications/procedures/16-3.html']]});
})();
