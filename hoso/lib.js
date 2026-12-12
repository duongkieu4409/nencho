/* Thư viện bộ hồ sơ có sẵn. Mỗi hồ sơ ghi nguồn chính thức; chỗ chưa chắc ghi "kiểm tra lại với nơi nộp". Kiểm tra ngày 12/12/2026. */
(function(){
const ISA = 'https://www.moj.go.jp/isa/', CX = 'kiểm tra lại với nơi nộp';
window.HL = {
  CATS:['Tất cả', 'Visa, lưu trú', 'Gia đình', 'Nhà ở, xe', 'Thuế, tiền'],
  DOS:[
    {id:'visit', n:'Mời người thân sang Nhật', jp:'短期滞在（親族訪問）', cat:'Gia đình', noi:'ĐSQ / TLSQ Nhật tại Việt Nam (người thân nộp)', tg:'Khoảng 1 tuần (外務省)', st:'Điền được', go:'bo-me.html', kind:'visit',
      b:['Điền thông tin người được mời ở tab Người nhà', 'Web điền sẵn thư mời, lịch trình, bảo lãnh, tờ khai visa', 'Xin 住民票 và giấy thu nhập ở 区役所', 'Gửi EMS về Việt Nam, người thân nộp hồ sơ'],
      d:[['招へい理由書', 'Web điền'], ['滞在予定表', 'Web điền'], ['身元保証書 (khi bạn trả chi phí)', 'Web điền'], ['申請人名簿 (từ 2 người)', 'Web điền'], ['課税証明書 / 納税証明書（その2）/ 預金残高証明書, ít nhất 1', '区役所 / 税務署 / ngân hàng'], ['住民票 cả hộ, ghi quan hệ', '区役所'], ['Bản sao 在留カード 2 mặt, hộ chiếu', 'Bạn'], ['査証申請書, ảnh, hộ chiếu', 'Người thân'], ['Giấy chứng minh quan hệ', 'Người thân']],
      src:[{t:'外務省: 提出書類一覧表 (2025年4月)', u:'https://www.mofa.go.jp/mofaj/files/000472950.pdf'}, {t:'外務省: người quốc tịch Việt Nam', u:'https://www.mofa.go.jp/mofaj/ca/fna/page23_002812.html'}]},
    {id:'koshin', n:'Gia hạn visa', jp:'在留期間更新許可申請', cat:'Visa, lưu trú', noi:'入管 nơi bạn ở, hoặc nộp online', tg:'Nộp từ 3 tháng trước hạn; xét khoảng 2 tuần đến 1 tháng', st:'Có hướng dẫn', go:'../zairyu.html', kind:'free',
      b:['Xem hạn trên thẻ 在留カード', 'Chuẩn bị giấy tờ (loại công ty quyết định danh sách)', 'Nộp ở 入管 hoặc online', 'Có thông báo: nộp phí bằng 収入印紙, nhận thẻ mới'],
      d:[['在留期間更新許可申請書', 'Bạn + công ty'], ['Ảnh 4×3 cm', 'Bạn'], ['Hộ chiếu, 在留カード (xuất trình)', 'Bạn'], ['住民税 課税・納税証明書 (công ty loại 3, 4)', '区役所'], ['Giấy tờ công ty theo loại (カテゴリー)', 'Công ty']],
      note:'Phí từ 1/10/2026 tính theo thời hạn được cấp (1 năm 33.000円, 3 năm 64.000円, 5 năm 75.000円).', src:[{t:'入管: 在留期間更新許可申請', u:ISA + 'applications/procedures/16-3.html'}, {t:'入管: 技術・人文知識・国際業務', u:ISA + 'applications/status/gijinkoku.html'}]},
    {id:'henko', n:'Đổi tư cách lưu trú', jp:'在留資格変更許可申請', cat:'Visa, lưu trú', noi:'入管 nơi bạn ở, hoặc nộp online', tg:'Xét khoảng 1–2 tháng; nộp trước khi làm việc mới', st:'Có hướng dẫn', go:'../zairyu.html?set=kind:henko', kind:'free',
      b:['Hỏi công ty mới giấy tờ của công ty', 'Chuẩn bị giấy tờ của bạn', 'Nộp ở 入管', 'Được phép mới bắt đầu công việc mới'],
      d:[['在留資格変更許可申請書', 'Bạn + công ty'], ['Ảnh 4×3 cm', 'Bạn'], ['Hộ chiếu, 在留カード (xuất trình)', 'Bạn'], ['Lý lịch, giấy tốt nghiệp (với 技人国)', 'Bạn'], ['Giấy tờ công ty theo loại', 'Công ty']],
      src:[{t:'入管: 在留資格変更許可申請', u:ISA + 'applications/procedures/16-2.html'}]},
    {id:'kazoku', n:'Đón vợ, chồng, con sang ở cùng', jp:'在留資格認定証明書（家族滞在）', cat:'Gia đình', noi:'入管 ở Nhật, rồi ĐSQ Nhật tại Việt Nam', tg:'Xét COE khoảng 1–3 tháng', st:'Có hướng dẫn', go:'../kazoku.html', kind:'free',
      b:['Điền thông tin vợ/chồng, con ở tab Người nhà', 'Bạn nộp xin 在留資格認定証明書 (COE) ở 入管', 'Gửi COE về Việt Nam', 'Người nhà xin visa ở ĐSQ, rồi sang Nhật'],
      d:[['在留資格認定証明書交付申請書', 'Bạn'], ['Ảnh 4×3 cm', 'Người nhà'], ['Giấy kết hôn hoặc khai sinh', 'Người nhà'], ['Bản sao 在留カード, hộ chiếu của bạn', 'Bạn'], ['在職証明書 hoặc giấy tờ công việc', 'Công ty'], ['住民税 課税・納税証明書', '区役所']],
      note:'Bản dịch và cách chứng thực giấy kết hôn, khai sinh: ' + CX + '.', src:[{t:'入管: 在留資格「家族滞在」', u:ISA + 'applications/status/dependent.html'}]},
    {id:'eiju', n:'Xin vĩnh trú', jp:'永住許可申請', cat:'Visa, lưu trú', noi:'入管 nơi bạn ở', tg:'Xét khoảng 4–6 tháng (入管)', kind:'free',
      b:['Kiểm tra điều kiện: số năm ở Nhật, thuế, bảo hiểm, 年金 đóng đúng hạn', 'Lấy bảng kê giấy tờ theo tư cách đang có trên trang 入管', 'Nộp ở 入管', 'Chờ kết quả'],
      d:[['永住許可申請書', 'Bạn'], ['Ảnh 4×3 cm', 'Bạn'], ['住民票 cả hộ', '区役所'], ['Giấy tờ thu nhập, thuế nhiều năm', '区役所 / 税務署'], ['Giấy tờ 年金, bảo hiểm y tế', '年金事務所 / 区役所'], ['身元保証書 (người Nhật hoặc vĩnh trú bảo lãnh)', 'Người bảo lãnh']],
      note:'Danh sách giấy tờ khác nhau theo tư cách lưu trú: ' + CX + '. Phí khi được phép (từ 1/10/2026): 200.000円; một số trường hợp được giảm còn 20.000円. Hồ sơ nhận đến 30/9/2026 trả phí cũ 10.000円.',
      src:[{t:'入管: 永住許可申請', u:ISA + 'applications/procedures/16-4.html'}, {t:'入管: phí từ 1/10/2026', u:ISA + 'content/001465649.pdf'}]},
    {id:'birth', n:'Sinh con ở Nhật', jp:'出生届・在留資格取得', cat:'Gia đình', noi:'区役所, 入管, ĐSQ Việt Nam', tg:'Khai sinh 14 ngày; tư cách lưu trú 30 ngày', st:'Có hướng dẫn', go:'../shussan.html', kind:'birth',
      b:['Nộp 出生届 ở 区役所 trong 14 ngày', 'Nộp 児童手当, thêm con vào bảo hiểm', 'Làm giấy tờ Việt Nam cho con ở ĐSQ', 'Xin 在留資格取得 cho con trong 30 ngày (nếu ở quá 60 ngày)'],
      d:[['出生届 (bác sĩ ghi phần 出生証明書)', 'Bệnh viện + bạn'], ['母子健康手帳', 'Bạn'], ['出生届受理証明書 hoặc 記載事項証明書', '区役所'], ['在留資格取得許可申請書', 'Bạn'], ['児童手当認定請求書', '区役所']],
      note:'Giấy tờ làm khai sinh, hộ chiếu Việt Nam cho con: ' + CX + ' (ĐSQ / TLSQ Việt Nam).', src:[{t:'入管: 在留資格の取得', u:ISA + 'applications/procedures/syutoku_00001.html'}, {t:'厚生労働省: 出産育児一時金', u:'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryouhoken/shussan/index.html'}]},
    {id:'move', n:'Chuyển nhà', jp:'転出届・転入届・転居届', cat:'Nhà ở, xe', noi:'区役所・市役所', tg:'Trong 14 ngày sau khi chuyển', st:'Có hướng dẫn', go:'../hikkoshi.html', kind:'free',
      b:['転出届 ở nơi cũ (nếu sang 区・市 khác)', '転入届 (hoặc 転居届) ở nơi mới trong 14 ngày', 'Nhờ ghi địa chỉ mới sau thẻ 在留カード', 'Báo công ty, ngân hàng, điện nước'],
      d:[['在留カード cả nhà', 'Bạn'], ['転出証明書 (khi chuyển 区・市)', '区役所 cũ'], ['マイナンバーカード', 'Bạn']],
      note:'Không báo có thể bị phạt đến 20万円 (入管法).', src:[{t:'入管: 住居地の変更届出', u:ISA + 'applications/procedures/nyuukokukanri10_00023.html'}]},
    {id:'license', n:'Đổi bằng lái Việt Nam', jp:'外国免許切替', cat:'Nhà ở, xe', noi:'運転免許試験場 / センター của tỉnh nơi ở', tg:'Đặt lịch trước; số lần đến tuỳ nơi', kind:'free',
      b:['Kiểm tra: đã ở Việt Nam ít nhất 3 tháng sau khi có bằng', 'Dịch bằng lái sang tiếng Nhật (nơi được phép dịch)', 'Đặt lịch ở 試験場 của tỉnh', 'Kiểm tra giấy tờ, thi lý thuyết và thực hành (nếu phải thi)'],
      d:[['Bằng lái Việt Nam bản gốc, còn hạn', 'Bạn'], ['Bản dịch tiếng Nhật của bằng lái', 'Nơi được phép dịch'], ['Hộ chiếu có dấu xuất nhập cảnh (chứng minh 3 tháng)', 'Bạn'], ['住民票 có ghi quốc tịch', '区役所'], ['Ảnh', 'Bạn'], ['在留カード', 'Bạn']],
      note:'Giấy tờ cụ thể, cỡ ảnh, ai được dịch khác nhau theo tỉnh: ' + CX + '. Tất cả phải là bản gốc.',
      src:[{t:'警察庁: 外国の運転免許をお持ちの方', u:'https://www.npa.go.jp/policies/application/license_renewal/have_DL_issed_another_country.html'}, {t:'警視庁: 外国免許切替', u:'https://www.keishicho.metro.tokyo.lg.jp/menkyo/menkyo/kokugai/kokugai05.html'}]},
    {id:'kakutei', n:'Tự khai thuế', jp:'確定申告', cat:'Thuế, tiền', noi:'税務署 hoặc e-Tax', tg:'Thu nhập 2026: nộp 16/2 – 15/3/2027', st:'Có trên web', go:'../kakutei.html', kind:'free',
      b:['Gom 源泉徴収票 của mọi nơi trả lương', 'Gom giấy chi phí được trừ (y tế, quyên góp…)', 'Điền tờ khai', 'Nộp, chờ hoàn thuế hoặc nộp thêm'],
      d:[['源泉徴収票', 'Công ty'], ['確定申告書', 'Web điền'], ['Giấy tờ chi phí được trừ', 'Bạn'], ['Mã số My Number', 'Bạn']],
      src:[{t:'国税庁: 確定申告', u:'https://www.nta.go.jp/taxes/shiraberu/shinkoku/'}]},
    {id:'nenmatsu', n:'Điều chỉnh thuế cuối năm', jp:'年末調整', cat:'Thuế, tiền', noi:'Nộp cho công ty', tg:'Tháng 11–12 (theo công ty)', st:'Có trên web', go:'../nenmatsu.html', kind:'free',
      b:['Nhận tờ khai công ty phát', 'Điền 扶養控除等申告書 và các tờ liên quan', 'Kèm giấy bảo hiểm, giấy vay nhà (nếu có)', 'Nộp cho công ty đúng hạn'],
      d:[['扶養控除等（異動）申告書', 'Web điền'], ['基礎控除申告書 兼 配偶者控除等申告書…', 'Web điền'], ['保険料控除申告書 + giấy bảo hiểm', 'Bạn'], ['住宅借入金等特別控除申告書 (nếu vay nhà)', 'Bạn']],
      src:[{t:'国税庁: 令和8年分 年末調整のしかた', u:'https://www.nta.go.jp/publication/pamph/gensen/nencho2026/01.htm'}]},
  ],
  /* Gợi ý thêm cho kế hoạch theo loại */
  SUG:{birth:['Hộ chiếu Việt Nam cho con (ĐSQ)', '出産育児一時金', 'Mời bố mẹ sang giúp'], visit:['Xin 住民票, 課税証明書', 'Gửi EMS giấy tờ về Việt Nam', 'Mua bảo hiểm du lịch cho người sang'], free:[]},
};
})();

/* Nhận một hồ sơ theo định dạng DOS {n, jp, cat, noi, tg, st?, b:[bước], d:[[giấy, nguồn]], nguon?:[{t,u}], ai?, ngay?}.
   Dùng cho hồ sơ AI tìm; kiểm tra kiểu và chỉ giữ link http(s). Sai định dạng thì trả null. */
/* Hồ sơ cũ chưa ghi bên làm: đoán theo chữ (người ở Việt Nam / người được mời → Việt Nam; người ở Nhật, 区役所, công ty → Nhật). */
window.HL.doanBen = t => /(gửi|EMS)[^.]*về Việt Nam/i.test(t) ? 'Nhật' : /Việt Nam|người được (mời|bảo lãnh)|phía (bố|mẹ|người) .*Việt|UBND|tư pháp|công an xã|ĐSQ Nhật tại|đại lý|VFS/i.test(t) ? 'Việt Nam'
  : /Nhật|người mời|bảo lãnh|区役所|市役所|役所|công ty|会社|在職|課税|納税|住民票|在留カード|母子手帳|Web điền/i.test(t) ? 'Nhật' : '';
/* Xếp hồ sơ vào đúng nhóm: theo nhóm Gemini ghi, sai tên thì đoán theo tên thủ tục. */
window.HL.nhom = (c, t) => {
  const C = HL.CATS.filter(x => x !== 'Tất cả'), k = String(c || '').toLowerCase();
  const hit = C.find(x => x.toLowerCase() === k) || C.find(x => k && x.toLowerCase().split(/[ ,]+/).some(w => w.length > 2 && k.includes(w)));
  if (hit && hit !== 'Khác') return hit;
  const s = String(t || '');
  if (/visa|thị thực|lưu trú|vĩnh trú|thẻ ngoại kiều|在留|査証|ビザ|永住|帰化|nhập tịch/i.test(s)) return 'Visa, lưu trú';
  if (/vợ|chồng|con|bố|mẹ|cháu|người thân|kết hôn|ly hôn|sinh|khai sinh|gia đình|親族|婚姻|出生|家族/i.test(s)) return 'Gia đình';
  if (/nhà|chuyển|bằng lái|xe|住所|転居|転入|免許|車/i.test(s)) return 'Nhà ở, xe';
  if (/thuế|tiền|lương|nenkin|lương hưu|bảo hiểm|税|年金|保険|年末調整/i.test(s)) return 'Thuế, tiền';
  return 'Visa, lưu trú'; // không đoán được thì để nhóm hay dùng nhất
};
window.HL.nhan = function(o){
  if (!o || typeof o !== 'object') return null;
  const S = (v, n = 300) => typeof v === 'string' ? v.replace(/\(theo video Vn\)/g, '(theo video)').trim().slice(0, n) : '';
  const url = u => { try { const x = new URL(String(u)); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch(e){ return ''; } };
  const n = S(o.n, 120); if (!n) return null;
  let b = (Array.isArray(o.b) ? o.b : []).map(v => S(v)).filter(Boolean).slice(0, 30);
  // hồ sơ AI bản cũ: "Lưu ý:" và "Mẹo theo video" nằm lẫn trong các bước, tên giấy tờ dính ghi chú sau " — "
  let note = S(o.note, 600);
  const meo = (Array.isArray(o.meo) ? o.meo : []).map(m => m && {m:S(m.m), khac:S(m.khac), s:Math.max(0, +m.s || 0), v:+m.v || 0, u:url(m.u)}).filter(m => m && m.m).slice(0, 10);
  if (o.ai){
    b = b.filter(v => { if (/^Lưu ý: /.test(v)){ note = (note ? note + ' ' : '') + v.slice(7); return false; }
      const m = /^(?:Mẹo theo video V(\d+)|Video V(\d+)) \(phút (\d+):(\d+)\)(?: nói)?: ?(.*)$/.exec(v);
      if (m){ meo.push({m:m[5], khac:'', v:+(m[1] || m[2]), s:+m[3] * 60 + +m[4], u:''}); return false; } return true; });
  }
  // hồ sơ AI cũ chưa ghi bên làm cho các bước: đoán theo chữ của bước và ý con
  if (o.ai && !b.some(v => /^\[(Nhật|Việt Nam|Cả hai)\]/.test(v))){
    const top = []; b.forEach((v, i) => { if (/^\s*↳/.test(v) && top.length) top[top.length - 1].t += ' ' + v; else top.push({i, t:v}); });
    for (const x of top){ const g = HL.doanBen(x.t); if (g) b[x.i] = '[' + g + '] ' + b[x.i]; }
  }
  const d = (Array.isArray(o.d) ? o.d : []).map(v => { let a = Array.isArray(v) ? [S(v[0]), S(v[1], 120), S(v[2]), S(v[3], 10), /^https?:\/\//.test(S(v[4])) ? S(v[4], 500) : '', S(v[5], 3000), Array.isArray(v[6]) ? v[6].filter(Array.isArray).map(c => [S(c[0], 80), S(c[1], 250), S(c[2], 40)]) : [], /^https?:\/\//.test(S(v[7])) ? S(v[7], 500) : '', Array.isArray(v[8]) ? v[8].map(t => S(t, 250)).filter(Boolean) : []] : [S(v), '', '', '', '', '', [], '', []];
    if (/^nơi khác$/i.test(a[1])) a[1] = '';
    if (!a[2] && a[0].includes(' — ')){ const i = a[0].indexOf(' — '); a = [a[0].slice(0, i), a[1], a[0].slice(i + 3), a[3] || '', a[4] || '', a[5] || '', a[6] || [], a[7] || '', a[8] || []]; }
    if (o.ai && !a[3]) a[3] = HL.doanBen(a.join(' ')); return a; }).filter(v => v[0]).slice(0, 40);
  const src = (Array.isArray(o.nguon) ? o.nguon : Array.isArray(o.src) ? o.src : []).map(v => v && ({t:S(v.t, 120) || 'Nguồn', u:url(v.u)})).filter(v => v && v.u).slice(0, 10);
  return {n, jp:S(o.jp, 120), cat:HL.nhom(S(o.cat, 40), n + ' ' + S(o.jp)), noi:S(o.noi) || 'Kiểm tra lại với nơi nộp', tg:S(o.tg) || 'Kiểm tra lại với nơi nộp', st:S(o.st, 30), note, meo, tu:S(o.tu, 10),
    b:b.length ? b : ['Kiểm tra lại với nơi nộp'], d, src, nguon:src, ai:!!o.ai, ngay:S(o.ngay, 20), kiem:S(o.kiem, 20), kind:o.ai ? 'ai' : 'free', go:'',
    tt:(Array.isArray(o.tt) ? o.tt : []).filter(x => x && x.k).map(x => ({k:S(x.k, 40), l:S(x.l, 80) || x.k, b:S(x.b, 10), v:S(x.v, 80)})).slice(0, 60)};
};
