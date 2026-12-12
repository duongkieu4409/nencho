/* Danh mục giấy tờ hay gặp: file mẫu chính thức, mẫu có sẵn trong web, hướng dẫn điền có ảnh (trang thăm thân),
   cách lấy giấy và văn bản mẫu. Dùng để bổ sung cho hồ sơ dán từ Gemini khi Gemini thiếu link hoặc thiếu hướng dẫn. */
(function(){
'use strict';
const MOFA = 'https://www.mofa.go.jp/mofaj/ca/fna/page23_002812.html';
const LIST = [
  {id:'shohei', re:/招へい理由書|thư mời|lý do mời/i, j:'招へい理由書', file:'https://www.mofa.go.jp/mofaj/files/000472928.pdf', local:'forms/shohei.pdf', bome:'shohei', page:MOFA},
  {id:'hosho', re:/身元保証書|bảo lãnh nhân thân|giấy bảo lãnh|thư bảo lãnh/i, j:'身元保証書', file:'https://www.mofa.go.jp/mofaj/files/000472926.pdf', local:'forms/hosho.pdf', bome:'hosho', page:MOFA},
  {id:'taizai', re:/滞在予定表|lịch trình/i, j:'滞在予定表', file:'https://www.mofa.go.jp/mofaj/files/000472934.pdf', local:'forms/taizai.pdf', bome:'taizai', page:MOFA},
  {id:'meibo', re:/申請人名簿|danh sách người xin/i, j:'申請人名簿', file:'https://www.mofa.go.jp/mofaj/files/000472930.pdf', local:'forms/meibo.pdf', bome:'meibo', page:MOFA},
  {id:'shinsei', re:/査証申請書|đơn xin (cấp )?visa|tờ khai (xin )?visa|đơn xin cấp thị thực/i, j:'査証申請書', file:'https://www.mofa.go.jp/mofaj/files/000124525.pdf', local:'forms/shinsei.pdf', bome:'shinsei', page:MOFA},
  {id:'juminhyo', re:/住民票|phiếu cư trú|chứng nhận cư trú(?! tại Việt)/i, j:'住民票', page:'https://www.lg-waps.go.jp/',
    lay:['Xin ở 区役所 hoặc 市役所 nơi bạn đang ở. Mang 在留カード.', 'Hoặc in ở máy photo cửa hàng tiện lợi bằng thẻ My Number (コンビニ交付), khoảng 200–300 yên.', 'Chọn loại ghi cả gia đình (世帯全員), có ghi quan hệ (続柄). Không cần ghi số My Number.', 'Phải là giấy cấp trong vòng 3 tháng.']},
  {id:'kazei', re:/課税証明書|納税証明書|課税|納税|chứng nhận (nộp )?thuế|thu nhập/i, j:'課税（所得）証明書・納税証明書', page:'https://www.lg-waps.go.jp/',
    lay:['Xin ở quầy thuế (市民税課) của 区役所 hoặc 市役所 nơi bạn ở ngày 1/1 của năm cần xin.', 'Hoặc in ở cửa hàng tiện lợi bằng thẻ My Number (コンビニ交付).', 'Lấy bản mới nhất, có ghi tổng thu nhập năm (総所得).']},
  {id:'zaishoku', nolink:1, re:/在職証明書|xác nhận (đang )?làm việc|chứng nhận (đang )?làm việc/i, j:'在職証明書',
    lay:['Nhờ phòng nhân sự (人事部) hoặc cấp trên ở công ty cấp, có đóng dấu công ty.', 'Công ty không có mẫu thì dùng văn bản mẫu bên dưới, nhờ công ty in ra và đóng dấu.', 'Tự kinh doanh thì thay bằng 確定申告書控え hoặc giấy đăng ký kinh doanh.'],
    vb:'在職証明書\n\n氏名：{moi_ten}\n生年月日：{moi_ngay_sinh}\n住所：{moi_dia_chi_nhat}\n\n上記の者は、当社に在籍していることを証明します。\n\n入社年月日：〇〇年〇〇月〇〇日\n所属・職種：〇〇\n雇用形態：正社員\n\n令和〇年〇月〇日\n\n会社名：{moi_cong_ty}\n所在地：〇〇\n代表者：〇〇　　印'},
  {id:'zairyu', nolink:1, re:/在留カード|thẻ (cư trú|ngoại kiều|lưu trú)/i, j:'在留カード（写し）', lay:['Photo 2 mặt thẻ 在留カード còn hạn của bạn (và vợ hoặc chồng nếu hồ sơ cần).', 'Photo trên giấy A4, chữ rõ, không cắt mép.']},
  {id:'passport', nolink:1, re:/パスポート|hộ chiếu/i, j:'旅券（パスポート）', lay:['Hộ chiếu còn hạn, còn trang trống.', 'Bản sao: photo trang có ảnh và trang có dấu nhập cảnh gần nhất.']},
  {id:'boshi', nolink:1, re:/母子手帳|母子健康手帳|sổ mẹ con|sổ mẹ và bé/i, j:'母子健康手帳（写し）', lay:['Photo trang có tên mẹ và ngày dự sinh (hoặc trang ghi ngày sinh của bé).']},
  {id:'anh', nolink:1, re:/ảnh thẻ|写真|ảnh 4[.,]5/i, j:'写真', lay:['Ảnh 4,5 x 3,5 cm, nền trắng, chụp trong 6 tháng, không đeo kính, không đội mũ.', 'Dán vào ô ảnh trên 査証申請書.']},
  {id:'anhgd', nolink:1, re:/ảnh (chụp )?(chung )?(cả )?gia đình|ảnh chụp chung|家族写真|スナップ写真/i, j:'家族写真',
    lay:['Chọn 2–3 ảnh chụp chung người mời và người được mời (càng nhiều dịp khác nhau càng tốt).', 'In ra hoặc dán lên giấy A4. Dưới mỗi ảnh ghi ngày chụp, nơi chụp và tên từng người trong ảnh.']},
  {id:'khaisinh', re:/khai sinh|出生証明|出生/i, j:'出生証明書', page:'https://dichvucong.gov.vn/',
    lay:['Xin bản trích lục khai sinh ở UBND xã, phường nơi đã đăng ký khai sinh, hoặc nộp trực tuyến trên Cổng dịch vụ công quốc gia.', 'Nếu nộp cho phía Nhật thì cần bản dịch tiếng Nhật, ghi tên người dịch.']},
  {id:'kethon', re:/kết hôn|婚姻/i, j:'結婚証明書', page:'https://dichvucong.gov.vn/',
    lay:['Bản sao giấy chứng nhận kết hôn, xin ở UBND xã, phường nơi đã đăng ký kết hôn (trích lục kết hôn).', 'Đã đăng ký ở Nhật thì dùng 婚姻届受理証明書 xin ở 区役所.']},
  {id:'quanhe', re:/quan hệ|親族関係|続柄/i, j:'親族関係を証明する書類', page:'https://dichvucong.gov.vn/',
    lay:['Giấy chứng minh quan hệ giữa người mời và người được mời: giấy khai sinh của bạn (có tên bố mẹ), giấy kết hôn nếu là bố mẹ vợ hoặc chồng.', 'Xin trích lục ở UBND xã, phường, hoặc trên Cổng dịch vụ công.']},
  {id:'cutru', re:/xác nhận (thông tin )?(về )?cư trú|CT07|hộ khẩu|cư trú tại Việt/i, j:'居住証明（CT07）', page:'https://dichvucong.bocongan.gov.vn/',
    lay:['Xin giấy xác nhận thông tin về cư trú (mẫu CT07) ở công an xã, phường, hoặc trên Cổng dịch vụ công Bộ Công an hay ứng dụng VNeID.']},
];
const find = (name, jp) => { const s = String(name || '') + ' ' + String(jp || ''); return LIST.find(k => k.re.test(s)) || null; };
window.HGiay = {LIST, find};
})();
