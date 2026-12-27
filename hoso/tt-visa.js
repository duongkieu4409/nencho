/* Đổi visa (在留資格変更) và gia hạn visa (在留期間更新) cho 技術・人文知識・国際業務 và 介護.
   Nguồn, xem ngày 27/12/2026:
   https://www.moj.go.jp/isa/applications/status/gijinkoku.html , https://www.moj.go.jp/isa/applications/status/nursingcare.html
   https://www.moj.go.jp/isa/applications/procedures/16-2.html (đổi) , 16-3.html (gia hạn) */
(() => {
'use strict';
const {nm, ngayVN, luiThang, hom, them} = window.TT, ISA = 'https://www.moj.go.jp/isa/', D = 'forms/isa/', KT = '2026-12-27';
const GJ = '技術・人文知識・国際業務', KG = '介護';

/* ---------- Bảng tra ---------- */
const TU = [['留学', 'Du học', /du hoc|ryugaku|sinh vien/], ['特定技能１号', 'Kỹ năng đặc định số 1', /dac dinh|tokutei|tokuteigino|kndd/], ['技能実習', 'Thực tập sinh', /thuc tap|jisshu|tts/], ['家族滞在', 'Gia đình', /gia dinh|kazoku|phu thuoc/], ['特定活動', 'Hoạt động đặc định', /hoat dong|katsudo|tokkatsu/], [GJ, 'Kỹ sư, nhân văn (技人国)', /ky su|\bks\b|nhan van|gijinkoku|van phong/]];
const SANG = [[GJ, 'Kỹ sư, nhân văn (技人国)', /ky su|\bks\b|nhan van|gijinkoku|van phong|phien dich|\bit\b/], [KG, 'Điều dưỡng (介護)', /dieu duong|kaigo|ho ly/], ['khac', 'Visa khác', /khac|gia dinh|dac dinh|vinh tru|ket hon|kinh doanh/]];
const TINH = {'ha noi':'ハノイ市','ho chi minh':'ホーチミン市','sai gon':'ホーチミン市','hai phong':'ハイフォン市','da nang':'ダナン市','can tho':'カントー市','hue':'フエ市','thua thien hue':'フエ市','ha tinh':'ハティン省','nghe an':'ゲアン省','thanh hoa':'タインホア省','quang binh':'クアンビン省','quang tri':'クアンチ省','quang nam':'クアンナム省','quang ngai':'クアンガイ省','binh dinh':'ビンディン省','phu yen':'フーイエン省','khanh hoa':'カインホア省','ninh thuan':'ニントゥアン省','binh thuan':'ビントゥアン省','gia lai':'ザライ省','kon tum':'コントゥム省','dak lak':'ダクラク省','dac lac':'ダクラク省','dak nong':'ダクノン省','lam dong':'ラムドン省','dong nai':'ドンナイ省','binh duong':'ビンズオン省','binh phuoc':'ビンフオック省','tay ninh':'タイニン省','ba ria vung tau':'バリア・ブンタウ省','vung tau':'バリア・ブンタウ省','long an':'ロンアン省','tien giang':'ティエンザン省','ben tre':'ベンチェ省','tra vinh':'チャーヴィン省','vinh long':'ヴィンロン省','dong thap':'ドンタップ省','an giang':'アンザン省','kien giang':'キエンザン省','hau giang':'ハウザン省','soc trang':'ソクチャン省','bac lieu':'バクリエウ省','ca mau':'カマウ省','nam dinh':'ナムディン省','thai binh':'タイビン省','ninh binh':'ニンビン省','ha nam':'ハナム省','hung yen':'フンイエン省','hai duong':'ハイズオン省','quang ninh':'クアンニン省','bac ninh':'バクニン省','bac giang':'バクザン省','vinh phuc':'ヴィンフック省','phu tho':'フート省','thai nguyen':'タイグエン省','hoa binh':'ホアビン省','son la':'ソンラ省','dien bien':'ディエンビエン省','lai chau':'ライチャウ省','lao cai':'ラオカイ省','yen bai':'イエンバイ省','ha giang':'ハザン省','tuyen quang':'トゥエンクアン省','cao bang':'カオバン省','bac kan':'バクカン省','lang son':'ランソン省'};
const tinh = t => TINH[nm(t).replace(/^(tinh|thanh pho|tp\.?)\s*/, '').replace(/[-,.]/g, ' ').replace(/\s+/g, ' ').trim()];
const coNhat = t => /[\u3040-\u30ff\u4e00-\u9fff]/.test(t);
const thangNam = t => { const s = String(t).normalize('NFKC'), m = s.match(/(\d{4})\D+(\d{1,2})/) || (s.match(/(\d{1,2})\D+(\d{4})/) || []).slice().reverse(), y = +(m[0] && m[0].length > 4 ? m[1] : m[0]), th = +(m[0] && m[0].length > 4 ? m[2] : m[1]); return y > 1950 && y < 2100 && th >= 1 && th <= 12 ? {v:`${y}/${String(th).padStart(2, '0')}`} : {loi:'ghi tháng/năm, ví dụ 07/2020.'}; };
/* câu trả lời gõ tay sẽ ghi thẳng lên đơn: nhắc nếu còn là tiếng Việt */
const nhacNhat = v => coNhat(v) || /^[\x20-\x7e]+$/.test(v) ? '' : 'Phần này ghi thẳng lên đơn, nên dùng tiếng Nhật hoặc tiếng Anh. Bạn bấm Sửa để ghi lại nếu biết.';
const HOC = [['大学院（博士）', 'Tiến sĩ', /tien si/, [178, 350]], ['大学院（修士）', 'Thạc sĩ', /thac si/, [367, 350]], ['大学', 'Đại học', /dai hoc/, [556, 350]], ['短期大学', 'Cao đẳng', /cao dang/, [691, 350]], ['専門学校', 'Trường nghề (専門学校)', /nghe|senmon|trung cap/, [853, 350]], ['高等学校', 'Trung học phổ thông', /pho thong|cap 3|thpt/, [178, 395]], ['中学校', 'Trung học cơ sở', /co so|cap 2|thcs/, [367, 395]]];
const NG1 = [['法学', 'Luật', /luat/, [152, 522]], ['経済学', 'Kinh tế', /kinh te|ke toan|tai chinh/, [286, 522]], ['政治学', 'Chính trị', /chinh tri/, [449, 522]], ['商学', 'Thương mại', /thuong mai|marketing/, [583, 522]], ['経営学', 'Quản trị kinh doanh', /quan tri/, [718, 522]], ['文学', 'Văn học', /van hoc/, [910, 522]], ['語学', 'Ngôn ngữ', /ngon ngu|tieng/, [152, 564]], ['社会学', 'Xã hội học', /xa hoi/, [286, 564]], ['歴史学', 'Lịch sử', /lich su/, [449, 564]], ['心理学', 'Tâm lý', /tam ly/, [583, 564]], ['教育学', 'Sư phạm, giáo dục', /su pham|giao duc/, [718, 564]], ['芸術学', 'Nghệ thuật, thiết kế', /nghe thuat|thiet ke/, [853, 564]], ['理学', 'Khoa học tự nhiên', /tu nhien|toan|vat ly/, [583, 607]], ['化学', 'Hoá học', /hoa hoc/, [718, 607]], ['工学', 'Kỹ thuật, xây dựng, CNTT', /ky thuat|xay dung|co khi|dien|cong nghe|cntt|\bit\b|phan mem/, [853, 607]], ['農学', 'Nông nghiệp', /nong/, [152, 650]], ['水産学', 'Thuỷ sản', /thuy san/, [286, 650]], ['薬学', 'Dược', /duoc/, [449, 650]], ['医学', 'Y khoa', /\by\b|y khoa|dieu duong/, [583, 650]]];
const NG2 = [['工業', 'Kỹ thuật, CNTT', /ky thuat|cong nghe|\bit\b/, [152, 755]], ['農業', 'Nông nghiệp', /nong/, [286, 755]], ['医療・衛生', 'Y tế', /y te/, [449, 755]], ['教育・社会福祉', 'Giáo dục, phúc lợi', /giao duc/, [664, 755]], ['法律', 'Luật', /luat/, [910, 755]], ['商業実務', 'Kinh doanh, văn phòng', /kinh doanh|van phong|thuong mai/, [152, 798]], ['服飾・家政', 'May mặc, gia chánh', /may/, [340, 798]], ['文化・教養', 'Văn hoá, ngôn ngữ', /van hoa|ngon ngu|tieng/, [556, 798]], ['介護福祉', 'Điều dưỡng', /dieu duong|kaigo/, [691, 798]]];
const DH = a => ['大学院（博士）', '大学院（修士）', '大学', '短期大学'].includes(a.hoc), SEN = a => a.hoc === '専門学校';
const nganh = a => (SEN(a) ? NG2 : NG1).find(x => x[0] === a.nganh);
const cap = a => a.loaict === 'x' ? 3 : +a.loaict || 3, /* du học sinh tốt nghiệp đại học, cao đẳng, cao học ở Nhật, ký hợp đồng trực tiếp: được nộp ít giấy như loại 2, kèm 説明書 */
  mien = a => a.tu === '留学' && a.visa === GJ && a.haken !== 'co' && a.hoco === '本邦' && DH(a) && cap(a) >= 3, nho = a => cap(a) >= 3 && !mien(a);
const CK = [['co', 'Có', /^co|dung|roi/], ['khong', 'Không', /khong|chua/]];

/* ---------- Câu hỏi về người làm đơn: dùng chung cho mọi thủ tục (chung:true thì web nhớ) ---------- */
const nguoi = doi => [
  {id:'ten', chung:true, boqua:false, nhan:'Họ tên', kieu:'ten', hoi:'Họ tên của bạn như trên hộ chiếu?', vd:'Nguyễn Văn A', nhac:v => `Tôi sẽ ghi <b>${v}</b> vào mọi giấy có ô họ tên.`},
  {id:'sinh', chung:true, nhan:'Ngày sinh', kieu:'ngay', hoi:'Ngày sinh của bạn?', vd:'12/5/1998', xem:v => v >= hom() ? 'Ngày sinh phải trước hôm nay. Bạn xem lại nhé.' : ''},
  {id:'gt', chung:true, nhan:'Giới tính', hoi:'Giới tính ghi trên hộ chiếu?', chon:[['男', 'Nam', /^nam|trai/], ['女', 'Nữ', /^nu|gai/]]},
  {id:'qt', chung:true, nhan:'Quốc tịch', hoi:'Quốc tịch của bạn?', chon:[['ベトナム', 'Việt Nam', /viet/], ['中国', 'Trung Quốc', /trung quoc/], ['フィリピン', 'Philippines', /phil/], ['インドネシア', 'Indonesia', /indo/], ['ネパール', 'Nepal', /nepal/], ['ミャンマー', 'Myanmar', /myanmar/]], khac:true, nhac:nhacNhat},
  {id:'noisinh', chung:true, khi:() => doi, nhan:'Nơi sinh', kieu:'latin', hoi:'Nơi sinh ghi trên hộ chiếu?', vd:'Hà Nội'},
  {id:'kethon', chung:true, nhan:'Hôn nhân', hoi:'Bạn đã kết hôn chưa?', chon:[['無', 'Chưa', /chua|doc than|khong/], ['有', 'Đã kết hôn', /roi|da |co/]]},
  {id:'nghe', chung:true, nhan:'Nghề nghiệp', hoi:'Hiện bạn đang làm gì?', chon:[['会社員', 'Nhân viên công ty', /cong ty|van phong|^nhan vien$/], ['介護職員', 'Nhân viên điều dưỡng', /dieu duong|kaigo/], ['学生', 'Học sinh, sinh viên', /hoc|sinh vien/], ['アルバイト', 'Làm thêm', /them|baito/], ['無職', 'Chưa đi làm', /chua|that nghiep|o nha/]], khac:true, nhac:nhacNhat},
  {id:'que', chung:true, nhan:'Nơi ở tại Việt Nam', hoi:'Quê bạn ở tỉnh, thành nào?', vd:'Hà Tĩnh', nhac:v => tinh(v) ? `Trên đơn tôi ghi bằng chữ Nhật: <b>${tinh(v)}</b>.` : ''},
  {id:'dc', chung:true, nhan:'Địa chỉ ở Nhật', hoi:'Địa chỉ ở Nhật, như trên thẻ cư trú?', giup:'Chép đúng chữ Nhật trên thẻ, gồm cả số phòng.', vd:'東京都新宿区四谷1-6-1 101号', nhac:v => coNhat(v) ? '' : 'Địa chỉ này chưa có chữ Nhật. Đơn nộp ở Nhật nên ghi giống thẻ cư trú, bạn bấm Sửa để ghi lại nhé.'},
  {id:'dt', chung:true, nhan:'Điện thoại', kieu:'dt', hoi:'Số điện thoại di động ở Nhật?', vd:'090-1234-5678'},
  {id:'hc', chung:true, nhan:'Số hộ chiếu', kieu:'hochieu', hoi:'Số hộ chiếu?', vd:'C1234567'},
  {id:'hchan', chung:true, nhan:'Hạn hộ chiếu', kieu:'ngay', hoi:'Hộ chiếu hết hạn ngày nào?', vd:'30/8/2032', nhac:v => v < hom() ? 'Hộ chiếu đã hết hạn. Bạn nên làm hộ chiếu mới ở Đại sứ quán hoặc Tổng lãnh sự quán Việt Nam trước khi nộp.' : ''},
  {id:'the', chung:true, nhan:'Số thẻ cư trú', kieu:'the', hoi:'Số thẻ cư trú (在留カード)?', giup:'12 ký tự ở góc trên bên phải mặt trước thẻ.', vd:'AB12345678CD'},
  {id:'thoihan', nhan:'Thời hạn visa hiện tại', hoi:'Thẻ cư trú hiện tại cấp cho mấy năm?', giup:'Dòng 在留期間 trên thẻ.', chon:[['5年', '5 năm', /\b5 nam/], ['3年', '3 năm', /\b3 nam/], ['1年', '1 năm', /\b1 nam/], ['6月', '6 tháng', /\b6 thang/], ['4月', '4 tháng', /\b4 thang/], ['3月', '3 tháng', /\b3 thang/]], khac:true, kieu:'han'},
];
const viec = doi => [
  {id:'cty', chung:!doi, nhan:'Tên công ty', hoi:doi ? 'Tên công ty bạn sẽ làm (chữ Nhật, như trong hợp đồng)?' : 'Tên công ty bạn đang làm (chữ Nhật, như trong hợp đồng)?', vd:'株式会社さくら', nhac:nhacNhat},
  {id:'cn', chung:!doi, nhe:true, nhan:'Chi nhánh', hoi:'Chi nhánh hoặc văn phòng nơi bạn làm? Không có thì bấm Bỏ qua.', vd:'大阪支店'},
  {id:'ctydc', chung:!doi, nhan:'Địa chỉ nơi làm việc', hoi:'Địa chỉ nơi bạn làm việc chính?', vd:'東京都新宿区西新宿1-1-1'},
  {id:'ctydt', chung:!doi, nhan:'Điện thoại công ty', kieu:'dt', hoi:'Số điện thoại nơi làm việc?', vd:'03-1234-5678'},
  {id:'xin', nhan:'Thời hạn muốn xin', hoi:'Bạn muốn xin visa mấy năm?', giup:'Cục xét duyệt có thể cấp khác với mong muốn.', chon:[['5年', '5 năm', /5/], ['3年', '3 năm', /3 nam|^3$/], ['1年', '1 năm', /1 nam|^1$/]]},
  {id:'lydo', nhac:nhacNhat, nhan:'Lý do', hoi:doi ? 'Lý do đổi visa (ghi tiếng Nhật trên đơn)?' : 'Lý do gia hạn (ghi tiếng Nhật trên đơn)?',
    giup:doi ? 'Câu 1 nghĩa là: để vào làm ở công ty này. Câu 2: để tiếp tục làm ở công ty này.' : 'Câu 1 nghĩa là: để tiếp tục làm ở công ty hiện tại. Câu 2: để tiếp tục làm ở công ty mới.',
    goiy:a => doi ? [`${a.cty || '採用先の会社'}に就職するため`, `${a.cty || '現在の会社'}で引き続き勤務するため`] : ['引き続き現在の会社で勤務するため', '転職先の会社で引き続き勤務するため']},
  {id:'phat', nhan:'Từng bị xử phạt', hoi:'Bạn từng bị kết án hoặc phạt tiền hình sự chưa, ở Nhật hay nước khác?', giup:'Tính cả vi phạm giao thông bị xử phạt. Phải khai đúng sự thật.', chon:[['無', 'Chưa từng', /chua|khong/], ['有', 'Có', /^co|roi/]], boqua:false, xoa:['phatgi']},
  {id:'phatgi', khi:a => a.phat === '有', nhan:'Nội dung xử phạt', hoi:'Bạn ghi ngày tháng và nội dung bị phạt, tốt nhất bằng tiếng Nhật.', vd:'2024年3月 スピード違反 罰金', nhac:() => 'Trường hợp này bạn nên hỏi 行政書士 hoặc Trung tâm thông tin 0570-013904 trước khi nộp.'},
  {id:'cogd', nhan:'Người thân ở Nhật', hoi:'Bạn có người thân ở Nhật, hoặc đang ở chung nhà với ai không?', giup:'Người thân gồm bố mẹ, vợ chồng, con, anh chị em, ông bà, cô dì chú bác. Người ở chung tính cả bạn cùng phòng.', chon:CK, xoa:['gd']},
  {id:'gd', khi:a => a.cogd === 'co', nhan:'Danh sách người thân', kieu:'bang', dong:'Người thứ', max:6, hoi:'Bạn điền từng người:', cot:[
    {id:'qh', ten:'Quan hệ với bạn', can:true, chon:[['夫', 'Chồng'], ['妻', 'Vợ'], ['子', 'Con'], ['父', 'Bố'], ['母', 'Mẹ'], ['兄', 'Anh trai'], ['姉', 'Chị gái'], ['弟', 'Em trai'], ['妹', 'Em gái'], ['祖父', 'Ông'], ['祖母', 'Bà'], ['叔父', 'Chú, bác, cậu'], ['叔母', 'Cô, dì'], ['同居人', 'Người ở chung']]},
    {id:'ten', ten:'Họ tên', can:true, vd:'Trần Thị B', doc:t => coNhat(t) ? {v:t} : window.TT.DOC.latin(t)}, {id:'sinh', ten:'Ngày sinh', vd:'3/4/1999', doc:window.TT.DOC.ngay}, {id:'qt', ten:'Quốc tịch', vd:'ベトナム', doc:t => ({v:/viet/.test(nm(t)) ? 'ベトナム' : /nhat/.test(nm(t)) ? '日本' : t})},
    {id:'chung', ten:'Ở chung nhà?', can:true, chon:[['有', 'Có'], ['無', 'Không']]}, {id:'lam', ten:'Nơi làm hoặc trường học', vd:'株式会社みどり'}, {id:'the', ten:'Số thẻ cư trú', vd:'AB12345678CD', doc:window.TT.DOC.the}]},
];
const hocvan = [
  {id:'hoco', chung:true, nhan:'Nơi học', hoi:a => a.visa === KG ? 'Bạn học trường đào tạo điều dưỡng ở Nhật hay học cao nhất ở nước ngoài?' : 'Bằng cao nhất của bạn học ở Nhật hay nước ngoài?', giup:a => a.visa === KG ? 'Với visa 介護, đơn yêu cầu ghi trường đào tạo 介護福祉士 ở Nhật. Không học trường này thì ghi bằng cao nhất.' : '', chon:[['外国', 'Nước ngoài', /nuoc ngoai|viet/], ['本邦', 'Ở Nhật', /nhat/]]},
  {id:'hoc', chung:true, nhan:'Bằng cấp', hoi:'Bằng cao nhất là gì?', chon:HOC, xoa:['nganh']},
  {id:'truong', chung:true, nhac:nhacNhat, nhan:'Tên trường', hoi:'Tên trường?', giup:'Ghi tiếng Nhật hoặc tiếng Anh, giống trên bằng.', vd:'Hanoi University of Science and Technology'},
  {id:'totnghiep', chung:true, nhan:'Ngày tốt nghiệp', kieu:'ngay', hoi:'Ngày tốt nghiệp?', vd:'30/6/2020'},
  {id:'nganh', chung:true, khi:a => DH(a) || SEN(a), nhan:'Chuyên ngành', hoi:'Bạn học ngành gì?', chon:null},
  {id:'it', nhan:'Chứng chỉ CNTT', khi:a => a.visa === GJ, hoi:'Công việc của bạn có phải làm CNTT (lập trình, hệ thống…) không?', chon:[['x', 'Không làm CNTT', /khong/], ['無', 'Có, chưa có chứng chỉ', /chua/], ['有', 'Có, đã có chứng chỉ', /co/]], xoa:['itten']},
  {id:'itten', khi:a => a.it === '有', nhan:'Tên chứng chỉ', hoi:'Tên chứng chỉ CNTT?', vd:'基本情報技術者試験'},
  {id:'lamviec', chung:true, nhan:'Quá trình làm việc', kieu:'bang', dong:'Nơi làm thứ', max:10, hoi:'Bạn đã làm ở những đâu, kể cả ở Việt Nam? Chưa đi làm thì bấm Bỏ qua.', cot:[{id:'tu', ten:'Vào làm (tháng/năm)', can:true, vd:'07/2020', doc:thangNam}, {id:'den', ten:'Nghỉ (để trống nếu đang làm)', vd:'03/2023', doc:thangNam}, {id:'ten', ten:'Tên công ty', can:true, vd:'株式会社みどり'}, {id:'viec', ten:'Công việc (tiếng Nhật nếu được)', vd:'機械設計'}]},
];
/* câu ngành học: danh sách nút đổi theo loại trường */
Object.defineProperty(hocvan.find(q => q.id === 'nganh'), 'chon', {get:() => NGH});
let NGH = NG1; hocvan.find(q => q.id === 'nganh').khi = a => { if (!DH(a) && !SEN(a)) return false; NGH = SEN(a) ? NG2 : NG1; return true; };

const loai = [
  {id:'loaict', khi:a => a.visa === GJ, nhan:'Loại công ty', hoi:'Công ty bạn thuộc loại nào? Phòng nhân sự thường biết.', giup:'Loại công ty (カテゴリー) quyết định phải nộp nhiều hay ít giấy.', chon:[['1', 'Loại 1: niêm yết, cơ quan nhà nước', /loai 1|niem yet|nha nuoc/], ['2', 'Loại 2: nộp thuế lương từ 10 triệu yên/năm', /loai 2/], ['3', 'Loại 3: công ty khác, có nộp 法定調書合計表', /loai 3|nho|vua/], ['4', 'Loại 4: mới lập, chưa nộp', /loai 4|moi/], ['x', 'Không biết', /khong biet|chua ro|chiu/]], boqua:false, nhac:v => v === 'x' ? 'Tôi lập danh sách theo loại 3, đủ giấy hơn loại 1 và 2. Bạn hỏi lại phòng nhân sự rồi bấm Sửa nếu khác.' : ''},
  {id:'haken', nhan:'Phái cử', hoi:'Bạn làm qua công ty phái cử (派遣) không?', chon:[['khong', 'Không', /khong/], ['co', 'Có', /^co|haken|phai cu/]], boqua:false},
];

/* ---------- Tờ khai ---------- */
const cat = (v, a) => v ? v.split('-').map(Number) : ['', '', ''];
const ngay3 = (v, y, X) => { const d = cat(v); return X.map(([x, w], i) => ({x, w, y, t:d[i], a:'g'})); };
const ho = a => { const p = (a.ten || '').split(' '); return [p[0] || '', p.slice(1).join(' ')]; };
const que = a => a.que ? tinh(a.que) || window.TT.DOC.latin(a.que).v : '';
const gdinh = (a, X, y0, dy, cx) => (a.gd || []).slice(0, 6).flatMap((r, i) => { const y = y0 + dy * (i + 1) - 7, T = [r.qh, r.ten, r.sinh ? r.sinh.replace(/-/g, '/') : '', r.qt, null, r.lam, r.the];
  return T.map((t, j) => t == null ? {o:[cx[r.chung === '有' ? 0 : 1], y0 + dy * i + cx[2], cx[3], cx[3]]} : {x:X[j] + 3, w:X[j + 1] - X[j] - 6, y, t, s:8.5, a:'g'}); });
const K1 = 1 / 2.0833, K2 = 1 / 1.6;
function henko1(a){
  const [h, t] = ho(a), c = [
    {x:290, w:250, y:409, t:a.qt}, ...ngay3(a.sinh, 409, [[712, 118], [862, 80], [970, 72]]), {x:305, w:310, y:462, t:h}, {x:632, w:455, y:462, t}, {x:502, w:285, y:524, t:a.noisinh},
    {x:230, w:206, y:571, t:tenNghe(a)}, {x:662, w:430, y:571, t:que(a)}, {x:286, w:806, y:618, t:a.dc}, {x:770, w:322, y:666, t:a.dt}, {x:338, w:234, y:714, t:a.hc}, ...ngay3(a.hchan, 714, [[740, 118], [890, 80], [1000, 70]]),
    {x:338, w:288, y:763, t:a.tu}, {x:796, w:296, y:763, t:a.thoihan}, ...ngay3(a.het, 812, [[334, 120], [484, 80], [592, 68]]), {x:338, w:368, y:861, t:a.the}, {x:338, w:368, y:911, t:a.visa}, {x:338, w:234, y:960, t:a.xin}, {x:420, w:672, y:1009, t:a.lydo}];
  if (a.gt) c.push({o:[a.gt === '男' ? 238 : 292, 494, 16, 15]}); if (a.kethon) c.push({o:[a.kethon === '有' ? 1011 : 1069, 493, 16, 15]});
  if (a.phat) c.push({o:[a.phat === '有' ? 183 : 1055, 1070, 16, 15]}); if (a.phatgi) c.push({x:338, w:640, y:1104, t:a.phatgi});
  if (a.cogd) c.push({o:[a.cogd === 'co' ? 183 : 862, 1169, 16, 15]});
  return c.concat(gdinh(a, [114, 197, 440, 548, 629, 737, 927, 1125], 1281, 42.5, [671, 696, 10, 12]));
}
function koshin1(a){
  const [h, t] = ho(a), c = [
    {x:205, w:205, y:323, t:a.qt}, ...ngay3(a.sinh, 323, [[542, 94], [660, 64], [752, 58]]), {x:215, w:255, y:365, t:h}, {x:480, w:372, y:365, t}, {x:162, w:162, y:451, t:tenNghe(a)}, {x:502, w:352, y:451, t:que(a)},
    {x:205, w:648, y:488, t:a.dc}, {x:588, w:266, y:527, t:a.dt}, {x:247, w:184, y:565, t:a.hc}, ...ngay3(a.hchan, 565, [[564, 92], [682, 62], [776, 56]]), {x:247, w:226, y:604, t:a.visa}, {x:608, w:246, y:604, t:a.thoihan},
    ...ngay3(a.het, 643, [[244, 92], [360, 58], [450, 48]]), {x:247, w:290, y:682, t:a.the}, {x:247, w:184, y:721, t:a.xin}, {x:247, w:607, y:760, t:a.lydo}];
  if (a.gt) c.push({o:[a.gt === '男' ? 167 : 210, 391, 12, 11.5]}); if (a.kethon) c.push({o:[a.kethon === '有' ? 603 : 648, 390, 12, 11.5]});
  if (a.phat) c.push({o:[a.phat === '有' ? 124 : 821, 810, 12, 11.5]}); if (a.phatgi) c.push({x:247, w:508, y:836, t:a.phatgi});
  if (a.cogd) c.push({o:[a.cogd === 'co' ? 124 : 660, 885, 12, 11.5]});
  return c.concat(gdinh(a, [70, 135, 327, 412, 476, 561, 711, 881], 973, 33.8, [508, 530, 9, 9]));
}
const tenNghe = a => a.nghe || '';
function phan2(a, doi){ const e = doi ? 5 : 0; /* mẫu đổi visa có ô tích cao hơn mẫu gia hạn */
  const c = [{x:250, w:288, y:219, t:a.cty}, {x:710, w:370, y:219, t:a.cn}, {x:250, w:368, y:262, t:a.ctydc}, {x:790, w:290, y:262, t:a.ctydt}, {x:277, w:288, y:459, t:a.truong}, ...ngay3(a.totnghiep, 459, [[706, 68], [806, 72], [914, 64]])];
  if (a.hoco) c.push({v:[a.hoco === '本邦' ? 178 : 286, 305 - e]}); const h = HOC.find(x => x[0] === a.hoc), n = nganh(a); if (h) c.push({v:[h[3][0], h[3][1] - e]}); if (n) c.push({v:[n[3][0], n[3][1] - e]});
  if (a.it === '有' || a.it === '無') c.push({o:[a.it === '有' ? 914 : 957, 840, 16, 15]}); if (a.itten) c.push({x:494, w:532, y:933, t:a.itten});
  (a.lamviec || []).slice(0, 6).forEach((r, i) => { const X = i < 3 ? [110, 164, 218, 272, 326, 596] : [596, 650, 704, 758, 812, 1111], y = [1086, 1126, 1165][i % 3] - 6, p = (r.tu || '').split('/'), q = (r.den || '').split('/');
    [p[0], +p[1] || '', q[0], +q[1] || '', r.ten].forEach((t, j) => c.push({x:X[j] + 3, w:X[j + 1] - X[j] - 6, y, t, s:8.5, a:'g'})); });
  return c;
}
const congty1 = a => [{x:148, w:280, y:148, t:a.ten}, {x:148, w:256, y:327, t:a.cty}, {x:220, w:280, y:359, t:a.cn}, {x:172, w:352, y:543, t:a.ctydc}, {x:652, w:208, y:543, t:a.ctydt}];
const lePhi = doi => a => [{x:660, w:188, y:1219, t:a.ten, s:9}, {o:[253, doi ? 805 : 843, 11, 11]}];
/* Sơ yếu lý lịch: Cục Xuất nhập cảnh không có mẫu riêng, chỉ yêu cầu ghi nơi làm, nội dung và thời gian */
const namThang = s => s ? s.replace(/^(\d+)\/0?(\d+)$/, '$1年$2月') : '';
function lyLich(a){ return (x, z, g) => {
  const L = 57, R = 538, W = R - L; g.chu('履　歴　書', 250, 80, 18, 700); let y = 104;
  const o = [['氏名', a.ten], ['生年月日', a.sinh ? a.sinh.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1年$2月$3日') : ''], ['性別', a.gt], ['国籍・地域', a.qt], ['住所', a.dc], ['電話番号', a.dt]];
  o.forEach(([k, v]) => { g.hop(L, y, W, 24); g.ke(L + 90, y, L + 90, y + 24); g.chu(k, L + 8, y + 16, 10); g.chu(v || '', L + 98, y + 16, 10.5, 500); y += 24; });
  const dau = t => { y += 20; g.chu(t, L, y, 12, 700); y += 8; };
  const bang = (cot, dong) => { const H = 22; let X = L; cot.forEach(([t, w]) => { g.hop(X, y, w, H); g.chu(t, X + 6, y + 15, 9.5, 600); X += w; }); y += H;
    dong.forEach(r => { const ls = r.map((t, i) => { x.font = `500 ${9.5 * z}px ${g.FONT}`; return g.goi(t || '', cot[i][1] - 12); }), h = Math.max(24, Math.max(...ls.map(l => l.length)) * 13 + 11); let X2 = L; ls.forEach((l, i) => { g.hop(X2, y, cot[i][1], h); l.forEach((t, j) => g.chu(t, X2 + 6, y + 15 + j * 13, 9.5, 500)); X2 += cot[i][1]; }); y += h; }); };
  dau('学歴'); bang([['卒業年月', 110], ['学校名', 231], ['専攻', 140]], [[a.totnghiep ? namThang(a.totnghiep.slice(0, 7).replace('-', '/')) : '', a.truong ? a.truong + '　卒業' : '', a.nganh || '']]);
  dau('職歴'); bang([['期間', 150], ['勤務先', 176], ['業務内容', 155]], (a.lamviec || []).length ? a.lamviec.map(r => [namThang(r.tu) + '～' + (r.den ? namThang(r.den) : '現在'), r.ten, r.viec]) : [['', 'なし', '']]);
  dau('資格'); bang([['名称', W]], [[a.itten || '']]);
  y += 34; g.chu('上記のとおり相違ありません。', L, y, 10.5); y += 34; g.chu('年　　　　月　　　　日', L + 20, y, 10.5); g.chu('署名', 330, y, 10.5); g.ke(362, y + 4, R, y + 4);
}; }
const giay = doi => a => { const f = D + (doi ? 'henko.pdf' : 'koshin.pdf'); return [
  {id:doi ? 'don-doi-visa' : 'don-gia-han-visa', ten:doi ? 'Đơn xin đổi visa' : 'Đơn xin gia hạn visa', trang:[{file:f, so:1, anh:D + (doi ? 'henko-1.jpg' : 'koshin-1.jpg'), k:doi ? K1 : K2, o:(doi ? henko1 : koshin1)(a)}, {file:f, so:3, anh:D + (doi ? 'henko-2.jpg' : 'koshin-2.jpg'), k:K1, o:phan2(a, doi)}]},
  {id:'so-yeu-ly-lich', ten:'Sơ yếu lý lịch', khi:() => doi && a.visa === GJ && nho(a), trang:[{ve:lyLich(a)}]},
  {id:'mau-gui-cong-ty', ten:'Phần đơn của công ty', trang:[{file:f, so:4, anh:D + (doi ? 'henko-ct1.jpg' : 'koshin-ct1.jpg'), k:K2, o:congty1(a)}, {file:f, so:5}, {file:f, so:6}, {file:f, so:7}]},
  {id:'to-khai-nguoi-dai-dien', ten:'Tờ khai về người đại diện công ty', khi:() => a.visa === KG || nho(a), trang:[{file:D + 'daihyo.pdf', so:1}]},
  {id:'to-nop-le-phi', ten:'Tờ nộp lệ phí', trang:[{file:D + 'tesuryo.pdf', so:1, anh:D + 'tesuryo.jpg', k:K2, o:lePhi(doi)(a)}]},
]; };

/* ---------- Danh sách giấy ---------- */
const CTL = {1:'Ví dụ bản chụp 四季報, hoặc giấy chứng nhận niêm yết', 2:'Bản chụp 法定調書合計表 năm trước, có số thuế từ 10 triệu yên', 3:'Bản chụp 法定調書合計表 năm trước', 4:'Không có 法定調書合計表 thì nộp giấy giải thích: bản chụp 給与支払事務所等の開設届出書 và 所得税徴収高計算書 3 tháng gần nhất'};
function canco(doi){ return a => {
  const kg = a.visa === KG, web = [{f:doi ? 'don-doi-visa' : 'don-gia-han-visa', t:doi ? 'Đơn xin đổi visa' : 'Đơn xin gia hạn visa', j:doi ? '在留資格変更許可申請書' : '在留期間更新許可申請書', d:'2 trang phần của bạn. Ký tên và ghi ngày ở cuối trang 2.'}];
  if (doi && !kg && nho(a)) web.push({f:'so-yeu-ly-lich', t:'Sơ yếu lý lịch', j:'履歴書', d:'Ghi nơi đã làm, công việc, thời gian. Ký tên và ghi ngày.'});
  const toi = [{t:'Ảnh 4 × 3 cm', j:'写真', d:'Chụp trong 6 tháng gần đây, dán vào đơn.'}, {t:'Hộ chiếu và thẻ cư trú', j:'パスポート・在留カード', d:'Mang bản gốc để xuất trình.'}];
  const ct = [{f:'mau-gui-cong-ty', t:'Phần đơn của công ty', j:'所属機関等作成用１・２', d:'Web điền sẵn tên bạn và tên công ty. Công ty viết phần còn lại. Hai trang 別紙 chỉ để tra số, không phải nộp.'}];
  if (doi && !kg && nho(a)) toi.push({t:'Bằng hoặc giấy chứng nhận tốt nghiệp', j:'卒業証明書', d:'Hoặc giấy xác nhận thời gian làm việc liên quan. Giấy tiếng Việt phải kèm bản dịch tiếng Nhật.'});
  if (doi && !kg && SEN(a) && a.hoco === '本邦') toi.push({t:'Giấy chứng nhận danh hiệu 専門士 hoặc 高度専門士', d:'Xin ở trường 専門学校 bạn đã học.'});
  if (doi && kg) toi.push({t:'Bản chụp thẻ đăng ký 介護福祉士', j:'介護福祉士登録証', d:a.tu === '特定技能１号' ? 'Sắp hết 5 năm mà chưa có thẻ thì hỏi trước 0570-013904 về cách nộp giấy báo đỗ thay thế.' : ''});
  if (doi && kg && (a.jisshu === 'co' || a.tu === '技能実習')) toi.push({t:'Tờ khai về chuyển giao kỹ năng', j:'技能移転に係る申告書', d:'Vì bạn từng có visa thực tập sinh.', l:ISA + 'content/930005084.docx', lt:'Mẫu Word'});
  if (!doi && (kg || nho(a))) toi.push({t:'Giấy thuế cư trú, đủ thu nhập và tình trạng nộp thuế 1 năm', j:'住民税の課税証明書・納税証明書', d:'Xin ở 区役所/市役所 nơi bạn ở vào ngày 1/1. Một tờ có đủ cả hai nội dung thì chỉ cần tờ đó.'});
  const ngonNgu = !kg && nho(a) && a.ngonngu === 'co' && (doi || a.doiviec === 'co');
  if (ngonNgu) toi.push({t:'Giấy chứng minh trình độ ngôn ngữ dùng trong công việc (CEFR B2)', d:'Với tiếng Nhật: JLPT N2 trở lên, BJT từ 400 điểm, hoặc đã tốt nghiệp đại học, 専門学校 ở Nhật. Áp dụng từ 15/4/2026.'});
  if (doi && mien(a)) toi.push({t:'Giấy giải thích xin bớt giấy tờ', j:'提出書類省略に関する説明書', d:'Vì bạn tốt nghiệp đại học hoặc cao đẳng ở Nhật. Đánh dấu ô ①, bạn hoặc công ty ký.', l:ISA + 'content/001450570.docx', lt:'Mẫu Word'});
  if (!kg && !mien(a)) ct.push({t:'Giấy chứng minh loại công ty', d:CTL[cap(a)]});
  if (kg || nho(a)) ct.push({f:'to-khai-nguoi-dai-dien', t:'Tờ khai về người đại diện công ty', j:'所属機関の代表者に関する申告書', d:'Mẫu tham khảo, công ty điền.'});
  const moi = doi || a.doiviec === 'co';
  if (moi && (kg || nho(a))) ct.push({t:'Giấy điều kiện lao động', j:'労働条件通知書（雇用契約書）'});
  if (moi && kg) ct.push({t:'Tài liệu giới thiệu cơ sở', d:'Lịch sử, ban lãnh đạo, tổ chức, hoạt động.'});
  if (moi && !kg && nho(a)) ct.push({t:'Giấy đăng ký doanh nghiệp', j:'登記事項証明書'}, {t:'Tài liệu giới thiệu công ty', d:'Lịch sử, ban lãnh đạo, ngành nghề, khách hàng chính.'}, {t:'Bản chụp báo cáo tài chính năm gần nhất', j:'決算文書の写し', d:'Công ty mới thì nộp kế hoạch kinh doanh.'});
  if (a.haken === 'co') ct.push(...(kg ? [{t:'Giấy tờ về công việc ở nơi được phái đến', j:'労働条件通知書 等'}] : [{t:'Cam kết về lao động phái cử, bản của công ty phái cử', j:'派遣労働に関する誓約書', l:ISA + 'content/001457161.docx', lt:'Mẫu Word'}, {t:'Cam kết về lao động phái cử, bản của nơi nhận', l:ISA + 'content/001457162.docx', lt:'Mẫu Word'}, {t:'Bản chụp 労働条件通知書 và 労働者派遣個別契約書', d:doi ? '' : 'Gia hạn thì thêm 派遣元管理台帳, 派遣先管理台帳, 就業状況報告書.'}]));
  return [{ten:'Web đã điền sẵn, bạn in và ký', web:true, ds:web}, {ten:'Bạn chuẩn bị', ds:toi}, {ten:'Nhờ công ty chuẩn bị', ds:ct}, {ten:'Khi được cấp phép', ds:[{f:'to-nop-le-phi', t:'Tờ nộp lệ phí', j:'手数料納付書', d:'Dán tem 収入印紙 rồi nộp khi nhận thẻ mới. Số tiền và ngày để trống.'}]}];
}; }
const PHI = '1 năm 33.000円, trên 1 đến dưới 3 năm 48.000円, 3 đến dưới 5 năm 64.000円, từ 5 năm 75.000円. Dưới 1 năm từ 10.000 đến 25.000円.';
const luuy = doi => a => { const o = [];
  if (doi && mien(a)) o.push('Du học sinh tốt nghiệp đại học, cao đẳng ở Nhật và ký hợp đồng trực tiếp với công ty thì được nộp ít giấy hơn. Danh sách dưới đây đã bỏ các giấy không cần. Cục xét duyệt có thể yêu cầu nộp thêm.');
  if (a.het && a.het < hom()) o.push('Visa đã quá ngày hết hạn. Bạn gọi ngay Trung tâm thông tin 0570-013904 (có tiếng Việt), đừng chờ chuẩn bị đủ giấy.');
  if (doi && a.visa === GJ && a.hoc && !DH(a) && !(SEN(a) && a.hoco === '本邦')) o.push('Visa 技人国 thường đòi bằng đại học, cao đẳng, hoặc 専門学校 ở Nhật đúng ngành. Không có thì phải chứng minh nhiều năm kinh nghiệm. Bạn nên hỏi trước 0570-013904 hoặc 行政書士.');
  if (doi && a.tu === '技能実習') o.push('Đổi từ visa thực tập sinh có điều kiện riêng. Bạn nên hỏi trước 0570-013904 xem trường hợp của mình có nộp được không.');
  if ((a.lamviec || []).length > 6) o.push('Đơn chỉ có 6 dòng cho quá trình làm việc nên các nơi còn lại chưa ghi vào đơn. Bạn viết thêm ra giấy kèm theo.');
  return o; };
const tom = doi => a => [['Khi nào nộp', a.het ? (doi ? `Trước ngày hết hạn ${ngayVN(a.het)}, càng sớm càng tốt sau khi có việc.` : /^[34]月$/.test(a.thoihan) ? `Trước ngày hết hạn ${ngayVN(a.het)}.` : `Từ ${ngayVN(luiThang(a.het, 3))} đến ${ngayVN(a.het)}.`) : doi ? 'Trước ngày visa hết hạn.' : 'Trong 3 tháng trước ngày hết hạn.'], ['Nộp ở đâu', 'Cục Xuất nhập cảnh (地方出入国在留管理官署) quản lý nơi bạn ở, hoặc nộp online.'], ['Thời gian xét', doi ? 'Khoảng 1 đến 2 tháng' : 'Khoảng 2 tuần đến 1 tháng'], ['Lệ phí khi được cấp, nộp ở quầy', PHI]];
const hoidap = doi => [
  ['Nộp ở đâu?', /nop.*(o dau|cho nao)|o dau/, 'Nộp ở Cục Xuất nhập cảnh (地方出入国在留管理官署) quản lý nơi bạn ở. Nhận hồ sơ ngày thường 9:00 đến 12:00 và 13:00 đến 16:00. Cũng nộp online được. Hỏi thêm: 0570-013904, có tiếng Việt.'],
  ['Lệ phí bao nhiêu?', /le phi|\bphi\b|bao nhieu tien|may tien|ton bao/, `Tính theo thời hạn được cấp, trả khi nhận thẻ mới: ${PHI} Mức này áp dụng cho hồ sơ nộp ở quầy từ 1/10/2026. Nộp online có mức riêng.`],
  ['Bao lâu có kết quả?', /bao lau|may (ngay|tuan|thang)|ket qua/, doi ? 'Thường 1 đến 2 tháng. Chưa được phép thì chưa được làm công việc theo visa mới.' : 'Thường 2 tuần đến 1 tháng. Nộp trước ngày hết hạn thì được ở tiếp trong lúc chờ, tối đa 2 tháng sau ngày hết hạn.'],
  ['In giấy thế nào?', /\bin\b.*(the nao|sao|giay)|kho giay/, 'In khổ A4, một mặt, tỉ lệ 100%. Cục Xuất nhập cảnh yêu cầu không in hai mặt.'],
  ['Giấy tiếng Việt có phải dịch không?', /dich|tieng viet/, 'Có. Giấy bằng tiếng nước ngoài phải kèm bản dịch tiếng Nhật. Giấy do cơ quan Nhật cấp phải trong vòng 3 tháng.'],
];
const dungLai = a => a.visa === 'khac' ? `Hiện tôi mới làm được visa <b>${GJ}</b> và <b>${KG}</b>. Visa khác dùng mẫu đơn và danh sách giấy riêng, nên tôi không đoán. Bạn xem trang chính thức: <a href="${ISA}applications/procedures/16-2.html" target="_blank" rel="noopener">đổi visa ↗</a>, <a href="${ISA}applications/procedures/16-3.html" target="_blank" rel="noopener">gia hạn ↗</a>, hoặc gọi 0570-013904 (có tiếng Việt).` : null;
const qHet = {id:'het', nhan:'Ngày hết hạn visa', kieu:'ngay', boqua:false, hoi:'Visa hiện tại hết hạn ngày nào?', giup:'Ngày ghi trên thẻ cư trú, dòng 在留期間の満了日.', vd:'20/4/2027'};
const timSang = (l, t) => (l.find(x => x[0] !== 'khac' && x[2].test(t)) || [])[0];

them({id:'doi-visa', ten:'Đổi visa', jp:'在留資格変更', nhom:'Visa', kiemtra:KT, tu:/doi (visa|tu cach|sang)|chuyen (visa|sang visa|doi visa)|henko|(visa|tu) .*(sang|qua) /, mo:'Tôi hỏi từng câu để lập danh sách giấy và điền đơn. Câu nào chưa biết thì bấm Bỏ qua, điền sau.',
  doan(t){ const [x, y] = t.split(/\b(?:sang|qua|thanh)\b/), a = {}; if (y){ const v = timSang(SANG, y), u = timSang(TU, x); if (v) a.visa = v; if (u && u !== v) a.tu = u; } return a; },
  hoi:[{id:'tu', nhan:'Visa hiện tại', hoi:'Bạn đang có visa gì?', chon:TU, khac:true, boqua:false, xem:v => coNhat(v) ? '' : 'Tôi chưa nhận ra loại visa này. Bạn bấm một gợi ý ở trên, hoặc chép đúng chữ Nhật ở dòng 在留資格 trên thẻ cư trú.', giup:'Dòng 在留資格 trên thẻ cư trú. Loại khác thì nhắn tên tiếng Nhật ghi trên thẻ.'},
    {id:'visa', nhan:'Visa muốn đổi sang', hoi:'Bạn muốn đổi sang visa gì?', chon:SANG, boqua:false},
    {id:'jisshu', khi:a => a.visa === KG && a.tu !== '技能実習', nhan:'Từng là thực tập sinh', hoi:'Bạn từng ở Nhật bằng visa thực tập sinh (技能実習) chưa?', chon:[['khong', 'Chưa', /chua|khong/], ['co', 'Đã từng', /roi|da |co/]], boqua:false},
    ...loai, {id:'ngonngu', khi:a => a.visa === GJ && nho(a), nhan:'Công việc dùng ngôn ngữ', hoi:'Công việc chính có phải phiên dịch, lễ tân, tiếp khách không?', chon:[['co', 'Có', /^co|phien dich|le tan|tiep khach/], ['khong', 'Không', /khong/]], boqua:false},
    qHet, ...nguoi(true), ...viec(true), ...hocvan],
  dung:dungLai, xong:a => `Xong rồi. Đây là giấy cần chuẩn bị để đổi sang ${a.visa}:`, canco:canco(true), giay:giay(true), luuy:luuy(true), tom:tom(true), hoidap:hoidap(true), han:a => a.het || '',
  nguon:[['Cục Xuất nhập cảnh Nhật', ISA + 'applications/procedures/16-2.html']]});
them({id:'gia-han-visa', ten:'Gia hạn visa', jp:'在留期間更新', nhom:'Visa', kiemtra:KT, tu:/gia han|koshin|keo dai|sap het han|het han visa/, mo:'Tôi hỏi từng câu để lập danh sách giấy và điền đơn. Câu nào chưa biết thì bấm Bỏ qua, điền sau.',
  doan(t){ const v = timSang(SANG, t); return v ? {visa:v} : {}; },
  hoi:[{id:'visa', nhan:'Loại visa', hoi:'Bạn đang có visa gì?', chon:SANG, boqua:false}, {id:'doiviec', nhan:'Đổi công ty', hoi:'Bạn có đổi công ty sau lần xin visa trước không?', chon:[['khong', 'Vẫn công ty cũ', /khong|cu|chua/], ['co', 'Đã đổi công ty', /co|roi|doi|moi/]], boqua:false},
    ...loai, {id:'ngonngu', khi:a => a.visa === GJ && nho(a) && a.doiviec === 'co', nhan:'Công việc dùng ngôn ngữ', hoi:'Công việc mới có phải phiên dịch, lễ tân, tiếp khách là chính không?', chon:[['co', 'Có', /^co|phien dich|le tan|tiep khach/], ['khong', 'Không', /khong/]], boqua:false},
    qHet, ...nguoi(false), ...viec(false), ...hocvan],
  dung:dungLai, xong:a => `Xong rồi. Đây là giấy cần chuẩn bị để gia hạn visa ${a.visa}:`, canco:canco(false), giay:giay(false), luuy:luuy(false), tom:tom(false), hoidap:hoidap(false), han:a => a.het || '',
  nguon:[['Cục Xuất nhập cảnh Nhật', ISA + 'applications/procedures/16-3.html']]});
})();
