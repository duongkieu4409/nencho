/* Xin visa cho con sinh ở Nhật (在留資格取得許可申請, 在留資格「家族滞在」) cho tab Thủ Tục Ở Nhật.
   Nguồn, xem ngày 31/12/2026:
   https://www.moj.go.jp/isa/applications/procedures/16-10.html (hạn nộp, người nộp, lệ phí, thời gian xét), https://www.moj.go.jp/isa/applications/status/dependent.html (danh sách giấy)
   https://www.moj.go.jp/isa/content/001427215.pdf (bảng kiểm), https://www.moj.go.jp/isa/content/001459536.pdf (mẫu ghi thử), https://www.moj.go.jp/isa/content/001350118.pdf (質問書)
   Câu hỏi về bé và về bố mẹ (TT.C.CON) dùng chung với tt-khaisinh.js, nên nạp file này trước. */
(() => {
'use strict';
const {DOC, nm, ngayVN, hom, them} = window.TT, C = window.TT.C, {ISA, link, tinh, coNhat, nhacNhat, HAN, lay, ngay3, que, toKem, GD} = C, D = 'forms/isa/', KT = '2026-12-31', K = 1 / 1.6;
const TT_ISA = ISA + 'applications/status/', sua = (q, o) => ({...lay(q)[0], ...o});
/* Họ tên giữ dấu, viết hoa: mẫu của Đại sứ quán cần có dấu, đơn của Cục thì bỏ dấu */
DOC.tenvn = t => { const v = String(t).normalize('NFC').toLocaleUpperCase('vi').replace(/\s+/g, ' ').trim(), k = DOC.ten(v); return k.loi ? k : {v}; };
const khongDau = v => v ? DOC.latin(v).v : '';
const congNgay = (v, n) => { const [y, m, d] = v.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const cachNgay = v => v ? Math.round((Date.parse(hom()) - Date.parse(v)) / 864e5) : 0;

/* ---------- Câu hỏi dùng chung cho hai thủ tục về con ---------- */
const KIA = a => a.vai === '父' ? 'mẹ bé' : 'bố bé', hoa = t => t[0].toUpperCase() + t.slice(1), coKia = a => !!a.k_dau && a.k_dau !== 'khong';
const TRUOC = v => v > hom() ? 'Ngày này chưa tới. Bạn xem lại nhé.' : '';
const CON = [
  {id:'vai', chung:true, boqua:false, nhan:'Vai của bạn', hoi:'Bạn là bố hay mẹ của bé?', giup:'Bạn là người đứng tên và ký đơn.', chon:[['父', 'Bố', /^(bo|ba|cha)\b/], ['母', 'Mẹ', /^(me|ma)\b/], ['khac', 'Người khác', /khac|ong|co|chu/]]},
  {id:'k_dau', boqua:false, nhan:'Bố hoặc mẹ kia của bé', hoi:a => `${hoa(KIA(a))} đang ở đâu?`, chon:[['nhat', 'Ở Nhật', /nhat/], ['vn', 'Ở Việt Nam hoặc nước khác', /viet|nuoc/], ['khong', 'Không có, tôi nuôi con một mình', /khong|don than|mot minh/]]},
  {id:'be_ten', chung:true, boqua:false, nhan:'Họ tên bé', kieu:'tenvn', hoi:'Họ tên của bé, viết có dấu?', vd:'Nguyễn Minh An', nhac:v => `Giấy của Nhật ghi không dấu: <b>${khongDau(v)}</b>.`},
  {id:'be_sinh', chung:true, boqua:false, nhan:'Ngày sinh của bé', kieu:'ngay', hoi:'Bé sinh ngày nào?', vd:'5/12/2026', xem:TRUOC},
  {id:'be_gt', chung:true, nhan:'Giới tính của bé', hoi:'Bé là trai hay gái?', chon:[['男', 'Trai', /trai|^nam/], ['女', 'Gái', /gai|^nu/]]},
  {id:'cm_kh', khi:coKia, chung:true, nhan:'Kết hôn', boqua:false, hoi:a => `Bạn và ${KIA(a)} đã đăng ký kết hôn chưa?`, chon:[['co', 'Đã đăng ký', /roi|da |^co/], ['noi', 'Chưa, đang sống chung như vợ chồng', /song chung/], ['khong', 'Chưa, và không sống chung', /chua|khong/]], xoa:['cm_ngay']},
  {id:'cm_ngay', khi:a => a.cm_kh === 'co', chung:true, nhan:'Ngày đăng ký kết hôn', kieu:'ngay', hoi:'Đăng ký kết hôn ngày nào?', vd:'10/2/2025', xem:TRUOC},
];
const con = (...ids) => ids.map(i => CON.find(q => q.id === i));

/* ---------- Bảng tra ---------- */
const KO = [['nhat', 'Là người Nhật', /nguoi nhat/], ['vt', 'Vĩnh trú (永住者)', /vinh tru/], ['特定技能１号', 'Đặc định 1 (特定技能1号)', /(dac dinh|tokutei).*1|1号/], ['技能実習', 'Thực tập sinh (技能実習)', /thuc tap/], ['定住者', 'Định trú (定住者)', /dinh tru/], ['特定活動', 'Hoạt động đặc định (特定活動)', /hoat dong/]];
const NK = a => a.k_dau === 'nhat' && a.nn === 'kia', NG = a => NK(a) ? KIA(a) : 'bạn', nv = GD.nvisa, pv = a => a.pvisa || '';
/* Gom thông tin từng người để điền đơn */
const toi = a => ({qh:a.vai, ten:a.ten, sinh:a.sinh, qt:a.qt, noi:a.noisinh, dc:a.dc, dt:a.dt, hc:a.hc, vao:a.vao, the:a.the, visa:NK(a) ? pv(a) : nv(a), han:a.thoihan, het:a.het, cty:a.cty, o:a.be_o === 'kia' ? 'いいえ' : a.be_o ? 'はい' : ''});
const kia = a => ({qh:a.vai === '父' ? '母' : '父', ten:a.k_ten, sinh:a.k_sinh, qt:a.k_qt, noi:a.k_noisinh, dc:a.be_o === 'ca' ? a.dc : a.k_dc, dt:a.k_dt, hc:a.k_hc, vao:a.k_vao, the:a.k_the, visa:NK(a) ? nv(a) : pv(a), han:a.k_thoihan, het:a.k_het, cty:a.k_cty, o:a.be_o === 'toi' ? 'いいえ' : a.be_o ? 'はい' : ''});
const nuoiAi = a => NK(a) ? kia(a) : toi(a), dcBe = a => a.be_o === 'kia' ? a.k_dc : a.dc;
const noiS = v => v ? tinh(v) || (coNhat(v) ? v : khongDau(v)) : '';

/* ---------- Câu hỏi ---------- */
const nha = a => a.k_dau === 'nhat', kiaQ = (id, o) => ({...lay(id)[0], id:'k_' + id, ...o});
const VAO = 'Xem tem 上陸許可 dán trong hộ chiếu. Có nhiều tem mà chưa rõ lấy tem nào thì hỏi quầy lúc nộp.';
const hoi = [
  ...con('vai', 'k_dau'),
  {id:'nn', khi:nha, nhan:'Người nuôi bé', boqua:false, hoi:'Ai là người nuôi bé (扶養者)?', giup:'Là người đi làm hoặc có thu nhập chính. Visa của bé đi theo người này.', chon:[['toi', 'Tôi', /toi|minh/], ['kia', 'Người kia', /kia|chong|vo|bo|me/]], xoa:['nvisa', 'nvisak', 'pvisa', 'nchu']},
  {id:'nvisa', nhan:'Visa của người nuôi', boqua:false, hoi:a => `${NK(a) ? hoa(KIA(a)) : 'Bạn'} đang có visa gì?`, giup:'Dòng 在留資格 trên thẻ cư trú.', chon:[...GD.V1, ...KO, ['家族滞在', 'Visa gia đình (家族滞在)', /gia dinh/], ['khac', 'Loại khác', /khac/]], xoa:['nvisak', 'nchu']},
  {id:'nvisak', khi:a => a.nvisa === 'khac', nhan:'Visa của người nuôi', boqua:false, hoi:'Là loại nào trong các loại sau?', chon:GD.V2},
  {id:'pvisa', khi:nha, nhan:'Visa của người còn lại', boqua:false, hoi:a => NK(a) ? 'Còn bạn đang có visa gì?' : `${hoa(KIA(a))} đang có visa gì?`, giup:'Loại không có ở đây thì gõ đúng chữ Nhật trên thẻ.', chon:[['家族滞在', 'Visa gia đình (家族滞在)', /gia dinh/], ...GD.V1, ...KO], khac:true, nhac:nhacNhat},
  {id:'nchu', khi:a => !!a.nvisa && !GD.KHONGLUONG(a), nhan:'Cách làm việc của người nuôi', boqua:false, hoi:a => `${hoa(NG(a))} đi làm cho công ty hay tự kinh doanh?`, chon:[['nv', 'Đi làm công ty', /cong ty|nhan vien|di lam/], ['chu', 'Tự kinh doanh', /kinh doanh|chu|tu/]]},
  ...con('be_ten', 'be_sinh', 'be_gt'),
  {id:'be_noi', chung:true, nhan:'Nơi sinh của bé', hoi:'Bé sinh ở tỉnh, thành phố nào của Nhật?', giup:'Viết chữ Nhật như trên giấy khai sinh, ví dụ 東京都新宿区.', vd:'東京都新宿区', nhac:nhacNhat},
  {id:'be_hc', chung:true, nhan:'Hộ chiếu của bé', kieu:'hochieu', hoi:'Số hộ chiếu của bé?', giup:'Chưa có hộ chiếu thì bấm Bỏ qua, có rồi quay lại sửa.', vd:'C1234567'},
  {id:'be_hchan', khi:a => !!a.be_hc, chung:true, nhan:'Hạn hộ chiếu của bé', kieu:'ngay', hoi:'Hộ chiếu của bé hết hạn ngày nào?', vd:'20/12/2031'},
  {id:'be_o', khi:nha, nhan:'Bé ở cùng ai', boqua:false, hoi:'Bé đang ở cùng nhà với ai?', chon:[['ca', 'Cả bố và mẹ', /ca|hai/], ['toi', 'Chỉ với tôi', /toi/], ['kia', 'Chỉ với người kia', /kia/]], xoa:['k_dc']},
  /* Bạn */
  ...lay('ten', 'sinh', 'qt'), {id:'noisinh', chung:true, nhan:'Nơi sinh', hoi:'Nơi sinh của bạn, như trên hộ chiếu?', vd:'Hà Tĩnh'},
  sua('que', {hoi:'Địa chỉ ở Việt Nam của gia đình thuộc tỉnh, thành nào?', giup:'Ghi vào ô 本国における居住地 của bé. Dùng quê bố hoặc quê mẹ đều được.'}),
  ...[['dc', 'Địa chỉ ở Nhật của bạn, như trên thẻ cư trú?'], ['dt', 'Số điện thoại di động của bạn?'], ['hc', 'Số hộ chiếu của bạn?'], ['the', 'Số thẻ cư trú của bạn?']].map(([id, hoi]) => sua(id, {hoi})),
  {id:'vao', chung:true, nhan:'Ngày nhập cảnh', kieu:'ngay', hoi:'Ngày nhập cảnh Nhật của bạn?', giup:VAO, vd:'1/4/2022', xem:TRUOC},
  lay('thoihan')[0], {id:'het', nhan:'Ngày hết hạn visa', kieu:'ngay', hoi:'Visa của bạn hết hạn ngày nào?', giup:'Dòng 在留期間の満了日 trên thẻ cư trú.', vd:'20/4/2028', nhac:v => v < hom() ? 'Ngày này đã qua. Bạn xem lại thẻ.' : ''},
  sua('cty', {nhe:true, giup:'Không đi làm thì bấm Bỏ qua.'}),
  /* Bố hoặc mẹ kia */
  ...[kiaQ('ten', {boqua:false, hoi:a => `Họ tên của ${KIA(a)} như trên hộ chiếu?`, nhan:a => 'Họ tên ' + KIA(a), vd:'Trần Thị B', nhac:null}), kiaQ('sinh', {hoi:a => `Ngày sinh của ${KIA(a)}?`, nhan:a => 'Ngày sinh ' + KIA(a)}), kiaQ('qt', {hoi:a => `Quốc tịch của ${KIA(a)}?`, nhan:a => 'Quốc tịch ' + KIA(a)}),
    {id:'k_noisinh', chung:true, nhan:a => 'Nơi sinh ' + KIA(a), hoi:a => `Nơi sinh của ${KIA(a)}, như trên hộ chiếu?`, vd:'Cần Thơ'}, kiaQ('hc', {hoi:a => `Số hộ chiếu của ${KIA(a)}?`, nhan:a => 'Hộ chiếu ' + KIA(a)})].map(q => ({...q, khi:coKia})),
  ...[{id:'k_dc', nhan:a => 'Địa chỉ ' + KIA(a), hoi:a => `Địa chỉ ở Nhật của ${KIA(a)}?`, vd:'大阪市北区梅田1-1', khi:a => nha(a) && !!a.be_o && a.be_o !== 'ca', nhac:nhacNhat},
    kiaQ('dt', {hoi:a => `Số di động của ${KIA(a)}?`, nhan:a => 'Điện thoại ' + KIA(a)}), kiaQ('the', {hoi:a => `Số thẻ cư trú của ${KIA(a)}?`, nhan:a => 'Thẻ cư trú ' + KIA(a)}),
    {id:'k_vao', chung:true, nhan:a => 'Ngày nhập cảnh ' + KIA(a), kieu:'ngay', hoi:a => `Ngày nhập cảnh Nhật của ${KIA(a)}?`, giup:VAO, vd:'1/4/2024', xem:TRUOC},
    kiaQ('thoihan', {boqua:true, hoi:a => `Thẻ cư trú của ${KIA(a)} cấp cho mấy năm?`, nhan:a => 'Thời hạn visa ' + KIA(a)}), {id:'k_het', nhan:a => 'Hạn visa ' + KIA(a), kieu:'ngay', hoi:a => `Visa của ${KIA(a)} hết hạn ngày nào?`, vd:'20/4/2028'},
    kiaQ('cty', {nhe:true, hoi:a => `Tên công ty hoặc trường học của ${KIA(a)}?`, nhan:a => 'Nơi làm của ' + KIA(a), giup:'Không đi làm thì bấm Bỏ qua.'})].map(q => ({...q, khi:q.khi || nha})),
  ...con('cm_kh', 'cm_ngay'),
  {id:'be_cogd', nhan:'Người thân khác', hoi:'Bé còn anh chị ruột, ông bà, cô dì chú bác nào ở Nhật, hoặc ở chung nhà với ai nữa không?', giup:'Bố mẹ thì web tự ghi, bạn không cần kể lại.', chon:C.CK, xoa:['be_gd']},
  sua('gd', {id:'be_gd', khi:a => a.be_cogd === 'co', cot:lay('gd')[0].cot.map(c => c.id === 'qh' ? {...c, ten:'Quan hệ với bé', chon:[['兄', 'Anh trai'], ['姉', 'Chị gái'], ['祖父', 'Ông'], ['祖母', 'Bà'], ['叔父', 'Chú, bác, cậu'], ['叔母', 'Cô, dì'], ['同居人', 'Người ở chung']]} : c.id === 'chung' ? {...c, ten:'Ở chung nhà với bé?'} : c)}),
  {id:'xin', nhan:'Thời hạn muốn xin', hoi:'Bạn muốn xin visa mấy năm cho bé?', giup:'Cục có thể cấp khác với mong muốn.', chon:[['5年', '5 năm', /5/], ['3年', '3 năm', /3 nam|^3$/], ['1年', '1 năm', /1 nam|^1$/]]},
  {id:'be_lydo', nhan:'Lý do ở lại Nhật', nhac:nhacNhat, hoi:'Lý do bé ở lại Nhật (ghi tiếng Nhật trên đơn)?', giup:a => a.k_dau === 'nhat' ? 'Câu đầu lấy theo mẫu ghi thử của Cục, nghĩa là: để tiếp tục sống ở Nhật cùng bố mẹ.' : 'Nghĩa là: để tiếp tục sống ở Nhật cùng gia đình.', goiy:a => [...(a.k_dau === 'nhat' ? ['父母とともに今後も日本で生活するため'] : [a.vai + 'とともに今後も日本で生活するため']), '日本で家族と一緒に暮らすため']},
];

/* ---------- Tờ khai ---------- */
const kh = (dk, x, y, r = 12) => dk ? [{o:[x, y, r, r - 1]}] : [];
const nguoi = a => [...[toi(a), ...(nha(a) ? [kia(a)] : [])].sort((x, y) => x.qh === '父' ? -1 : 1).map(p => ({...p, lam:p.cty, chung:p.o || 'はい'})), ...(a.be_gd || []).map(r => ({...r, chung:r.chung === '有' ? 'はい' : 'いいえ'}))];
const X = [127, 181, 345, 418, 491, 546, 680, 808], XR = [181, 345, 418, 491, 491, 680, 808];
const donXin = a => { const p = khongDau(a.be_ten).split(' '), g = nuoiAi(a), t = toi(a), lien = (y, u) => [{x:218, w:255, y, t:u.ten}, {x:644, w:146, y, t:u.qh, a:'g'}, {x:218, w:572, y:y + 28, t:u.dc}, {x:564, w:226, y:y + 58, t:u.dt}];
  return [{x:238, w:126, y:232, t:'ベトナム', a:'g'}, ...ngay3(a.be_sinh, 232, [[437, 75], [532, 52], [612, 52]]), {x:206, w:180, y:262, t:p[0], a:'g'}, {x:400, w:276, y:262, t:p.slice(1).join(' ')},
    ...kh(a.be_gt, a.be_gt === '男' ? 209 : 246, 284), {x:384, w:198, y:303, t:a.be_noi}, ...kh(1, 783, 284), {x:202, w:190, y:333, t:'なし', a:'g'}, {x:512, w:276, y:333, t:que(a)}, {x:238, w:550, y:363, t:dcBe(a)}, {x:548, w:240, y:392, t:t.dt},
    {x:256, w:180, y:422, t:a.be_hc}, ...ngay3(a.be_hc ? a.be_hchan : '', 422, [[546, 78], [650, 50], [725, 48]]), {v:[300, 432]}, {x:220, w:568, y:481, t:a.be_lydo}, {v:[264, 528]}, {x:700, w:90, y:517, t:a.xin, a:'g'}, ...kh(1, 763, 580),
    ...nguoi(a).slice(0, 4).flatMap((r, i) => { const y0 = 686 + 25 * i; return [r.qh, r.ten, (r.sinh || '').replace(/-/g, '/'), r.qt, null, r.lam, r.the].flatMap((v, j) => v === null ? [{o:[r.chung === 'はい' ? 503 : 531, y0 + 7, r.chung === 'はい' ? 10 : 13, 7]}] : [{x:X[j] + 3, w:XR[j] - X[j] - 6, y:y0 + 21, t:v, s:8, a:'g'}]); }),
    ...lien(828, g), ...lien(928, t)]; };
const RY = [362, 410, 457, 505, 552, 600, 647, 695, 766, 813, 861, 909];
const phieu = a => { const cot = (p, x) => [p.ten, p.qt, [(p.sinh || '').replace(/-/g, '/'), noiS(p.noi)].filter(Boolean).join('　'), p.dc, null, p.hc, (p.vao || '').replace(/-/g, '/'), p.the, [p.visa, p.han].filter(Boolean).join('　'), (p.het || '').replace(/-/g, '/')].flatMap((v, i) => v ? [{x:x + 7, w:227, y:(RY[i] + RY[i + 1]) / 2 + 11, t:v, s:9.5, a:'g'}] : []);
  const l = [toi(a), ...(coKia(a) ? [{...kia(a), ...(nha(a) ? {} : {dc:'', visa:'', han:''})}] : [])];
  return [{x:339, w:380, y:283, t:khongDau(a.be_ten), a:'g'}, ...l.flatMap(p => cot(p, p.qh === '父' ? 346 : 587)), ...(a.cm_kh === 'co' ? [{o:[371, 577, 15, 13]}, ...ngay3(a.cm_ngay, 587, [[490, 70], [584, 36], [642, 36]])] : a.cm_kh === 'noi' ? [{o:[737, 577, 15, 13]}] : []), {x:572, w:196, y:1077, t:a.vai, a:'g'}]; };
const giay = a => [
  {id:'don-xin-visa-cho-con', ten:'Đơn xin visa cho con', trang:[{file:D + 'shutoku.pdf', so:1, anh:D + 'shutoku.jpg', k:K, o:donXin(a)}, ...(nguoi(a).length > 4 ? [{ve:toKem({ten:khongDau(a.be_ten)}, '在留資格取得許可申請書', bang => bang('15　在日親族及び同居者（続き）', [['続柄', 45], ['氏名', 125], ['生年月日', 65], ['国籍', 55], ['同居', 36], ['勤務先・通学先', 80], ['在留カード番号', 75]], nguoi(a).slice(4).map(r => [r.qh, r.ten, (r.sinh || '').replace(/-/g, '/'), r.qt, r.chung, r.lam, r.the])))}] : [])]},
  {id:'phieu-cau-hoi', ten:'Phiếu câu hỏi (質問書)', trang:[{file:D + 'shitsumon.pdf', so:1, anh:D + 'shitsumon.jpg', k:K, o:phieu(a)}]}];

/* ---------- Danh sách giấy, đánh số theo bảng kiểm 001427215 ---------- */
const han30 = a => a.be_sinh ? congNgay(a.be_sinh, 29) : '', mot = a => a.be_sinh && cachNgay(a.be_sinh) >= 335;
const canco = a => [
  {ten:'Web đã điền sẵn, bạn in và ký', web:true, ds:[{f:'don-xin-visa-cho-con', t:'1. Đơn xin visa cho con', j:'在留資格取得許可申請書', d:'Bạn ký tên và ghi ngày ở dòng dưới mục 17. In một mặt, khổ A4.'}, {f:'phieu-cau-hoi', t:'6. Phiếu câu hỏi', j:'質問書', d:'Bạn ký tên và ghi ngày ở cuối tờ.'}]},
  {ten:'Giấy của bé', ds:[...(mot(a) ? [{t:'2. Ảnh cao 4 cm, rộng 3 cm', j:'写真', d:'Bé từ 1 tuổi trở lên vào ngày cấp thẻ thì phải có ảnh. Chụp trong 6 tháng gần đây, nền trơn, ghi tên ở mặt sau.', l:TT_ISA + 'photo_info_00002.html', lt:'Quy cách'}] : []),
    {t:'3. Giấy chứng minh bé đã sinh', j:'出生したことを証する書類', d:`Trang của Cục không nêu tên giấy cụ thể. Nhiều văn phòng hành chính hướng dẫn dùng 出生届受理証明書, xin ở nơi đã nộp giấy khai sinh tại Nhật. Muốn chắc thì gọi 0570-013904.`},
    {t:'4. Hộ chiếu của bé', j:'パスポート', d:a.be_hc ? 'Mang bản gốc để xuất trình.' : 'Mang bản gốc để xuất trình. Bé chưa có hộ chiếu thì đừng để quá hạn: gọi 0570-013904 hỏi cách nộp trước, và mang theo giấy cho thấy bạn đang xin hộ chiếu.'},
    {t:'5. Giấy chứng minh quan hệ với người nuôi', j:'出生証明書（写し）等', d:`Bản sao giấy khai sinh có tên ${NG(a)}. Giấy tiếng Việt phải kèm bản dịch tiếng Nhật.`},
    {t:'9. Phiếu cư trú của gia đình, có tên bé', j:'住民票', d:'Không bắt buộc, Cục khuyên nên nộp. Xin loại không in My Number, các mục khác in đủ. Có giấy này thì địa chỉ được in sẵn lên thẻ, không phải ra 区役所 khai lại.'}]},
  {ten:`Giấy của ${NG(a)}, người nuôi bé`, ds:GD.nuoi(a, '7', '8')},
  {ten:'Bạn mang theo khi đi nộp', ds:[{t:'Thẻ cư trú và hộ chiếu của bạn', j:'在留カード・パスポート', d:'Người nộp thay bé phải xuất trình giấy chứng minh mình là ai.'}]}];

/* ---------- Lưu ý, tóm tắt, hỏi đáp ---------- */
const luuy = a => { const o = [], n = cachNgay(a.be_sinh);
  if (n > 60) o.push('Bé sinh đã quá 60 ngày. Bạn gọi ngay Trung tâm thông tin 0570-013904 để được hướng dẫn, đừng chờ đủ giấy.');
  else if (n >= 30) o.push(`Đã quá hạn nộp 30 ngày. Bé chỉ được ở Nhật không cần visa trong 60 ngày từ ngày sinh, tới khoảng ${ngayVN(congNgay(a.be_sinh, 59))}. Bạn gọi 0570-013904 và đi nộp ngay.`);
  else o.push(`Phải nộp trong 30 ngày kể từ ngày sinh, muộn nhất nên nộp ngày ${ngayVN(han30(a))}.`);
  if (n < 14) o.push('Trước đó phải nộp giấy khai sinh (出生届) ở 区役所 hoặc 市役所 trong 14 ngày, tính cả ngày sinh.');
  if (!a.be_hc) o.push('Bé chưa có hộ chiếu. Web có thủ tục "Khai sinh và hộ chiếu Việt Nam cho con", bạn bấm + Mới để làm.');
  return o; };
const tom = a => [['Khi nào nộp', `Trong 30 ngày từ ngày sinh, muộn nhất nên nộp ngày ${ngayVN(han30(a))}.`], ['Nộp ở đâu', `Cục Xuất nhập cảnh quản lý nơi bé ở, hoặc nộp online. ${link(ISA + 'about/region/index.html', 'Danh sách')}`], ['Thời gian xét', 'Trong 60 ngày từ ngày sinh. Có khi xong ngay trong ngày.'], ['Lệ phí', 'Không mất phí.']];
const hoidap = [
  ['Nộp ở đâu?', /nop.*(o dau|cho nao)|o dau/, `Nộp ở Cục Xuất nhập cảnh quản lý nơi bé ở. Nhận hồ sơ ngày thường 9:00 đến 12:00 và 13:00 đến 16:00. ${link(ISA + 'about/region/index.html', 'Danh sách văn phòng')} Cũng nộp online được. ${link(ISA + 'applications/online/onlineshinsei.html', 'Trang nộp online')}`],
  ['Lệ phí bao nhiêu?', /le phi|\bphi\b|bao nhieu tien|may tien|ton bao/, 'Không mất phí, theo trang của Cục.'],
  ['Bé có cần ảnh không?', /anh|chup/, `Bé chưa đủ 1 tuổi vào ngày cấp thẻ thì không cần ảnh. Từ 1 tuổi trở lên thì cần, quy định này áp dụng cho thẻ cấp từ 14/6/2026. ${link(TT_ISA + 'dependent.html', 'Trang của Cục')}`],
  ['Bé chưa có hộ chiếu thì sao?', /ho chieu|passport/, 'Trang của Cục ghi phải xuất trình hộ chiếu và không nói rõ khi chưa có. Bạn đừng để quá 30 ngày: gọi 0570-013904 hỏi, và mang giấy cho thấy đang xin hộ chiếu.'],
  ['Ai đi nộp được?', /ai.*nop|nop (ho|thay)|nho/, `Bố hoặc mẹ là người đại diện theo pháp luật nên nộp thay bé được, mang theo giấy chứng minh. ${link(ISA + 'applications/procedures/16-10.html', 'Quy định')}`],
  ['Giấy tiếng Việt có phải dịch không?', /dich|tieng viet/, 'Có. Giấy bằng tiếng nước ngoài phải kèm bản dịch tiếng Nhật. Trang của Cục không ghi phải công chứng.'],
  ['Hỏi thêm ở đâu?', /hoi them|dien thoai|tong dai|goi/, 'Trung tâm thông tin của Cục Xuất nhập cảnh: 0570-013904. Gọi bằng điện thoại IP hoặc từ nước ngoài: 03-5796-7112.'],
];
const GOI = ' Bạn cũng có thể gọi 0570-013904 để hỏi. Hạn nộp vẫn là 30 ngày từ ngày sinh.';
const dung = a => { const v = [a.nvisa, a.pvisa];
  if (a.vai === 'khac') return 'Web mới làm cho trường hợp bố hoặc mẹ đứng đơn. Người giám hộ thì cần giấy khác.' + GOI;
  if (v.includes('nhat')) return 'Bố hoặc mẹ là người Nhật thì bé thường có quốc tịch Nhật và không phải xin visa. Bạn hỏi 区役所 hoặc 市役所 khi nộp giấy khai sinh.' + GOI;
  if (v.includes('vt')) return `Con của người vĩnh trú sinh ở Nhật xin loại visa khác (永住者の配偶者等), giấy cũng khác. ${link(TT_ISA + 'spouseorchildofpermanentresident.html', 'Trang của Cục')}` + GOI;
  if (a.nvisa === '定住者') return `Con của người có visa 定住者 dùng loại visa khác. ${link(TT_ISA + 'longtermresident.html', 'Trang của Cục')}` + GOI;
  if (a.nvisa === '家族滞在') return 'Người có visa gia đình thì không phải người nuôi theo quy định này. Bạn bấm Sửa ở câu "Ai là người nuôi bé" và chọn người đi làm. Nếu không có ai khác thì gọi 0570-013904.';
  if (['特定技能１号', '技能実習', '特定活動'].includes(a.nvisa) || a.nvisak === 'khong') return `Visa của người nuôi không nằm trong các loại được đón gia đình theo visa 家族滞在, nên web chưa làm được. Bé sinh ở Nhật vẫn phải xin visa đúng hạn, loại nào thì Cục sẽ hướng dẫn. ${link(ISA + 'applications/procedures/16-10.html', 'Trang của Cục')}` + GOI;
  return null; };

C.CON = {con, KIA, hoa, coKia, khongDau, TRUOC, cachNgay, congNgay, kiaQ};
them({id:'visa-con', ten:'Xin visa cho con sinh ở Nhật', jp:'在留資格取得（家族滞在）', nhom:'Visa', kiemtra:KT, tu:/(visa|tu cach|zairyu).*(con|be|tre)( |$).*(sinh|moi)|(con|be|tre).*sinh.*(visa|nhat)|shutoku|在留資格取得/,
  mo:'Dành cho bố mẹ có con vừa sinh ở Nhật và cần xin visa gia đình cho bé. Tôi hỏi từng câu để lập danh sách giấy và điền đơn. Câu nào chưa biết thì bấm Bỏ qua, điền sau.',
  hoi, dung, giay, canco, luuy, tom, hoidap, han:han30, xong:() => 'Xong rồi. Giấy cần chuẩn bị để xin visa cho bé:',
  nguon:[['Cục Xuất nhập cảnh Nhật', TT_ISA + 'dependent.html'], ['Trang 在留資格取得', ISA + 'applications/procedures/16-10.html']]});
})();
