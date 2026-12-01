/* Rút tiền lương hưu khi về nước hẳn: 脱退一時金 (chỉ hướng dẫn) */
(function(){
const NK = 'https://www.nenkin.go.jp/';
window.PROC = {
  id:'nenkin', short:'Rút tiền lương hưu', jpShort:'脱退一時金', kicker:'Về nước', title:'Rút tiền lương hưu khi về nước hẳn', jp:'脱退一時金の請求',
  intro:'Người nước ngoài đã đóng 国民年金 hoặc 厚生年金 từ 6 tháng, rời Nhật hẳn, có thể xin lại một phần tiền đã đóng.',
  formName:'giấy tờ', defaults:{months:'mid', kind:'kosei', back:'yes'}, forms:{},
  questions:[
    {id:'back', type:'choice', q:'Bạn rời Nhật hẳn (không quay lại làm việc, sinh sống)?', opts:[['yes','Có, về hẳn'],['no','Chưa, chỉ về thăm']], help:'Chỉ xin được sau khi đã mất tư cách tham gia lương hưu và rời Nhật. Về thăm rồi quay lại thì không xin.'},
    {id:'months', type:'choice', q:'Bạn đã đóng lương hưu ở Nhật bao lâu?', opts:[['lt6','Dưới 6 tháng'],['mid','Từ 6 tháng đến 5 năm'],['gt60','Trên 5 năm (61 tháng trở lên)'],['ten','Từ 10 năm trở lên']], help:'Xem trên ねんきん定期便 hoặc trang ねんきんネット. Thời gian đóng 国民年金 và 厚生年金 tính riêng từng loại.'},
    {id:'kind', type:'choice', q:'Bạn đóng loại nào?', opts:[['kosei','厚生年金 (qua công ty)'],['kokumin','国民年金 (tự đóng ở 区役所)'],['both','Cả hai']], help:'Đi làm công ty, lương có trừ 厚生年金保険料 là 厚生年金. Tự đóng theo phiếu của 日本年金機構 là 国民年金.'},
  ],
  calc:() => ({}),
  guide(a){
    if (a.back === 'no') return {stop:'Chỉ xin 脱退一時金 sau khi rời Nhật hẳn và mất tư cách tham gia lương hưu. Nếu sau này quay lại Nhật làm việc, thời gian đã đóng vẫn được cộng tiếp.'};
    if (a.months === 'lt6') return {stop:'Đóng dưới 6 tháng thì không được nhận 脱退一時金 (theo 日本年金機構).'};
    if (a.months === 'ten') return {stop:'Đã đủ 10 năm thì có quyền nhận lương hưu tuổi già (老齢年金), nên không xin 脱退一時金. Hỏi ねんきんダイヤル 0570-05-1165 về cách nhận lương hưu khi sống ở Việt Nam (Cần xác nhận số điện thoại cho người gọi từ nước ngoài).'};
    const K = a.kind !== 'kokumin';
    const head = {title:'Xin 脱退一時金 sau khi về nước', summary:`Theo câu trả lời: bạn về hẳn, đã đóng ${a.months === 'gt60' ? 'trên 5 năm' : 'từ 6 tháng đến 5 năm'}${K ? ', có 厚生年金 (bị trừ thuế 20.42%, xin hoàn được)' : ''}.`};
    const quad = [
      {k:'Nộp ở đâu', v:'日本年金機構 本部, gửi bưu điện hoặc nộp online (e-Gov)'},
      {k:'Hạn', v:'Trong 2 năm kể từ ngày rời Nhật', note:'Tính từ ngày sau ngày chuyển đi (転出) ghi ở 区役所.'},
      {k:'Số tiền', v: K ? '厚生年金: theo lương bình quân và số tháng' : '国民年金 đủ 60 tháng: 537,600円', note: K ? 'Bị trừ 20.42% thuế; xin hoàn được.' : 'Khi tháng đóng cuối trong khoảng 4/2026-3/2027.'},
      {k:'Lệ phí', v:'Không mất phí'},
    ];
    const notes = ['Số tháng tính tiền tối đa là 60 (5 năm), áp dụng khi có tháng đóng từ 4/2021 trở đi.',
      'Nhận 脱退一時金 rồi thì toàn bộ thời gian đóng trước đó bị xóa. Ai sẽ quay lại Nhật làm lâu dài nên cân nhắc.',
      'Hỏi: ねんきんダイヤル 0570-05-1165 (Cần xác nhận giờ nghe).'];
    if (a.months === 'gt60') notes.unshift('Bạn đóng trên 5 năm: tiền chỉ tính 60 tháng, nhưng mất hết toàn bộ số tháng đã đóng.');
    const steps = [
      {t:'Trước khi về: nộp 転出届 ở 区役所', d:'Báo chuyển đi nước ngoài. Đã nộp 転出届 thì không phải nộp giấy chứng minh đã rời Nhật.'},
      {t:'Chuẩn bị tài khoản nhận tiền', d:'Ngân hàng ở Việt Nam hoặc ở Nhật. Tài khoản ở Nhật phải đăng ký tên bằng katakana. ゆうちょ銀行 và một số ngân hàng chỉ có trên mạng không nhận được.'},
      ...(K ? [{t:'Trước khi về: chọn 納税管理人', d:'Người ở Nhật (bạn bè, người thân, hoặc 税理士) làm thủ tục hoàn thuế thay bạn. Nộp "納税管理人の届出書" ở 税務署.'}] : []),
      {t:'Sau khi rời Nhật: gửi hồ sơ', d:'Điền 脱退一時金請求書 (có bản tiếng Việt), gửi bưu điện tới 日本年金機構 hoặc nộp qua e-Gov.'},
      {t:'Nhận tiền và thông báo', d:'日本年金機構 gửi 脱退一時金支給決定通知書 và chuyển tiền. Giữ bản gốc thông báo.'},
      ...(K ? [{t:'Xin hoàn thuế 20.42%', d:'Gửi bản gốc thông báo cho 納税管理人. Người này nộp "退職所得の選択課税による還付のための申告書" ở 税務署 nơi bạn ở cuối cùng tại Nhật.'}] : []),
    ];
    const docs = [{t:'Hồ sơ gửi 日本年金機構', items:[
      {jp:'脱退一時金請求書', t:'Đơn xin rút tiền lương hưu', d:'Mẫu có bản tiếng Việt, tải ở trang 日本年金機構 hoặc lấy ở 年金事務所, 区役所.'},
      {jp:'パスポートの写し', t:'Bản sao hộ chiếu', d:'Trang có họ tên, ngày sinh, quốc tịch, chữ ký, tư cách lưu trú.'},
      {jp:'日本国内に住所を有しないことが確認できる書類', t:'Giấy chứng minh không còn ở Nhật', d:'Ví dụ 住民票の除票, trang hộ chiếu có dấu xuất cảnh. Không cần nếu đã nộp 転出届 (trừ một số trường hợp tham gia từ trước 7/2012).'},
      {jp:'口座を確認できる書類', t:'Giấy tờ tài khoản ngân hàng', d:'Tên ngân hàng, chi nhánh, địa chỉ chi nhánh, số tài khoản, tên chủ tài khoản đúng là bạn. Ví dụ giấy xác nhận của ngân hàng.'},
      {jp:'基礎年金番号通知書 / 年金手帳', t:'Giấy có số lương hưu (基礎年金番号)'},
      {jp:'委任状', t:'Giấy ủy quyền (nếu nhờ người khác nộp)'},
    ]}];
    if (K) docs.push({t:'Hoàn thuế (qua 納税管理人)', items:[
      {jp:'納税管理人の届出書', t:'Tờ khai chọn người làm thủ tục thuế thay', where:'税務署, nộp trước khi rời Nhật'},
      {jp:'退職所得の選択課税による還付のための申告書', t:'Tờ khai xin hoàn thuế', d:'Kèm bản gốc 脱退一時金支給決定通知書.', where:'税務署 nơi ở cuối cùng'},
    ]});
    return {head, quad, notes, steps, docs, warns:['Hạn 2 năm tính từ ngày rời Nhật. Quá hạn thì không xin được.']};
  },
  fields:[],
  emptyFill:'Thủ tục này hiện chỉ có phần hướng dẫn. Mẫu 脱退一時金請求書 bản tiếng Việt tải ở trang 日本年金機構 (link trong phần nguồn).',
  sources:[
    {t:'脱退一時金の制度 (日本年金機構)', u:NK + 'service/jukyu/seido/sonota-kyufu/dattai-ichiji/20150406.html'},
    {t:'脱退一時金を請求する方の手続き (日本年金機構, cập nhật 1/4/2025)', u:NK + 'service/jukyu/tetsuduki/sonota-kyufu/20140710.html'},
    {t:'Tờ hướng dẫn tiếng Việt cho người rời Nhật (日本年金機構)', u:NK + 'international/english/japanese-system/benefit/payment.files/I.pdf'},
    {t:'退職所得の選択課税 記載例 (国税庁)', u:'https://www.nta.go.jp/taxes/shiraberu/shinkoku/kisairei/pdf/taisyokusentaku.pdf'},
  ],
};
})();
