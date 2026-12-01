/* Chuyển nhà: 転入・転出・転居届 = 住居地の届出 (chỉ hướng dẫn) */
(function(){
const ISA = 'https://www.moj.go.jp/isa/';
window.PROC = {
  id:'hikkoshi', short:'Chuyển nhà', jpShort:'転入・転出・転居届', kicker:'Chuyển nhà', title:'Chuyển nhà: báo 区役所 trong 14 ngày', jp:'転入届・転出届・転居届（住居地の届出）',
  intro:'Người có 在留カード chuyển nhà phải báo 区役所・市役所 trong 14 ngày. Báo ở 区役所 kèm 在留カード là đã tính như báo 入管.',
  formName:'giấy tờ', defaults:{move:'other'}, forms:{},
  questions:[
    {id:'move', type:'choice', q:'Bạn chuyển đi đâu?', opts:[['same','Trong cùng quận/thành phố'],['other','Sang quận/thành phố khác'],['abroad','Về nước / ra nước ngoài']], help:'Cùng một 区 hoặc 市: nộp 転居届. Khác 区/市: nộp 転出届 ở nơi cũ và 転入届 ở nơi mới. Rời Nhật: nộp 転出届.'},
  ],
  calc:() => ({}),
  guide(a){
    const M = a.move;
    if (M === 'abroad') return {head:{title:'Rời Nhật: nộp 転出届 ở 区役所', summary:'Báo 区役所 ngày rời Nhật trước khi đi.'},
      quad:[{k:'Nộp ở đâu', v:'区役所・市役所 nơi đang ở'}, {k:'Hạn', v:'Trước khi rời Nhật', note:'Có thể nộp trước khoảng 14 ngày (Cần xác nhận với 区役所).'}, {k:'Mang theo', v:'在留カード, thẻ My Number'}, {k:'Lệ phí', v:'Không mất phí'}],
      notes:['Nộp 転出届 rồi thì khi xin 脱退一時金 (rút tiền lương hưu) không phải nộp giấy chứng minh đã rời Nhật.', 'Thuế cư trú (住民税) năm sau vẫn phải đóng nếu ngày 1/1 bạn còn ở Nhật: đóng hết trước khi đi hoặc chọn 納税管理人.'],
      steps:[{t:'Nộp 転出届', d:'Ghi ngày dự định rời Nhật.'}, {t:'Làm các việc liên quan', d:'Thôi 国民健康保険, 国民年金 (nếu có), đóng thuế cư trú, xem thủ tục "Rút tiền lương hưu".'}, {t:'Ở sân bay', d:'Rời Nhật hẳn (không xin tái nhập cảnh) thì nộp lại 在留カード ở cửa khẩu (Cần xác nhận).'}],
      docs:[{t:'Mang theo', items:[{jp:'在留カード', t:'Thẻ lưu trú'}, {jp:'マイナンバーカード', t:'Thẻ My Number (nếu có)'}, {jp:'国民健康保険証 等', t:'Thẻ bảo hiểm 国保 (nếu có) để làm thủ tục thôi'}]}], warns:[]};
    const head = M === 'same' ? {title:'Nộp 転居届 trong 14 ngày', summary:'Chuyển trong cùng quận/thành phố: chỉ cần 1 lần nộp ở 区役所.'} : {title:'Nộp 転出届 (nơi cũ) và 転入届 (nơi mới)', summary:'Chuyển sang quận/thành phố khác: báo ở cả hai nơi.'};
    const quad = [
      {k:'Nộp ở đâu', v: M === 'same' ? '区役所・市役所 nơi đang ở' : 'Nơi cũ: 転出届. Nơi mới: 転入届'},
      {k:'Hạn', v:'14 ngày kể từ ngày chuyển vào nhà mới', note:'Không báo có thể bị phạt đến 20万円 (入管法).'},
      {k:'Mang theo', v:'在留カード (bắt buộc), thẻ My Number'},
      {k:'Lệ phí', v:'Không mất phí'},
    ];
    const steps = M === 'same' ? [
      {t:'Nộp 転居届 ở 区役所', d:'Mang 在留カード. Nhân viên ghi địa chỉ mới vào mặt sau thẻ.'},
      {t:'Đổi địa chỉ thẻ My Number', d:'Làm cùng lúc ở 区役所.'},
      {t:'Báo nơi khác', d:'Công ty, ngân hàng, điện thoại, bưu điện (chuyển tiếp thư).'},
    ] : [
      {t:'Nộp 転出届 ở 区役所 nơi cũ', d:'Trước khi chuyển. Nhận 転出証明書 (người có thẻ My Number có thể không cần giấy này; Cần xác nhận với 区役所).'},
      {t:'Nộp 転入届 ở 区役所 nơi mới', d:'Trong 14 ngày sau khi chuyển vào. Mang 在留カード, 転出証明書, thẻ My Number.'},
      {t:'Làm lại các thủ tục ở nơi mới', d:'国民健康保険, 国民年金, 児童手当 (nếu có con) phải đăng ký lại ở nơi mới.'},
      {t:'Báo nơi khác', d:'Công ty, ngân hàng, điện thoại, bưu điện.'},
    ];
    const items = [{jp:'在留カード', t:'Thẻ lưu trú', d:'Bắt buộc. Nộp ở 区役所 kèm thẻ là đã tính như báo 入管, không phải đi 入管.'}, {jp:'マイナンバーカード', t:'Thẻ My Number (nếu có)'}];
    if (M !== 'same') items.push({jp:'転出証明書', t:'Giấy chứng nhận chuyển đi', where:'区役所 nơi cũ'});
    items.push({jp:'国民健康保険証 等', t:'Thẻ bảo hiểm 国保 (nếu có)', d:'Để làm thủ tục ở nơi mới.'});
    return {head, quad, notes:['入管 không nhận báo địa chỉ; phải báo ở 区役所・市役所.', 'Chuyển trong cùng 区 cũng phải báo.'], steps, docs:[{t:'Mang theo', items}], warns:[]};
  },
  fields:[],
  emptyFill:'Tờ khai chuyển nhà mỗi 区役所 có mẫu riêng, viết tại quầy. App chỉ có phần hướng dẫn.',
  sources:[
    {t:'住居地の変更届出（中長期在留者）(出入国在留管理庁)', u:ISA + 'applications/procedures/nyuukokukanri10_00023.html'},
    {t:'外国人住民に係る住基台帳制度: 転入・転出 (総務省)', u:'https://www.soumu.go.jp/main_sosiki/jichi_gyousei/c-gyousei/zairyu/move-in_move-out.html'},
  ],
};
})();
