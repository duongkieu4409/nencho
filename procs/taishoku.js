/* Nghỉ việc / giữa hai công ty: bảo hiểm y tế và lương hưu (chỉ hướng dẫn) */
(function(){
window.PROC = {
  id:'taishoku', short:'Bảo hiểm khi nghỉ việc', jpShort:'国民健康保険・国民年金', kicker:'Nghỉ việc', title:'Nghỉ việc: chuyển bảo hiểm y tế và lương hưu', jp:'退職後の健康保険・年金の切り替え',
  intro:'Nghỉ việc là mất bảo hiểm của công ty từ ngày hôm sau. Nếu chưa vào công ty mới ngay, phải tự đăng ký bảo hiểm y tế và lương hưu.',
  formName:'giấy tờ', defaults:{next:'gap', fam:'no'}, forms:{},
  questions:[
    {id:'next', type:'choice', q:'Bạn vào công ty mới khi nào?', opts:[['now','Ngày hôm sau (không có ngày nghỉ)'],['gap','Có khoảng nghỉ / chưa có việc']], help:'Vào công ty mới ngay ngày hôm sau thì công ty mới làm bảo hiểm cho bạn, không phải đến 区役所.'},
    {id:'fam', type:'choice', q:'Vợ/chồng bạn có bảo hiểm của công ty (健康保険) không?', show:a => a.next === 'gap', opts:[['no','Không'],['yes','Có']], help:'Nếu thu nhập của bạn thấp, có thể vào làm người phụ thuộc (被扶養者) trong bảo hiểm của vợ/chồng.'},
  ],
  calc:() => ({}),
  guide(a){
    if (a.next === 'now') return {head:{title:'Công ty mới làm bảo hiểm cho bạn', summary:'Không có ngày trống giữa hai công ty: không phải tự đăng ký 国保, 国民年金.'},
      quad:[{k:'Việc của bạn', v:'Nộp số My Number, số lương hưu cho công ty mới'}, {k:'Thẻ cũ', v:'Trả lại công ty cũ'}, {k:'Visa', v:'Báo 入管 trong 14 ngày'}, {k:'Lệ phí', v:'Không'}],
      notes:['Người có visa làm việc chuyển công ty phải tự báo 入管 trong 14 ngày (所属機関に関する届出).'],
      steps:[{t:'Trả thẻ bảo hiểm cũ', d:'Cho công ty cũ.'}, {t:'Đưa thông tin cho công ty mới', d:'Số My Number, 基礎年金番号.'}, {t:'Báo 入管', d:'Xem thủ tục "Chuyển cơ sở làm việc".'}], docs:[], warns:[]};
    const head = {title:'Đăng ký bảo hiểm y tế và lương hưu trong 14 ngày', summary:'Từ ngày sau ngày nghỉ việc, bạn không còn bảo hiểm công ty. Chọn 1 trong các cách bên dưới.'};
    const quad = [
      {k:'Nộp ở đâu', v:'区役所・市役所 (国保, 国民年金)'},
      {k:'Hạn', v:'14 ngày từ ngày sau ngày nghỉ', note:'任意継続: 20 ngày.'},
      {k:'Mang theo', v:'Giấy mất tư cách bảo hiểm (資格喪失証明書), 在留カード, My Number'},
      {k:'Phí', v:'Bảo hiểm tính theo thu nhập năm trước', note:'Không đóng nổi: xin miễn/giảm.'},
    ];
    const notes = [
      'Bảo hiểm y tế có 3 cách: (1) 国民健康保険 ở 区役所, trong 14 ngày. (2) 任意継続: giữ bảo hiểm công ty cũ tối đa 2 năm, nộp trong 20 ngày, cần đã tham gia liên tục từ 2 tháng; phí khoảng gấp đôi lúc đi làm (có mức trần). (3) Làm người phụ thuộc trong bảo hiểm của vợ/chồng.',
      'Lương hưu: đăng ký 国民年金 (第1号) ở 区役所 trong 14 ngày. Nếu làm người phụ thuộc của vợ/chồng có 厚生年金 thì là 第3号, công ty vợ/chồng làm thủ tục.',
      'Không đủ tiền đóng 国民年金: xin miễn (免除) hoặc hoãn (納付猶予) ở 区役所. Người nghỉ việc có diện miễn đặc biệt; điều kiện: Cần xác nhận.',
      'Người có visa làm việc: báo 入管 trong 14 ngày khi nghỉ việc. Không làm việc theo tư cách quá 3 tháng (không có lý do chính đáng) có thể bị hủy tư cách lưu trú.',
    ];
    const steps = [
      {t:'Nhận giấy tờ từ công ty cũ', d:'健康保険資格喪失証明書 (giấy mất tư cách bảo hiểm), 離職票 (nếu xin trợ cấp thất nghiệp), 源泉徴収票.'},
      {t:'Chọn cách bảo hiểm y tế', d: a.fam === 'yes' ? 'Hỏi công ty vợ/chồng xem bạn có vào được người phụ thuộc không. Không được thì chọn 国保 hoặc 任意継続.' : 'So sánh phí 国保 (hỏi 区役所) và 任意継続 (hỏi 協会けんぽ hoặc quỹ bảo hiểm cũ).'},
      {t:'Đăng ký ở 区役所 trong 14 ngày', d:'国民健康保険 và 国民年金. Có thể làm cùng lúc.'},
      {t:'Báo 入管', d:'Xem thủ tục "Chuyển cơ sở làm việc".'},
    ];
    const docs = [{t:'Mang tới 区役所', items:[
      {jp:'健康保険資格喪失証明書', t:'Giấy chứng nhận đã mất bảo hiểm công ty', where:'Công ty cũ'},
      {jp:'在留カード', t:'Thẻ lưu trú'},
      {jp:'マイナンバーカード / 通知カード', t:'Giấy có số My Number'},
      {jp:'基礎年金番号通知書 / 年金手帳', t:'Giấy có số lương hưu'},
      {jp:'離職票 等', t:'Giấy nghỉ việc (khi xin miễn đóng 国民年金)', where:'Công ty cũ / ハローワーク'},
    ]}];
    return {head, quad, notes, steps, docs, warns:['Không đăng ký thì vẫn phải đóng phí từ ngày nghỉ việc khi đăng ký muộn (truy thu). Đi khám bệnh trong thời gian chưa có bảo hiểm phải trả 100% (có được hoàn lại sau không: Cần xác nhận).']};
  },
  fields:[],
  emptyFill:'Tờ đăng ký ở mỗi 区役所 có mẫu riêng, viết tại quầy. App chỉ có phần hướng dẫn.',
  sources:[
    {t:'退職後の年金・医療保険 (日本年金機構 パンフレット)', u:'https://www.nenkin.go.jp/service/pamphlet/seido-shikumi.files/taishoku.pdf'},
    {t:'任意継続 (協会けんぽ)', u:'https://www.kyoukaikenpo.or.jp/benefit/voluntary_continuation/index.html'},
    {t:'所属（契約）機関に関する届出 (出入国在留管理庁)', u:'https://www.moj.go.jp/isa/applications/procedures/nyuukokukanri10_00015.html'},
  ],
};
})();
