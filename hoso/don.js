/* Tab "Đón bố mẹ": hồ sơ visa thăm thân cho 3 người, chạy riêng, không dùng dữ liệu của các tab khác.
   Nguồn: trang 親族訪問 của Đại sứ quán Nhật tại Hà Nội (JP_SVisaFAM) và Tổng lãnh sự quán tại TP.HCM, xem 19/12/2026. */
(() => {
'use strict';
const G = {"shohei":[[1,"令和　年　月　日","Ngày viết giấy","Năm theo lịch Nhật: năm 2026 là 令和8年, năm 2027 là 令和9年.","令和8年12月12日"],[2,"在　日本国　大使／総領事　殿","Nơi nhận hồ sơ","Ghi tên nơi bố mẹ nộp hồ sơ. Khoanh 大使 (Hà Nội) hoặc 総領事 (TP.HCM, Đà Nẵng).","在ベトナム日本国大使　殿"],[3,"招へい人","Người mời","Bạn trả chi phí (bạn cũng là người bảo lãnh) thì ghi 「省略」. Thông tin của bạn nằm ở tờ 身元保証書.","省略"],[4,"国籍","Quốc tịch người sang","Ghi ベトナム.","ベトナム"],[5,"職業","Nghề nghiệp người sang","Viết tiếng Nhật.","年金受給者"],[6,"氏名","Họ tên người sang","Chữ Latin in hoa, đúng như hộ chiếu. Đi 2 người: ghi người đứng tên, ô ほか ghi 1 (名).","NGUYEN THI B"],[7,"生年月日（西暦）","Ngày sinh, tuổi","Dương lịch. Tuổi tính đến ngày viết giấy.","1965年3月15日生　61歳"],[8,"1 招へい目的","Mục đích mời","Web ghép sẵn ở phần Thư mời. Dài quá 3 dòng thì ghi 「別紙のとおり」 và in thêm tờ 別紙.","親族訪問（出産前後の家事・育児補助）"],[9,"2 招へい経緯","Hoàn cảnh dẫn tới việc mời","Web ghép từ các lý do bạn chọn.","招へい人夫婦は共働きで、日中に子どもの世話をする人がいない。"],[10,"3 申請人との関係","Quan hệ với người sang","Người sang là gì của bạn.","申請人は招へい人の母である。"]],"taizai":[[1,"令和　年　月　日","Ngày viết giấy","Giống ngày ở thư mời.","令和8年12月12日"],[2,"査証申請人　ほか　名","Tên người sang","Người đứng tên; đi 2 người thì ghi ほか1名.","NGUYEN THI B"],[3,"年月日","Ngày","Dòng đầu là ngày đến, dòng cuối là ngày về. Những ngày giống nhau gộp thành \"02.21～03.09\", đúng như hướng dẫn của 外務省.","2027.02.20\n02.21～05.09\n05.10"],[4,"行動予定","Việc làm trong ngày","Ngày đến, ngày về ghi chuyến bay và sân bay nếu đã biết.","ハノイから成田空港着\n招へい人宅で家事・育児の補助\n成田空港からハノイへ帰国"],[5,"連絡先","Liên lạc","Nhà bạn và số điện thoại.","招へい人宅 Tel.090-1234-5678"],[6,"宿泊予定先","Nơi ở","Nhà bạn: 招へい人宅 và địa chỉ. Những dòng sau ghi 同上 (như trên).","招へい人宅\n東京都新宿区四谷1-6-1"]],"hosho":[[1,"令和　年　月　日","Ngày viết giấy","Giống ngày ở thư mời.","令和8年12月12日"],[2,"在　日本国　大使□／総領事□","Nơi nhận hồ sơ","Ghi tên nơi nộp, đánh dấu ô 大使 hoặc 総領事.","在ベトナム日本国　☑大使"],[3,"ビザ申請人","Người sang","Giống thư mời: quốc tịch, nghề, tên, giới tính, ngày sinh.","NGUYEN THI B　年金受給者　1965年3月15日生"],[4,"住所","Địa chỉ người bảo lãnh (bạn)","Tiếng Nhật, đúng như 住民票.","〒160-0004\n東京都新宿区四谷1-6-1"],[5,"職業","Nghề nghiệp","Nghề và tên công ty.","会社員（〇〇株式会社）"],[6,"氏名","Họ tên","Như trên 在留カード.","NGUYEN VAN A"],[7,"生年月日","Ngày sinh","Dương lịch, kèm tuổi.","1993年4月12日生　33歳"],[8,"電話番号","Điện thoại","Số gọi được ở Nhật. Không có fax thì để trống ô ＦＡＸ.","090-1234-5678"],[9,"申請人との関係","Quan hệ với người sang","Bạn là gì của người sang, viết rõ: 申請人の娘 (con gái), 申請人の息子 (con trai), 申請人の息子の妻 (con dâu), 申請人の娘の夫 (con rể).","申請人の娘"]],"meibo":[[1,"令和　年　月　日","Ngày viết giấy","Giống ngày ở thư mời.","令和8年12月12日"],[2,"査証申請人","Người thứ nhất","Mỗi người một khung: quốc tịch, nghề, tên (chữ Latin như hộ chiếu), khoanh 男 hoặc 女, ngày sinh.","NGUYEN VAN C　年金受給者　1962年1月5日生\nNGUYEN THI B　年金受給者　1965年3月15日生"],[3,"招へい人と申請人との関係 / 身元保証人と申請人との関係","Quan hệ","Dòng 1: người sang là gì của người mời. Dòng 2: người mời và người bảo lãnh là một người thì ghi 「同上」.","申請人は招へい人の母　/　同上"]],"shinsei":[[1,"Surname","Họ","Chỉ ghi họ, chữ in hoa, không dấu, giống dòng \"Họ\" trên hộ chiếu.","NGUYEN"],[2,"Given and middle names","Tên đệm và tên","Phần còn lại của họ tên, đúng thứ tự trên hộ chiếu.","THI B"],[3,"Date of birth","Ngày sinh","Ngày / tháng / năm, năm đủ 4 số.","15/03/1965"],[4,"Place of birth","Nơi sinh","Tỉnh/thành phố, rồi tên nước. Không dấu.","NAM DINH, VIET NAM"],[5,"Sex · Marital status","Giới tính, hôn nhân","Đánh dấu Male (nam) hoặc Female (nữ). Hôn nhân: Single (độc thân), Married (có vợ/chồng), Widowed (góa), Divorced (ly hôn).","Female · Married"],[6,"Nationality","Quốc tịch","Ghi VIET NAM.","VIET NAM"],[7,"ID No.","Số căn cước","12 số trên thẻ căn cước công dân.","036165001234"],[8,"Passport type","Loại hộ chiếu","Hộ chiếu thường: đánh dấu Ordinary.","Ordinary"],[9,"Passport No.","Số hộ chiếu","Chép đúng từng chữ, từng số ở góc trên bên phải trang thông tin hộ chiếu.","C1234567"],[10,"Place of issue · Date of issue","Nơi cấp, ngày cấp","Chép mục nơi cấp trên hộ chiếu, không dấu. Ngày theo ngày / tháng / năm.","CUC QUAN LY XUAT NHAP CANH · 05/01/2024"],[11,"Issuing authority · Date of expiry","Cơ quan cấp, ngày hết hạn","Cơ quan cấp ghi trên hộ chiếu. Ngày hết hạn ghi ngày / tháng / năm.","IMMIGRATION DEPARTMENT · 05/01/2034"],[12,"Purpose of visit","Mục đích sang Nhật","Viết ngắn bằng tiếng Anh, khớp với thư mời 招へい理由書. Ô Certificate of Eligibility No. để trống.","VISITING MY DAUGHTER (CHILD CARE)"],[13,"Intended length of stay · Date of arrival","Số ngày ở, ngày đến","Số ngày từ ngày đến tới ngày về (tính cả hai ngày). Ngày đến ghi ngày / tháng / năm.","80 DAYS · 20/02/2027"],[14,"Port of entry · Name of airline","Sân bay, hãng bay","Sân bay đến ở Nhật và tên hãng bay.","NARITA · VIETNAM AIRLINES"],[15,"Names and addresses of hotels or persons","Người sẽ ở cùng ở Nhật","Tên, số điện thoại, địa chỉ của con ở Nhật. Con sẽ gửi sẵn dòng này.","NGUYEN VAN A · 090-1234-5678\n1-6-1 YOTSUYA, SHINJUKU-KU, TOKYO"],[16,"Previous stays in Japan","Những lần sang Nhật trước","Chưa từng sang thì ghi NONE.","NONE"],[17,"Current residential address · Tel. · Mobile","Địa chỉ ở Việt Nam, điện thoại","Địa chỉ không dấu. Điện thoại ghi cả mã nước +84.","SO 12, PHO HUE, HAI BA TRUNG, HA NOI\n+84 912 345 678"],[18,"Current profession or occupation","Nghề nghiệp","Tiếng Anh. Nghỉ hưu thì phần nơi làm việc bên dưới để trống.","RETIRED"],[19,"Partner's profession","Nghề của vợ/chồng","Không bắt buộc. Ghi nghề của chồng/vợ.","RETIRED"],[20,"Guarantor or reference in Japan","Người bảo lãnh ở Nhật (con)","Tên, điện thoại, địa chỉ, ngày sinh, giới tính, quan hệ, nghề, quốc tịch và tư cách lưu trú của con ở Nhật.","NGUYEN VAN A · 090-1234-5678\n1-6-1 YOTSUYA, SHINJUKU-KU, TOKYO\n12/04/1993\nDAUGHTER\nCOMPANY EMPLOYEE\nVIET NAM / ENGINEER/HUMANITIES/INT'L SERVICES"],[21,"Inviter in Japan","Người mời","Người mời và người bảo lãnh là một người: ghi SAME AS ABOVE, đúng như mẫu dặn.","SAME AS ABOVE"],[22,"Have you ever...?","6 câu hỏi về tiền án","Chưa từng phạm tội, chưa bị trục xuất: đánh dấu No cả 6 dòng. Bị án treo cũng phải chọn Yes.","No (cả 6 dòng)"],[23,"Date of application · Signature","Ngày nộp, chữ ký","Ngày nộp ghi ngày / tháng / năm. Ký tay vào ô Signature of applicant.","10/01/2027"]]};
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS = {get(k, d){ try { return JSON.parse(localStorage.getItem(k)) || d; } catch(e){ return d; } }, set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }};
try { const t = (localStorage.getItem('bhs-theme') || '').replace(/"/g, ''); if (t) document.body.dataset.t = t; } catch(e){}
const T = LS.get('don3-t', {}), V = LS.get('don3-v', {});
const MOFA = 'https://www.mofa.go.jp/mofaj/files/';
const F = {
  shinsei:{t:'Tờ khai xin visa', j:'査証申請書', url:'https://www.mofa.go.jp/mofaj/files/000124525.pdf', local:'forms/shinsei.pdf'},
  shohei:{t:'Thư mời', j:'招へい理由書', url:MOFA + '000472928.pdf', local:'forms/shohei.pdf'},
  taizai:{t:'Lịch trình ở Nhật', j:'滞在予定表', url:MOFA + '000472934.pdf', local:'forms/taizai.pdf'},
  hosho:{t:'Thư bảo lãnh', j:'身元保証書', url:MOFA + '000472926.pdf', local:'forms/hosho.pdf'},
  meibo:{t:'Danh sách người xin visa', j:'申請人名簿', url:MOFA + '000472930.pdf', local:'forms/meibo.pdf'},
};
const SET = {
  nam:{ten:'Bộ miền Nam', ai:'Mẹ vợ và chị hai của vợ (2 người)', noi:'Tổng lãnh sự quán Nhật tại TP.HCM', gui:'在ホーチミン日本国総領事', vung:'Người ở từ Đắk Lắk trở vào nộp ở đây.', xet:'Ít nhất 5 ngày làm việc kể từ hôm sau ngày nhận hồ sơ.',
    trang:'https://www.hcmcgj.vn.emb-japan.go.jp/itpr_ja/shinzoku_homon_mokuteki_de_tanki_taizai_sasho.html', daily:'https://www.hcmcgj.vn.emb-japan.go.jp/visa/RegisteredOutsourcingOffices.pdf', phi:'https://www.hcmcgj.vn.emb-japan.go.jp/visa/R8_Visa_Fee.pdf',
    mauShinsei:'https://www.hcmcgj.vn.emb-japan.go.jp/visa/20120229_kinyuu_mihon.PDF', mauTaizai:'https://www.hcmcgj.vn.emb-japan.go.jp/visa/visa_taizai_yotei_hyo_nihongo_mihon.pdf',
    nguoi:[{k:'mevo', t:'Mẹ vợ'}, {k:'chivo', t:'Chị hai của vợ'}]},
  bac:{ten:'Bộ miền Bắc', ai:'Mẹ bạn (1 người)', noi:'Đại sứ quán Nhật tại Hà Nội', gui:'在ベトナム日本国大使', vung:'Người ở từ Hà Tĩnh trở ra nộp ở đây.', xet:'Ít nhất 6 ngày làm việc kể từ hôm sau ngày nhận hồ sơ.',
    trang:'https://www.vn.emb-japan.go.jp/itpr_ja/JP_SVisaFAM.html', daily:'https://www.vn.emb-japan.go.jp/itpr_ja/JP_VisaAGCY.html', phi:'https://www.vn.emb-japan.go.jp/itpr_ja/JP_VisaFee.html',
    mauShinsei:'https://www.vn.emb-japan.go.jp/files/100415676.pdf', mauTaizai:'https://www.vn.emb-japan.go.jp/files/000399838.pdf',
    nguoi:[{k:'me', t:'Mẹ bạn'}]},
};
const v = k => (V[k] || '').trim();
const ph = (k, label) => v(k) || '【' + label + '】';
const wa = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return '令和' + (y - 2018) + '年' + m + '月' + d + '日'; };
const days = (a, b) => { if (!a || !b) return []; const out = [], d = new Date(a + 'T00:00:00Z'), e = new Date(b + 'T00:00:00Z'); while (d <= e && out.length < 120){ out.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); } return out; };
const soNgay = s => days(v(s + '_den'), v(s + '_ve')).length;

/* ---------- Giấy bên Nhật (bạn làm) ---------- */
function jpItems(s){
  const S = SET[s], many = S.nguoi.length > 1;
  const it = [
    {id:'shohei', f:'shohei', nm:'Thư mời 招へい理由書', so:'1 bản cho bộ này', meta:'Bạn viết và ký. Gửi đến: ' + S.gui + '.',
      lay:['Web đã điền sẵn tờ này từ thông tin bạn nhập, xem ở phần Giấy đã điền sẵn phía trên. Bạn chỉ cần in và ký tên.', 'Mục lý do mời phải viết cụ thể: mời ai, sang làm gì, ở đâu, bao lâu. Không ghi chung chung "thăm thân".', many ? 'Bộ này có 2 người: ở ô người xin visa ghi 「別添申請人名簿のとおり」 (theo danh sách đính kèm) và kèm Danh sách người xin visa.' : 'Bộ này có 1 người: ghi thẳng thông tin của mẹ bạn.', 'Đoạn lý do mời bằng tiếng Nhật do web ghép từ các ý bạn chọn ở tab Nhập thông tin. Nếu dài quá ô trên giấy, web in thêm tờ 別紙 kèm theo.']},
    {id:'taizai', f:'taizai', nm:'Lịch trình ở Nhật 滞在予定表', so:'1 bản cho bộ này', meta:'Bên Nhật phải tự viết. Nếu cơ quan thấy do người sang viết, visa có thể bị từ chối.',
      lay:['Ghi đủ ngày đến, ngày về, số chuyến bay, sân bay.', s === 'bac' ? 'Đại sứ quán Hà Nội yêu cầu viết từng ngày một.' : 'Tổng lãnh sự quán TP.HCM cho gộp các ngày giống nhau, ví dụ 「令和9年3月2日～令和9年5月28日」.', 'Ghi rõ chỗ ở: địa chỉ và số điện thoại nhà bạn.', 'Web tự xếp lịch theo ngày đến, ngày về bạn nhập.' + (s === 'bac' ? ' Lịch dài hơn 17 ngày thì web in thêm trang.' : '')], mau:S.mauTaizai},
    {id:'hosho', f:'hosho', nm:'Thư bảo lãnh 身元保証書', so:'1 bản cho bộ này', meta:'Cần vì bạn trả toàn bộ chi phí. Thiếu một mục là hồ sơ không được nhận.',
      lay:['Gửi đến: ' + S.gui + '.', 'Điền đủ mọi ô, ký tên.', many ? 'Ở ô người xin visa ghi 「別添申請人名簿のとおり」.' : 'Ghi thông tin của mẹ bạn.']},
  ];
  if (many) it.push({id:'meibo', f:'meibo', nm:'Danh sách người xin visa 申請人名簿', so:'1 bản', meta:'Bắt buộc khi từ 2 người nộp cùng lúc.', lay:['Ghi mẹ vợ và chị hai của vợ, mỗi người một dòng: họ tên, giới tính, ngày sinh, nghề nghiệp, quốc tịch.']});
  it.push(
    {id:'juminhyo', nm:'Phiếu cư trú 住民票', so:'1 bản gốc cho bộ này (xin 2 bản cho cả hai bộ)', meta:'Ghi cả hộ, có quan hệ (続柄). Cấp trong vòng 3 tháng.',
      lay:['Xin ở quầy 区役所/市役所 nơi bạn ở, hoặc in ở máy trong cửa hàng tiện lợi bằng thẻ My Number.', 'Chọn: 世帯全員 (cả hộ), 続柄あり (có ghi quan hệ).', 'Người nước ngoài: không được lược mục nào, chỉ bỏ số My Number và 住民票コード. Nghĩa là phải có quốc tịch, tư cách lưu trú, thời hạn lưu trú, số thẻ cư trú.'],
      links:[['In ở cửa hàng tiện lợi: xem nơi bạn ở có làm được không', 'https://www.lg-waps.go.jp/01-04.html']]},
    {id:'thue', nm:'Giấy chứng nhận thu nhập 課税証明書', so:'1 bản cho bộ này (xin 2 bản)', meta:'Chứng minh bạn đủ tiền trả cho chuyến đi. Cả hai nơi không nhận 源泉徴収票.',
      lay:['Xin 課税（所得）証明書 năm gần nhất ở 区役所/市役所, có ghi tổng thu nhập (総所得). Có thể in ở máy cửa hàng tiện lợi bằng thẻ My Number.', 'Hoặc thay bằng 納税証明書（その2）xin ở 税務署.', s === 'nam' ? 'Tổng lãnh sự quán TP.HCM cũng nhận sao kê ngân hàng 6 tháng gần nhất (取引明細書) thay cho hai giấy trên.' : 'Đại sứ quán Hà Nội có thể yêu cầu thêm giấy xác nhận số dư ngân hàng (預金残高証明書) nếu cần.'],
      links:[['In ở cửa hàng tiện lợi: xem nơi bạn ở có làm được không', 'https://www.lg-waps.go.jp/01-04.html']]},
    {id:'zairyu', nm:'Bản chụp thẻ cư trú 在留カード', so:'Chụp 2 mặt, 1 bản', meta:s === 'nam' ? 'Của bạn. Nên kèm cả thẻ của vợ vì người sang là mẹ và chị của vợ.' : 'Của bạn.', lay:['Chụp mặt trước và mặt sau trên cùng một tờ A4.', 'Thẻ phải còn hạn.']}
  );
  if (s === 'nam') it.push({id:'passjp', nm:'Bản chụp hộ chiếu của bạn (và vợ)', so:'1 bản', meta:'Tổng lãnh sự quán TP.HCM yêu cầu khi người thân ở Nhật là người nước ngoài.', lay:['Chụp trang thông tin cá nhân.', 'Chụp thêm các trang có dấu nhập cảnh, dán tem lưu trú.']});
  return it;
}
/* ---------- Giấy bên Việt Nam (từng người) ---------- */
function vnItems(s, p){
  const it = [
    {id:'ho-chieu', nm:'Hộ chiếu', so:s === 'nam' ? 'Hộ chiếu gốc và 1 bản chụp trang thông tin' : 'Hộ chiếu gốc', meta:'Còn hạn đến sau ngày về.', lay:['Chưa có thì làm ở Phòng Quản lý xuất nhập cảnh Công an tỉnh, hoặc nộp trực tuyến trên Cổng dịch vụ công.', 'Thường mất khoảng 8 ngày làm việc.'], links:[['Cổng dịch vụ công Bộ Công an', 'https://dichvucong.bocongan.gov.vn/']]},
    {id:'to-khai', f:'shinsei', nm:'Tờ khai xin visa 査証申請書', so:'1 bản gốc', meta:'Người sang tự ký ở cuối, chữ ký giống hộ chiếu. Ghi ngày nộp.', lay:['Web đã điền sẵn bằng tiếng Anh, chữ in hoa, từ thông tin ở tab Nhập thông tin.', 'In ra, người sang tự ký tay ở cuối tờ, chữ ký giống hộ chiếu.', 'Dán ảnh. Không bấm ghim.'], mau:SET[s].mauShinsei},
    {id:'anh', nm:'Ảnh 4,5 × 3,5 cm', so:'1 tấm', meta:'Chụp trong 6 tháng gần đây. Không chỉnh sửa ảnh.', lay:['Chụp ở tiệm ảnh, nền trắng, nhìn thẳng.', 'Viết họ tên ra mặt sau ảnh rồi dán vào tờ khai.']},
  ];
  const qh = {
    mevo:['Giấy khai sinh của vợ bạn (có tên mẹ)', 'Giấy chứng nhận kết hôn của bạn và vợ'],
    chivo:['Giấy khai sinh của chị hai', 'Giấy khai sinh của vợ bạn (cùng bố mẹ với chị)', 'Giấy chứng nhận kết hôn của bạn và vợ'],
    me:['Giấy khai sinh của bạn (có tên mẹ)'],
  }[p.k];
  it.push({id:'quan-he', nm:'Giấy chứng minh quan hệ', so:'Mang bản gốc để xem, nộp bản sao', meta:qh.join(' · '),
    lay:['Mất bản gốc thì xin bản sao trích lục ở UBND xã/phường nơi đã đăng ký, hoặc trên Cổng dịch vụ công.', 'Tên bố mẹ trên các giấy phải khớp nhau để thấy rõ quan hệ.', s === 'nam' ? 'Theo Tổng lãnh sự quán TP.HCM: giấy phía Việt Nam phải mang bản gốc đến cho xem.' : 'Theo Đại sứ quán Hà Nội: mang bản gốc cho xem, nộp bản sao.'],
    links:[['Cổng dịch vụ công quốc gia', 'https://dichvucong.gov.vn/']]});
  if (s === 'bac') it.push(
    {id:'tai-chinh', nm:'Giấy chứng minh tài chính của mẹ', so:'1 bản gốc', meta:'Trang Đại sứ quán Hà Nội để mục này trong phần người xin visa phải nộp, kể cả khi bên Nhật trả tiền.', lay:['Chọn một trong hai: giấy xác nhận số dư tiết kiệm của ngân hàng, hoặc giấy xác nhận thu nhập do cơ quan cấp.', 'Mẹ còn đi làm nên dễ nhất là xin giấy xác nhận lương ở nơi làm việc, hoặc ra ngân hàng xin xác nhận số dư.']},
    {id:'ve', nm:'Xác nhận đặt chỗ vé máy bay', so:'1 bản', meta:'Chỉ đặt giữ chỗ. Đừng mua vé trước khi có visa.', lay:['Nhờ phòng vé hoặc hãng bay đặt giữ chỗ, in tờ xác nhận có tên, số chuyến, ngày bay.', 'Đi tàu thuỷ cũng được.']});
  return it;
}
/* ---------- Hiển thị ---------- */
const key = (s, p, id) => s + '|' + (p || 'jp') + '|' + id;
function guide(f){
  const rows = G[f] || []; if (!rows.length) return '';
  return `<details><summary>Hướng dẫn viết từng ô (${rows.length})</summary><div class="dtbw"><table><tr><th>Ô</th><th>Ghi gì</th><th>Ví dụ</th></tr>${rows.map(r => `<tr><td class="jp">${r[0]}. ${esc(r[1])}</td><td><b>${esc(r[2])}</b>. ${esc(r[3])}</td><td class="jp">${esc(r[4])}</td></tr>`).join('')}</table></div></details>`;
}
function item(s, p, x){
  const k = key(s, p, x.id), done = !!T[k], fm = x.f && F[x.f];
  const links = [];
  const fi = fm ? docsOf(s).list.findIndex(d => d[0] === x.f && (!d[1] || d[1].k === p)) : -1;
  if (fm) links.push(`<a href="${fm.url}" target="_blank" rel="noopener">Mẫu trống chính thức ↗</a>`, `<a href="${fm.local}" download>Mẫu trống lưu trên web</a>`);
  if (x.mau) links.push(`<a href="${x.mau}" target="_blank" rel="noopener">Mẫu đã điền của cơ quan ↗</a>`);
  if (fm && G[x.f]) links.push(`<a href="bo-me.html#h-${x.f}" target="_blank" rel="noopener">Xem cách điền có ảnh ↗</a>`);
  (x.links || []).forEach(([t, u]) => links.push(`<a href="${u}" target="_blank" rel="noopener">${esc(t)} ↗</a>`));
  return `<div class="dit${done ? ' done' : ''}"><input type="checkbox" data-k="${esc(k)}" ${done ? 'checked' : ''} aria-label="Đã xong: ${esc(x.nm)}"><div class="db">
    <div class="dnm">${esc(x.nm)}</div><div class="dmeta">${esc(x.so)}. ${esc(x.meta)}</div>
    ${fi >= 0 ? `<div class="dacts"><button class="btn pri" data-pdf="${s}" data-i="${fi}">Tải bản đã điền sẵn</button><button class="btn" data-print="${s}" data-i="${fi}">Mở bản đã điền để in</button></div>` : ''}
    ${links.length ? `<div class="dlk">${links.join('')}</div>` : ''}
    <details><summary>Cách làm</summary><ol>${x.lay.map(l => `<li>${esc(l)}</li>`).join('')}</ol></details>
    ${fm ? guide(x.f) : ''}</div></div>`;
}
function count(s){
  let n = 0, d = 0; const c = (p, arr) => arr.forEach(x => { n++; if (T[key(s, p, x.id)]) d++; });
  c(null, jpItems(s)); SET[s].nguoi.forEach(p => c(p.k, vnItems(s, p))); return [d, n];
}
const bar = ([d, n]) => `<div class="dbar"><i style="width:${n ? Math.round(d / n * 100) : 0}%"></i></div><div class="small">${d} / ${n} giấy xong</div>`;

function vTong(){
  const n1 = soNgay('nam'), n2 = soNgay('bac');
  return `<section class="card"><h1>Đón 3 người sang Nhật chăm cháu</h1>
    <p class="lead">Visa ngắn hạn thăm thân (短期滞在・親族訪問), ở tối đa 90 ngày một lần. Bạn trả toàn bộ chi phí nên cần thêm thư bảo lãnh và giấy chứng minh thu nhập của bạn.</p>
    <p class="lead">3 người ở 2 miền nên phải làm <b>2 bộ hồ sơ</b>, nộp ở 2 nơi khác nhau, qua đại lý ủy thác (không nộp thẳng ở cơ quan).</p></section>
  <div class="dtwo">${['nam', 'bac'].map(s => { const S = SET[s]; return `<section class="card"><h2>${S.ten}</h2>
    <ul class="dkv"><li><b>Ai sang:</b> ${esc(S.ai)}</li><li><b>Nộp ở:</b> ${esc(S.noi)}. ${esc(S.vung)}</li><li><b>Thời gian xét:</b> ${esc(S.xet)} Có thể lâu hơn nếu cơ quan hỏi thêm.</li></ul>
    <div class="dlk"><a class="dp" href="#${s}">Mở checklist</a><a href="${S.daily}" target="_blank" rel="noopener">Danh sách đại lý ↗</a><a href="${S.phi}" target="_blank" rel="noopener">Lệ phí ↗</a><a href="${S.trang}" target="_blank" rel="noopener">Trang chính thức ↗</a></div>
    ${bar(count(s))}</section>`; }).join('')}</div>
  <section class="card"><h2>Làm theo thứ tự</h2><ol class="dstep">
    <li><b>Chốt ngày sang và ngày về cho từng bộ</b>Tối đa 90 ngày. Trang Tổng lãnh sự quán TP.HCM cho nộp từ 3 tháng trước ngày sang. Nhập ngày ở tab Nhập thông tin, web tự viết lịch trình.${n1 > 90 || n2 > 90 ? '<div class="dnote">Bạn đang chọn quá 90 ngày. Visa này chỉ cho ở tối đa 90 ngày.</div>' : ''}</li>
    <li><b>Nhắn người nhà ở Việt Nam chuẩn bị</b>Hộ chiếu, ảnh 4,5 × 3,5, giấy khai sinh và giấy kết hôn. Mẹ bạn cần thêm giấy chứng minh tài chính và xác nhận đặt chỗ vé.</li>
    <li><b>Xin giấy ở Nhật</b>住民票 và 課税証明書, mỗi loại 2 bản (mỗi bộ 1 bản). Giấy phải cấp trong vòng 3 tháng tính đến ngày nộp.</li>
    <li><b>Viết và ký các tờ khai bên Nhật</b>Mỗi bộ một bản riêng: thư mời, lịch trình, thư bảo lãnh. Bộ miền Nam thêm danh sách người xin visa.</li>
    <li><b>Chụp thẻ cư trú và hộ chiếu</b>Thẻ cư trú 2 mặt. Bộ miền Nam chụp thêm hộ chiếu của bạn và vợ (trang thông tin, trang tem lưu trú).</li>
    <li><b>Gửi giấy về Việt Nam</b>Gửi 2 phong bì về 2 địa chỉ, ví dụ qua EMS. Giữ lại bản chụp tất cả.</li>
    <li><b>Người sang điền tờ khai, ký, mang tới đại lý</b>Xếp giấy theo đúng thứ tự trong checklist. Bộ có 2 người: đánh số thứ tự ở góc trên bên phải mỗi giấy để biết giấy của ai.</li>
    <li><b>Có visa rồi mới mua vé</b>Visa một lần có hạn 3 tháng kể từ ngày cấp. Nên mua bảo hiểm du lịch cho cả 3 người.</li></ol></section>`;
}
function vSet(s){
  const S = SET[s];
  return `<section class="card"><h1>${S.ten}: ${esc(S.ai)}</h1><p class="lead">Nộp ở ${esc(S.noi)}, qua đại lý ủy thác. ${esc(S.xet)}</p>${bar(count(s))}
    <div class="dlk"><a href="${S.daily}" target="_blank" rel="noopener">Danh sách đại lý ↗</a><a href="${S.trang}" target="_blank" rel="noopener">Danh sách giấy trên trang chính thức ↗</a><a href="#nhap">Nhập thông tin</a></div></section>
  ${vGiay(s)}
  <h2 style="margin:8px 4px 12px">Checklist</h2><div class="dtwo"><section class="card"><h2>Bạn làm ở Nhật</h2>${jpItems(s).map(x => item(s, null, x)).join('')}</section>
  <div>${S.nguoi.map(p => `<section class="card" style="margin-bottom:16px"><h2>${esc(p.t)} làm ở Việt Nam</h2>${vnItems(s, p).map(x => item(s, p.k, x)).join('')}</section>`).join('')}</div></div>`;
}
/* ---------- Nhập thông tin từng người ---------- */
const nOn = () => Object.keys(V).filter(k => k !== 'ly_do' && String(V[k] || '').trim()).length;
const luuText = () => { const t = localStorage.getItem('don3-luc'); return nOn() ? `Đã tự lưu ${nOn()} ô trên máy này${t ? ', lần cuối lúc ' + t : ''}. Lần sau mở lại trang trên máy này, thông tin vẫn còn.` : 'Chưa nhập ô nào. Web tự lưu ngay khi bạn gõ, không cần bấm nút lưu.'; };
function saveV(){
  LS.set('don3-v', V);
  const d = new Date(), t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ' ngày ' + d.getDate() + '/' + (d.getMonth() + 1);
  try { localStorage.setItem('don3-luc', t); } catch(e){}
  const el = document.getElementById('luu'); if (el) el.textContent = luuText();
}
const HS = window.HS_PROC;
const PPL = {toi:{t:'Bạn (người mời, người bảo lãnh)'}, mevo:{t:'Mẹ vợ', rel:'mil', set:'nam'}, chivo:{t:'Chị hai của vợ', rel:'sil', set:'nam'}, me:{t:'Mẹ bạn', rel:'m', set:'bac'}};
const opt = (list, cur, none) => (none ? `<option value="">${esc(none)}</option>` : '') + list.map(o => `<option value="${esc(o[0])}" ${String(cur) === String(o[0]) ? 'selected' : ''}>${esc(o[1])}</option>`).join('');
function fld(k, label, type, hint){
  const val = V[k] || '';
  if (Array.isArray(type)) return `<label>${esc(label)}<select data-v="${k}">${opt(type, val, hint || 'Chọn')}</select></label>`;
  return `<label>${esc(label)}<input type="${type || 'text'}" data-v="${k}" value="${esc(val)}" placeholder="${esc(hint || '')}" autocomplete="off"></label>`;
}
const SEX = [['男', 'Nam'], ['女', 'Nữ']], MAR = [['m', 'Đã kết hôn'], ['s', 'Độc thân'], ['w', 'Goá'], ['d', 'Ly hôn']], CRIME = [['no', 'Chưa từng'], ['yes', 'Có']];
const appFields = k => `<div class="dfl">${fld(k + '_ten', 'Họ tên (như hộ chiếu)', 'text', 'NGUYEN THI B')}${fld(k + '_gt', 'Giới tính', SEX)}${fld(k + '_sinh', 'Ngày sinh', 'date')}${fld(k + '_noisinh', 'Nơi sinh (như hộ chiếu)', 'text', 'HA NOI')}
  ${fld(k + '_nghe', 'Nghề nghiệp', HS.APP_JOBS.map(j => [j[0], j[1]]))}${fld(k + '_hn', 'Hôn nhân', MAR)}${fld(k + '_cccd', 'Số căn cước (12 số)', 'text', '036165001234')}${fld(k + '_hc', 'Số hộ chiếu', 'text', 'C1234567')}
  ${fld(k + '_hccap', 'Ngày cấp hộ chiếu', 'date')}${fld(k + '_hchan', 'Ngày hết hạn hộ chiếu', 'date')}${fld(k + '_hcnoi', 'Nơi cấp (như hộ chiếu, không dấu)', 'text', 'CUC QUAN LY XUAT NHAP CANH')}${fld(k + '_hccq', 'Cơ quan cấp (tiếng Anh)', 'text', 'IMMIGRATION DEPARTMENT')}
  ${fld(k + '_dc', 'Địa chỉ ở Việt Nam (không dấu cũng được)', 'text', 'SO 12 TRAN HUNG DAO, HA NOI')}${fld(k + '_dt', 'Điện thoại di động', 'text', '+84 912 345 678')}${fld(k + '_email', 'Email (không bắt buộc)', 'text')}${fld(k + '_sang', 'Đã từng sang Nhật? (chưa thì ghi NONE)', 'text', 'NONE')}${fld(k + '_tienan', 'Từng bị kết án ở bất kỳ nước nào?', CRIME)}</div>
  <h3>Nơi làm việc (ghi vào tờ khai visa, không dấu)</h3><div class="dfl">${fld(k + '_ctten', 'Tên cơ quan, công ty', 'text', 'CONG TY TNHH ABC')}${fld(k + '_ctdt', 'Điện thoại nơi làm', 'text', '+84 28 1234 5678')}${fld(k + '_ctdc', 'Địa chỉ nơi làm', 'text', 'SO 1 LE LOI, QUAN 1, TP HO CHI MINH')}</div>`;
const tripFields = s => `<div class="dfl">${fld(s + '_den', 'Ngày đến Nhật', 'date')}${fld(s + '_ve', 'Ngày về Việt Nam', 'date')}${fld(s + '_sb', 'Sân bay đến', HS.PORTS.map(x => [x[0], x[1] + ' · ' + x[2]]))}${fld(s + '_hang', 'Hãng bay', 'text', 'VIETNAM AIRLINES')}
  ${fld(s + '_bay_di', 'Số chuyến bay đi', 'text', 'VN310')}${fld(s + '_bay_ve', 'Số chuyến bay về', 'text', 'VN311')}${fld(s + '_viet', 'Ngày ghi trên thư mời, thư bảo lãnh', 'date')}${fld(s + '_nop', 'Ngày nộp hồ sơ (ghi cuối tờ khai visa)', 'date')}</div>`;
function vNhap(){
  const rs = V.ly_do || [];
  return `<section class="card"><h1>Nhập thông tin</h1><p class="lead">Nhập một lần, web tự điền vào mọi tờ khai của cả hai bộ. Ô nào để trống thì trên giấy cũng để trống. Thông tin chỉ lưu trên máy này, không gửi đi đâu.</p>
    <p class="dok" id="luu">${esc(luuText())}</p>
    <p class="small">Nhập dở cũng được, lúc nào rảnh mở lại nhập tiếp. Muốn chắc chắn hoặc muốn nhập tiếp trên máy khác, bấm "Tải file lưu" để giữ một bản, rồi dùng "Mở file lưu" trên máy kia. Safari có thể tự xoá dữ liệu nếu bạn không mở trang này hơn 7 ngày, nên thỉnh thoảng hãy tải file lưu.</p>
    <div class="dacts"><button class="btn" data-exp="1">Tải file lưu</button><label class="btn" style="cursor:pointer">Mở file lưu<input type="file" accept=".json,application/json" data-imp="1" hidden></label></div>
    <div class="dacts"><a class="btn pri" href="#nam">Xem giấy của mẹ vợ và chị hai</a><a class="btn pri" href="#bac">Xem giấy của mẹ bạn</a><button class="btn" data-clear="1">Xoá hết thông tin đã nhập</button></div></section>
  <section class="card"><h2>${esc(PPL.toi.t)}</h2><div class="dfl">${fld('toi_ten', 'Họ tên (như thẻ cư trú)', 'text', 'NGUYEN VAN A')}${fld('toi_gt', 'Giới tính', SEX)}${fld('toi_sinh', 'Ngày sinh', 'date')}${fld('toi_zip', 'Mã bưu điện', 'text', '160-0004')}
    ${fld('toi_dcn', 'Địa chỉ ở Nhật (tiếng Nhật)', 'text', '東京都新宿区四谷1-6-1')}${fld('toi_dce', 'Địa chỉ ở Nhật (chữ Latin, cho tờ khai visa)', 'text', '1-6-1 YOTSUYA, SHINJUKU-KU, TOKYO')}${fld('toi_dt', 'Số điện thoại', 'text', '090-1234-5678')}
    ${fld('toi_nghe', 'Nghề nghiệp', HS.INV_JOBS.map(j => [j[0], j[1]]))}${fld('toi_ct', 'Tên công ty (tiếng Nhật)', 'text', '株式会社さくら')}${fld('toi_tc', 'Tư cách lưu trú (như thẻ cư trú)', HS.STATUS.map(x => [x[0], x[1]]))}</div></section>
  <section class="card"><h2>Em bé và lý do mời</h2><div class="dfl">${fld('be_tt', 'Bé đã sinh chưa?', [['due', 'Chưa sinh (dự sinh)'], ['born', 'Đã sinh']])}${fld('be_ngay', 'Ngày sinh hoặc ngày dự sinh', 'date')}${fld('be_thu', 'Bé là con thứ mấy?', [['1', 'Con đầu'], ['2', 'Con thứ hai'], ['3', 'Con thứ ba']])}</div>
    <h3>Lý do cần người sang giúp (chọn các ý đúng, web ghép thành đoạn tiếng Nhật trong thư mời)</h3>${HS.REASONS.map(r => `<label class="dchk"><input type="checkbox" data-ly="${r[0]}" ${rs.includes(r[0]) ? 'checked' : ''}> ${esc(r[1])}</label>`).join('')}</section>
  <div class="dtwo"><section class="card"><h2>${SET.nam.ten}: chuyến đi</h2>${tripFields('nam')}</section><section class="card"><h2>${SET.bac.ten}: chuyến đi</h2>${tripFields('bac')}</section></div>
  ${['mevo', 'chivo', 'me'].map(k => `<section class="card"><h2>${esc(PPL[k].t)} <span class="small">(${SET[PPL[k].set].ten})</span></h2>${appFields(k)}</section>`).join('')}`;
}
/* ---------- Ghép dữ liệu thành hồ sơ cho từng bộ (dùng chung bộ toạ độ ô của bo-me.js) ---------- */
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const SEXDEF = {toi:'男', mevo:'女', chivo:'女', me:'女'};
function app(k){
  const g = f => v(k + '_' + f);
  return {k, nh:PPL[k].t, rel:PPL[k].rel, sex:g('gt') || SEXDEF[k], name:g('ten'), birth:g('sinh'), pob:g('noisinh'), job:g('nghe'), cccd:g('cccd'), passNo:g('hc'), passIssue:g('hccap'), passExp:g('hchan'),
    passPlace:g('hcnoi'), passAuth:g('hccq'), addrVn:g('dc'), mobile:g('dt'), tel:'', email:g('email'), prev:g('sang') || 'NONE', mar:g('hn'), crime:g('tienan'), empName:g('ctten'), empTel:g('ctdt'), empAddr:g('ctdc')};
}
function buildS(s){
  const S = HS.blank(), t = f => v(s + '_' + f);
  Object.assign(S, {kan:s === 'nam' ? 'hcm' : 'hanoi', pay:'me', date:t('viet') || today(), apply:t('nop'), reasons:V.ly_do || [], daily:s === 'bac',
    child:{state:v('be_tt') === 'born' ? 'born' : 'due', date:v('be_ngay'), order:v('be_thu') || '1'},
    trip:{arr:t('den'), dep:t('ve'), port:t('sb'), air:t('hang'), fin:t('bay_di'), fout:t('bay_ve')}});
  S.inv = {name:v('toi_ten'), sex:v('toi_gt') || '男', birth:v('toi_sinh'), zip:v('toi_zip'), addrJp:v('toi_dcn'), addrEn:v('toi_dce'), tel:v('toi_dt'), job:v('toi_nghe'), company:v('toi_ct'), status:v('toi_tc')};
  S._apps = SET[s].nguoi.map(p => app(p.k));
  return S;
}
const ROWS = 17;
/* Danh sách trang cần in của 1 tờ: [{img, w, h, cells}] */
function pagesOf(id, S, p){
  const F = HS.FORMS[id];
  if (id === 'taizai'){
    const rows = HS.schedule(S), head = HS.cellsTaizai(Object.assign({}, S, {trip:Object.assign({}, S.trip, {arr:'', dep:''})})), out = [];
    for (let i = 0; i < Math.max(1, rows.length); i += ROWS){
      const part = rows.slice(i, i + ROWS);
      out.push({img:F.pages[0].img, w:F.pages[0].w, h:F.pages[0].h, cells:head.concat(part.flatMap((row, r) => row.map((t, j) => ({r:[HS.COLX[j], HS.ROW0 + r * HS.ROWH + 1, 120, HS.ROWH - 2], t}))))});
    }
    return out;
  }
  const cs = F.cells(S, p);
  return F.pages.map((pg, i) => ({img:pg.img, w:pg.w, h:pg.h, cells:cs[i] || []}));
}
function docsOf(s){
  const S = buildS(s), list = [['shohei'], ['taizai'], ['hosho']];
  if (S._apps.length > 1) list.push(['meibo']);
  S._apps.forEach(p => list.push(['shinsei', p]));
  return {S, list};
}
/* ---------- Vẽ chữ đen lên ảnh tờ khai ---------- */
const FONT = '"Noto Sans JP","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
function wrapT(ctx, text, maxW){ const out = []; String(text).split('\n').forEach(line => { let cur = ''; for (const ch of line){ if (ctx.measureText(cur + ch).width > maxW && cur){ out.push(cur); cur = ''; } cur += ch; } out.push(cur); }); return out; }
function drawCells(ctx, cells, k){
  ctx.fillStyle = '#000'; ctx.strokeStyle = '#000'; ctx.textBaseline = 'alphabetic';
  cells.forEach(c => {
    const [x, y, w, h] = c.r.map(n => n * k);
    if (c.o){ ctx.lineWidth = 1.2 * k; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.stroke(); return; }
    const t = String(c.t == null ? '' : c.t).trim(); if (!t) return;
    const numeric = /^[\d,.]+$/.test(t) && w < 60 * k;
    let fs = Math.min(11 * k, h * .9), lines;
    for (;;){ ctx.font = `500 ${fs}px ${FONT}`; lines = wrapT(ctx, t, w - 4 * k); if (lines.length * fs * 1.15 <= h + .5 || fs <= 4 * k) break; fs -= .25 * k; }
    const top = y + Math.max(0, (h - lines.length * fs * 1.15) / 2) + fs * .9;
    lines.forEach((l, i) => { const lw = ctx.measureText(l).width; ctx.fillText(l, numeric ? x + w - 2 * k - lw : t === '✓' ? x + (w - lw) / 2 : x + 2 * k, top + i * fs * 1.15); });
  });
}
function paint(){
  document.querySelectorAll('.dsheet').forEach(el => {
    const s = el.dataset.set, d = docsOf(s), it = d.list[+el.dataset.i], pg = pagesOf(it[0], d.S, it[1])[+el.dataset.pg]; if (!pg) return;
    const c = el.querySelector('canvas'), k = 2; c.width = pg.w * k; c.height = pg.h * k; drawCells(c.getContext('2d'), pg.cells, k);
  });
}
/* ---------- Tạo PDF ---------- */
const bytesCache = {};
async function loadBytes(u){ if (!bytesCache[u]){ const r = await fetch(u); if (!r.ok) throw new Error('Không tải được ' + u); bytesCache[u] = await r.arrayBuffer(); } return bytesCache[u]; }
async function overlay(pdf, page, cells, w, h){
  const k = 3, c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  drawCells(c.getContext('2d'), cells, k);
  const png = await pdf.embedPng(c.toDataURL('image/png')); page.drawImage(png, {x:0, y:0, width:w, height:h});
}
async function textPage(pdf, title, blocks){
  const W = 595.3, H = 841.9, k = 2.5, c = document.createElement('canvas'); c.width = W * k; c.height = H * k;
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.fillStyle = '#000';
  let y = 70 * k; ctx.font = `700 ${16 * k}px ${FONT}`; ctx.fillText(title, 57 * k, y); y += 30 * k;
  blocks.forEach(([h, t]) => { ctx.font = `700 ${11 * k}px ${FONT}`; ctx.fillText(h, 57 * k, y); y += 18 * k; ctx.font = `400 ${10.5 * k}px ${FONT}`;
    wrapT(ctx, t, (W - 114) * k).forEach(l => { ctx.fillText(l, 57 * k, y); y += 17 * k; }); y += 12 * k; });
  const page = pdf.addPage([W, H]); const png = await pdf.embedPng(c.toDataURL('image/png')); page.drawImage(png, {x:0, y:0, width:W, height:H});
}
async function makeDoc(id, S, p){
  const F = HS.FORMS[id], PL = window.PDFLib, src = await PL.PDFDocument.load(await loadBytes(F.file));
  if (F.acro){
    const form = src.getForm();
    for (const x of HS.visaFields(S, p)){
      try {
        if (x.radio){ if (x.v) form.getRadioGroup(x.radio).select(x.v); }
        else if (x.dd){ form.getDropdown(x.dd).select(x.t); }
        else if (String(x.t || '').trim()){ const tf = form.getTextField(x.f), m = tf.getMaxLength(); let t = String(x.t); if (m && t.length > m) t = t.replace(/\s+/g, ''); tf.setText(m ? t.slice(0, m) : t); }
      } catch(e){ console.warn('Bỏ qua ô', x.f || x.radio, e.message); }
    }
    try { form.updateFieldAppearances(); form.flatten(); } catch(e){ console.warn('Không làm phẳng được tờ khai', e.message); }
    return src;
  }
  try { const fm = src.getForm(); fm.getFields().forEach(f => fm.removeField(f)); } catch(e){}
  const pages = pagesOf(id, S, p), pdf = await PL.PDFDocument.create();
  for (const pg of pages){ const [cp] = await pdf.copyPages(src, [0]); try { cp.node.delete(PL.PDFName.of('Annots')); } catch(e){} pdf.addPage(cp); await overlay(pdf, cp, pg.cells, pg.w, pg.h); }
  if (id === 'shohei'){
    const L = HS.letter(S), long = ['purpose', 'keii', 'rel'].filter(k => !HS.fits(k, L[k]));
    if (long.length) await textPage(pdf, '別紙（招へい理由書）', [['1　招へい目的', L.purpose], ['2　招へい経緯', L.keii], ['3　申請人との関係', L.rel]]);
  }
  return pdf;
}
async function makeSet(s, only){
  const d = docsOf(s), PL = window.PDFLib, out = await PL.PDFDocument.create();
  for (let i = 0; i < d.list.length; i++){
    if (only != null && i !== only) continue;
    const it = d.list[i], doc = await makeDoc(it[0], d.S, it[1]);
    (await out.copyPages(doc, doc.getPageIndices())).forEach(pg => out.addPage(pg));
  }
  return new Blob([await out.save()], {type:'application/pdf'});
}
const fileName = (s, i) => { const d = docsOf(s), it = i == null ? null : d.list[i]; if (!it) return `ho-so-${s === 'nam' ? 'mien-nam' : 'mien-bac'}-da-dien.pdf`;
  return `${HS.FORMS[it[0]].j}${it[1] ? '-' + it[1].k : ''}-da-dien.pdf`; };
/* Những ô còn trống của từng bộ */
function thieu(s){
  const out = [], need = (k, f, t) => { if (!v(k + '_' + f)) out.push(t); };
  [['ten', 'họ tên'], ['sinh', 'ngày sinh'], ['zip', 'mã bưu điện'], ['dcn', 'địa chỉ tiếng Nhật'], ['dce', 'địa chỉ chữ Latin'], ['dt', 'điện thoại'], ['nghe', 'nghề nghiệp'], ['tc', 'tư cách lưu trú']].forEach(([f, t]) => need('toi', f, 'Bạn: ' + t));
  ['den', 've', 'sb'].forEach(f => { if (!v(s + '_' + f)) out.push('Chuyến đi: ' + ({den:'ngày đến', ve:'ngày về', sb:'sân bay'})[f]); });
  if (!v('be_ngay')) out.push('Ngày sinh (dự sinh) của bé');
  SET[s].nguoi.forEach(p => [['ten', 'họ tên'], ['sinh', 'ngày sinh'], ['noisinh', 'nơi sinh'], ['nghe', 'nghề nghiệp'], ['hn', 'hôn nhân'], ['cccd', 'số căn cước'], ['hc', 'số hộ chiếu'], ['hccap', 'ngày cấp hộ chiếu'], ['hchan', 'hạn hộ chiếu'], ['dc', 'địa chỉ'], ['dt', 'điện thoại'], ['tienan', 'câu tiền án'], ['ctten', 'nơi làm việc']].forEach(([f, t]) => need(p.k, f, p.t + ': ' + t)));
  return out;
}
function vGiay(s){
  const d = docsOf(s), miss = thieu(s), n = days(d.S.trip.arr, d.S.trip.dep).length;
  return `<section class="card"><h2>Giấy đã điền sẵn</h2><p class="lead">Chữ màu đen, đặt đúng vào từng ô của mẫu chính thức. Xem trước bên dưới, rồi tải PDF hoặc mở để in. In khổ A4, chọn tỉ lệ 100% (không chọn "vừa trang").</p>
    <p class="small">${s === 'nam' ? 'Bộ này chỉ có giấy của mẹ vợ và chị hai của vợ. Giấy của mẹ bạn nằm ở <a href="#bac">Bộ miền Bắc</a>.' : 'Bộ này chỉ có giấy của mẹ bạn. Giấy của mẹ vợ và chị hai nằm ở <a href="#nam">Bộ miền Nam</a>.'} Thông tin của bạn nằm ở thư bảo lãnh, lịch trình và tờ khai visa. Trong thư mời, ô người mời ghi 「省略」 (lược bỏ) vì bạn cũng là người bảo lãnh.</p>
    ${miss.length ? `<div class="dnote">Còn ${miss.length} ô chưa nhập: ${esc(miss.slice(0, 8).join(', '))}${miss.length > 8 ? '…' : ''}. <a href="#nhap">Nhập thông tin</a></div>` : '<div class="dok">Đã nhập đủ thông tin cho bộ này.</div>'}
    ${n > 90 ? '<div class="dnote">Ngày đến và ngày về đang cách nhau quá 90 ngày.</div>' : ''}
    <div class="dacts"><button class="btn pri" data-pdf="${s}">Tải cả bộ PDF</button><button class="btn" data-print="${s}">Mở cả bộ để in</button></div>
    ${d.list.map((it, i) => { const F = HS.FORMS[it[0]], pgs = pagesOf(it[0], d.S, it[1]);
      return `<details class="dform"${i === 0 ? ' open' : ''}><summary><b>${esc(F.j)}</b> ${esc(F.t)}${it[1] ? ' · ' + esc(it[1].nh) : ''} <span class="small">(${pgs.length} trang)</span></summary>
        <div class="dacts"><button class="btn" data-pdf="${s}" data-i="${i}">Tải PDF tờ này</button><button class="btn" data-print="${s}" data-i="${i}">Mở để in</button></div>
        <div class="dsheets">${pgs.map((pg, j) => `<div class="dsheet" data-set="${s}" data-i="${i}" data-pg="${j}"><img src="${pg.img}" alt="${esc(F.j)} trang ${j + 1}" width="${pg.w}" height="${pg.h}" loading="lazy"><canvas></canvas></div>`).join('')}</div></details>`; }).join('')}</section>`;
}
function vLuuY(){
  return `<section class="card"><h1>Lưu ý</h1><ul class="dkv">
    <li><b>90 ngày là tối đa.</b> Một số video nói 180 ngày, nhưng visa ngắn hạn chỉ cho ở tối đa 90 ngày mỗi lần. Muốn ở lâu hơn phải xin gia hạn ở Cục Xuất nhập cảnh, và chỉ được khi có lý do đặc biệt.</li>
    <li><b>Giấy cấp trong vòng 3 tháng.</b> Cả hai nơi yêu cầu mọi giấy phải cấp trong vòng 3 tháng tính đến ngày nộp.</li>
    <li><b>Giấy bên Nhật nộp bản chụp cũng được,</b> nhưng cơ quan có thể đòi bản gốc. Nên giữ bản gốc ở nhà, hoặc xin dư 1 bản.</li>
    <li><b>Bị từ chối thì phải chờ 6 tháng</b> mới được xin lại cùng mục đích. Khai đúng sự thật, giấy giả là bị từ chối ngay.</li>
    <li><b>Cơ quan có thể hỏi thêm giấy hoặc gọi phỏng vấn.</b> Khi đó thời gian xét có thể kéo dài vài tuần. Tháng 2 đến tháng 4 và tháng 9 đến tháng 10 thường đông, nên nộp sớm.</li>
    <li><b>Giấy xác nhận đang làm việc ở Nhật (在職証明書)</b> không có trong danh sách của cả hai nơi. Có thì mang theo, không bắt buộc.</li>
    <li><b>Bản dịch:</b> trang chính thức không nói giấy tiếng Việt phải dịch. Hỏi lại đại lý khi nộp.</li>
    <li><b>Mẹ ở tỉnh từ Quảng Trị đến Gia Lai</b> thì nộp ở Tổng lãnh sự quán Nhật tại Đà Nẵng, không phải Hà Nội.</li></ul>
    <div class="dlk"><a href="https://www.vn.emb-japan.go.jp/itpr_ja/JP_SVisaFAM.html" target="_blank" rel="noopener">Đại sứ quán Hà Nội: danh sách giấy ↗</a><a href="https://www.hcmcgj.vn.emb-japan.go.jp/itpr_ja/shinzoku_homon_mokuteki_de_tanki_taizai_sasho.html" target="_blank" rel="noopener">Tổng lãnh sự quán TP.HCM: danh sách giấy ↗</a><a href="https://www.moj.go.jp/isa/applications/procedures/16-3.html" target="_blank" rel="noopener">Gia hạn lưu trú (Cục Xuất nhập cảnh) ↗</a></div></section>`;
}
const TABS = [['tong', 'Tổng quan'], ['nam', 'Bộ miền Nam'], ['bac', 'Bộ miền Bắc'], ['nhap', 'Nhập thông tin'], ['luuy', 'Lưu ý']];
function render(){
  const h = (location.hash.slice(1) || 'tong'), cur = TABS.some(t => t[0] === h) ? h : 'tong';
  const tabs = `<nav class="dtabs" aria-label="Đón bố mẹ">${TABS.map(([k, t]) => { const c = (k === 'nam' || k === 'bac') ? count(k) : null; return `<a href="#${k}" class="${k === cur ? 'on' : ''}">${t}${c ? `<b>${c[0]}/${c[1]}</b>` : ''}</a>`; }).join('')}</nav>`;
  $('#app').innerHTML = tabs + ({tong:vTong, nam:() => vSet('nam'), bac:() => vSet('bac'), nhap:vNhap, luuy:vLuuY}[cur])();
  paint();
}
const keep = () => { const y = scrollY, op = [...document.querySelectorAll('details')].map(d => d.open); render(); document.querySelectorAll('details').forEach((d, i) => { if (op[i] != null) d.open = op[i]; }); scrollTo(0, y); };
document.addEventListener('change', e => {
  const c = e.target.closest('[data-k]'); if (c){ if (c.checked) T[c.dataset.k] = 1; else delete T[c.dataset.k]; LS.set('don3-t', T); keep(); return; }
  const l = e.target.closest('[data-ly]'); if (l){ const a = new Set(V.ly_do || []); l.checked ? a.add(l.dataset.ly) : a.delete(l.dataset.ly); V.ly_do = [...a]; saveV(); return; }
  const f = e.target.closest('[data-v]'); if (f){ V[f.dataset.v] = f.value.trim(); saveV(); }
});
document.addEventListener('change', async e => {
  const f = e.target.closest('[data-imp]'); if (!f || !f.files[0]) return;
  try { const o = JSON.parse(await f.files[0].text()), d = o.don3 || o; if (!d || typeof d !== 'object') throw 0;
    if (nOn() && !confirm('Thay thông tin đang có bằng thông tin trong file lưu?')) return;
    Object.keys(V).forEach(k => delete V[k]); Object.assign(V, d.v || d); if (d.t){ Object.keys(T).forEach(k => delete T[k]); Object.assign(T, d.t); LS.set('don3-t', T); }
    saveV(); render(); alert('Đã mở file lưu.'); }
  catch(err){ alert('File này không phải file lưu của tab Đón bố mẹ.'); }
});
document.addEventListener('input', e => { const f = e.target.closest('input[type=text][data-v]'); if (f){ V[f.dataset.v] = f.value.trim(); saveV(); } });
document.addEventListener('click', async e => {
  const x = e.target.closest('[data-exp]'); if (x){ const blob = new Blob([JSON.stringify({don3:{v:V, t:T, luc:new Date().toISOString()}}, null, 1)], {type:'application/json'}), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'don-bo-me-luu-' + today() + '.json'; document.body.appendChild(a); a.click(); a.remove(); return; }
  const b = e.target.closest('[data-pdf],[data-print],[data-clear]'); if (!b) return;
  if (b.dataset.clear){ if (!confirm('Xoá hết thông tin đã nhập ở tab này?')) return; Object.keys(V).forEach(k => delete V[k]); saveV(); render(); return; }
  const s = b.dataset.pdf || b.dataset.print, i = b.dataset.i == null ? null : +b.dataset.i, old = b.textContent, win = b.dataset.print ? window.open('', '_blank') : null;
  b.disabled = true; b.textContent = 'Đang tạo PDF…';
  try {
    const url = URL.createObjectURL(await makeSet(s, i));
    if (win) win.location.href = url; else { const a = document.createElement('a'); a.href = url; a.download = fileName(s, i); document.body.appendChild(a); a.click(); a.remove(); }
    setTimeout(() => URL.revokeObjectURL(url), 60000); b.textContent = 'Xong';
  } catch(err){ console.error(err); if (win) win.close(); b.textContent = 'Lỗi, thử lại'; }
  setTimeout(() => { b.disabled = false; b.textContent = old; }, 2500);
});
window.addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
render();
})();
