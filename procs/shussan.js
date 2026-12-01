/* Sinh con ở Nhật: 出生届, 在留資格取得, 児童手当, 出産育児一時金 (chỉ hướng dẫn) */
(function(){
const ISA = 'https://www.moj.go.jp/isa/';
window.PROC = {
  id:'shussan', short:'Sinh con ở Nhật', jpShort:'出生届・在留資格取得', kicker:'Sinh con', title:'Sinh con ở Nhật: các việc cần làm', jp:'出生届・在留資格取得許可申請・児童手当・出産育児一時金',
  intro:'Con sinh ở Nhật cần khai sinh ở 区役所 trong 14 ngày. Con không có quốc tịch Nhật thì xin tư cách lưu trú ở 入管 trong 30 ngày.',
  formName:'giấy tờ', defaults:{jp:'no', ins:'yes', stay:'yes'}, forms:{},
  questions:[
    {id:'jp', type:'choice', q:'Bố hoặc mẹ có quốc tịch Nhật không?', opts:[['no','Không, cả hai là người Việt'],['yes','Có']], help:'Bố hoặc mẹ là người Nhật thì con có quốc tịch Nhật, không cần xin tư cách lưu trú.'},
    {id:'stay', type:'choice', q:'Con ở lại Nhật quá 60 ngày sau khi sinh?', show:a => a.jp === 'no', opts:[['yes','Có'],['no','Không, về Việt Nam trong 60 ngày']], help:'Con rời Nhật trong 60 ngày (không xin tái nhập cảnh) thì không cần xin tư cách lưu trú.'},
    {id:'ins', type:'choice', q:'Mẹ có bảo hiểm y tế ở Nhật (健康保険 hoặc 国民健康保険)?', opts:[['yes','Có'],['no','Không']]},
  ],
  calc:() => ({}),
  guide(a){
    const needVisa = a.jp === 'no' && a.stay !== 'no';
    const head = {title:'Việc cần làm sau khi sinh con', summary:`Khai sinh trong 14 ngày${needVisa ? ', xin tư cách lưu trú cho con trong 30 ngày' : ''}, đăng ký trợ cấp nuôi con${a.ins === 'yes' ? ', nhận tiền hỗ trợ sinh con 50万円' : ''}.`};
    const quad = [
      {k:'Khai sinh', v:'14 ngày (tính cả ngày sinh)', note:'区役所・市役所 nơi sinh hoặc nơi ở.'},
      {k:'Tư cách lưu trú', v: needVisa ? '30 ngày kể từ ngày sinh' : 'Không cần', note: needVisa ? '入管 nơi bạn ở.' : ''},
      {k:'児童手当', v:'Nộp đơn ở 区役所 ngay sau khi khai sinh', note:'Nộp muộn có thể mất tiền những tháng trước (Cần xác nhận hạn).'},
      {k:'出産育児一時金', v: a.ins === 'yes' ? '50万円 mỗi con' : 'Cần có bảo hiểm y tế', note:'Thường bệnh viện nhận thẳng (直接支払制度).'},
    ];
    const steps = [
      {t:'Nộp 出生届 ở 区役所 trong 14 ngày', d:'Bác sĩ ghi phần 出生証明書 trên cùng tờ. Mang theo 母子健康手帳. Xin luôn 出生届受理証明書 hoặc 出生届記載事項証明書 để nộp 入管.'},
      ...(needVisa ? [{t:'Xin tư cách lưu trú cho con trong 30 ngày', d:'在留資格取得許可申請 ở 入管 nơi bạn ở. Đã có 住民票 của con thì không phải báo địa chỉ lại sau khi được cấp.'}] : []),
      {t:'Đăng ký bảo hiểm y tế cho con', d:'Thêm con vào bảo hiểm công ty (người phụ thuộc) hoặc 国民健康保険 ở 区役所.'},
      {t:'Nộp đơn 児童手当', d:'Ở 区役所 nơi ở. Không giới hạn thu nhập (từ 10/2024). Nhận 2 tháng một lần.'},
      ...(a.ins === 'yes' ? [{t:'出産育児一時金', d:'Bệnh viện có 直接支払制度 thì bạn chỉ trả phần vượt 50万円. Chi phí dưới 50万円 thì xin nhận phần chênh lệch từ bảo hiểm.'}] : []),
      {t:'Khai sinh, hộ chiếu cho con phía Việt Nam', d:'Làm ở Đại sứ quán hoặc Tổng lãnh sự quán Việt Nam tại Nhật. Giấy tờ và cách làm: Cần xác nhận với cơ quan đại diện Việt Nam.'},
    ];
    const docs = [{t:'Khai sinh (区役所)', items:[
      {jp:'出生届（出生証明書）', t:'Tờ khai sinh (bác sĩ ký phần chứng nhận)', where:'Bệnh viện / 区役所'},
      {jp:'母子健康手帳', t:'Sổ mẹ và bé'},
      {jp:'在留カード・パスポート', t:'Thẻ lưu trú, hộ chiếu của bố mẹ'},
    ]}];
    if (needVisa) docs.push({t:'Tư cách lưu trú cho con (入管)', items:[
      {jp:'在留資格取得許可申請書', t:'Đơn xin tư cách lưu trú', where:'Tải ở trang 入管'},
      {jp:'出生届受理証明書 / 出生届記載事項証明書', t:'Giấy chứng nhận đã khai sinh', where:'区役所'},
      {jp:'その他', t:'Giấy tờ khác theo tư cách của bố mẹ (ví dụ 住民票, giấy thu nhập)', warn:'Danh sách theo từng tư cách lưu trú: Cần xác nhận.'},
    ]});
    docs.push({t:'Trợ cấp', items:[
      {jp:'児童手当認定請求書', t:'Đơn xin trợ cấp nuôi con', where:'区役所', d:'Mỗi tháng: dưới 3 tuổi 15,000円; từ 3 tuổi đến hết cấp 3 10,000円; con thứ 3 trở đi 30,000円.'},
      {jp:'振込先口座', t:'Sổ ngân hàng của người nhận'},
    ]});
    return {head, quad, notes:['Không xin tư cách lưu trú trong 30 ngày (và con ở quá 60 ngày) thì con sẽ ở Nhật không có tư cách.', 'Hỏi 入管: 外国人在留総合インフォメーションセンター 0570-013904.'], steps, docs, warns:[]};
  },
  fields:[],
  emptyFill:'Thủ tục này hiện chỉ có phần hướng dẫn.',
  sources:[
    {t:'在留資格の取得（入管法第22条の2）(出入国在留管理庁)', u:ISA + 'applications/procedures/syutoku_00001.html'},
    {t:'在留資格取得許可申請 (出入国在留管理庁)', u:ISA + 'applications/procedures/16-10.html'},
    {t:'出産育児一時金等について (厚生労働省)', u:'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryouhoken/shussan/index.html'},
    {t:'子育て世帯の家計を応援 (こども家庭庁)', u:'https://www.cfa.go.jp/resources/strategy/kakei-oen'},
  ],
};
})();
