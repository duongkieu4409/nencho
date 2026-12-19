/* Bộ hồ sơ: "Bố mẹ sang Nhật giúp chăm con" (短期滞在・親族訪問)
   Nguồn: 外務省「一次有効の短期滞在」査証申請のための提出書類一覧表 (2025年4月) và các mẫu chính thức.
   Tọa độ ô (đơn vị pt, gốc góc trên bên trái) đo từ chính file PDF. */
(function(){
'use strict';
const pad = n => String(n).padStart(2, '0');
const parts = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? {y:+m[1], m:+m[2], d:+m[3]} : null; };
const jpDate = d => { const p = parts(d); return p ? `${p.y}年${p.m}月${p.d}日` : ''; };
const viDate = d => { const p = parts(d); return p ? `${p.d}/${p.m}/${p.y}` : ''; };
const dmy = d => { const p = parts(d); return p ? `${pad(p.d)}/${pad(p.m)}/${p.y}` : ''; };
const age = (b, at) => { const x = parts(b); if (!x) return ''; const n = new Date(), t = parts(at) || {y:n.getFullYear(), m:n.getMonth() + 1, d:n.getDate()}; return String(t.y - x.y - ((t.m < x.m || (t.m === x.m && t.d < x.d)) ? 1 : 0)); };
const days = (a, b) => { const s = parts(a), e = parts(b); if (!s || !e) return 0; return (Date.UTC(e.y, e.m - 1, e.d) - Date.UTC(s.y, s.m - 1, s.d)) / 86400000 + 1; };
/* Chữ Latin không dấu, in hoa (cho tờ tiếng Anh) */
const latin = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toUpperCase().replace(/[^\x20-\x7E\n]/g, '').trim();

/* ---------- Danh mục chọn (VN · JP · EN) ---------- */
const APP_JOBS = [['retired','Nghỉ hưu','年金受給者','RETIRED'],['farmer','Làm nông','農業','FARMER'],['house','Nội trợ','主婦','HOUSEWIFE'],['self','Tự kinh doanh','自営業','SELF-EMPLOYED'],['office','Nhân viên văn phòng','会社員','OFFICE WORKER'],['worker','Công nhân','工員','FACTORY WORKER'],['none','Không đi làm','無職','UNEMPLOYED']];
const INV_JOBS = [['kaishain','Nhân viên công ty','会社員','COMPANY EMPLOYEE'],['kaigo','Nhân viên điều dưỡng','介護職員','CARE WORKER'],['eng','Kỹ sư','エンジニア','ENGINEER'],['self','Tự kinh doanh','自営業','SELF-EMPLOYED'],['part','Làm bán thời gian','パート・アルバイト','PART-TIME WORKER'],['house','Nội trợ','主婦','HOUSEWIFE']];
const STATUS = [['gijinkoku','技術・人文知識・国際業務','ENGINEER/SPECIALIST IN HUMANITIES/INTERNATIONAL SERVICES','ENGINEER/HUMANITIES/INT\'L SERVICES'],['kaigo','介護','NURSING CARE'],['tokutei','特定技能1号','SPECIFIED SKILLED WORKER (I)'],['eiju','永住者','PERMANENT RESIDENT'],['teiju','定住者','LONG-TERM RESIDENT'],['haigu','日本人の配偶者等','SPOUSE OR CHILD OF JAPANESE NATIONAL'],['kazoku','家族滞在','DEPENDENT']];
const PORTS = [['NARITA','成田空港','Narita (Tokyo)'],['HANEDA','羽田空港','Haneda (Tokyo)'],['KANSAI','関西国際空港','Kansai (Osaka)'],['CHUBU','中部国際空港','Chubu (Nagoya)'],['FUKUOKA','福岡空港','Fukuoka']];
const KAN = {hanoi:{city:'ハノイ', place:'ベトナム', t:'大使', vi:'Đại sứ quán Nhật tại Hà Nội'}, hcm:{city:'ホーチミン', place:'ホーチミン', t:'総領事', vi:'Tổng lãnh sự quán Nhật tại TP.HCM'}, danang:{city:'ダナン', place:'ダナン', t:'総領事', vi:'Tổng lãnh sự quán Nhật tại Đà Nẵng'}};
const REASONS = [
  ['work', 'Hai vợ chồng đều đi làm', '招へい人夫婦は共働きで、日中に子どもの世話をする人がいない。', 'Hai vợ chồng đều đi làm, ban ngày không có ai trông con.'],
  ['health', 'Mẹ cần nghỉ ngơi, hồi phục sau sinh', '産後は母体の回復に時間がかかり、家事の手助けが必要である。', 'Sau sinh, mẹ cần thời gian hồi phục nên cần người giúp việc nhà.'],
  ['norel', 'Ở Nhật không có người thân khác', '日本には頼れる親族がいない。', 'Ở Nhật không có người thân nào để nhờ.'],
  ['kids', 'Có con nhỏ khác cần trông', '上の子の世話も必要である。', 'Còn con lớn cũng cần người trông.'],
  ['first', 'Lần đầu sinh con, chưa có kinh nghiệm', '初めての出産と育児で不安が大きい。', 'Lần đầu sinh và nuôi con nên rất lo lắng.'],
];
const ORDER = {1:['第一子','con đầu'], 2:['第二子','con thứ hai'], 3:['第三子','con thứ ba']};
const find = (list, k) => list.find(x => x[0] === k);

/* ---------- Trạng thái ban đầu ---------- */
const person = () => ({name:'', birth:'', pob:'', job:'', cccd:'', passNo:'', passIssue:'', passExp:'', passPlace:'', passAuth:'', addrVn:'', mobile:'', tel:'', email:'', prev:'', mar:'', crime:''});
const blank = () => ({date:'', kan:'hanoi', pay:'me', apply:'', invitees:[],
  child:{state:'due', date:'', order:'1'}, reasons:[], trip:{arr:'', dep:'', port:'', air:'', fin:'', fout:''},
  letter:{purpose:'', keii:'', rel:''}, done:{}});

/* ---------- Suy ra từ dữ liệu ---------- */
/* Người được mời lấy từ tab Người nhà (hoso.js gắn vào S._apps, người mời vào S.inv) */
const apps = S => (S._apps && S._apps.length) ? S._apps : [Object.assign(person(), {k:'_', rel:'other', nh:'Người sang (chưa chọn ở Người nhà)'})]; // chưa chọn người sang: dùng người trống để trang vẫn mở được
const pOf = (S, k) => typeof k === 'object' && k ? k : (apps(S).find(x => x.k === k) || apps(S)[0] || {rel:'other'});
const sp = S => S.inv && S.inv.sex === '女' ? 'f' : 'm';
const REL_JP = {f:'父', m:'母', sib:'兄弟姉妹', sp:'配偶者', kid:'子', other:'親族'};
const relJp = (S, k) => { const p = pOf(S, k); if (p.rel === 'fil' || p.rel === 'mil') return (sp(S) === 'f' ? '夫の' : '妻の') + (p.rel === 'fil' ? '父' : '母'); if (p.rel === 'sil') return (sp(S) === 'f' ? '夫の' : '妻の') + '姉'; return REL_JP[p.rel] || '親族'; };
const relVi = (S, k) => { const p = pOf(S, k); return ({f:'bố', m:'mẹ', fil:'bố ' + (sp(S) === 'f' ? 'chồng' : 'vợ'), mil:'mẹ ' + (sp(S) === 'f' ? 'chồng' : 'vợ'), sib:'anh chị em', sil:'chị ' + (sp(S) === 'f' ? 'chồng' : 'vợ'), sp:'vợ/chồng', kid:'con', other:'họ hàng'})[p.rel] || 'họ hàng'; };
/* Người mời là gì của người sang (tiếng Anh cho tờ khai visa) */
const guarEn = (S, k) => { const p = pOf(S, k), f = sp(S) === 'f', known = S.inv && S.inv.sex; if (!known) return '';
  return ({f:f ? 'DAUGHTER' : 'SON', m:f ? 'DAUGHTER' : 'SON', fil:f ? 'DAUGHTER-IN-LAW' : 'SON-IN-LAW', mil:f ? 'DAUGHTER-IN-LAW' : 'SON-IN-LAW', sib:f ? 'SISTER' : 'BROTHER', sil:f ? 'SISTER-IN-LAW' : 'BROTHER-IN-LAW', sp:f ? 'WIFE' : 'HUSBAND', kid:f ? 'MOTHER' : 'FATHER', other:'RELATIVE'})[p.rel] || 'RELATIVE'; };
const guarVi = (S, k) => ({DAUGHTER:'con gái', SON:'con trai', 'DAUGHTER-IN-LAW':'con dâu', 'SON-IN-LAW':'con rể', SISTER:'chị/em gái', 'SISTER-IN-LAW':'em dâu', 'BROTHER-IN-LAW':'em rể', BROTHER:'anh/em trai', WIFE:'vợ', HUSBAND:'chồng', MOTHER:'mẹ', FATHER:'bố', RELATIVE:'họ hàng'})[guarEn(S, k)] || '';
const born = S => S.child.state === 'born';
const purposeJp = S => born(S) ? '親族訪問（育児補助）' : '親族訪問（出産前後の家事・育児補助）';
const purposeEn = (S, k) => guarEn(S, k) ? `VISITING MY ${guarEn(S, k)} (CHILD CARE)` : '';
const purposeVi = (S, k) => guarVi(S, k) ? `Thăm ${guarVi(S, k)} (giúp chăm cháu)` : '';
const whoJp = S => apps(S).map(p => relJp(S, p)).join('と') || '申請人';
const whoVi = S => apps(S).map(p => relVi(S, p)).join(' và ') || 'người được mời';
const portJp = S => (find(PORTS, S.trip.port) || [])[1] || '';
const invJobJp = S => { const j = find(INV_JOBS, S.inv.job); return j ? j[2] + (S.inv.company ? `（${S.inv.company}）` : '') : ''; };
const invJobEn = S => { const j = find(INV_JOBS, S.inv.job); return j ? j[3] : ''; };
const statusEn = S => { const s = find(STATUS, S.inv.status); return s ? s[2] : ''; };
/* Ô trên tờ khai visa tối đa 56 ký tự: tên dài dùng bản rút gọn */
const statusVisa = S => { const s = find(STATUS, S.inv.status); if (!s) return ''; const full = `VIET NAM / ${s[2]}`; return full.length <= 56 ? full : `VIET NAM / ${s[3] || s[2]}`; };
const guarJp = (S, k) => { const p = pOf(S, k), f = sp(S) === 'f'; if (!(S.inv && S.inv.sex)) return '';
  return '申請人の' + (({f:f ? '娘' : '息子', m:f ? '娘' : '息子', fil:f ? '息子の妻' : '娘の夫', mil:f ? '息子の妻' : '娘の夫', sib:f ? '姉妹' : '兄弟', sil:f ? '弟の妻' : '妹の夫', sp:f ? '妻' : '夫', kid:f ? '母' : '父', other:'親族'})[p.rel] || '親族'); };

/* ---------- Thư mời: ghép câu từ mẫu soạn sẵn ---------- */
function letterAuto(S){
  const c = S.child, o = ORDER[c.order] || ORDER[1], d = jpDate(c.date);
  const clause = d ? (born(S) ? `${d}に招へい人夫婦の${o[0]}が生まれたため、` : `${d}に招へい人夫婦の${o[0]}が生まれる予定のため、`) : '';
  const clauseVi = c.date ? (born(S) ? `Ngày ${viDate(c.date)}, ${o[1]} của vợ chồng người mời đã chào đời, ` : `Ngày ${viDate(c.date)} dự sinh ${o[1]} của vợ chồng người mời, `) : '';
  const purpose = `${purposeJp(S)}\n${clause}申請人に来日してもらい、${born(S) ? '育児と家事' : '出産前後の家事と育児'}を手伝ってもらう。滞在中は招へい人宅に滞在する。`;
  const purposeV = `${clauseVi}nên mời người sang giúp ${born(S) ? 'chăm con và việc nhà' : 'việc nhà và chăm con trước và sau sinh'}. Trong thời gian ở Nhật, người sang ở nhà người mời.`;
  const rs = REASONS.filter(r => S.reasons.includes(r[0]));
  const pay = S.pay === 'me' ? ['滞在費及び帰国旅費は招へい人が負担する。', 'Người mời chịu tiền ở và vé về.'] : ['滞在費及び旅費は申請人が負担する。', 'Người sang tự trả tiền ở và vé máy bay.'];
  const keii = rs.map(r => r[2]).join('') + `そこで${whoJp(S)}に来日を依頼し、了承を得た。` + pay[0];
  const keiiV = rs.map(r => r[3]).join(' ') + ` Vì vậy đã nhờ ${whoVi(S)} sang Nhật và được đồng ý. ` + pay[1];
  const ap = apps(S);
  const rel = !ap.length ? '' : ap.length > 1 ? `申請人は招へい人の${relJp(S, ap[0])}であり、同行者は招へい人の${ap.slice(1).map(p => relJp(S, p)).join('、')}である。` : `申請人は招へい人の${relJp(S, ap[0])}である。`;
  const relV = !ap.length ? '' : ap.length > 1 ? `Người xin visa là ${relVi(S, ap[0])} của người mời; người đi cùng là ${ap.slice(1).map(p => relVi(S, p)).join(', ')} của người mời.` : `Người xin visa là ${relVi(S, ap[0])} của người mời.`;
  return {purpose, keii, rel, vi:{purpose:purposeV, keii:keiiV, rel:relV}};
}
const letter = S => { const a = letterAuto(S), L = S.letter || {}; return {purpose:L.purpose || a.purpose, keii:L.keii || a.keii, rel:L.rel || a.rel, vi:a.vi, edited:!!(L.purpose || L.keii || L.rel)}; };
/* Ô trên giấy chỉ có 3 dòng: chữ dài thì ghi 「別紙のとおり」 và in tờ 別紙 riêng (theo chú thích của mẫu) */
const LIM = {purpose:120, keii:120, rel:120};
const fits = (k, t) => String(t || '').replace(/\n/g, '').length <= LIM[k];

/* ---------- 滞在予定表: tự xếp bảng ---------- */
function schedule(S){
  const t = S.trip, s = parts(t.arr), e = parts(t.dep); if (!s || !e) return [];
  const t0 = Date.UTC(s.y, s.m - 1, s.d), t1 = Date.UTC(e.y, e.m - 1, e.d); if (t1 < t0) return [];
  const md = x => { const d = new Date(x); return `${pad(d.getUTCMonth() + 1)}.${pad(d.getUTCDate())}`; };
  const city = (KAN[S.kan] || KAN.hanoi).city, port = portJp(S) || '（空港）';
  const contact = '招へい人宅' + (S.inv.tel ? `\nTel.${S.inv.tel}` : '');
  const stay = '招へい人宅' + (S.inv.addrJp ? `\n${S.inv.addrJp}` : '');
  const work = born(S) ? '招へい人宅で育児・家事の補助' : '招へい人宅で家事・育児の補助';
  const ev = {}; const c = parts(S.child.date);
  if (c && !born(S)){ const tc = Date.UTC(c.y, c.m - 1, c.d); if (tc > t0 && tc < t1) ev[tc] = '孫の出産予定日（家事・育児の補助）'; }
  const rows = [[`${s.y}.${pad(s.m)}.${pad(s.d)}`, `${city}から${t.fin ? t.fin + '便で' : ''}${port}着`, contact, stay]];
  const D = 86400000; let run = null;
  const flush = () => { if (run){ rows.push([run[0] === run[1] ? md(run[0]) : `${md(run[0])}～${md(run[1])}`, work, contact, '同上']); run = null; } };
  for (let x = t0 + D; x < t1; x += D){ if (S.daily){ rows.push([md(x), ev[x] || work, contact, '同上']); continue; } if (ev[x]){ flush(); rows.push([md(x), ev[x], contact, '同上']); } else if (run) run[1] = x; else run = [x, x]; }
  flush();
  if (t1 > t0) rows.push([md(t1), `${port}から${t.fout ? t.fout + '便で' : ''}${city}へ帰国`, '', '']);
  return S.daily ? rows : rows.slice(0, 17);
}

/* ---------- Ô trên từng tờ (để vẽ chữ / điền PDF) ---------- */
const dateCells = (d, rs) => { const p = parts(d); return p ? [{r:rs[0], t:String(p.y - 2018)}, {r:rs[1], t:String(p.m)}, {r:rs[2], t:String(p.d)}] : []; };
const birthCells = (b, at, rs) => { const p = parts(b); return p ? [{r:rs[0], t:String(p.y)}, {r:rs[1], t:String(p.m)}, {r:rs[2], t:String(p.d)}, {r:rs[3], t:age(b, at)}] : []; };
const zipCells = (z, rs) => { const m = /^(\d{3})-?(\d{4})$/.exec(String(z || '').trim()); return m ? [{r:rs[0], t:m[1]}, {r:rs[1], t:m[2]}] : []; };
const ap0 = S => apps(S)[0] || person(); // chưa chọn người sang thì dùng người trống, tránh lỗi
const more = S => apps(S).length > 1 ? String(apps(S).length - 1) : '';
const appJob = (p, i) => (find(APP_JOBS, p.job) || [])[i] || '';

function cellsShohei(S){
  const k = KAN[S.kan] || KAN.hanoi, a = ap0(S), L = letter(S), out = [];
  out.push(...dateCells(S.date, [[408,87,30,12],[450,87,30,12],[492,87,30,12]]), {r:[114,115,63,12], t:k.place}, {o:true, r:k.t === '大使' ? [244,99,38,15] : [244,128,38,15]});
  if (S.pay === 'me') out.push({r:[212,197,44,12], t:'省略'});
  else out.push(...zipCells(S.inv.zip, [[208,198,48,11],[268,198,40,11]]), {r:[192,219,294,12], t:S.inv.addrJp}, {r:[192,243,184,12], t:latin(S.inv.name)}, {r:[192,258,186,12], t:S.inv.tel});
  out.push({r:[192,475,245,11], t:'ベトナム'}, {r:[192,493,184,11], t:appJob(a, 2)}, {r:[192,510,184,11], t:latin(a.name)}, {r:a.sex === '男' ? [404,510,11,11] : [427,510,11,11], t:'✓'}, {r:[489,510,21,11], t:more(S)});
  out.push(...birthCells(a.birth, S.date, [[227,528,47,11],[297,528,21,11],[344,528,21,11],[399,528,32,11]]));
  out.push({r:[108,612,395,38], t:fits('purpose', L.purpose) ? L.purpose : '別紙のとおり'}, {r:[108,666,395,38], t:fits('keii', L.keii) ? L.keii : '別紙のとおり'}, {r:[108,720,395,38], t:fits('rel', L.rel) ? L.rel : '別紙のとおり'});
  return out;
}
const ROW0 = 183.6, ROWH = 31.4, COLX = [58, 180, 302, 424];
function cellsTaizai(S){
  return [...dateCells(S.date, [[446,70,23,12],[482,70,22,12],[517,70,22,12]]), {r:[106,111,85,12], t:latin(ap0(S).name)}, {r:[212,111,16,12], t:more(S)},
    ...schedule(S).flatMap((row, i) => row.map((t, j) => ({r:[COLX[j], ROW0 + i * ROWH + 1, 120, ROWH - 2], t})))];
}
function cellsHosho(S){
  const k = KAN[S.kan] || KAN.hanoi, a = ap0(S), I = S.inv;
  return [...dateCells(S.date, [[430,82,29,12],[472,82,29,12],[514,82,29,12]]), {r:[96,114,72,12], t:k.place}, {r:k.t === '大使' ? [255,97,12,12] : [255,130,12,12], t:'✓'},
    {r:[176,212,236,11], t:'ベトナム'}, {r:[176,229,196,11], t:appJob(a, 2)}, {r:[176,247,196,11], t:latin(a.name)}, {r:a.sex === '男' ? [420,248,11,11] : [452,248,11,11], t:'✓'}, {r:[495,247,16,12], t:more(S)},
    ...birthCells(a.birth, S.date, [[214,265,48,11],[287,265,23,11],[342,265,24,11],[405,265,31,11]]),
    ...zipCells(I.zip, [[194,442,40,11],[246,442,48,11]]), {r:[178,458,338,12], t:I.addrJp}, {r:[178,476,240,11], t:invJobJp(S)}, {r:[178,496,240,12], t:latin(I.name)},
    ...birthCells(I.birth, S.date, [[214,514,48,12],[286,514,24,12],[342,514,24,12],[401,514,32,12]]),
    {r:[178,532,194,12], t:I.tel}, {r:[178,567,240,12], t:guarJp(S)}];
}
function cellsMeibo(S){
  const out = [...dateCells(S.date, [[447,73,25,11],[485,73,25,11],[523,73,25,11]])];
  apps(S).forEach((p, i) => { const dy = i * 128.6;
    out.push({r:[135,202 + dy,400,11], t:'ベトナム'}, {r:[135,216 + dy,400,11], t:appJob(p, 2)}, {r:[135,230 + dy,135,11], t:latin(p.name)}, {o:true, r:p.sex === '男' ? [301,229 + dy,14,13] : [321,229 + dy,14,13]},
      ...birthCells(p.birth, S.date, [[145,245 + dy,43,11],[201,245 + dy,25,11],[239,245 + dy,25,11],[287,245 + dy,33,11]]),
      {r:[195,259 + dy,360,11], t:`申請人は招へい人の${relJp(S, p.k)}`}, {r:[203,273 + dy,355,11], t:S.pay === 'me' ? '同上' : ''}); });
  return out;
}
/* 査証申請書: điền thẳng vào ô có sẵn trong PDF (tên ô lấy từ file gốc) */
const P1 = 'topmostSubform[0].Page1[0].', P2 = 'topmostSubform[0].Page2[0].';
function visaFields(S, p){
  const I = S.inv, n = (p.name ? latin(p.name).split(/\s+/) : []), other = apps(S).find(x => x.k !== p.k && (({f:'m', m:'f', fil:'mil', mil:'fil'})[p.rel] === x.rel));
  const len = days(S.trip.arr, S.trip.dep);
  return [
    {f:P1 + 'T2[0]', pg:0, r:[211,209,339,12], t:n[0] || ''},
    {f:P1 + 'T7[0]', pg:0, r:[283,229,266,12], t:n.slice(1).join(' ')},
    {f:P1 + '#area[4].T14[0]', pg:0, r:[123,281,78,12], t:dmy(p.birth)},
    {f:P1 + '#area[4].T16[0]', pg:0, r:[265,281,284,12], t:latin(p.pob)},
    {radio:P1 + '#area[5].#area[6].#area[7].RB1[0]', v:p.sex === '男' ? 'M' : 'F', pg:0, r:p.sex === '男' ? [114,302,10,10] : [171,302,10,10]},
    ...(p.mar ? [{radio:P1 + '#area[8].RB2[0]', v:{s:'1', m:'2', w:'3', d:'4'}[p.mar], pg:0, r:[{s:331, m:390, w:458, d:524}[p.mar],302,10,10]}] : []),
    {dd:P1 + 'T50[0]', pg:0, r:[184,321,366,12], t:'VIET NAM'},
    {f:P1 + 'T37[0]', pg:0, r:[252,360,297,12], t:latin(p.cccd)},
    {radio:P1 + '#area[1].#area[2].RB3[0]', v:'1', pg:0, r:[310,382,10,10]},
    {f:P1 + 'T49[0]', pg:0, r:[447,381,99,12], t:latin(p.passNo)},
    {f:P1 + '#area[9].T57[1]', pg:0, r:[126,399,271,12], t:latin(p.passPlace)},
    {f:P1 + '#area[9].T53[0]', pg:0, r:[471,399,79,12], t:dmy(p.passIssue)},
    {f:P1 + '#area[0].T57[0]', pg:0, r:[142,419,255,12], t:latin(p.passAuth)},
    {f:P1 + '#area[0].T59[0]', pg:0, r:[478,419,72,12], t:dmy(p.passExp)},
    {f:P1 + 'T68[2]', pg:0, r:[267,446,283,24], t:purposeEn(S, p)},
    {f:P1 + 'T68[3]', pg:0, r:[213,479,92,12], t:len > 0 ? `${len} DAYS` : ''},
    {f:P1 + 'T66[0]', pg:0, r:[412,479,137,12], t:dmy(S.trip.arr)},
    {f:P1 + '#area[10].T68[0]', pg:0, r:[172,499,119,12], t:S.trip.port},
    {f:P1 + '#area[10].T68[1]', pg:0, r:[410,499,140,12], t:latin(S.trip.air)},
    {f:P1 + '#area[12].emp_name[1]', pg:0, r:[121,539,285,12], t:latin(I.name)},
    {f:P1 + '#area[12].emp_tel[1]', pg:0, r:[435,539,115,12], t:latin(I.tel)},
    {f:P1 + 'emp_adr[1]', pg:0, r:[130,559,419,24], t:latin(I.addrEn)},
    {f:P1 + 'T64[0]', pg:0, r:[272,591,278,12], t:latin(p.prev)},
    {f:P1 + 'T0[1]', pg:0, r:[130,630,419,24], t:latin(p.addrVn)},
    {f:P1 + '#area[11].T97[0]', pg:0, r:[112,662,98,12], t:latin(p.tel)},
    {f:P1 + '#area[11].T3[0]', pg:0, r:[265,662,95,12], t:latin(p.mobile)},
    {f:P1 + 'T3[1]', pg:0, r:[124,680,426,12], t:String(p.email || '').trim()},
    {f:P1 + 'T5[0]', pg:0, r:[276,700,273,12], t:appJob(p, 3)},
    {f:P1 + '#area[3].emp_name[0]', pg:0, r:[121,742,285,12], t:latin(p.empName)},
    {f:P1 + '#area[3].emp_tel[0]', pg:0, r:[435,742,115,12], t:latin(p.empTel)},
    {f:P1 + 'emp_adr[0]', pg:0, r:[130,762,419,24], t:latin(p.empAddr)},
    {f:P2 + 'T16[2]', pg:1, r:[65,50,485,13], t:other ? appJob(other, 3) : ''},
    {f:P2 + '#area[0].guarantor_name[0]', pg:1, r:[121,89,285,12], t:latin(I.name)},
    {f:P2 + '#area[0].guarantor_tel[0]', pg:1, r:[435,89,115,12], t:latin(I.tel)},
    {f:P2 + 'guarantor_adr[0]', pg:1, r:[130,108,419,24], t:latin(I.addrEn)},
    {f:P2 + '#area[3].T14[1]', pg:1, r:[151,139,78,12], t:dmy(I.birth)},
    ...(I.sex ? [{radio:P2 + 'RB1[0]', v:I.sex === '男' ? 'M' : 'F', pg:1, r:I.sex === '男' ? [327,140,10,10] : [384,140,10,10]}] : []),
    {f:P2 + 'T25[1]', pg:1, r:[208,158,342,12], t:guarEn(S, p)},
    {f:P2 + 'T5[0]', pg:1, r:[267,177,283,12], t:invJobEn(S)},
    {f:P2 + 'T5[1]', pg:1, r:[253,196,297,12], t:statusVisa(S)},
    {f:P2 + '#area[2].T19[0]', pg:1, r:[121,234,285,12], t:'SAME AS ABOVE'},
    ...(p.crime === 'no' ? ['#area[7].#area[8].RB5[3]', '#area[4].RB5[0]', '#area[5].RB5[1]', 'RB5[5]', '#area[9].RB5[4]', '#area[6].RB5[2]'].map((g, i) => ({radio:P2 + g, v:'No', pg:1, r:[540,[393,408,435,462,499,514][i],10,10]})) : []),
    {f:P2 + 'T150[0]', pg:1, r:[159,691,107,12], t:dmy(S.apply)},
  ];
}

const kankeiD = S => { const r = new Set(apps(S).map(p => p.rel)), out = [];
  if (r.has('f') || r.has('m')) out.push('Giấy khai sinh của bạn (có tên bố mẹ).');
  if (r.has('fil') || r.has('mil')) out.push('Giấy khai sinh của vợ/chồng bạn và giấy đăng ký kết hôn.');
  if (r.has('sib')) out.push('Giấy khai sinh của bạn và của người được mời (cùng bố mẹ).');
  if (r.has('sp') || r.has('kid') || r.has('other') || !out.length) out.push('Giấy tờ chứng minh quan hệ (khai sinh, kết hôn…): kiểm tra lại với nơi nộp.');
  return out.join(' '); };
/* ---------- Checklist theo bảng kê 外務省 (2025年4月) ---------- */
function checklist(S){
  const n = Math.max(1, apps(S).length), J = S.pay === 'me', both = apps(S).length > 1 ? apps(S).map(p => p.nh).join(' + ') : '';
  const jp = [
    {id:'shohei', t:'Thư mời', j:'招へい理由書', d:'Bạn điền trong web, in ra. Nộp bản gốc hoặc bản sao.', q:1, form:'shohei', tags:[['Có mẫu'], ['Đánh máy được', 'ok']]},
    {id:'riyu', t:'Giấy tờ về lý do mời', j:'招へい理由に関する資料', d:'Bảng kê lấy ví dụ: thiệp mời, giấy chẩn đoán (診断書). Với sinh con: bản sao trang dự sinh trong 母子健康手帳 hoặc giấy của bệnh viện.', q:1, tags:[['Cần xác nhận: giấy nào phù hợp', 'cx']]},
    {id:'taizai', t:'Lịch trình', j:'滞在予定表', d:'Bạn điền trong web, in ra. Bắt buộc có ngày đến và ngày về.', q:1, form:'taizai', tags:[['Có mẫu'], ['Đánh máy được', 'ok']]},
  ];
  if (n > 1) jp.push({id:'meibo', t:'Danh sách người xin visa', j:'申請人名簿', d:'Bắt buộc khi từ 2 người xin cùng lúc. Bạn điền trong web.', q:1, form:'meibo', tags:[['Có mẫu'], ['Đánh máy được', 'ok']]});
  if (J) jp.push(
    {id:'hosho', t:'Thư bảo lãnh', j:'身元保証書', d:'Bạn điền trong web. Đủ 3 mục bảo lãnh. Mẫu 2025 không có ô ký tên.', q:1, form:'hosho', tags:[['Có mẫu'], ['Đánh máy được', 'ok']]},
    {id:'shiben', t:'Giấy chứng minh khả năng chi trả', j:'課税（所得）証明書 / 納税証明書（その2）/ 預金残高証明書', d:'Ít nhất 1 loại. 課税証明書 ở 区役所・市役所, 納税証明書 (様式その2) ở 税務署, số dư ở ngân hàng. Không dùng được 源泉徴収票.', q:1, nlab:'ít nhất 1'},
    {id:'jumin', t:'Phiếu cư trú cả hộ, ghi quan hệ', j:'住民票（世帯全員・続柄記載）', d:'Người nước ngoài: không lược bỏ mục nào, trừ My Number và mã 住民票コード. Lấy ở 区役所・市役所.', q:1},
    {id:'zairyu', t:'Bản sao thẻ lưu trú (2 mặt)', j:'在留カード（表・裏）写し', d:'Tự photo.', q:1},
    {id:'ryoken', t:'Bản sao hộ chiếu của bạn', j:'旅券 写し', d:'Tự photo.', q:1});
  const vn = [
    {id:'shinsei', t:'Tờ khai xin visa', j:'査証申請書', d:'Mỗi người 1 tờ (2 trang). Người sang tự ký tay.', q:n, nlab:both, form:'shinsei', tags:[['Có mẫu'], ['Đánh máy được', 'ok'], ['Chữ ký viết tay', 'cx']]},
    {id:'photo', t:'Ảnh 4,5 × 3,5 cm', j:'写真', d:'Mỗi người 1 ảnh. Cỡ ảnh theo ô dán trên tờ khai.', q:n, nlab:both},
    {id:'pass', t:'Hộ chiếu', j:'旅券', d:'Bản gốc, còn hạn.', q:n, nlab:both},
    {id:'flight', t:'Giấy tờ chuyến bay', j:'利用予定の航空便が記載された書類', d:'Giấy có ngày đi, ngày về (ví dụ giữ chỗ vé). Không bắt buộc mua vé trước.', q:1, tags:[['Cần xác nhận: mỗi người 1 bản?', 'cx']]},
    {id:'kankei', t:'Giấy chứng minh quan hệ', j:'親族関係を証する書類（出生証明書 等）', d: kankeiD(S), q:1, tags:[['Cần xác nhận: có cần dịch', 'cx']]},
  ];
  if (!J) vn.push({id:'shiben-vn', t:'Giấy chứng minh khả năng chi trả của bố mẹ', j:'所得証明書 / 預金残高証明書', d:'Giấy thu nhập do cơ quan nhà nước cấp, hoặc giấy số dư / sao kê ngân hàng.', q:1, nlab:'ít nhất 1'});
  const before = [
    {id:'b-sign', t:'Bố mẹ đã ký tay ở cuối tờ khai xin visa'},
    {id:'b-3m', t:'Giấy do cơ quan Nhật cấp còn trong hạn 3 tháng tính đến ngày nộp'},
    {id:'b-copy', t:'Đã photo giữ lại 1 bộ'},
    {id:'b-ems', t:'Đã gửi giấy tờ phía Nhật về Việt Nam (EMS)'},
  ];
  return {jp, vn, before};
}

/* ---------- Các tờ khai ---------- */
const FORMS = {
  shohei:{t:'Thư mời', j:'招へい理由書', file:'forms/shohei.pdf', pages:[{img:'forms/shohei.jpg', w:595.3, h:841.9}], side:'jp', who:'Bạn điền', lang:'jp', cells:S => [cellsShohei(S)]},
  taizai:{t:'Lịch trình', j:'滞在予定表', file:'forms/taizai.pdf', pages:[{img:'forms/taizai.jpg', w:595.2, h:842}], side:'jp', who:'Bạn điền', lang:'jp', cells:S => [cellsTaizai(S)]},
  hosho:{t:'Thư bảo lãnh', j:'身元保証書', file:'forms/hosho.pdf', pages:[{img:'forms/hosho.jpg', w:595.3, h:841.9}], side:'jp', who:'Bạn điền', lang:'jp', show:S => S.pay === 'me', cells:S => [cellsHosho(S)]},
  meibo:{t:'Danh sách người xin visa', j:'申請人名簿', file:'forms/meibo.pdf', pages:[{img:'forms/meibo.jpg', w:595.3, h:841.9}], side:'jp', who:'Bạn điền', lang:'jp', show:S => apps(S).length > 1, cells:S => [cellsMeibo(S)]},
  shinsei:{t:'Tờ khai xin visa', j:'査証申請書', file:'forms/shinsei.pdf', pages:[{img:'forms/shinsei-1.jpg', w:595.3, h:841.9}, {img:'forms/shinsei-2.jpg', w:595.3, h:841.9}], side:'vn', who:'Người sang điền ở Việt Nam', lang:'en', perPerson:true, acro:true,
    cells:(S, p) => { const fs = visaFields(S, p); return [0, 1].map(pg => fs.filter(x => x.pg === pg).map(x => ({r:x.r, t:x.radio ? '✓' : x.t}))); }},
};

/* ---------- Hướng dẫn điền từng tờ (số thứ tự trên ảnh mẫu) ---------- */
const SAMPLE = {inv:'NGUYEN VAN A', app:'NGUYEN THI B'};
const G = {
  shohei:[
    {n:1, pg:0, at:[378,93], vi:'Ngày viết giấy', lab:'令和　年　月　日', help:'Năm theo lịch Nhật: năm 2026 là 令和8年, năm 2027 là 令和9年.', v:S => S.date ? `令和${parts(S.date).y - 2018}年${parts(S.date).m}月${parts(S.date).d}日` : '', ex:'令和8年12月12日'},
    {n:2, pg:0, at:[75,120], vi:'Nơi nhận hồ sơ', lab:'在　日本国　大使／総領事　殿', help:'Ghi tên nơi bố mẹ nộp hồ sơ. Khoanh 大使 (Hà Nội) hoặc 総領事 (TP.HCM, Đà Nẵng).', v:S => { const k = KAN[S.kan]; return k ? `在${k.place}日本国${k.t}　殿` : ''; }, ex:'在ベトナム日本国大使　殿'},
    {n:3, pg:0, at:[72,170], vi:'Người mời', lab:'招へい人', help:'Bạn trả chi phí (bạn cũng là người bảo lãnh) thì ghi 「省略」. Thông tin của bạn nằm ở tờ 身元保証書.', v:S => S.pay === 'me' ? '省略' : [S.inv.addrJp, latin(S.inv.name), S.inv.tel].filter(Boolean).join('\n'), ex:'省略'},
    {n:4, pg:0, at:[88,480], vi:'Quốc tịch người sang', lab:'国籍', help:'Ghi ベトナム.', v:() => 'ベトナム', ex:'ベトナム'},
    {n:5, pg:0, at:[88,498], vi:'Nghề nghiệp người sang', lab:'職業', help:'Viết tiếng Nhật.', v:S => appJob(ap0(S), 2), ex:'年金受給者', vn:S => appJob(ap0(S), 1)},
    {n:6, pg:0, at:[88,515], vi:'Họ tên người sang', lab:'氏名', help:'Chữ Latin in hoa, đúng như hộ chiếu. Đi 2 người: ghi người đứng tên, ô ほか ghi 1 (名).', v:S => latin(ap0(S).name) + (more(S) ? `　ほか${more(S)}名` : ''), ex:SAMPLE.app},
    {n:7, pg:0, at:[88,533], vi:'Ngày sinh, tuổi', lab:'生年月日（西暦）', help:'Dương lịch. Tuổi tính đến ngày viết giấy.', v:S => ap0(S).birth ? `${jpDate(ap0(S).birth)}生　${age(ap0(S).birth, S.date)}歳` : '', ex:'1965年3月15日生　61歳'},
    {n:8, pg:0, at:[80,604], vi:'Mục đích mời', lab:'1 招へい目的', help:'Web ghép sẵn ở phần Thư mời. Dài quá 3 dòng thì ghi 「別紙のとおり」 và in thêm tờ 別紙.', v:S => letter(S).purpose, vn:S => letter(S).vi.purpose, ex:'親族訪問（出産前後の家事・育児補助）'},
    {n:9, pg:0, at:[80,659], vi:'Hoàn cảnh dẫn tới việc mời', lab:'2 招へい経緯', help:'Web ghép từ các lý do bạn chọn.', v:S => letter(S).keii, vn:S => letter(S).vi.keii, ex:'招へい人夫婦は共働きで、日中に子どもの世話をする人がいない。'},
    {n:10, pg:0, at:[80,713], vi:'Quan hệ với người sang', lab:'3 申請人との関係', help:'Người sang là gì của bạn.', v:S => letter(S).rel, vn:S => letter(S).vi.rel, ex:'申請人は招へい人の母である。'},
  ],
  taizai:[
    {n:1, pg:0, at:[490,76], vi:'Ngày viết giấy', lab:'令和　年　月　日', help:'Giống ngày ở thư mời.', v:S => S.date ? `令和${parts(S.date).y - 2018}年${parts(S.date).m}月${parts(S.date).d}日` : '', ex:'令和8年12月12日'},
    {n:2, pg:0, at:[150,117], vi:'Tên người sang', lab:'査証申請人　ほか　名', help:'Người đứng tên; đi 2 người thì ghi ほか1名.', v:S => latin(ap0(S).name) + (more(S) ? `　ほか${more(S)}名` : ''), ex:SAMPLE.app},
    {n:3, pg:0, at:[118,199], vi:'Ngày', lab:'年月日', help:'Dòng đầu là ngày đến, dòng cuối là ngày về. Những ngày giống nhau gộp thành "02.21～03.09", đúng như hướng dẫn của 外務省.', v:S => schedule(S).map(r => r[0]).join('\n'), ex:'2027.02.20\n02.21～05.09\n05.10'},
    {n:4, pg:0, at:[240,199], vi:'Việc làm trong ngày', lab:'行動予定', help:'Ngày đến, ngày về ghi chuyến bay và sân bay nếu đã biết.', v:S => schedule(S).map(r => r[1]).join('\n'), ex:'ハノイから成田空港着\n招へい人宅で家事・育児の補助\n成田空港からハノイへ帰国'},
    {n:5, pg:0, at:[362,199], vi:'Liên lạc', lab:'連絡先', help:'Nhà bạn và số điện thoại.', v:S => schedule(S).length ? `招へい人宅 Tel.${S.inv.tel || ''}` : '', ex:'招へい人宅 Tel.090-1234-5678'},
    {n:6, pg:0, at:[484,199], vi:'Nơi ở', lab:'宿泊予定先', help:'Nhà bạn: 招へい人宅 và địa chỉ. Những dòng sau ghi 同上 (như trên).', v:S => S.inv.addrJp ? `招へい人宅\n${S.inv.addrJp}` : '', ex:'招へい人宅\n東京都新宿区四谷1-6-1'},
  ],
  hosho:[
    {n:1, pg:0, at:[398,88], vi:'Ngày viết giấy', lab:'令和　年　月　日', help:'Giống ngày ở thư mời.', v:S => S.date ? `令和${parts(S.date).y - 2018}年${parts(S.date).m}月${parts(S.date).d}日` : '', ex:'令和8年12月12日'},
    {n:2, pg:0, at:[62,120], vi:'Nơi nhận hồ sơ', lab:'在　日本国　大使□／総領事□', help:'Ghi tên nơi nộp, đánh dấu ô 大使 hoặc 総領事.', v:S => { const k = KAN[S.kan]; return k ? `在${k.place}日本国　☑${k.t}` : ''; }, ex:'在ベトナム日本国　☑大使'},
    {n:3, pg:0, at:[62,172], vi:'Người sang', lab:'ビザ申請人', help:'Giống thư mời: quốc tịch, nghề, tên, giới tính, ngày sinh.', v:S => [latin(ap0(S).name), appJob(ap0(S), 2), ap0(S).birth ? jpDate(ap0(S).birth) + '生' : ''].filter(Boolean).join('　'), ex:'NGUYEN THI B　年金受給者　1965年3月15日生'},
    {n:4, pg:0, at:[74,446], vi:'Địa chỉ người bảo lãnh (bạn)', lab:'住所', help:'Tiếng Nhật, đúng như 住民票.', v:S => [S.inv.zip ? '〒' + S.inv.zip : '', S.inv.addrJp].filter(Boolean).join('\n'), ex:'〒160-0004\n東京都新宿区四谷1-6-1'},
    {n:5, pg:0, at:[74,481], vi:'Nghề nghiệp', lab:'職業', help:'Nghề và tên công ty.', v:invJobJp, ex:'会社員（〇〇株式会社）'},
    {n:6, pg:0, at:[74,499], vi:'Họ tên', lab:'氏名', help:'Như trên 在留カード.', v:S => latin(S.inv.name), ex:SAMPLE.inv},
    {n:7, pg:0, at:[74,519], vi:'Ngày sinh', lab:'生年月日', help:'Dương lịch, kèm tuổi.', v:S => S.inv.birth ? `${jpDate(S.inv.birth)}生　${age(S.inv.birth, S.date)}歳` : '', ex:'1993年4月12日生　33歳'},
    {n:8, pg:0, at:[74,536], vi:'Điện thoại', lab:'電話番号', help:'Số gọi được ở Nhật. Không có fax thì để trống ô ＦＡＸ.', v:S => S.inv.tel, ex:'090-1234-5678'},
    {n:9, pg:0, at:[74,571], vi:'Quan hệ với người sang', lab:'申請人との関係', help:'Bạn là gì của người sang, viết rõ: 申請人の娘 (con gái), 申請人の息子 (con trai), 申請人の息子の妻 (con dâu), 申請人の娘の夫 (con rể).', v:guarJp, ex:'申請人の娘'},
  ],
  meibo:[
    {n:1, pg:0, at:[418,79], vi:'Ngày viết giấy', lab:'令和　年　月　日', help:'Giống ngày ở thư mời.', v:S => S.date ? `令和${parts(S.date).y - 2018}年${parts(S.date).m}月${parts(S.date).d}日` : '', ex:'令和8年12月12日'},
    {n:2, pg:0, at:[68,193], vi:'Người thứ nhất', lab:'査証申請人', help:'Mỗi người một khung: quốc tịch, nghề, tên (chữ Latin như hộ chiếu), khoanh 男 hoặc 女, ngày sinh.', v:S => apps(S).map(p => `${latin(p.name)}　${appJob(p, 2)}　${p.birth ? jpDate(p.birth) + '生' : ''}`).join('\n'), ex:'NGUYEN VAN C　年金受給者　1962年1月5日生\nNGUYEN THI B　年金受給者　1965年3月15日生'},
    {n:3, pg:0, at:[68,264], vi:'Quan hệ', lab:'招へい人と申請人との関係 / 身元保証人と申請人との関係', help:'Dòng 1: người sang là gì của người mời. Dòng 2: người mời và người bảo lãnh là một người thì ghi 「同上」.', v:S => apps(S).map(p => `申請人は招へい人の${relJp(S, p.k)}　/　${S.pay === 'me' ? '同上' : ''}`).join('\n'), ex:'申請人は招へい人の母　/　同上'},
  ],
  shinsei:[
    {n:1, pg:0, at:[58,215], vi:'Họ', lab:'Surname', help:'Chỉ ghi họ, chữ in hoa, không dấu, giống dòng "Họ" trên hộ chiếu.', v:(S, p) => (latin(p.name).split(/\s+/)[0] || ''), ex:'NGUYEN'},
    {n:2, pg:0, at:[58,235], vi:'Tên đệm và tên', lab:'Given and middle names', help:'Phần còn lại của họ tên, đúng thứ tự trên hộ chiếu.', v:(S, p) => latin(p.name).split(/\s+/).slice(1).join(' '), ex:'THI B'},
    {n:3, pg:0, at:[58,287], vi:'Ngày sinh', lab:'Date of birth', help:'Ngày / tháng / năm, năm đủ 4 số.', v:(S, p) => dmy(p.birth), ex:'15/03/1965'},
    {n:4, pg:0, at:[220,287], vi:'Nơi sinh', lab:'Place of birth', help:'Tỉnh/thành phố, rồi tên nước. Không dấu.', v:(S, p) => latin(p.pob), ex:'NAM DINH, VIET NAM'},
    {n:5, pg:0, at:[58,306], vi:'Giới tính, hôn nhân', lab:'Sex · Marital status', help:'Đánh dấu Male (nam) hoặc Female (nữ). Hôn nhân: Single (độc thân), Married (có vợ/chồng), Widowed (góa), Divorced (ly hôn).', v:(S, p) => `${p.sex === '男' ? 'Male' : 'Female'} · ${({s:'Single', m:'Married', w:'Widowed', d:'Divorced'})[p.mar] || ''}`, ex:'Female · Married'},
    {n:6, pg:0, at:[58,327], vi:'Quốc tịch', lab:'Nationality', help:'Ghi VIET NAM.', v:() => 'VIET NAM', ex:'VIET NAM'},
    {n:7, pg:0, at:[58,366], vi:'Số căn cước', lab:'ID No.', help:'12 số trên thẻ căn cước công dân.', v:(S, p) => latin(p.cccd), ex:'036165001234'},
    {n:8, pg:0, at:[58,387], vi:'Loại hộ chiếu', lab:'Passport type', help:'Hộ chiếu thường: đánh dấu Ordinary.', v:() => 'Ordinary', ex:'Ordinary'},
    {n:9, pg:0, at:[383,387], vi:'Số hộ chiếu', lab:'Passport No.', help:'Chép đúng từng chữ, từng số ở góc trên bên phải trang thông tin hộ chiếu.', v:(S, p) => latin(p.passNo), ex:'C1234567'},
    {n:10, pg:0, at:[58,405], vi:'Nơi cấp, ngày cấp', lab:'Place of issue · Date of issue', help:'Chép mục nơi cấp trên hộ chiếu, không dấu. Ngày theo ngày / tháng / năm.', v:(S, p) => [latin(p.passPlace), dmy(p.passIssue)].filter(Boolean).join(' · '), ex:'CUC QUAN LY XUAT NHAP CANH · 05/01/2024', cx:'Cách ghi nơi cấp bằng tiếng Anh: Cần xác nhận.'},
    {n:11, pg:0, at:[58,425], vi:'Cơ quan cấp, ngày hết hạn', lab:'Issuing authority · Date of expiry', help:'Cơ quan cấp ghi trên hộ chiếu. Ngày hết hạn ghi ngày / tháng / năm.', v:(S, p) => [latin(p.passAuth), dmy(p.passExp)].filter(Boolean).join(' · '), ex:'IMMIGRATION DEPARTMENT · 05/01/2034', cx:'Cách ghi cơ quan cấp bằng tiếng Anh: Cần xác nhận.'},
    {n:12, pg:0, at:[58,464], vi:'Mục đích sang Nhật', lab:'Purpose of visit', help:'Viết ngắn bằng tiếng Anh, khớp với thư mời 招へい理由書. Ô Certificate of Eligibility No. để trống.', v:(S, p) => purposeEn(S, p), vn:(S, p) => purposeVi(S, p), ex:'VISITING MY DAUGHTER (CHILD CARE)', exvi:'Thăm con gái (giúp chăm cháu)'},
    {n:13, pg:0, at:[58,485], vi:'Số ngày ở, ngày đến', lab:'Intended length of stay · Date of arrival', help:'Số ngày từ ngày đến tới ngày về (tính cả hai ngày). Ngày đến ghi ngày / tháng / năm.', v:S => { const n = days(S.trip.arr, S.trip.dep); return n > 0 ? `${n} DAYS · ${dmy(S.trip.arr)}` : ''; }, ex:'80 DAYS · 20/02/2027'},
    {n:14, pg:0, at:[58,505], vi:'Sân bay, hãng bay', lab:'Port of entry · Name of airline', help:'Sân bay đến ở Nhật và tên hãng bay.', v:S => [S.trip.port, latin(S.trip.air)].filter(Boolean).join(' · '), ex:'NARITA · VIETNAM AIRLINES'},
    {n:15, pg:0, at:[88,545], vi:'Người sẽ ở cùng ở Nhật', lab:'Names and addresses of hotels or persons', help:'Tên, số điện thoại, địa chỉ của con ở Nhật. Con sẽ gửi sẵn dòng này.', v:S => [latin(S.inv.name), latin(S.inv.tel), latin(S.inv.addrEn)].filter(Boolean).join('\n'), ex:'NGUYEN VAN A · 090-1234-5678\n1-6-1 YOTSUYA, SHINJUKU-KU, TOKYO', cx:'Địa chỉ ghi chữ Latin hay tiếng Nhật: Cần xác nhận.'},
    {n:16, pg:0, at:[58,597], vi:'Những lần sang Nhật trước', lab:'Previous stays in Japan', help:'Chưa từng sang thì ghi NONE.', v:(S, p) => latin(p.prev), ex:'NONE'},
    {n:17, pg:0, at:[58,616], vi:'Địa chỉ ở Việt Nam, điện thoại', lab:'Current residential address · Tel. · Mobile', help:'Địa chỉ không dấu. Điện thoại ghi cả mã nước +84.', v:(S, p) => [latin(p.addrVn), [latin(p.tel), latin(p.mobile)].filter(Boolean).join(' · ')].filter(Boolean).join('\n'), ex:'SO 12, PHO HUE, HAI BA TRUNG, HA NOI\n+84 912 345 678'},
    {n:18, pg:0, at:[58,706], vi:'Nghề nghiệp', lab:'Current profession or occupation', help:'Tiếng Anh. Nghỉ hưu thì phần nơi làm việc bên dưới để trống.', v:(S, p) => appJob(p, 3), vn:(S, p) => appJob(p, 1), ex:'RETIRED', exvi:'Nghỉ hưu'},
    {n:19, pg:1, at:[58,43], vi:'Nghề của vợ/chồng', lab:"Partner's profession", help:'Không bắt buộc. Ghi nghề của chồng/vợ.', v:(S, p) => { const o = apps(S).find(x => x.k !== p.k); return o ? appJob(o, 3) : ''; }, ex:'RETIRED'},
    {n:20, pg:1, at:[58,76], vi:'Người bảo lãnh ở Nhật (con)', lab:'Guarantor or reference in Japan', help:'Tên, điện thoại, địa chỉ, ngày sinh, giới tính, quan hệ, nghề, quốc tịch và tư cách lưu trú của con ở Nhật.', v:(S, p) => [latin(S.inv.name) + (S.inv.tel ? ' · ' + latin(S.inv.tel) : ''), latin(S.inv.addrEn), dmy(S.inv.birth), guarEn(S, p), invJobEn(S), statusVisa(S)].filter(Boolean).join('\n'), ex:'NGUYEN VAN A · 090-1234-5678\n1-6-1 YOTSUYA, SHINJUKU-KU, TOKYO\n12/04/1993\nDAUGHTER\nCOMPANY EMPLOYEE\nVIET NAM / ENGINEER/HUMANITIES/INT\'L SERVICES', vn:(S, p) => [guarVi(S, p) ? 'Quan hệ: ' + guarVi(S, p) : '', invJobEn(S) ? 'Nghề: ' + ((find(INV_JOBS, S.inv.job) || [])[1] || '') : ''].filter(Boolean).join('. ')},
    {n:21, pg:1, at:[66,220], vi:'Người mời', lab:'Inviter in Japan', help:'Người mời và người bảo lãnh là một người: ghi SAME AS ABOVE, đúng như mẫu dặn.', v:() => 'SAME AS ABOVE', ex:'SAME AS ABOVE', exvi:'Giống như trên'},
    {n:22, pg:1, at:[66,381], vi:'6 câu hỏi về tiền án', lab:'Have you ever...?', help:'Chưa từng phạm tội, chưa bị trục xuất: đánh dấu No cả 6 dòng. Bị án treo cũng phải chọn Yes.', v:(S, p) => p.crime === 'no' ? 'No (cả 6 dòng)' : '', ex:'No (cả 6 dòng)'},
    {n:23, pg:1, at:[66,697], vi:'Ngày nộp, chữ ký', lab:'Date of application · Signature', help:'Ngày nộp ghi ngày / tháng / năm. Ký tay vào ô Signature of applicant.', v:S => dmy(S.apply), ex:'10/01/2027'},
  ],
};

window.HS_PROC = {
  id:'bo-me', key:'hoso-bome-v1', title:'Bố mẹ sang Nhật giúp chăm con', sub:'Visa thăm thân tối đa 90 ngày (短期滞在・親族訪問)', crumb:'Visa · Thăm thân',
  blank, person, apps, checklist, cellsTaizai, ROW0, ROWH, COLX, guarJp, kankeiD, FORMS, G, letter, letterAuto, LIM, fits, schedule, visaFields, purposeJp, purposeEn, purposeVi, relJp, relVi, guarEn, guarVi, latin, dmy, jpDate, viDate, days, parts, KAN,
  APP_JOBS, INV_JOBS, STATUS, PORTS, REASONS, ORDER, whoVi, statusEn, invJobJp, invJobEn, SAMPLE,
  sources:[
    {t:'「一次有効の短期滞在」査証申請のための提出書類一覧表 (外務省, 2025年4月)', u:'https://www.mofa.go.jp/mofaj/files/000472950.pdf'},
    {t:'ベトナム国籍の方が短期滞在を目的として日本へ渡航する場合 (外務省)', u:'https://www.mofa.go.jp/mofaj/ca/fna/page23_002812.html'},
  ],
};
})();
