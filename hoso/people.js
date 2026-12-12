/* Người nhà: bộ câu hỏi, chuyển sang dữ liệu tờ khai, mã bưu điện, đọc CCCD (mã QR) và hộ chiếu (2 dòng MRZ).
   Mọi xử lý ảnh chạy trên máy; đọc xong là xoá ảnh khỏi bộ nhớ. */
(function(){
'use strict';
const REL = [['f','Bố'],['m','Mẹ'],['fil','Bố vợ / bố chồng'],['mil','Mẹ vợ / mẹ chồng'],['sib','Anh chị em'],['sp','Vợ / chồng'],['kid','Con'],['other','Họ hàng khác']];
const APP_JOBS = [['retired','Nghỉ hưu'],['farmer','Làm nông'],['house','Nội trợ'],['self','Tự kinh doanh'],['office','Nhân viên văn phòng'],['worker','Công nhân'],['none','Không đi làm']];
const INV_JOBS = [['kaishain','Nhân viên công ty'],['kaigo','Nhân viên điều dưỡng'],['eng','Kỹ sư'],['self','Tự kinh doanh'],['part','Làm bán thời gian'],['house','Nội trợ']];
const STATUS = [['gijinkoku','技術・人文知識・国際業務'],['kaigo','介護'],['tokutei','特定技能1号'],['eiju','永住者'],['teiju','定住者'],['haigu','日本人の配偶者等'],['kazoku','家族滞在']];
/* [khoá, nhãn ngắn, câu hỏi, ví dụ mờ, nhạy cảm (che số), kiểu, lựa chọn] */
const QS = [
  ['ten','Họ tên','Họ tên đầy đủ, đúng như hộ chiếu? Có dấu cũng được, web tự bỏ dấu khi điền tờ tiếng Anh.','NGUYEN THI B'],
  ['qh','Quan hệ','Người này là gì của bạn?','',0,'choice',REL],
  ['gt','Giới tính','Giới tính?','',0,'choice',[['男','Nam'],['女','Nữ']]],
  ['sinh','Ngày sinh','Ngày sinh?','',1,'date'],
  ['noisinh','Nơi sinh','Nơi sinh (tỉnh, thành phố), như hộ chiếu?','NAM DINH'],
  ['nghe','Nghề nghiệp','Nghề nghiệp hiện tại?','',0,'choice',APP_JOBS],
  ['hn','Hôn nhân','Tình trạng hôn nhân?','',0,'choice',[['m','Đã kết hôn'],['s','Độc thân'],['w','Goá'],['d','Ly hôn']]],
  ['cccd','Số căn cước','Số căn cước (12 số)? Có thể tải ảnh CCCD để web đọc mã QR.','036165001234',1],
  ['hc','Số hộ chiếu','Số hộ chiếu? Có thể tải ảnh hộ chiếu để web đọc 2 dòng mã cuối trang.','C1234567',1],
  ['hccap','Ngày cấp hộ chiếu','Hộ chiếu cấp ngày nào?','',0,'date'],
  ['hchan','Hạn hộ chiếu','Hộ chiếu hết hạn ngày nào?','',0,'date'],
  ['hcnoi','Nơi cấp hộ chiếu','Nơi cấp ghi trên hộ chiếu (không dấu)?','CUC QUAN LY XUAT NHAP CANH'],
  ['hccq','Cơ quan cấp','Cơ quan cấp, viết tiếng Anh? Chưa chắc thì kiểm tra lại với nơi nộp.','IMMIGRATION DEPARTMENT'],
  ['dc','Địa chỉ ở Việt Nam','Địa chỉ đang ở tại Việt Nam?','SO 12 TRAN HUNG DAO, TP NAM DINH',1],
  ['dt','Điện thoại','Số điện thoại di động (có +84)?','+84 912 345 678',1],
  ['email','Email','Email (nếu có, không bắt buộc)?',''],
  ['sang','Đã sang Nhật','Đã từng sang Nhật chưa? Chưa thì ghi NONE; có thì ghi ngày và số ngày.','NONE'],
  ['tienan','Tiền án','Từng bị kết án, phạt tù, trục xuất ở bất kỳ nước nào? (Án treo cũng tính.)','',0,'choice',[['no','Chưa từng'],['yes','Có']]],
];
const QM = [
  ['ten','Họ tên','Họ tên của bạn, như 在留カード?','NGUYEN VAN A'],
  ['gt','Giới tính','Giới tính?','',0,'choice',[['女','Nữ'],['男','Nam']]],
  ['sinh','Ngày sinh','Ngày sinh của bạn?','',1,'date'],
  ['zip','Mã bưu điện','Mã bưu điện ở Nhật (7 số)? Web tự điền địa chỉ.','536-0025'],
  ['dcn','Địa chỉ (tiếng Nhật)','Địa chỉ ở Nhật bằng tiếng Nhật: thêm số nhà, toà nhà, phòng.','大阪府大阪市城東区森之宮1-2-3',1],
  ['dce','Địa chỉ (chữ Latin)','Địa chỉ ở Nhật bằng chữ Latin, cho tờ khai visa tiếng Anh?','1-2-3 MORINOMIYA, JOTO-KU, OSAKA-SHI, OSAKA',1],
  ['dt','Điện thoại','Số điện thoại ở Nhật?','090-1234-5678',1],
  ['tc','Tư cách lưu trú','Tư cách lưu trú (visa) hiện tại, như trên 在留カード?','',0,'choice',STATUS],
  ['nghe','Nghề nghiệp','Bạn làm nghề gì?','',0,'choice',INV_JOBS],
  ['ct','Nơi làm việc','Tên công ty / cơ sở làm việc (tiếng Nhật)?','株式会社さくら介護'],
  ['zc','Số thẻ 在留カード','Số thẻ 在留カード (12 ký tự)? Không dùng trong tờ khai, chỉ để bạn tra.','AB12345678CD',1],
];
const qsOf = p => p.me ? QM : QS;
const mk = s => { s = String(s || ''); return s.length <= 4 ? '••••' : s.slice(0, 2) + '•'.repeat(Math.min(6, s.length - 4)) + s.slice(-2); };
const lab = (q, v) => { if (!v) return ''; if (q[5] === 'choice'){ const o = q[6].find(x => x[0] === v); return o ? o[1] : v; } if (q[5] === 'date'){ const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); return m ? `${m[3]}/${m[2]}/${m[1]}` : v; } return v; };
const SEXREL = {f:'男', m:'女', fil:'男', mil:'女'};

/* Chuyển người nhà sang dữ liệu tờ khai (bo-me.js dùng) */
const personToApp = p => { const v = p.v || {};
  return {k:String(p.id), nh:p.nh, rel:v.qh || 'other', sex:v.gt || SEXREL[v.qh] || '', name:v.ten || '', birth:v.sinh || '', pob:v.noisinh || '', job:v.nghe || '', cccd:v.cccd || '',
    passNo:v.hc || '', passIssue:v.hccap || '', passExp:v.hchan || '', passPlace:v.hcnoi || '', passAuth:v.hccq || '', addrVn:v.dc || '', mobile:v.dt || '', tel:'', email:v.email || '', prev:v.sang || '', mar:v.hn || '', crime:v.tienan || ''}; };
const meToInv = p => { const v = (p && p.v) || {};
  return {name:v.ten || '', sex:v.gt || '', birth:v.sinh || '', zip:v.zip || '', addrJp:v.dcn || '', addrEn:v.dce || '', tel:v.dt || '', job:v.nghe || '', company:v.ct || '', status:v.tc || ''}; };
/* Mỗi tờ cần những câu nào */
const NEED = {
  shohei:{me:['ten'], app:['ten','qh','sinh','gt','nghe']},
  taizai:{me:['dt','dcn'], app:['ten']},
  hosho:{me:['ten','sinh','zip','dcn','dt','nghe'], app:['ten','qh','sinh','gt','nghe']},
  meibo:{me:[], app:['ten','qh','sinh','gt','nghe']},
  shinsei:{me:['ten','gt','sinh','dt','dce','nghe','tc'], app:['ten','sinh','gt','noisinh','nghe','hn','cccd','hc','hccap','hchan','hcnoi','hccq','dc','dt','tienan']},
};
const missing = (form, p) => { const n = NEED[form]; if (!n) return []; const keys = p.me ? n.me : n.app, q = qsOf(p); return keys.filter(k => !(p.v || {})[k]).map(k => (q.find(x => x[0] === k) || [k, k])[1]); };

/* Chuyển dữ liệu bản trước (bố/mẹ nhập 1 lần) sang danh sách người nhà */
function fromLegacy(L){
  const out = [], id = () => Date.now() + Math.floor(Math.random() * 1000);
  const I = L.inv || {}; out.push({id:id(), nh:'Tôi', me:1, v:{ten:I.name, gt:I.sex, sinh:I.birth, zip:I.zip, dcn:I.addrJp, dce:I.addrEn, dt:I.tel, nghe:I.job, ct:I.company, tc:I.status}});
  const side = L.side === 'spouse';
  ['f', 'm'].forEach(k => { const p = L[k]; if (!p || !p.name) return; out.push({id:id() + (k === 'f' ? 1 : 2), nh:side ? (k === 'f' ? 'Bố vợ/chồng' : 'Mẹ vợ/chồng') : (k === 'f' ? 'Bố' : 'Mẹ'),
    v:{ten:p.name, qh:side ? (k === 'f' ? 'fil' : 'mil') : k, gt:k === 'f' ? '男' : '女', sinh:p.birth, noisinh:p.pob, nghe:p.job, hn:p.mar, cccd:p.cccd, hc:p.passNo, hccap:p.passIssue, hchan:p.passExp, hcnoi:p.passPlace, hccq:p.passAuth, dc:p.addrVn, dt:p.mobile, email:p.email, sang:p.prev, tienan:p.crime}}); });
  out.forEach(p => Object.keys(p.v).forEach(k => { if (!p.v[k]) delete p.v[k]; }));
  return out;
}

/* ---------- Mã bưu điện → địa chỉ (dữ liệu 日本郵便, nén sẵn trong data/zip.gz) ---------- */
let ZP = null;
function zipLookup(z){
  z = String(z || '').replace(/\D/g, ''); if (z.length !== 7) return Promise.resolve('');
  if (!ZP) ZP = (async () => {
    const r = await fetch('data/zip.gz'); const t = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text();
    const [cs, rs] = t.split('\n#\n'), ci = cs.split('\n'), m = new Map();
    for (const l of rs.split('\n')){ const a = l.indexOf(','), b = l.indexOf(',', a + 1); m.set(l.slice(0, a), [+l.slice(a + 1, b), l.slice(b + 1)]); }
    return {ci, m};
  })();
  return ZP.then(d => { const v = d.m.get(z); return v ? d.ci[v[0]] + v[1] : ''; });
}

/* ---------- Đọc ảnh giấy tờ ---------- */
async function loadCanvas(file, max){
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const k = Math.min(1, (max || 1800) / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c;
  } finally { URL.revokeObjectURL(url); }
}
const wipeCanvas = c => { if (c){ c.getContext('2d').clearRect(0, 0, c.width, c.height); c.width = 1; c.height = 1; } };
/* CCCD gắn chip: mã QR dạng "số CCCD|số CMND|Họ tên|ngàysinh(ddmmyyyy)|Giới tính|Địa chỉ|ngày cấp" */
async function readCCCD(file){
  const c = await loadCanvas(file, 2000); let res = null;
  try {
    for (const s of [1, .6, .4]){
      const w = Math.round(c.width * s), h = Math.round(c.height * s), t = document.createElement('canvas'); t.width = w; t.height = h; t.getContext('2d').drawImage(c, 0, 0, w, h);
      const d = t.getContext('2d').getImageData(0, 0, w, h); const q = window.jsQR(d.data, w, h, {inversionAttempts:'attemptBoth'}); wipeCanvas(t);
      if (q && q.data && q.data.includes('|')){ res = q.data; break; }
    }
  } finally { wipeCanvas(c); }
  if (!res) throw new Error('qr');
  const a = res.split('|'), dm = /^(\d{2})(\d{2})(\d{4})$/.exec(a[3] || '');
  const out = {}; if (/^\d{12}$/.test(a[0])) out.cccd = a[0]; if (a[2]) out.ten = a[2].trim(); if (dm) out.sinh = `${dm[3]}-${dm[2]}-${dm[1]}`;
  if (/^n[ữu]/i.test(a[4] || '')) out.gt = '女'; else if (/^nam/i.test(a[4] || '')) out.gt = '男'; if (a[5]) out.dc = a[5].trim();
  return out;
}
/* Hộ chiếu: đọc 2 dòng MRZ (chuẩn ICAO 9303, 44 ký tự mỗi dòng), kiểm tra số kiểm tra */
let TW = null;
function loadScript(src){ return new Promise((ok, no) => { if ([...document.scripts].some(s => s.src.endsWith(src))) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
async function ocrWorker(){
  if (TW) return TW;
  await loadScript('vendor/tess/tesseract.min.js');
  const u = q => new URL(q, location.href).href;
  TW = await window.Tesseract.createWorker('eng', 1, {workerPath:u('vendor/tess/worker.min.js'), corePath:u('vendor/tess/'), langPath:u('vendor/lang'), gzip:true, workerBlobURL:false, cacheMethod:'none'});
  await TW.setParameters({tessedit_char_whitelist:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<', preserve_interword_spaces:'0'});
  return TW;
}
const cd = s => { const w = [7, 3, 1]; let t = 0; for (let i = 0; i < s.length; i++){ const ch = s[i]; const v = ch === '<' ? 0 : /\d/.test(ch) ? +ch : ch.charCodeAt(0) - 55; t += v * w[i % 3]; } return String(t % 10); };
const fixNum = s => s.replace(/O/g, '0').replace(/[IL]/g, '1').replace(/S/g, '5').replace(/B/g, '8').replace(/Z/g, '2');
async function readMRZ(file){
  const c = await loadCanvas(file, 2200); let text = '';
  try {
    const h = Math.round(c.height * .38), t = document.createElement('canvas'); t.width = c.width; t.height = h;
    const x = t.getContext('2d'); x.filter = 'grayscale(1) contrast(1.6)'; x.drawImage(c, 0, c.height - h, c.width, h, 0, 0, c.width, h);
    const w = await ocrWorker(); const r = await w.recognize(t); text = r.data.text || ''; wipeCanvas(t);
  } finally { wipeCanvas(c); }
  const lines = text.split('\n').map(l => l.replace(/\s/g, '').toUpperCase()).filter(l => l.length >= 40 && l.includes('<'));
  const i = lines.findIndex(l => /^P[A-Z<]/.test(l)); if (i < 0 || !lines[i + 1]) throw new Error('mrz');
  const l1 = (lines[i] + '<'.repeat(44)).slice(0, 44), l2 = (lines[i + 1] + '<'.repeat(44)).slice(0, 44);
  const no = l2.slice(0, 9), nod = fixNum(l2[9]), dob = fixNum(l2.slice(13, 19)), dobd = fixNum(l2[19]), sex = l2[20], exp = fixNum(l2.slice(21, 27)), expd = fixNum(l2[27]);
  const ok = {no:cd(no) === nod, dob:cd(dob) === dobd, exp:cd(exp) === expd};
  const names = l1.slice(5).split('<<'), sur = (names[0] || '').replace(/</g, ' ').trim(), giv = (names[1] || '').replace(/</g, ' ').trim();
  const yy = n => { const y = +n.slice(0, 2), now = new Date().getFullYear() % 100; return (y > now + 10 ? 1900 : 2000) + y; };
  const out = {}, bad = [];
  if (sur) out.ten = (sur + ' ' + giv).trim();
  if (ok.no) out.hc = no.replace(/</g, ''); else bad.push('số hộ chiếu');
  if (ok.dob) out.sinh = `${yy(dob)}-${dob.slice(2, 4)}-${dob.slice(4, 6)}`; else bad.push('ngày sinh');
  if (ok.exp) out.hchan = `${2000 + +exp.slice(0, 2)}-${exp.slice(2, 4)}-${exp.slice(4, 6)}`; else bad.push('hạn hộ chiếu');
  if (sex === 'F') out.gt = '女'; else if (sex === 'M') out.gt = '男';
  return {out, bad};
}

window.HP = {REL, APP_JOBS, INV_JOBS, STATUS, QS, QM, qsOf, mk, lab, personToApp, meToInv, missing, NEED, fromLegacy, zipLookup, readCCCD, readMRZ, SEXREL};
})();
