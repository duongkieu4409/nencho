/* Báo Cục Xuất nhập cảnh khi nghỉ việc, chuyển việc (所属（契約）機関に関する届出) cho tab Thủ Tục Ở Nhật.
   Nguồn, xem ngày 01/01/2027:
   https://www.moj.go.jp/isa/applications/procedures/nyuukokukanri10_00015.html (ai phải báo, hạn, cách nộp, mẫu 1の4, 1の5, 1の7)
   https://www.moj.go.jp/isa/applications/procedures/shozokunikansuru_00001.html (hỏi đáp, phần B)
   https://www.moj.go.jp/isa/content/001361043.pdf (cách ghi từng ô), https://www.moj.go.jp/isa/content/930003482.pdf (bản ghi thử 1の7)
   https://www.moj.go.jp/isa/content/001406450.pdf (báo công ty nào, ※4: 特定技能 và 高度専門職1号 đổi việc phải xin đổi visa) */
(() => {
'use strict';
const {DOC, ngayVN, hom, them} = window.TT, {ISA, link, lay, nhacNhat, ngay3} = window.TT.C, D = 'forms/isa/', KT = '2027-01-01', K = 1 / 1.6;
const P = ISA + 'applications/procedures/', TRANG = P + 'nyuukokukanri10_00015.html', HD = P + 'shozokunikansuru_00001.html', NET = 'https://www.rasens-immi.moj.go.jp/rasens-u/', MST = 'https://www.houjin-bangou.nta.go.jp/';
const GUI = ['〒160-0004', '東京都新宿区四谷1丁目6番1号 四谷タワー14階', '東京出入国在留管理局 在留調査部門 届出受付担当'];

/* Mã số pháp nhân: 13 số, số đầu là số kiểm tra (国税庁) */
DOC.phapnhan = t => { const v = String(t).normalize('NFKC').replace(/[\s\-]/g, ''); if (!/^\d{13}$/.test(v)) return {loi:'Mã này gồm đúng 13 chữ số. Không có thì bấm Bỏ qua.'};
  const s = [...v.slice(1)].reverse().reduce((n, c, i) => n + c * (i % 2 ? 2 : 1), 0); return 9 - s % 9 === +v[0] ? {v} : {loi:'Mã này sai ở chữ số nào đó. Bạn xem lại trên trang của Cục Thuế nhé.'}; };
const cong = (v, n) => { const [y, m, d] = v.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };

/* ---------- Trường hợp ---------- */
const PHAIDOI = a => /^特定技能|^高度専門職１号/.test(a.cv_visa || '');
const COCU = a => ['ca', 'nghi'].includes(a.cv_viec), COMOI = a => !!a.cv_viec && a.cv_viec !== 'nghi' && !PHAIDOI(a), DOICU = a => !!a.cv_viec;
const MAU = a => !COMOI(a) ? '4' : a.cv_viec === 'ca' ? '7' : '5';
const mocs = a => [COCU(a) && a.cu_ngay, COMOI(a) && a.moi_ngay].filter(Boolean).sort(), han = a => mocs(a)[0] ? cong(mocs(a)[0], 13) : '';
const CHUATOI = v => v > hom() ? 'Ngày này chưa tới. Cục không nhận đơn báo trước, bạn đợi tới ngày đó rồi báo.' : '';
const QUAHAN = v => cong(v, 13) < hom() ? 'Đã quá 14 ngày. Cục ghi rõ là báo muộn vẫn phải báo, bạn nộp càng sớm càng tốt.' : '';

/* ---------- Câu hỏi ---------- */
const BUU = {kieu:'buudien', vd:'160-0004'};
const cty = (p, ai, khi) => [
  {id:p + '_ten', khi, nhan:'Tên ' + ai, hoi:`Tên ${ai}, viết chữ Nhật như trong hợp đồng?`, giup:'Ghi tên trụ sở chính, không ghi chi nhánh. Làm qua công ty phái cử thì ghi công ty phái cử (派遣会社). Chủ là cá nhân kinh doanh thì ghi cả họ tên chủ.', vd:p === 'cu' ? '株式会社みどり' : '株式会社さくら', nhac:nhacNhat},
  {id:p + '_dn', khi, kieu:'phapnhan', nhan:`Mã số pháp nhân ${ai}`, hoi:`Mã số pháp nhân 13 số của ${ai} (法人番号)?`, giup:`Tra theo tên ở ${link(MST, 'trang của Cục Thuế')}. Chủ là cá nhân thì không có mã này, bạn bấm Bỏ qua.`, vd:'7000012030004'},
  {id:p + '_zip', khi, ...BUU, nhan:`Mã bưu điện ${ai}`, hoi:`Mã bưu điện của ${ai}?`},
  {id:p + '_dc', khi, nhan:`Địa chỉ ${ai}`, hoi:`Địa chỉ trụ sở chính của ${ai}?`, giup:'Trang tra mã số pháp nhân của Cục Thuế có ghi sẵn địa chỉ trụ sở.', vd:'東京都港区芝1-2-3', nhac:nhacNhat},
  {id:p + '_dt', khi, kieu:'dt', nhan:`Điện thoại ${ai}`, hoi:`Số điện thoại của ${ai}?`, vd:'03-1234-5678'}];
const hoi = [
  {id:'cv_visa', boqua:false, nhan:'Visa của bạn', hoi:'Bạn đang có visa gì?', giup:'Dòng 在留資格 trên thẻ cư trú.', chon:[['技術・人文知識・国際業務', 'Kỹ sư, nhân văn (技人国)', /ky su|nhan van|gijin|技人国|van phong/], ['介護', 'Điều dưỡng (介護)', /dieu duong|kaigo|介護/], ['特定技能１号', 'Đặc định 1 (特定技能1号)', /(dac dinh|tokutei).*1|1号/], ['特定技能２号', 'Đặc định 2 (特定技能2号)', /(dac dinh|tokutei).*2|2号/], ['技能', 'Tay nghề, đầu bếp (技能)', /tay nghe|dau bep/], ['研究', 'Nghiên cứu (研究)', /nghien cuu/], ['興行', 'Biểu diễn (興行)', /bieu dien/],
    ['高度専門職１号（イ）', 'Trình độ cao 1号（イ）', /1.*イ/], ['高度専門職１号（ロ）', 'Trình độ cao 1号（ロ）', /1.*ロ/], ['高度専門職２号', 'Trình độ cao 2号', /trinh do cao.*2/], ['khac', 'Loại khác', /khac|gia dinh|vinh tru|du hoc|thuc tap/]]},
  {id:'cv_viec', boqua:false, nhan:'Chuyện cần báo', hoi:'Bạn cần báo chuyện gì?', giup:'Chỉ đổi chi nhánh, đổi nơi phái cử mà vẫn cùng công ty ký hợp đồng thì không phải báo.', chon:[['ca', 'Đã nghỉ chỗ cũ và đã ký với chỗ mới', /^(?!.*bao).*(chuyen|ca hai|cho moi)/], ['nghi', 'Đã nghỉ, chưa có chỗ mới', /^(?!.*(bao|moi)).*nghi|chua co/], ['moi', 'Đã báo nghỉ rồi, giờ báo chỗ mới', /da bao|bao cho moi/], ['hai', 'Vẫn làm chỗ cũ, làm thêm lâu dài ở công ty thứ hai', /thu hai|lam them/]], xoa:['cv_doi']},
  {id:'cv_doi', khi:a => !!a.cv_viec && a.cv_viec !== 'nghi', boqua:false, nhan:'Đổi visa', hoi:'Lần này bạn đã được cấp phép đổi visa (在留資格変更許可) để vào công ty mới chưa?', giup:'Là thủ tục đổi visa và nhận thẻ mới. Gia hạn visa thì không tính, bạn chọn Chưa.', chon:[['co', 'Đã được cấp phép đổi visa', /^(da|roi|co)\b/], ['khong', 'Chưa, hoặc chỉ gia hạn', /chua|khong|gia han/]]},
  ...lay('ten', 'sinh', 'gt', 'qt'), {id:'zip', chung:true, ...BUU, nhan:'Mã bưu điện', hoi:'Mã bưu điện nhà bạn ở Nhật?'}, ...lay('dc', 'the'), {...lay('dt')[0], giup:'Cục có thể gọi để xác nhận nên phải ghi số đang dùng.'},
  {id:'cu_ngay', khi:COCU, boqua:false, kieu:'ngay', nhan:'Ngày nghỉ việc', hoi:'Ngày nghỉ việc ở công ty cũ?', giup:'Là ngày hợp đồng kết thúc (退職日), xem trên 退職証明書 hoặc 離職票.', vd:'31/12/2026', xem:CHUATOI, nhac:QUAHAN},
  ...cty('cu', 'công ty cũ', DOICU),
  {id:'moi_ngay', khi:COMOI, boqua:false, kieu:'ngay', nhan:'Ngày ký với công ty mới', hoi:'Ngày ký hợp đồng với công ty mới?', giup:'Hướng dẫn ghi đơn của Cục là ngày ký hợp đồng (契約を締結した日), xem trong 雇用契約書.', vd:'1/1/2027', xem:CHUATOI, nhac:QUAHAN},
  ...cty('moi', 'công ty mới', COMOI),
  {id:'moi_viec', khi:COMOI, nhan:'Công việc mới', hoi:'Ở công ty mới bạn làm việc gì?', giup:'Ghi bằng tiếng Nhật hoặc tiếng Anh. Ghi tên nghề cũng được.', chon:[['介護業務', 'Điều dưỡng (介護業務)', /dieu duong|kaigo/], ['通訳・翻訳', 'Phiên dịch (通訳・翻訳)', /dich/], ['システムエンジニア', 'Kỹ sư phần mềm (システムエンジニア)', /phan mem|lap trinh|it\b/], ['機械設計', 'Thiết kế cơ khí (機械設計)', /co khi|thiet ke/], ['施工管理', 'Quản lý thi công (施工管理)', /thi cong|xay dung/], ['調理師', 'Đầu bếp (調理師)', /dau bep|nau/]], khac:true, nhac:nhacNhat},
  {id:'cv_nop', boqua:false, nhan:'Cách nộp', hoi:'Bạn muốn nộp bằng cách nào?', giup:'Cục ghi nộp qua mạng là tiện nhất. Lần đầu phải đăng ký tài khoản.', chon:[['mang', 'Qua mạng', /mang|online|net/], ['thu', 'Gửi bưu điện', /buu dien|gui|thu/], ['quay', 'Mang tới Cục', /cuc|quay|truc tiep/]]},
];

/* ---------- Tờ khai: toạ độ đo trên ảnh rộng 952px, y là đường kẻ ---------- */
const nam = v => v === '男' ? '男（Male）' : v === '女' ? '女（Female）' : '';
/* H: [y tên, y ngày sinh, y địa chỉ, y số thẻ, y visa], the: [x ô đầu, bề rộng ô] */
const M = {
  7:{t:[250, 400], g:[722, 117], n:[[204, 90], [326, 62], [426, 58]], q:[652, 210], X:202, c:47.25, y:[199, 245, 286, 329, 376], m:[700, 190, 1083]},
  4:{t:[257, 414], g:[745, 121], n:[[210, 94], [334, 68], [438, 62]], q:[672, 218], X:208, c:48.75, y:[229, 281, 339, 392, 454], m:[697, 193, 988]},
  5:{t:[257, 414], g:[745, 145], n:[[210, 94], [334, 68], [438, 62]], q:[672, 218], X:208, c:48.75, y:[222, 269, 314, 358, 412], m:[697, 193, 1044]}};
/* địa chỉ công ty: mã bưu điện cạnh dấu 〒, số điện thoại trong ngoặc, địa chỉ trên đường kẻ */
const noi = (z, d, p, X, y, x, w, tx, len = 20) => [{x:X, w:160, y:y - len, t:z, s:9}, {x:tx, w:868 - tx, y:y - len, t:p, s:9, a:'g'}, {x, w, y, t:d}];
const don = a => { const m = MAU(a), F = M[m], [y1, y2, y3, y4, y5] = F.y, hai = a.cv_viec === 'hai', cu = a.cu_ten ? a.cu_ten + (hai ? '（二重契約）' : '') : '';
  const o = [{x:F.t[0], w:F.t[1], y:y1, t:a.ten, a:'g', s:12}, {x:F.g[0], w:F.g[1], y:y1, t:nam(a.gt), a:'g'}, ...ngay3(a.sinh, y2, F.n), {x:F.q[0], w:F.q[1], y:y2, t:a.qt, a:'g'},
    {x:F.X + 20, w:160, y:y3 - 20, t:a.zip, s:9}, {x:F.X + 20, w:F.X === 202 ? 635 : 660, y:y3, t:a.dc}, ...[...(a.the || '')].map((c, i) => ({x:F.X + F.c * i, w:F.c, y:y4 - 2, t:c, a:'g', s:12})), {x:F.X + 20, w:610, y:y5, t:a.cv_visa}, {x:F.m[0], w:F.m[1], y:F.m[2], t:a.dt, a:'g'}];
  if (m === '4') o.push(...ngay3(a.cu_ngay, 616, [[284, 92], [407, 68], [511, 62]]), {x:746, w:144, y:616, t:a.cu_dn, a:'g', s:9.5}, {x:284, w:604, y:692, t:cu}, ...noi(a.cu_zip, a.cu_dc, a.cu_dt, 350, 779, 310, 578, 750, 31));
  if (m === '7') o.push(...ngay3(a.cu_ngay, 528, [[252, 90], [372, 66], [474, 58]]), {x:700, w:162, y:528, t:a.cu_dn, a:'g', s:10}, {x:320, w:540, y:573, t:cu}, ...noi(a.cu_zip, a.cu_dc, a.cu_dt, 340, 617, 300, 562, 740),
    ...ngay3(a.moi_ngay, 695, [[228, 90], [348, 66], [450, 58]]), {x:330, w:222, y:736, t:'同上'}, {x:330, w:222, y:779, t:'同上'}, {x:330, w:532, y:824, t:'同上'}, {x:630, w:232, y:736, t:a.moi_ten, a:'g'}, {x:630, w:232, y:779, t:a.moi_dn, a:'g'}, ...noi(a.moi_zip, a.moi_dc, a.moi_dt, 364, 869, 330, 532, 740), {x:160, w:700, y:937, t:a.moi_viec});
  if (m === '5') o.push(...ngay3(a.moi_ngay, 543, [[333, 92], [456, 68], [560, 62]]), {x:333, w:238, y:590, t:cu, a:'g'}, {x:650, w:240, y:590, t:a.moi_ten, a:'g'}, {x:333, w:238, y:637, t:a.cu_dn, a:'g'}, {x:650, w:240, y:637, t:a.moi_dn, a:'g'}, ...noi(a.cu_zip, a.cu_dc, a.cu_dt, 374, 683, 336, 552, 750), ...noi(a.moi_zip, a.moi_dc, a.moi_dt, 374, 730, 336, 552, 750), {x:116, w:770, y:821, t:a.moi_viec});
  return o; };
/* Nhãn dán phong bì: cắt theo khung. Chữ đỏ thì để người gửi tự viết, vì máy in đen trắng không ra đỏ. */
const nhan = a => (x, z, g) => { const dong = (t, X, y, s, b, w) => { while (s > 7 && g.rong(t, s, b) > w) s -= .25; g.chu(t, X, y, s, b); };
  g.chu('切り取って封筒に貼ってください', 57, 60, 9); g.hop(57, 75, 481, 190); dong(GUI[0], 85, 118, 16, 600, 430); dong(GUI[1], 85, 150, 15, 600, 430); dong(GUI[2] + ' 御中', 85, 182, 15, 600, 430); g.chu('赤いペンで「届出書在中」と書く →', 85, 232, 10); g.hop(285, 208, 225, 40);
  g.hop(57, 290, 481, 110); g.chu('差出人', 85, 318, 10); dong([a.zip && '〒' + a.zip, a.dc].filter(Boolean).join(' '), 85, 343, 12, 500, 430); dong(a.ten || '', 85, 370, 12, 600, 430); };
const TENDON = {4:'Đơn báo nghỉ việc (mẫu 1の4)', 5:'Đơn báo công ty mới (mẫu 1の5)', 7:'Đơn báo nghỉ việc và công ty mới (mẫu 1の7)'};
const giay = a => [{id:'don-bao', ten:TENDON[MAU(a)], trang:[{file:`${D}keiyaku-${MAU(a)}.pdf`, so:1, anh:`${D}keiyaku-${MAU(a)}.jpg`, k:K, o:don(a)}]},
  {id:'nhan-phong-bi', khi:b => b.cv_nop === 'thu', ten:'Nhãn dán phong bì', trang:[{ve:nhan(a)}]}];

/* ---------- Danh sách giấy ---------- */
const canco = a => { const n = a.cv_nop, mang = n === 'mang';
  return [
    {ten:mang ? 'Web đã điền sẵn, bạn chép lên mạng' : 'Web đã điền sẵn, bạn in và ký', web:true, ds:[{f:'don-bao', t:TENDON[MAU(a)], j:'契約機関に関する届出', d:mang ? 'Nộp qua mạng thì không phải nộp tờ này. Bạn mở ra để chép từng ô.' : 'In khổ A4. Bạn tự tay ký tên ở mục ③, ghi ngày ở mục ③ và ngày nộp ở mục ⑥. Thiếu chữ ký thì Cục không nhận.'}, ...(n === 'thu' ? [{f:'nhan-phong-bi', t:'Nhãn dán phong bì', d:'Cắt ra dán lên phong bì. Dùng bút đỏ viết 届出書在中 ở mặt trước.'}] : [])]},
    {ten:'Bạn chuẩn bị', ds:n === 'thu' ? [{t:'Bản sao thẻ cư trú, cả hai mặt', j:'在留カードの写し', d:'Cho vào cùng phong bì. Không gửi thẻ gốc.'}] : n === 'quay' ? [{t:'Thẻ cư trú bản gốc', j:'在留カード', d:'Xuất trình tại quầy.'}] : [{t:'Tài khoản trên trang nộp qua mạng', j:'利用者登録・利用申出', d:'Lần đầu thì đăng ký trước. Đã có tài khoản nộp hồ sơ visa qua mạng thì dùng luôn tài khoản đó.', l:NET, lt:'Mở trang'}, {t:'Hướng dẫn sử dụng của Cục', d:'File tiếng Nhật, 5 MB.', l:ISA + 'content/001452968.pdf', lt:'Xem'}]},
  ]; };

/* ---------- Lưu ý, tóm tắt, hỏi đáp ---------- */
const luuy = a => { const o = [], h = han(a);
  if (h) o.push(h < hom() ? 'Đã quá 14 ngày. Cục ghi rõ là báo muộn vẫn phải báo, bạn nộp ngay.' : `Phải báo trong 14 ngày. Bạn nên nộp muộn nhất ngày ${ngayVN(h)}.`);
  if (PHAIDOI(a)) o.push(`Visa của bạn gắn với công ty. Tờ này chỉ báo nghỉ chỗ cũ. Muốn làm chỗ mới phải xin đổi visa (在留資格変更許可), được cấp phép rồi mới đi làm. ${link(P + '16-2.html', 'Trang đổi visa')}`);
  else if (a.cv_viec === 'nghi') o.push('Khi ký với công ty mới, bạn phải báo thêm một lần nữa trong 14 ngày. Khi đó mở lại thủ tục này và chọn "Đã báo nghỉ rồi, giờ báo chỗ mới".');
  else o.push(`Báo xong không có nghĩa là Cục đã đồng ý công việc mới. Việc mới phải nằm trong phạm vi visa đang có. Chưa chắc thì xin giấy 就労資格証明書. ${link(P + '16-9.html', 'Trang của Cục')}`);
  if (a.cv_viec === 'nghi' || PHAIDOI(a)) o.push('Không làm công việc đúng visa một thời gian thì Cục có thể thu hồi visa, kể cả khi đã báo.');
  return o; };
const NOP = {mang:`Trang nộp qua mạng của Cục, mở 24 giờ. ${link(NET, 'Mở trang')}`, thu:GUI.join(', ') + '. Địa chỉ này chỉ nhận thư.', quay:`Cục Xuất nhập cảnh gần nhất. Gọi 0570-013904 hỏi giờ nhận. ${link(ISA + 'about/region/index.html', 'Danh sách')}`};
const tom = a => [['Khi nào nộp', `Trong 14 ngày kể từ ngày nghỉ hoặc ngày ký hợp đồng mới${han(a) ? `. Nên nộp muộn nhất ngày ${ngayVN(han(a))}` : ''}.`], ['Nộp ở đâu', NOP[a.cv_nop]], ['Kết quả', a.cv_nop === 'thu' ? 'Cục không báo lại khi đã nhận. Nên gửi loại theo dõi được đường đi.' : a.cv_nop === 'mang' ? 'Xem được lịch sử và tình trạng xử lý trên trang.' : 'Trang của Cục không ghi. Bạn hỏi tại quầy.'], ['Lệ phí', 'Trang của Cục không ghi khoản phí nào cho thủ tục này.']];
const hoidap = [
  ['Có phải nộp hợp đồng không?', /hop dong|giay to|kem/, `Không. Cục ghi không cần giấy tờ kèm theo. Gửi bưu điện thì kèm bản sao thẻ cư trú. ${link(HD, 'Hỏi đáp của Cục')}`],
  ['Quá 14 ngày thì sao?', /qua.*ngay|muon|tre|quen/, `Vẫn phải báo, càng sớm càng tốt. Cục ghi có quy định phạt với người không báo hoặc báo sai, và có thể bất lợi khi xin visa sau này. ${link(HD, 'Hỏi đáp của Cục')}`],
  ['Báo trước khi nghỉ được không?', /truoc/, 'Không. Ngày nghỉ hoặc ngày ký hợp đồng chưa tới thì Cục không nhận.'],
  ['Vừa gia hạn visa thì có phải báo không?', /gia han|doi visa/, 'Gia hạn visa rồi vẫn phải báo. Nếu được cấp phép đổi sang visa khác cùng lúc chuyển việc thì không phải báo.'],
  ['Đổi chi nhánh hoặc nơi phái cử có phải báo không?', /chi nhanh|phai cu|haken/, 'Không, nếu công ty ký hợp đồng với bạn vẫn như cũ. Đổi công ty phái cử thì phải báo.'],
  ['Ghi tên chi nhánh hay trụ sở?', /tru so|ten cong ty/, 'Ghi tên và địa chỉ trụ sở chính của công ty ký hợp đồng. Chủ là cá nhân kinh doanh thì ghi họ tên chủ.'],
  ['Hỏi thêm ở đâu?', /hoi them|dien thoai|tong dai|goi/, 'Trung tâm thông tin của Cục Xuất nhập cảnh: 0570-013904.'],
];
const dung = a => {
  if (a.cv_visa === 'khac') return `Mẫu này chỉ dùng cho các loại visa ở trên. Visa kinh doanh quản lý, giáo sư, y tế, giáo dục, luật và kế toán, chuyển công tác nội bộ, thực tập sinh, du học thì báo bằng mẫu khác. ${link(P + 'nyuukokukanri10_00014.html', 'Trang của Cục')} Visa không có trong hai trang đó thì gọi 0570-013904 để hỏi.`;
  if (a.cv_doi === 'co') return `Bạn đã được cấp phép đổi visa khi chuyển việc thì không phải nộp đơn báo này. ${link(HD, 'Hỏi đáp của Cục')} Nếu bạn nghỉ chỗ cũ trước ngày được cấp phép khá lâu, hãy gọi 0570-013904 hỏi cho chắc.`;
  if (PHAIDOI(a) && ['moi', 'hai'].includes(a.cv_viec)) return `Visa của bạn gắn với công ty, nên vào công ty mới phải xin đổi visa (在留資格変更許可) và được cấp phép rồi mới làm. Đơn báo này không thay được. ${link(P + '16-2.html', 'Trang đổi visa')} Bạn gọi 0570-013904 nếu cần hỏi.`;
  return null; };

them({id:'chuyen-viec', ten:'Báo Cục Xuất nhập cảnh khi chuyển việc', jp:'所属（契約）機関に関する届出', nhom:'Visa', kiemtra:KT, tu:/(doi|chuyen|bao).*(cong ty|viec|cho lam)|(nghi|thoi) viec|nyukan.*viec|bao.*(nyukan|cuc|nhap canh|入管)|^(lam |file |giay |to |don |thu tuc )*(nyukan|入管)$|tenshoku|所属|転職|退職/,
  mo:'Dành cho người đi làm vừa nghỉ việc hoặc chuyển công ty. Tôi hỏi từng câu rồi điền đơn theo hướng dẫn của Cục. Câu nào chưa biết thì bấm Bỏ qua, điền sau.',
  hoi, dung, giay, canco, luuy, tom, hoidap, han, xong:() => 'Xong rồi. Đơn báo đã điền, bạn kiểm tra rồi nộp:',
  nguon:[['Cục Xuất nhập cảnh Nhật', TRANG], ['Hỏi đáp của Cục', HD]]});
})();
