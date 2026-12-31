/* Phần dùng chung cho các thủ tục nộp ở Cục Xuất nhập cảnh: bảng tra, câu hỏi về người làm đơn, cách cắt ngày và tên.
   Nạp sau tt.js, trước các file tt-<thủ tục>.js. Lấy câu hỏi bằng window.TT.C.lay('ten', 'sinh', ...). */
(() => {
'use strict';
const {nm, hom} = window.TT, ISA = 'https://www.moj.go.jp/isa/';
const link = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`;
const TINH = {'ha noi':'ハノイ市','ho chi minh':'ホーチミン市','sai gon':'ホーチミン市','hai phong':'ハイフォン市','da nang':'ダナン市','can tho':'カントー市','hue':'フエ市','thua thien hue':'フエ市','ha tinh':'ハティン省','nghe an':'ゲアン省','thanh hoa':'タインホア省','quang binh':'クアンビン省','quang tri':'クアンチ省','quang nam':'クアンナム省','quang ngai':'クアンガイ省','binh dinh':'ビンディン省','phu yen':'フーイエン省','khanh hoa':'カインホア省','ninh thuan':'ニントゥアン省','binh thuan':'ビントゥアン省','gia lai':'ザライ省','kon tum':'コントゥム省','dak lak':'ダクラク省','dac lac':'ダクラク省','dak nong':'ダクノン省','lam dong':'ラムドン省','dong nai':'ドンナイ省','binh duong':'ビンズオン省','binh phuoc':'ビンフオック省','tay ninh':'タイニン省','ba ria vung tau':'バリア・ブンタウ省','vung tau':'バリア・ブンタウ省','long an':'ロンアン省','tien giang':'ティエンザン省','ben tre':'ベンチェ省','tra vinh':'チャーヴィン省','vinh long':'ヴィンロン省','dong thap':'ドンタップ省','an giang':'アンザン省','kien giang':'キエンザン省','hau giang':'ハウザン省','soc trang':'ソクチャン省','bac lieu':'バクリエウ省','ca mau':'カマウ省','nam dinh':'ナムディン省','thai binh':'タイビン省','ninh binh':'ニンビン省','ha nam':'ハナム省','hung yen':'フンイエン省','hai duong':'ハイズオン省','quang ninh':'クアンニン省','bac ninh':'バクニン省','bac giang':'バクザン省','vinh phuc':'ヴィンフック省','phu tho':'フート省','thai nguyen':'タイグエン省','hoa binh':'ホアビン省','son la':'ソンラ省','dien bien':'ディエンビエン省','lai chau':'ライチャウ省','lao cai':'ラオカイ省','yen bai':'イエンバイ省','ha giang':'ハザン省','tuyen quang':'トゥエンクアン省','cao bang':'カオバン省','bac kan':'バクカン省','lang son':'ランソン省'};
const tinh = t => TINH[nm(t).replace(/^(tinh|thanh pho|tp\.?)\s*/, '').replace(/[-,.]/g, ' ').replace(/\s+/g, ' ').trim()];
const coNhat = t => /[\u3040-\u30ff\u4e00-\u9fff]/.test(t);
const thangNam = t => { const s = String(t).normalize('NFKC'), m = s.match(/(\d{4})\D+(\d{1,2})/) || (s.match(/(\d{1,2})\D+(\d{4})/) || []).slice().reverse(), y = +(m[0] && m[0].length > 4 ? m[1] : m[0]), th = +(m[0] && m[0].length > 4 ? m[2] : m[1]); return y > 1950 && y < 2100 && th >= 1 && th <= 12 ? {v:`${y}/${String(th).padStart(2, '0')}`} : {loi:'ghi tháng/năm, ví dụ 07/2020.'}; };
const nhacNhat = v => coNhat(v) || /^[\x20-\x7e]+$/.test(v) ? '' : 'Phần này ghi thẳng lên đơn, nên dùng tiếng Nhật hoặc tiếng Anh. Bạn bấm Sửa để ghi lại nếu biết.';
const HAN = [['5年', '5 năm', /\b5\b/], ['3年', '3 năm', /\b3 nam|^3$/], ['1年', '1 năm', /\b1\b/], ['3月', '3 tháng', /\b3 thang/]];
const CK = [['co', 'Có', /^co|dung|roi/], ['khong', 'Không', /khong|chua/]];
const Q = [
  {id:'ten', chung:true, boqua:false, nhan:'Họ tên', kieu:'ten', hoi:'Họ tên của bạn như trên hộ chiếu?', vd:'Nguyễn Văn A', nhac:v => `Tôi sẽ ghi <b>${v}</b> vào mọi giấy có ô họ tên.`},
  {id:'sinh', chung:true, nhan:'Ngày sinh', kieu:'ngay', hoi:'Ngày sinh của bạn?', vd:'12/5/1998', xem:v => v >= hom() ? 'Ngày sinh phải trước hôm nay. Bạn xem lại nhé.' : ''},
  {id:'gt', chung:true, nhan:'Giới tính', hoi:'Giới tính ghi trên hộ chiếu?', chon:[['男', 'Nam', /^nam|trai/], ['女', 'Nữ', /^nu|gai/]]},
  {id:'qt', chung:true, nhan:'Quốc tịch', hoi:'Quốc tịch của bạn?', chon:[['ベトナム', 'Việt Nam', /viet/], ['中国', 'Trung Quốc', /trung quoc/], ['フィリピン', 'Philippines', /phil/], ['インドネシア', 'Indonesia', /indo/], ['ネパール', 'Nepal', /nepal/], ['ミャンマー', 'Myanmar', /myanmar/]], khac:true, nhac:nhacNhat},
  {id:'kethon', chung:true, nhan:'Hôn nhân', hoi:'Bạn đã kết hôn chưa?', chon:[['無', 'Chưa', /chua|doc than|khong/], ['有', 'Đã kết hôn', /roi|da |co/]]},
  {id:'que', chung:true, nhan:'Nơi ở tại Việt Nam', hoi:'Quê bạn ở tỉnh, thành nào?', vd:'Hà Tĩnh', nhac:v => tinh(v) ? `Trên đơn tôi ghi bằng chữ Nhật: <b>${tinh(v)}</b>.` : ''},
  {id:'dc', chung:true, nhan:'Địa chỉ ở Nhật', hoi:'Địa chỉ ở Nhật, như trên thẻ cư trú?', giup:'Chép đúng chữ Nhật trên thẻ, gồm cả số phòng.', vd:'東京都新宿区四谷1-6-1 101号', nhac:v => coNhat(v) ? '' : 'Địa chỉ này chưa có chữ Nhật. Đơn nộp ở Nhật nên ghi giống thẻ cư trú, bạn bấm Sửa để ghi lại nhé.'},
  {id:'dt', chung:true, nhan:'Điện thoại', kieu:'dt', hoi:'Số điện thoại di động ở Nhật?', vd:'090-1234-5678'},
  {id:'hc', chung:true, nhan:'Số hộ chiếu', kieu:'hochieu', hoi:'Số hộ chiếu?', vd:'C1234567'},
  {id:'hchan', chung:true, nhan:'Hạn hộ chiếu', kieu:'ngay', hoi:'Hộ chiếu hết hạn ngày nào?', vd:'30/8/2032', nhac:v => v < hom() ? 'Hộ chiếu đã hết hạn. Bạn nên làm hộ chiếu mới ở Đại sứ quán hoặc Tổng lãnh sự quán Việt Nam trước ngày nộp.' : ''},
  {id:'the', chung:true, nhan:'Số thẻ cư trú', kieu:'the', hoi:'Số thẻ cư trú (在留カード)?', giup:'12 ký tự ở góc trên bên phải mặt trước thẻ.', vd:'AB12345678CD'},
  {id:'thoihan', boqua:false, nhan:'Thời hạn visa hiện tại', hoi:'Thẻ cư trú hiện tại cấp cho mấy năm?', giup:'Dòng 在留期間. Thẻ mới có thể không in dòng này, khi đó xem bằng ứng dụng đọc thẻ của Cục. Không xem được thì chọn Không biết, đơn sẽ ghi 不明 như Cục hướng dẫn.', chon:HAN.concat([['不明', 'Không biết', /khong|chua ro/]])},
  {id:'cty', chung:true, nhan:'Tên công ty', hoi:'Tên công ty hoặc cơ sở bạn đang làm (chữ Nhật, như trong hợp đồng)?', vd:'社会福祉法人さくら会', nhac:nhacNhat},
  {id:'cn', chung:true, nhe:true, nhan:'Chi nhánh', hoi:'Chi nhánh hoặc văn phòng nơi bạn làm? Không có thì bấm Bỏ qua.', vd:'さくら苑'},
  {id:'ctydc', chung:true, nhan:'Địa chỉ nơi làm việc', hoi:'Địa chỉ nơi bạn làm việc chính?', vd:'東京都新宿区西新宿1-1-1'},
  {id:'ctydt', chung:true, nhan:'Điện thoại công ty', kieu:'dt', hoi:'Số điện thoại nơi làm việc?', vd:'03-1234-5678'},
  {id:'phat', nhan:'Từng bị xử phạt', hoi:'Bạn từng bị kết án hoặc phạt tiền hình sự chưa, ở Nhật hay nước khác?', giup:'Tính cả vi phạm giao thông bị xử phạt. Phải khai đúng sự thật.', chon:[['無', 'Chưa từng', /chua|khong/], ['有', 'Có', /^co|roi/]], boqua:false, xoa:['phatgi']},
  {id:'phatgi', khi:a => a.phat === '有', nhan:'Nội dung xử phạt', hoi:'Bạn ghi ngày tháng và nội dung bị phạt, tốt nhất bằng tiếng Nhật.', vd:'2024年3月 スピード違反 罰金', nhac:() => 'Trường hợp này bạn nên hỏi 行政書士 hoặc Trung tâm thông tin 0570-013904 trước ngày nộp.'},
  {id:'cogd', nhan:'Người thân ở Nhật', hoi:'Bạn có người thân ở Nhật, hoặc đang ở chung nhà với ai không?', giup:'Người thân gồm bố mẹ, vợ chồng, con, anh chị em, ông bà, cô dì chú bác. Người ở chung tính cả bạn cùng phòng.', chon:CK, xoa:['gd']},
  {id:'gd', khi:a => a.cogd === 'co', nhan:'Danh sách người thân', kieu:'bang', dong:'Người thứ', max:6, hoi:'Bạn điền từng người:', cot:[
    {id:'qh', ten:'Quan hệ với bạn', can:true, chon:[['夫', 'Chồng'], ['妻', 'Vợ'], ['子', 'Con'], ['父', 'Bố'], ['母', 'Mẹ'], ['兄', 'Anh trai'], ['姉', 'Chị gái'], ['弟', 'Em trai'], ['妹', 'Em gái'], ['祖父', 'Ông'], ['祖母', 'Bà'], ['叔父', 'Chú, bác, cậu'], ['叔母', 'Cô, dì'], ['同居人', 'Người ở chung']]},
    {id:'ten', ten:'Họ tên', can:true, vd:'Trần Thị B', doc:t => coNhat(t) ? {v:t} : window.TT.DOC.latin(t)}, {id:'sinh', ten:'Ngày sinh', vd:'3/4/1999', doc:window.TT.DOC.ngay}, {id:'qt', ten:'Quốc tịch', vd:'ベトナム', doc:t => ({v:/viet/.test(nm(t)) ? 'ベトナム' : /nhat/.test(nm(t)) ? '日本' : t})},
    {id:'chung', ten:'Ở chung nhà?', can:true, chon:[['有', 'Có'], ['無', 'Không']]}, {id:'lam', ten:'Nơi làm hoặc trường học', vd:'株式会社みどり'}, {id:'the', ten:'Số thẻ cư trú', vd:'AB12345678CD', doc:window.TT.DOC.the}]},
];
const lay = (...ids) => ids.map(id => { const q = Q.find(x => x.id === id); if (!q) throw new Error('Không có câu hỏi ' + id); return q; });
const cat = (v, a) => v ? v.split('-').map(Number) : ['', '', ''];
const ngay3 = (v, y, X) => { const d = cat(v); return X.map(([x, w], i) => ({x, w, y, t:d[i], a:'g'})); };
const ho = a => { const p = (a.ten || '').split(' '); return [p[0] || '', p.slice(1).join(' ')]; };
const que = a => a.que ? tinh(a.que) || window.TT.DOC.latin(a.que).v : '';
/* Tờ kèm theo khi bảng trên đơn hết dòng */
const toKem = (a, ten, lam) => (x, z, g) => {
  g.chu('別　紙', 270, 80, 17, 700); g.chu(`${ten}　氏名：${a.ten || ''}`, 57, 110, 10.5); let y = 140;
  lam((t, cot, ds) => { g.chu(t, 57, y, 12, 700); y += 8; [cot.map(c => c[0]), ...ds].forEach((r, i) => { let X = 57; r.forEach((v, j) => { const w = cot[j][1]; g.hop(X, y, w, 22); let s = 9.5; while (s > 6 && g.rong(v || '', s, i ? 500 : 600) > w - 10) s -= .5; g.chu(v || '', X + 5, y + 15, s, i ? 500 : 600); X += w; }); y += 22; }); y += 30; });
};
/* Lệ phí đổi và gia hạn visa, đơn nhận từ 1/10/2026 */
const PHI = '1 năm 33.000円, 3 năm 64.000円, 5 năm 75.000円. Loại 3 tháng 10.000円.';
const PHIOL = '1 năm 27.000円, 3 năm 56.000円, 5 năm 65.000円. Loại 3 tháng 10.000円. Cộng phí thanh toán 330円 hoặc 550円.';
window.TT.C = {ISA, link, tinh, coNhat, thangNam, nhacNhat, HAN, CK, lay, cat, ngay3, ho, que, toKem, PHI, PHIOL};
})();
