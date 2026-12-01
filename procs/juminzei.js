/* Thuế cư trú: 住民税 (chỉ hướng dẫn) */
(function(){
const SM = 'https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/individual-inhabitant-tax.html';
window.PROC = {
  id:'juminzei', short:'Thuế cư trú', jpShort:'住民税', kicker:'Thuế', title:'Thuế cư trú (住民税): đóng khi nào, về nước thì làm gì', jp:'個人住民税（特別徴収・普通徴収・納税管理人）',
  intro:'住民税 tính trên thu nhập năm trước, đóng cho 区・市 nơi bạn ở ngày 1/1. Năm đầu sang Nhật thường chưa phải đóng.',
  formName:'giấy tờ', defaults:{how:'company', leave:'no'}, forms:{},
  questions:[
    {id:'how', type:'choice', q:'Bạn đang đóng 住民税 theo cách nào?', opts:[['company','Công ty trừ vào lương (特別徴収)'],['self','Tự đóng theo phiếu gửi về nhà (普通徴収)'],['quit','Vừa nghỉ việc']], help:'Xem phiếu lương: có dòng 住民税 là công ty đang trừ. Tháng 6 nhận phong thư 納税通知書 từ 区役所 là tự đóng.'},
    {id:'leave', type:'choice', q:'Bạn sắp rời Nhật hẳn?', opts:[['no','Không'],['yes','Có']]},
  ],
  calc:() => ({}),
  guide(a){
    const head = {title: a.leave === 'yes' ? 'Về nước: đóng hết 住民税 hoặc chọn 納税管理人' : 'Thuế cư trú của bạn',
      summary:'住民税 năm nay tính trên thu nhập năm trước. Ai ở Nhật ngày 1/1 thì vẫn phải đóng cả năm đó, kể cả rời Nhật từ ngày 2/1.'};
    const quad = [
      {k:'Đóng cho ai', v:'区・市 nơi bạn ở ngày 1/1'},
      {k:'Cách đóng', v: a.how === 'company' ? 'Công ty trừ lương 12 lần (tháng 6 đến tháng 5 năm sau)' : '4 kỳ: cuối tháng 6, 8, 10 và tháng 1', note: a.how === 'company' ? '' : 'Kỳ hạn có thể khác tùy 区・市.'},
      {k:'Số tiền', v:'Ghi trên 税額決定通知書 (tháng 5-6)'},
      {k:'Hỏi', v:'Phòng thuế (住民税課) của 区役所'},
    ];
    const notes = [];
    if (a.how === 'quit') notes.push('Nghỉ việc mà còn 住民税 chưa trừ hết: chọn (1) tự đóng theo phiếu (普通徴収), (2) công ty mới trừ tiếp, hoặc (3) công ty cũ trừ một lần vào lương cuối. Nghỉ từ tháng 6 đến 12 thì cách (3) phải tự đề nghị.');
    if (a.leave === 'yes') notes.push('Trước khi rời Nhật: đóng hết số thuế còn lại, hoặc chọn một người ở Nhật làm 納税管理人 (người đóng thuế thay) và báo cho 区役所. Rời Nhật không làm mất nghĩa vụ đóng thuế.');
    notes.push('Thu nhập năm trước là 0 hoặc thấp thì có thể không phải đóng. Xin 課税証明書 (giấy chứng nhận thuế) ở 区役所 khi gia hạn visa.');
    const steps = a.leave === 'yes' ? [
      {t:'Hỏi 区役所 số thuế còn lại', d:'Cả năm hiện tại và năm sau (nếu bạn còn ở Nhật ngày 1/1).'},
      {t:'Đóng hết, hoặc chọn 納税管理人', d:'Nộp "納税管理人申告書" ở 区役所 (tên mẫu có thể khác tùy nơi; Cần xác nhận).'},
      {t:'Nộp 転出届', d:'Xem thủ tục "Chuyển nhà".'},
    ] : [
      {t:'Tháng 5-6: xem 税額決定通知書', d: a.how === 'company' ? 'Công ty phát cho bạn.' : 'Gửi về nhà kèm phiếu nộp tiền.'},
      {t:'Đóng thuế', d: a.how === 'company' ? 'Công ty tự trừ, bạn không làm gì.' : 'Đóng ở ngân hàng, cửa hàng tiện lợi hoặc chuyển khoản tự động, đúng kỳ hạn.'},
    ];
    return {head, quad, notes, steps, docs:[{t:'Giấy tờ liên quan', items:[
      {jp:'税額決定通知書 / 納税通知書', t:'Thông báo số thuế cư trú', where: a.how === 'company' ? 'Công ty' : 'Gửi về nhà'},
      {jp:'課税証明書・納税証明書', t:'Giấy chứng nhận thuế (dùng khi gia hạn visa)', where:'区役所・市役所'},
      ...(a.leave === 'yes' ? [{jp:'納税管理人申告書', t:'Tờ khai người đóng thuế thay', where:'区役所・市役所'}] : []),
    ]}], warns:['Không đóng 住民税 có thể ảnh hưởng khi gia hạn hoặc đổi visa (課税・納税証明書 là giấy phải nộp).']};
  },
  fields:[],
  emptyFill:'Thủ tục này chỉ có phần hướng dẫn.',
  sources:[{t:'外国人の方の個人住民税について (総務省)', u:SM}],
};
})();
