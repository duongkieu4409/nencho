/* Visa thăm thân ngắn hạn (mời bố mẹ, người thân ở Việt Nam sang Nhật): 短期滞在（親族訪問）
   Nguồn: 外務省「一次有効の短期滞在」査証申請のための提出書類一覧表 (2025年4月) và 3 mẫu 招へい理由書・滞在予定表・身元保証書.
   Tọa độ ô đo từ file PDF gốc (đơn vị pt). */
(function(){
const M = 'https://www.mofa.go.jp/';
const S1 = 's1', S2 = 's2', S3 = 's3';
const pad = n => String(n).padStart(2, '0');
const parts = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? {y:+m[1], m:+m[2], d:+m[3]} : null; };
const reiwa = d => { const p = parts(d); return p ? {y:String(p.y - 2018), m:String(p.m), d:String(p.d)} : null; };
const age = (b, at) => { const x = parts(b), t = parts(at) || (() => { const n = new Date(); return {y:n.getFullYear(), m:n.getMonth() + 1, d:n.getDate()}; })(); if (!x) return ''; return String(t.y - x.y - ((t.m < x.m || (t.m === x.m && t.d < x.d)) ? 1 : 0)); };
const omit = a => a.pay === 'japan' && a.who === 'self';    /* người mời = người bảo lãnh → mục 招へい人 ghi 「省略」 */
const isJ = a => a.pay === 'japan';
const KAN = {hanoi:{place:'ベトナム', t:'大使', vi:'Đại sứ quán Nhật tại Hà Nội'}, hcm:{place:'ホーチミン', t:'総領事', vi:'Tổng lãnh sự quán Nhật tại TP.HCM'}, danang:{place:'ダナン', t:'総領事', vi:'Tổng lãnh sự quán Nhật tại Đà Nẵng'}};
/* Ô ngày (令和 年 月 日) theo từng tờ */
const DATE_AT = {s1:[[408,87,30,12],[450,87,30,12],[492,87,30,12]], s2:[[446,70,23,12],[482,70,22,12],[517,70,22,12]], s3:[[430,82,29,12],[472,82,29,12],[514,82,29,12]]};
const dateCells = (f, d) => { const r = reiwa(d); return r ? DATE_AT[f].map((rc, i) => ({r:rc, t:[r.y, r.m, r.d][i]})) : []; };
const birthCells = (rs, b, at) => { const p = parts(b); return p ? [{r:rs[0], t:String(p.y)}, {r:rs[1], t:String(p.m)}, {r:rs[2], t:String(p.d)}, {r:rs[3], t:age(b, at)}] : []; };
const ymd = d => { const p = parts(d); return p ? `${p.y}/${p.m}/${p.d}` : ''; };
const tel = a => (omit(a) ? a.gTel : a.iTel) || '';

/* ---------- Bảng 滞在予定表: tự xếp từng dòng từ ngày đến, ngày về, việc chính và các ngày đặc biệt ---------- */
const ROW0 = 183.6, ROWH = 31.4, COLS = [58, 180, 302, 424], COLW = 120;
function schedule(a){
  const s = parts(a.arr), e = parts(a.dep); if (!s || !e) return [];
  const t0 = Date.UTC(s.y, s.m - 1, s.d), t1 = Date.UTC(e.y, e.m - 1, e.d); if (t1 < t0) return [];
  const md = t => { const x = new Date(t); return `${pad(x.getUTCMonth() + 1)}.${pad(x.getUTCDate())}`; };
  const ev = {}; String(a.events || '').split('\n').forEach(l => { const m = /^\s*(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})\s+(.+)$/.exec(l); if (m) ev[Date.UTC(+m[1], +m[2] - 1, +m[3])] = m[4].trim(); });
  const contact = (tel(a) ? `招へい人宅\nTel.${tel(a)}` : '招へい人宅');
  const rows = [[`${s.y}.${pad(s.m)}.${pad(s.d)}`, a.arrInfo || '入国', contact, a.stayAt || '招へい人宅']];
  const D = 86400000; let run = null;
  const flush = () => { if (run){ rows.push([run[0] === run[1] ? md(run[0]) : `${md(run[0])}～${md(run[1])}`, a.act || '', contact, '同上']); run = null; } };
  for (let t = t0 + D; t < t1; t += D){
    if (ev[t]){ flush(); rows.push([md(t), ev[t], contact, '同上']); }
    else if (run) run[1] = t; else run = [t, t];
  }
  flush();
  if (t1 > t0) rows.push([md(t1), a.depInfo || '帰国', '', '']);
  return rows.slice(0, 17);
}
const scheduleCells = a => schedule(a).flatMap((row, i) => row.map((t, j) => ({r:[COLS[j], ROW0 + i * ROWH + 1, COLW, ROWH - 2], t})));
const rowArea = i => [57, ROW0 + i * ROWH, 488, ROWH];

/* ---------- Các ô cần điền ---------- */
const fields = [
  /* ===== Tờ 1: 招へい理由書 ===== */
  {form:S1, id:'date', type:'date', jpLabel:'作成日（令和　年　月　日）', viLabel:'Ngày viết giấy', vi:'Ngày bạn viết giấy, ghi theo lịch Nhật 令和 (năm 2026 là 令和8年). App tự đổi năm. Ba tờ dùng chung một ngày.', q:'Ngày viết giấy', area:[384,85,152,16], cells:a => dateCells(S1, a.date), out:a => { const r = reiwa(a.date); return r ? `令和${r.y}年${r.m}月${r.d}日` : ''; }},
  {form:S1, id:'kan', type:'choice', opts:[['hanoi','Hà Nội: 在ベトナム日本国大使'],['hcm','TP.HCM: 在ホーチミン日本国総領事'],['danang','Đà Nẵng: 在ダナン日本国総領事']], jpLabel:'宛名（在　日本国　大使／総領事　殿）', viLabel:'Gửi tới cơ quan nào', vi:'Ghi tên cơ quan đại diện Nhật nơi người thân nộp hồ sơ, theo mẫu "在ベトナム日本国大使 殿". Khoanh 大使 (Đại sứ quán Hà Nội) hoặc 総領事 (Tổng lãnh sự quán). Nơi nộp tùy vùng người thân đang sống: Cần xác nhận.', q:'Người thân nộp hồ sơ ở đâu?', area:[80,97,240,47],
    cells:a => { const k = KAN[a.kan]; return k ? [{r:[114,115,63,12], t:k.place}, {o:true, r:k.t === '大使' ? [244,99,38,15] : [244,128,38,15]}] : []; },
    out:a => { const k = KAN[a.kan]; return k ? `在${k.place}日本国${k.t}　殿` : ''; }},
  {form:S1, id:'omitNote', noInput:true, show:omit, jpLabel:'招へい人（省略）', viLabel:'Mục người mời: ghi 省略', vi:'Bạn vừa là người mời vừa là người bảo lãnh, nên mục 招へい人 chỉ cần ghi 「省略」. Thông tin của bạn sẽ điền ở tờ 身元保証書.', area:[78,195,412,80], cells:() => [{r:[212,197,44,12], t:'省略'}], out:() => '省略'},
  {form:S1, id:'iZip', show:a => !omit(a), jpLabel:'招へい人 住所（〒）', viLabel:'Mã bưu điện của bạn', vi:'7 số mã bưu điện, ví dụ 160-0004.', q:'Mã bưu điện', ph:'160-0004', area:[192,196,120,14],
    cells:a => { const m = /^(\d{3})-?(\d{4})$/.exec((a.iZip || '').trim()); return m ? [{r:[208,198,48,11], t:m[1]}, {r:[268,198,40,11], t:m[2]}] : []; }},
  {form:S1, id:'iAddr', show:a => !omit(a), jpLabel:'招へい人 住所', viLabel:'Địa chỉ của bạn', vi:'Chép đúng địa chỉ trên 住民票 hoặc 在留カード, viết tiếng Nhật.', q:'Địa chỉ (tiếng Nhật)', ph:'東京都新宿区四谷1-6-1', jp:true, area:[190,218,298,15], fillArea:[192,219,294,12]},
  {form:S1, id:'iName', show:a => !omit(a), jpLabel:'招へい人 氏名', viLabel:'Họ tên của bạn', vi:'Viết như trên 在留カード.', q:'Họ tên của bạn', ph:'NGUYEN VAN A', area:[190,241,188,15], fillArea:[192,243,184,12]},
  {form:S1, id:'iTel', show:a => !omit(a), jpLabel:'招へい人 電話番号', viLabel:'Số điện thoại của bạn', vi:'Số điện thoại gọi được ở Nhật.', q:'Số điện thoại', ph:'090-1234-5678', area:[190,256,298,15], fillArea:[192,258,186,12]},
  {form:S1, id:'aNat', jpLabel:'ビザ申請人 国籍', viLabel:'Quốc tịch người sang', vi:'Ghi ベトナム.', q:'Quốc tịch', ph:'ベトナム', jp:true, area:[190,473,250,15], fillArea:[192,475,245,11], out:a => a.aNat || ''},
  {form:S1, id:'aJob', jpLabel:'ビザ申請人 職業', viLabel:'Nghề nghiệp người sang', vi:'Viết tiếng Nhật. Ví dụ: 会社員 (nhân viên), 農業 (làm nông), 自営業 (tự kinh doanh), 年金受給者 (hưởng lương hưu), 無職 (không đi làm), 主婦 (nội trợ).', q:'Nghề nghiệp (tiếng Nhật)', ph:'年金受給者', jp:true, area:[190,491,188,15], fillArea:[192,493,184,11]},
  {form:S1, id:'aName', jpLabel:'ビザ申請人 氏名', viLabel:'Họ tên người sang', vi:'Chép đúng chữ Latin trên hộ chiếu (không dấu, in hoa). Ba tờ dùng chung tên này.', q:'Họ tên như trên hộ chiếu', ph:'NGUYEN VAN A', area:[190,508,188,15], fillArea:[192,510,184,11]},
  {form:S1, id:'aSex', type:'choice', opts:[['男','Nam'],['女','Nữ']], jpLabel:'性別（男・女）', viLabel:'Giới tính người sang', vi:'Đánh dấu vào ô trước 男 (nam) hoặc 女 (nữ).', q:'Giới tính', area:[380,508,74,15], cells:a => a.aSex ? [{r:a.aSex === '男' ? [404,510,11,11] : [427,510,11,11], t:'✓'}] : []},
  {form:S1, id:'aMore', type:'num', optional:true, jpLabel:'ほか　名', viLabel:'Số người đi cùng', vi:'Chỉ ghi khi mời từ 2 người trở lên: số người còn lại (không tính người đứng tên). Khi đó cần thêm tờ 申請人名簿. Mời 1 người thì để trống.', q:'Số người đi cùng (để trống nếu chỉ 1 người)', ph:'1', area:[460,508,70,15], fillArea:[489,510,21,11]},
  {form:S1, id:'aBirth', type:'date', jpLabel:'生年月日（西暦）・歳', viLabel:'Ngày sinh người sang', vi:'Ghi theo dương lịch (西暦). App tự tính tuổi theo ngày viết giấy.', q:'Ngày sinh', area:[192,526,262,15], out:a => a.aBirth ? `${ymd(a.aBirth)}（${age(a.aBirth, a.date)}歳）` : '',
    cells:a => birthCells([[227,528,47,11],[297,528,21,11],[344,528,21,11],[399,528,32,11]], a.aBirth, a.date)},
  {form:S1, id:'purpose', type:'textarea', rows:4, jpLabel:'1 招へい目的', viLabel:'Mục đích mời', vi:'Viết tiếng Nhật, cụ thể: sang làm gì, ở đâu, bao lâu. 外務省 dặn không ghi chung chung kiểu "親族訪問". Ví dụ: 長女の出産に伴い、産前産後の家事と孫の世話を手伝ってもらうため。滞在中は招へい人宅で家族と過ごす。', q:'Mục đích (tiếng Nhật)', ph:'長女の出産に伴い、産前産後の家事と孫の世話を手伝ってもらうため。', jp:true, area:[106,604,400,50], fillArea:[108,612,395,38]},
  {form:S1, id:'keii', type:'textarea', rows:4, jpLabel:'2 招へい経緯', viLabel:'Lý do, hoàn cảnh dẫn tới việc mời', vi:'Vì sao mời lúc này. Ví dụ: 招へい人は2020年から日本で就労している。2027年3月に第一子が生まれる予定で、母に来日してほしいと家族で話し合った。', q:'Hoàn cảnh (tiếng Nhật)', ph:'2027年3月に第一子が生まれる予定のため、母に来日を依頼した。', jp:true, area:[106,658,400,50], fillArea:[108,666,395,38]},
  {form:S1, id:'aRel', jpLabel:'3 申請人との関係', viLabel:'Quan hệ với người sang', vi:'Người sang là gì của bạn. Ví dụ: 申請人は招へい人の母 (mẹ), 父 (bố), 姉 (chị), 兄 (anh), 妹 (em gái), 弟 (em trai).', q:'Quan hệ (tiếng Nhật)', ph:'申請人は招へい人の母', jp:true, area:[106,712,400,50], fillArea:[108,720,395,38]},

  /* ===== Tờ 2: 滞在予定表 ===== */
  {form:S2, id:'s2head', noInput:true, jpLabel:'作成日・査証申請人　ほか　名', viLabel:'Ngày viết, tên người sang', vi:'Phần đầu tờ: ngày viết, tên người sang và số người đi cùng. App chép từ tờ 招へい理由書.', area:[60,66,486,54],
    cells:a => [...dateCells(S2, a.date), {r:[106,111,85,12], t:a.aName || ''}, {r:[212,111,16,12], t:a.aMore || ''}], out:a => [a.aName, a.aMore ? `ほか${a.aMore}名` : ''].filter(Boolean).join('　')},
  {form:S2, id:'arr', cells:() => [], type:'date', jpLabel:'年月日（到着日）', viLabel:'Ngày đến Nhật', vi:'外務省 yêu cầu ghi rõ ngày đến và ngày về.', q:'Ngày đến Nhật', area:rowArea(0), out:a => ymd(a.arr)},
  {form:S2, id:'arrInfo', cells:() => [], jpLabel:'行動予定（到着）', viLabel:'Chuyến bay đến', vi:'Nếu đã có vé, ghi nơi đi, số hiệu chuyến bay và sân bay đến. Chưa có vé thì ghi "ハノイから成田空港着". Không cần mua vé trước khi xin visa.', q:'Chuyến bay đến (tiếng Nhật)', ph:'ハノイからVN310便で成田空港着', jp:true, area:rowArea(0)},
  {form:S2, id:'stayAt', cells:() => [], type:'textarea', rows:2, jpLabel:'宿泊予定先', viLabel:'Nơi ở khi sang Nhật', vi:'Ở nhà bạn thì ghi 招へい人宅 và địa chỉ. Ở khách sạn thì ghi tên, địa chỉ, số điện thoại khách sạn.', q:'Nơi ở (tiếng Nhật)', ph:'招へい人宅\n東京都新宿区四谷1-6-1', jp:true, area:[423,ROW0,123,ROWH]},
  {form:S2, id:'act', cells:() => [], jpLabel:'行動予定（滞在中）', viLabel:'Việc làm trong những ngày ở Nhật', vi:'Việc chính hằng ngày. Ngày nào giống nhau thì app gộp thành một dòng "04.02～04.20", đúng như hướng dẫn của 外務省.', q:'Việc hằng ngày (tiếng Nhật)', ph:'招へい人宅で家族と過ごす・孫の世話', jp:true, area:[179,ROW0 + ROWH,123,ROWH * 3]},
  {form:S2, id:'events', cells:() => [], type:'textarea', rows:3, optional:true, jpLabel:'行動予定（特定の日）', viLabel:'Ngày có việc riêng (nếu có)', vi:'Mỗi dòng một ngày: năm-tháng-ngày, dấu cách, rồi việc làm bằng tiếng Nhật. Ví dụ: 2027-04-10 東京観光. Không có thì để trống.', q:'Ngày có việc riêng', ph:'2027-04-10 東京観光', jp:true, area:[57,ROW0 + ROWH,488,ROWH * 3]},
  {form:S2, id:'dep', cells:() => [], type:'date', jpLabel:'年月日（帰国日）', viLabel:'Ngày về Việt Nam', vi:'Thời gian ở tối đa theo visa này là 90 ngày.', q:'Ngày về', area:rowArea(2), out:a => ymd(a.dep),
    warn:a => { const s = parts(a.arr), e = parts(a.dep); if (!s || !e) return ''; const n = (Date.UTC(e.y, e.m - 1, e.d) - Date.UTC(s.y, s.m - 1, s.d)) / 86400000 + 1; return n > 90 ? `Từ ngày đến tới ngày về là ${n} ngày, quá 90 ngày.` : (n < 1 ? 'Ngày về đang trước ngày đến.' : ''); }},
  {form:S2, id:'depInfo', cells:() => [], jpLabel:'行動予定（帰国）', viLabel:'Chuyến bay về', vi:'Ví dụ: 成田空港からVN311便でハノイへ帰国. Chưa có vé thì ghi "成田空港からハノイへ帰国".', q:'Chuyến bay về (tiếng Nhật)', ph:'成田空港からハノイへ帰国', jp:true, area:rowArea(2)},
  {form:S2, id:'table', noInput:true, jpLabel:'滞在予定（一覧）', viLabel:'Xem lại cả bảng', vi:'App đã xếp các dòng: ngày đến, những ngày ở (gộp ngày giống nhau), ngày có việc riêng, ngày về. Cột 連絡先 ghi số điện thoại của bạn. Xem cả bảng ở phần tổng quan cuối.', area:[57,152,488,566],
    cells:scheduleCells, out:a => schedule(a).map(r => r.filter(Boolean).join('　').replace(/\n/g, ' ')).join('\n')},

  /* ===== Tờ 3: 身元保証書 (chỉ khi phía Nhật trả chi phí) ===== */
  {form:S3, id:'s3head', noInput:true, show:isJ, jpLabel:'作成日・宛名・ビザ申請人', viLabel:'Ngày, nơi gửi, thông tin người sang', vi:'Phần trên của tờ giống tờ 招へい理由書. App chép sang. Với nơi gửi, đánh dấu ô 大使 hoặc 総領事.', area:[60,80,500,212],
    cells:a => { const k = KAN[a.kan]; return [...dateCells(S3, a.date), ...(k ? [{r:[96,114,72,12], t:k.place}, {r:k.t === '大使' ? [255,97,12,12] : [255,130,12,12], t:'✓'}] : []),
      {r:[176,212,236,11], t:a.aNat || ''}, {r:[176,229,196,11], t:a.aJob || ''}, {r:[176,247,196,11], t:a.aName || ''},
      ...(a.aSex ? [{r:a.aSex === '男' ? [420,248,11,11] : [452,248,11,11], t:'✓'}] : []), {r:[495,247,16,12], t:a.aMore || ''},
      ...birthCells([[214,265,48,11],[287,265,23,11],[342,265,24,11],[405,265,31,11]], a.aBirth, a.date)]; },
    out:a => [a.aName, a.aNat, a.aJob].filter(Boolean).join('　')},
  {form:S3, id:'gZip', show:isJ, jpLabel:'身元保証人 住所（〒）', viLabel:'Mã bưu điện người bảo lãnh', vi:'Mã bưu điện của người bảo lãnh (bạn hoặc người bạn nhờ).', q:'Mã bưu điện', ph:'160-0004', area:[178,439,120,15],
    cells:a => { const m = /^(\d{3})-?(\d{4})$/.exec((a.gZip || '').trim()); return m ? [{r:[194,442,40,11], t:m[1]}, {r:[246,442,48,11], t:m[2]}] : []; }},
  {form:S3, id:'gAddr', show:isJ, jpLabel:'身元保証人 住所', viLabel:'Địa chỉ người bảo lãnh', vi:'Tiếng Nhật, đúng như trên 住民票.', q:'Địa chỉ (tiếng Nhật)', ph:'東京都新宿区四谷1-6-1', jp:true, area:[176,456,344,16], fillArea:[178,458,338,12]},
  {form:S3, id:'gJob', show:isJ, jpLabel:'身元保証人 職業', viLabel:'Nghề nghiệp người bảo lãnh', vi:'Ví dụ: 会社員 (nhân viên công ty). Nên ghi thêm tên công ty, ví dụ 会社員（〇〇株式会社）.', q:'Nghề nghiệp (tiếng Nhật)', ph:'会社員（〇〇株式会社）', jp:true, area:[176,474,244,15], fillArea:[178,476,240,11]},
  {form:S3, id:'gName', show:isJ, jpLabel:'身元保証人 氏名', viLabel:'Họ tên người bảo lãnh', vi:'Như trên 在留カード.', q:'Họ tên', ph:'NGUYEN VAN A', area:[176,494,244,16], fillArea:[178,496,240,12]},
  {form:S3, id:'gBirth', type:'date', show:isJ, jpLabel:'身元保証人 生年月日（西暦）・歳', viLabel:'Ngày sinh người bảo lãnh', vi:'Dương lịch. App tự tính tuổi.', q:'Ngày sinh', area:[178,512,262,16], out:a => a.gBirth ? `${ymd(a.gBirth)}（${age(a.gBirth, a.date)}歳）` : '',
    cells:a => birthCells([[214,514,48,12],[286,514,24,12],[342,514,24,12],[401,514,32,12]], a.gBirth, a.date)},
  {form:S3, id:'gTel', show:isJ, jpLabel:'身元保証人 電話番号', viLabel:'Số điện thoại người bảo lãnh', vi:'Số gọi được ở Nhật.', q:'Số điện thoại', ph:'090-1234-5678', area:[176,530,198,16], fillArea:[178,532,194,12]},
  {form:S3, id:'gFax', show:isJ, optional:true, jpLabel:'身元保証人 ＦＡＸ番号', viLabel:'Số fax (nếu có)', vi:'Không có fax thì để trống.', q:'Số fax', ph:'03-1234-5678', area:[176,547,244,16], fillArea:[178,549,240,12]},
  {form:S3, id:'gRel', show:isJ, jpLabel:'身元保証人 申請人との関係', viLabel:'Quan hệ với người sang', vi:'Người sang là gì của người bảo lãnh. Ví dụ: 母 (mẹ), 父 (bố), 義母 (mẹ vợ/chồng). Nếu người bảo lãnh không phải bạn, ghi quan hệ của chính người đó với người sang.', q:'Quan hệ (tiếng Nhật)', ph:'母', jp:true, area:[176,565,244,16], fillArea:[178,567,240,12]},
];

window.PROC = {
  id:'shinzoku', short:'Visa thăm thân', jpShort:'短期滞在（親族訪問）', kicker:'Visa thăm thân', title:'Mời bố mẹ, người thân sang thăm (visa ngắn hạn)', jp:'短期滞在査証（親族訪問）: 招へい理由書・滞在予定表・身元保証書',
  intro:'Bạn ở Nhật viết giấy mời, lịch trình, giấy bảo lãnh rồi gửi về Việt Nam. Người thân nộp hồ sơ xin visa tại Việt Nam.',
  fillDesc:'Điền 招へい理由書, 滞在予定表, 身元保証書 từng ô rồi in ra.',
  formName:'giấy tờ', defaults:{rel:'parent', pay:'japan', who:'self', kan:'hanoi', aNat:'ベトナム'},
  forms:{
    s1:{title:'招へい理由書', short:'招へい理由書', src:'forms/shinzoku-1.jpg', w:595.3, h:841.9, note:'Mẫu của 外務省 (bản 2025年4月)'},
    s2:{title:'滞在予定表', short:'滞在予定表', src:'forms/shinzoku-2.jpg', w:595.2, h:842, note:'Mẫu của 外務省 (bản 2025年4月)'},
    s3:{title:'身元保証書', short:'身元保証書', src:'forms/shinzoku-3.jpg', w:595.3, h:841.9, note:'Mẫu của 外務省 (bản 2025年4月)'},
  },
  questions:[
    {id:'rel', type:'choice', q:'Bạn mời ai?', opts:[['parent','Bố mẹ'],['sibling','Anh chị em'],['other','Họ hàng khác']], help:'Diện thăm thân (親族訪問) dành cho vợ/chồng và họ hàng trong 3 đời (血族・姻族３親等内). Bạn bè, người quen dùng diện thăm người quen; giấy tờ gần giống nhưng giấy chứng minh quan hệ khác.'},
    {id:'pay', type:'choice', q:'Ai trả chi phí chuyến đi?', opts:[['japan','Bên Nhật (bạn hoặc người ở Nhật) trả'],['self','Người sang tự trả']], help:'Bên Nhật trả: cần thêm 身元保証書 và giấy tờ chứng minh thu nhập, 住民票 của người bảo lãnh. Người sang tự trả: người sang nộp giấy chứng minh thu nhập hoặc số dư tài khoản của chính họ.'},
    {id:'who', type:'choice', q:'Ai đứng ra bảo lãnh (身元保証人)?', show:a => a.pay === 'japan', opts:[['self','Tôi (người mời)'],['other','Người khác ở Nhật']], help:'Người bảo lãnh cam kết 3 việc: tiền ở, vé về, tuân thủ pháp luật Nhật.'},
    {id:'kan', type:'choice', q:'Người thân nộp hồ sơ ở đâu?', opts:[['hanoi','Hà Nội'],['hcm','TP.HCM'],['danang','Đà Nẵng']], help:'Dùng để ghi tên nơi nhận ở đầu giấy mời. Vùng nào nộp ở đâu, có phải nộp qua đại lý được chỉ định không: hãy xem trang của Đại sứ quán Nhật tại Việt Nam (Cần xác nhận).'},
    {id:'many', type:'choice', q:'Mời mấy người cùng lúc?', opts:[['1','1 người'],['2','2 người trở lên']], help:'Từ 2 người: viết thông tin người đại diện vào giấy mời và nộp thêm 申請人名簿 (danh sách người xin visa).'},
  ],
  calc:() => ({}),
  guide(a){
    const who = {parent:'bố/mẹ', sibling:'anh chị em', other:'người thân'}[a.rel] || 'người thân';
    const J = a.pay === 'japan', k = KAN[a.kan] || KAN.hanoi;
    const head = {title:`Mời ${who} sang Nhật chơi`, summary:`Theo câu trả lời: ${who} sang tối đa 90 ngày, ${J ? (a.who === 'other' ? 'người khác ở Nhật bảo lãnh và bên Nhật trả chi phí' : 'bạn bảo lãnh và trả chi phí') : 'người sang tự trả chi phí'}, nộp hồ sơ ở ${k.vi}.`};
    const quad = [
      {k:'Nơi nộp', v:k.vi, note:'Có phải nộp qua đại lý được chỉ định không: Cần xác nhận.'},
      {k:'Người nộp', v:`${who.charAt(0).toUpperCase() + who.slice(1)}, tại Việt Nam`},
      {k:'Thời gian xét', v:'Khoảng 1 tuần', note:'Theo 外務省, nếu hồ sơ không có vấn đề. Có khi lâu hơn.'},
      {k:'Lệ phí', v:'Cần xác nhận', note:'Xem trang của cơ quan đại diện Nhật tại Việt Nam.'},
    ];
    const notes = ['Ở Nhật bằng visa này không được làm việc có thu nhập.',
      'Giấy tờ phía Nhật nộp bản sao cũng được, nhưng Đại sứ quán có thể yêu cầu bản gốc. Mọi giấy phải cấp trong vòng 3 tháng. Giấy đã nộp không được trả lại (trừ hộ chiếu).',
      'Hỏi về giấy tờ ở Nhật: 外務省ビザ・インフォメーション 0570-011000 (ngày thường 9:00-17:00, chọn tiếng Nhật số 1 rồi số 5).'];
    const steps = [
      {t:'Điền 3 tờ trong app', d:`Bấm "Bắt đầu điền giấy": 招へい理由書, 滞在予定表${J ? ', 身元保証書' : ''}. In ra.`},
      {t:'Xin giấy tờ ở Nhật', d: J ? 'Giấy thu nhập của người bảo lãnh, 住民票, bản sao 在留カード và hộ chiếu (xem danh sách bên phải).' : 'Chỉ cần giấy tờ liên quan đến lý do mời (nếu có), ví dụ thiệp cưới, giấy của bệnh viện.'},
      {t:'Gửi về Việt Nam', d:'Gửi bằng chuyển phát quốc tế cho người thân.'},
      {t:'Người thân nộp hồ sơ', d:`Nộp tại ${k.vi} kèm hộ chiếu, tờ khai xin visa, ảnh, giấy tờ chuyến bay, giấy chứng minh quan hệ.`},
    ];
    const jp = [
      {jp:'招へい理由書', t:'Giấy giải thích lý do mời', d:'Điền trong app. Ghi mục đích cụ thể, không ghi chung chung "親族訪問".', where:'Bạn viết'},
      {jp:'招へい理由に関する資料', t:'Giấy tờ về lý do mời (nếu có)', d:'Ví dụ: thiệp mời lễ tốt nghiệp, đám cưới, giấy chẩn đoán của bệnh viện.', where:'Bạn chuẩn bị'},
      {jp:'滞在予定表', t:'Lịch trình từng ngày', d:'Điền trong app. Bắt buộc có ngày đến và ngày về.', where:'Bạn viết'},
    ];
    if (a.many === '2') jp.push({jp:'申請人名簿', t:'Danh sách người xin visa', d:'Mẫu ở trang 5 của bảng kê 外務省. App chưa có phần điền tờ này.', where:'Bạn viết'});
    if (J) jp.push(
      {jp:'身元保証書', t:'Giấy bảo lãnh', d:'Điền trong app. Thiếu một trong 3 mục bảo lãnh là hồ sơ không hợp lệ.', where: a.who === 'other' ? 'Người bảo lãnh viết' : 'Bạn viết'},
      {jp:'課税（所得）証明書 / 納税証明書（その2） / 預金残高証明書', t:'Giấy chứng minh khả năng chi trả của người bảo lãnh (ít nhất 1 loại)', d:'課税証明書 lấy ở 区役所・市役所; 納税証明書 (様式その2) lấy ở 税務署; giấy số dư lấy ở ngân hàng. Không dùng được 源泉徴収票.', where:'区役所 / 税務署 / ngân hàng'},
      {jp:'住民票', t:'Phiếu cư trú của người bảo lãnh', d:'Loại ghi cả hộ và quan hệ (世帯全員・続柄). Người nước ngoài: không lược bỏ mục nào, trừ My Number và mã 住民票コード.', where:'区役所・市役所'},
      {jp:'在留カード（表裏）・旅券 写し', t:'Bản sao 2 mặt 在留カード và bản sao hộ chiếu của người bảo lãnh', d:'Chỉ người nước ngoài cần.', where:'Tự photo'});
    const vn = [
      {jp:'旅券', t:'Hộ chiếu'},
      {jp:'査証申請書', t:'Tờ khai xin visa (1 bản)', d:'Người sang tự điền. App chưa có phần điền tờ này.'},
      {jp:'写真', t:'Ảnh (1 tấm)'},
      {jp:'航空便の予定がわかる書類', t:'Giấy tờ chuyến bay có ngày đi, ngày về', d:'Không bắt buộc mua vé trước.'},
      {jp:'親族関係を証する書類', t:'Giấy chứng minh quan hệ họ hàng với bạn', d:'Ví dụ giấy khai sinh, giấy đăng ký kết hôn.', warn:'Yêu cầu dịch sang tiếng Nhật hay tiếng Anh: Cần xác nhận.'},
    ];
    if (!J) vn.push({jp:'所得証明書 / 預金残高証明書', t:'Giấy chứng minh thu nhập hoặc số dư tài khoản của người sang', d:'Do cơ quan nhà nước hoặc ngân hàng cấp.'});
    return {head, quad, notes, steps,
      docs:[{t:'Giấy tờ phía Nhật (bạn chuẩn bị)', items:jp}, {t:'Giấy tờ phía Việt Nam (người thân chuẩn bị)', items:vn}],
      warns:['Danh sách theo bảng kê của 外務省 (2025年4月), áp dụng cho người quốc tịch Việt Nam. Nơi nộp và lệ phí ở Việt Nam hãy xem trang của cơ quan đại diện Nhật.']};
  },
  fields,
  sources:[
    {t:'「一次有効の短期滞在」査証申請のための提出書類一覧表 (外務省, 2025年4月)', u:M + 'mofaj/files/000472950.pdf'},
    {t:'ベトナム国籍の方が短期滞在を目的として日本へ渡航する場合 (外務省)', u:M + 'mofaj/ca/fna/page23_002812.html'},
    {t:'招へい理由書', u:M + 'mofaj/files/000472928.pdf'}, {t:'滞在予定表', u:M + 'mofaj/files/000472934.pdf'}, {t:'身元保証書', u:M + 'mofaj/files/000472926.pdf'},
  ]
};
})();
