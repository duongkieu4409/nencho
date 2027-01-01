/* Đọc thông tin người và công ty từ chữ (ảnh đã đọc hoặc chữ dán vào). Chỉ xử lý chữ, không đụng giao diện.
   TT.doc.chu(text) và TT.doc.o(các ô chữ kèm toạ độ) trả về {nguoi:{}, cty:[{ten,zip,dc,dt,dn,tu,den,ky,viec}], chu} */
(() => {
'use strict';
const {nm, DOC, hom} = window.TT, pad = n => String(n).padStart(2, '0');
const TINH = '北海道|青森県|岩手県|宮城県|秋田県|山形県|福島県|茨城県|栃木県|群馬県|埼玉県|千葉県|東京都|神奈川県|新潟県|富山県|石川県|福井県|山梨県|長野県|岐阜県|静岡県|愛知県|三重県|滋賀県|京都府|大阪府|兵庫県|奈良県|和歌山県|鳥取県|島根県|岡山県|広島県|山口県|徳島県|香川県|愛媛県|高知県|福岡県|佐賀県|長崎県|熊本県|大分県|宮崎県|鹿児島県|沖縄県';
const NHAM = {'一':'ー', '二':'ニ', '口':'ロ', '工':'エ', '力':'カ', '夕':'タ', '卜':'ト', '八':'ハ'};
/* Sửa chữ máy hay đọc nhầm: chữ Hán giống katakana nằm giữa katakana, khoảng trắng thừa trong chữ Nhật */
const sach = s => String(s).normalize('NFKC').replace(/[·･]/g, '・').replace(/[‐‑–—−]/g, '-').replace(/[〜～]/g, '~')
  .replace(/([ァ-ヺー])([一二口工力夕卜八])(?=[ァ-ヺー])/g, (m, a, b) => a + NHAM[b]).replace(/八(?=イツ)/g, 'ハ').replace(/([ァ-ヺ])一(?!\d)/g, '$1ー')
  .replace(/([ぁ-んァ-ヺー一-龯]) (?=[ぁ-んァ-ヺー一-龯])/g, (m, a) => /[号階丁番地]/.test(a) ? m : a);

/* ---------- Ngày ---------- */
const NEN = {'令和':2018, '平成':1988, '昭和':1925, r:2018, h:1988, s:1925};
const coThat = (y, m, d) => { const x = new Date(Date.UTC(y, m - 1, d)); return y > 1900 && y < 2100 && x.getUTCMonth() === m - 1 && x.getUTCDate() === d; };
const nay = (y, m, d) => d == null ? (y > 1900 && y < 2100 && m > 0 && m < 13 ? `${y}-${pad(m)}` : '') : coThat(y, m, d) ? `${y}-${pad(m)}-${pad(d)}` : '';
/* mọi ngày trong một dòng, kèm vị trí */
function ngay(s){
  const R = [
    [/(令和|平成|昭和)\s*(\d{1,2}|元)\s*年\s*(\d{1,2})\s*月(?:\s*(\d{1,2})\s*日)?/g, m => nay(NEN[m[1]] + (m[2] === '元' ? 1 : +m[2]), +m[3], m[4] && +m[4])],
    [/\b([RHSrhs])\s?(\d{1,2})[./-](\d{1,2})[./-](\d{1,2})(?!\d)/g, m => nay(NEN[m[1].toLowerCase()] + +m[2], +m[3], +m[4])],
    [/(\d{4})\s*年\s*(\d{1,2})\s*月(?:\s*(\d{1,2})\s*日)?/g, m => nay(+m[1], +m[2], m[3] && +m[3])],
    [/(\d{4})\s?[./-]\s?(\d{1,2})\s?[./-]\s?(\d{1,2})(?!\d)/g, m => nay(+m[1], +m[2], +m[3])],
    [/(\d{1,2})\s?[./-]\s?(\d{1,2})\s?[./-]\s?(\d{4})(?!\d)/g, m => nay(+m[3], +m[2], +m[1])],
    [/ngay (\d{1,2}) thang (\d{1,2}) nam (\d{4})/g, m => nay(+m[3], +m[2], +m[1])],
    [/(?:thang )?(\d{1,2}) ?(?:[./-]|nam) ?(\d{4})(?!\d)/g, m => nay(+m[2], +m[1])],
    [/(\d{4})\s?[./]\s?(\d{1,2})(?![\d./-])/g, m => nay(+m[1], +m[2])],
  ], o = []; let t = s;
  for (const [r, f] of R) t = t.replace(r, (...m) => { const i = m[m.length - 2], v = f(m); if (!v) return m[0]; if (/\d/.test(s[i - 1] || '')) return m[0]; o.push({v, i, j:i + m[0].length}); return '\u0001'.repeat(m[0].length); });
  return o.sort((a, b) => a.i - b.i);
}

/* ---------- Từng loại thông tin ---------- */
const LOAI = '(?:株式会社|有限会社|合同会社|合資会社|(?:一般|公益)?(?:社団|財団)法人|(?:社会福祉|医療|学校|宗教|特定非営利活動|国立大学|独立行政)法人(?:社団|財団)?)';
const CTY = [new RegExp(`${LOAI}[^\\s、。,()/:「」]{1,30}`), /[^\s、。,()/:「」]{1,25}(?:株式会社|有限会社|合同会社)/];
const TENCTY = /^.*?(?:会社名|法人名|勤務先名?|事業所名|事業者名|使用者名|企業名|(?:機関の)?名称)\s*[:：]?\s*/;
function tenCty(s){
  const t = s.replace(/^\s*(?:\d{1,2}\s?[.)、]|[①-⑳・•-])\s*/, '').replace(TENCTY, ''); let m;
  for (const r of CTY) if ((m = t.match(r))){ const v = m[0].replace(/(理事長|代表取締役|代表社員|代表者|取締役|人事|所在地|住所|御中|法人番号|TEL|電話|から|(?:に|を)?(?:入社|退社|退職|就職|勤務|採用)).*$/, ''); if (v.replace(new RegExp(LOAI), '').length) return v; }
  m = t.match(/(?:c[oôộ]ng ty|cty)\s*(?:c[uũ]|m[oơớó]i|hi[eệ]n t[aạ]i|\d{1,2})?\s*[:：]?\s+?([^\d(:：,][^(:：,]{1,40})/i) || t.match(/(?:t[eêé]n )?(?:c[oôộ]ng ty|cty)[^:：]{0,12}[:：]\s*([^(:：,]{2,40})/i);
  return m && !/^(t[oô]i|[dđ][aã]|m[oớơó]i|c[uũ])\b/i.test(m[1].trim()) && !ngay(nm(m[1])).length ? m[1].trim() : '';
}
const ZIP = /(?:^|[^\d-])(\d{3}-\d{4})(?![\d-])/, TEL = /(?:^|[^\d-])(\+?0\d{1,4}-\d{1,4}-\d{3,4}|0\d{9,10})(?![\d-])/, THE = /(?:^|[^A-Z])([A-Z]{2}\s?\d{8}\s?[A-Z]{2})(?![A-Z])/;
const dc = s => { const m = s.match(new RegExp(`(?:${TINH}).+`)); return m ? m[0].replace(/\s*[(]?(TEL|Tel|tel|電話|法人番号|FAX|会社名|〒).*$/, '').replace(/[,、;]\s*(?=[A-Za-zÀ-ỹđĐ]).*$/, '').replace(/[,、;.\s]+$/, '').replace(/\s+/g, ' ').trim() : ''; };
const phap = s => { const m = s.replace(/(\d)[\s-](?=\d{4}(?:\D|$)|\d{4}[\s-]\d)/g, '$1').match(/(?:^|\D)(\d{13})(?!\d)/); return m ? m[1] : ''; };
const VISA = ['技術・人文知識・国際業務', '特定技能1号', '特定技能2号', '高度専門職1号イ', '高度専門職1号ロ', '高度専門職1号ハ', '高度専門職2号', '企業内転勤', '経営・管理', '家族滞在', '永住者の配偶者等', '日本人の配偶者等', '永住者', '定住者', '特定活動', '技能実習', '留学', '介護', '研究', '興行', '技能', '教育', '教授'];
const visa = s => { const t = s.replace(/\s/g, ''); return VISA.find(v => t.includes(v)) || ''; };
const VIEC = /(?:業務の種類|仕事の?内容|業務内容|従事(?:した|する)業務|職種|職務|cong viec|nghe nghiep|nghe)\s*[:：]?\s*/;
const NGUOI_NGAY = /生年月日|在留|許可|交付|有効|満了|ngay sinh|het han|han visa|date of birth/;

function ngayViec(c, s){
  const n = nm(s); if (NGUOI_NGAY.test(n)) return;
  const l = ngay(n), con = /現在|在職中|hien tai|hien nay|den nay|dang lam/.test(n); let truoc = 0;
  l.forEach((d, i) => {
    const b = n.slice(truoc, d.i), a = n.slice(d.j, l[i + 1] ? l[i + 1].i : undefined); truoc = d.j;
    const mot = l.length === 1 && (/退(社|職)|離職/.test(a) ? 'den' : /入社|就職|採用/.test(a) ? 'tu' : '');
    const k = mot || (/契約(締結)?日|締結|雇用契約|ngay ky|ky hop dong/.test(b) ? 'ky'
      : /^\s*(に|付けで|付で|をもって)?\s*(退職|退社|離職)/.test(a) || /(退社|退職|離職|終了|満了|nghi|\bden|\bdn|toi|~|から)\D{0,12}$/.test(b) || (i && /^\s*-\s*$/.test(b)) ? 'den'
      : /^\s*(から|より|~|-|に?入社|に?採用|に?就職|den|dn)/.test(a) || /(入社|採用|就職|開始|雇入|使用期間|雇用期間|在籍期間|勤務期間|ngay vao|vao lam|bat dau|\btu)\D{0,12}$/.test(b) ? 'tu'
      : l.length === 2 && l[0].v < l[1].v ? (i ? 'den' : 'tu') : '');
    /* hạn hợp đồng trong tương lai không phải ngày nghỉ việc */
    if (k === 'den' && d.v > hom() && /(雇用|契約)期間/.test(n)) return;
    if (k && !c[k]) c[k] = d.v;
  });
  if (con && !c.den) c.con = 1;
}
function dongCty(c, s){
  const n = nm(s), ten = tenCty(s); if (ten && !c.ten) c.ten = ten;
  const so = phap(s); if (so && !c.dn) c.dn = so;
  const z = s.match(ZIP); if (z && !c.zip && !/^0\d{2}-\d{4}-/.test(z[1])) c.zip = z[1];
  const d = dc(s); if (d && !c.dc) c.dc = d;
  const t = s.match(TEL); if (t && !c.dt && !/^0[5789]0/.test(t[1])) c.dt = t[1];
  const v = n.match(VIEC); if (v && !c.viec){ const x = s.slice(v.index + v[0].length).split(/\s{2,}/)[0].trim(); if (x && x.length < 40 && !ngay(nm(x)).length) c.viec = x; }
  ngayViec(c, s);
}
function dongNguoi(p, s, the){
  const n = nm(s); let m;
  if ((m = s.match(THE)) && !p.the) p.the = m[1].replace(/\s/g, '');
  if (!p.ten && ((m = s.match(/(?:氏\s?名|名前|Họ và tên|Họ tên|Ho ten|Ho va ten|Full name|Name|NAME)\s*[:：]?\s*(.+)/i)) || (m = s.match(/^\s*([A-Z][A-Z' ]{4,40}?)\s*(?:殿|様)/)))){ const x = (/^[A-Z' ]+/.test(m[1]) ? m[1].match(/^[A-Z' ]+/)[0] : m[1].split(/\s{2,}|[,(:]/)[0]).trim(), r = /[ぁ-んァ-ヺ一-龯]/.test(x) ? {loi:1} : DOC.ten(x); if (!r.loi) p.ten = r.v; }
  if ((m = n.match(/生年月日|ngay sinh|sinh ngay|date of birth/)) && !p.sinh){ const d = ngay(n.slice(m.index))[0]; if (d && d.v.length === 10) p.sinh = d.v; }
  if (!p.gt && (m = n.match(/(?:性別|gioi tinh|sex)\s*[:：]?\s*(男|女|nam|nu|m\b|f\b)/))) p.gt = /男|nam|m/.test(m[1]) ? '男' : '女';
  if (!p.qt && (m = n.match(/(?:国籍(?:・地域)?|quoc tich|nationality)\s*[:：]?\s*(ベトナム|viet ?nam|中国|フィリピン|インドネシア|ネパール|ミャンマー)/))) p.qt = /viet/.test(m[1]) ? 'ベトナム' : m[1];
  if (!p.visa && ((m = s.match(/在留資格(?!に|変|認)\s*[:：]?\s*(.+)/)) || (m = n.match(/(?:\bvisa|tu cach luu tru)\s*[:：]?\s*(.+)/)))){ const v = visa(m[1]); if (v) p.visa = v; }
  if (the && !p.visa && /技術・人文知識|特定技能|高度専門職|家族滞在/.test(s)) p.visa = visa(s);
  if (!p.het && /満了日|まで有効|het han|han visa|han the/.test(n)){ const i = n.search(/満了日|het han|han visa|han the/), d = ngay(i >= 0 ? n.slice(i) : n)[0]; if (d && d.v.length === 10) p.het = d.v; }
  if (!p.hc && (m = s.match(/(?:旅券番号|パスポート番号|Passport No\.?|Số hộ chiếu|So ho chieu|Hộ chiếu)\s*[:：]?\s*([A-Z]\d{7,8})/i))) p.hc = m[1].toUpperCase();
  const d = dc(s); if (d && !p.dc && (the || /住居地|現住所|^\s*住所|nha|dia chi/.test(n))) p.dc = d;
  const z = s.match(ZIP); if (z && !p.zip) p.zip = z[1];
  const t = s.match(TEL); if (t && !p.dt && /^0[5789]0/.test(t[1])) p.dt = t[1];
}
const gon = o => { for (const k in o) if (!o[k]) delete o[k]; return o; };
function chu(text){
  const L = String(text).split(/\n/).map(sach).filter(x => x.trim()), kq = {nguoi:{}, cty:[], chu:L.join('\n')};
  if (/在留カード|RESIDENCE CARD/i.test(kq.chu) || (THE.test(kq.chu) && /住居地/.test(kq.chu))){ L.forEach(s => dongNguoi(kq.nguoi, s, true)); return kq; }
  const ten = L.map(tenCty), khac = [...new Set(ten.filter(Boolean))], dt = s => { const t = s.match(TEL); if (t && /^0[5789]0/.test(t[1]) && !kq.nguoi.dt) kq.nguoi.dt = t[1]; };
  const laNguoi = s => /生年月日|性別|国籍|在留資格|旅券|現住所|氏名|ngay sinh|gioi tinh|quoc tich|ho (va )?ten|ho chieu|visa/.test(nm(s)) || /^[A-Z][A-Z' ]{4,}\s*(殿|様)/.test(s.trim()) || THE.test(s);
  if (khac.length <= 1){ const c = {}; L.forEach(s => { if (laNguoi(s)) dongNguoi(kq.nguoi, s); else if (khac.length) dongCty(c, s); else dongNguoi(kq.nguoi, s); dt(s); }); if (c.ten) kq.cty.push(gon(c)); return kq; }
  let c = null; L.forEach((s, i) => {
    if (ten[i] && (!c || (c.ten && c.ten !== ten[i]))){ c = kq.cty.find(x => x.ten === ten[i]); if (!c){ c = {}; kq.cty.push(c); } }
    if (laNguoi(s) || !c) dongNguoi(kq.nguoi, s); else dongCty(c, s); dt(s);
  });
  kq.cty.forEach(gon); return kq;
}

/* ---------- Ô chữ từ ảnh: dựng lại dòng, nhận ra bảng ---------- */
const COT = [['dn', /法人番号|ma so/], ['zip', /郵便|buu dien/], ['ten', /会社名?|勤務先|企業名?|事業所|cong ty/], ['dc', /住所|所在地|dia chi/], ['dt', /電話|tel|thoai/], ['ky', /契約(締結)?日|ngay ky/], ['tg', /期間|thoi gian/], ['tu', /入社|採用|開始|ngay vao|vao lam|^tu\b|bat dau/], ['den', /退社|退職|離職|終了|nghi|^den\b|ket thuc/], ['viec', /仕事|業務|職種|職務|cong viec|nghe/]];
const noi = l => l.reduce((a, b) => a + (a && /[A-Za-zÀ-ỹ,.]$/.test(a) && /^[A-Za-zÀ-ỹ]/.test(b) ? ' ' : '') + b, '');
function o(ds){
  ds = ds.filter(x => x.t && x.t.trim() && x.c > .4); if (!ds.length) return chu('');
  /* ảnh chụp nghiêng: xoay toạ độ lại theo góc thường gặp nhất */
  const g = ds.map(x => ({a:Math.atan2(x.p[1].y - x.p[0].y, x.p[1].x - x.p[0].x), w:Math.hypot(x.p[1].x - x.p[0].x, x.p[1].y - x.p[0].y)})).sort((a, b) => b.w - a.w).slice(0, 15).map(x => x.a).sort((a, b) => a - b), G = g[g.length >> 1], C = Math.cos(-G), S = Math.sin(-G);
  const B = ds.map(x => { const q = x.p.map(p => [p.x * C - p.y * S, p.x * S + p.y * C]), X = q.map(p => p[0]), Y = q.map(p => p[1]), l = Math.min(...X), r = Math.max(...X), t = (Math.min(...Y) + q.map(p => p[1]).sort((a, b) => a - b)[1]) / 2, b = (Math.max(...Y) + q.map(p => p[1]).sort((a, b) => b - a)[1]) / 2; return {t:x.t.trim(), l, r, y:(t + b) / 2, h:b - t, x:(l + r) / 2}; }).sort((a, b) => a.y - b.y);
  const H = B.map(b => b.h).sort((a, b) => a - b)[B.length >> 1];
  const dong = l => { const R = []; l.forEach(b => { const d = R.find(r => Math.abs(r.y - b.y) < .45 * Math.min(Math.max(H, b.h), 1.6 * H)); if (d){ d.o.push(b); d.y = d.o.reduce((a, k) => a + k.y, 0) / d.o.length; } else R.push({y:b.y, o:[b]}); }); return R.sort((a, b) => a.y - b.y).map(r => r.o.sort((a, b) => a.l - b.l)); };
  const D = dong(B), van = l => l.map(r => r.map(b => b.t).join('  ')).join('\n'), loai = t => (COT.find(c => c[1].test(nm(sach(t)))) || [])[0];
  const i = D.findIndex(r => { const k = r.filter(b => b.t.length < 16).map(b => loai(b.t)).filter(Boolean); return new Set(k).size >= 3 && k.includes('ten'); });
  if (i < 0) return chu(van(D));
  const dau = D[i], duoi = D.slice(i + 1).flat();
  /* cột: gộp các ô chồng nhau theo chiều ngang */
  const cot = []; [...dau, ...duoi].sort((a, b) => a.l - b.l).forEach(b => { const k = cot[cot.length - 1]; if (k && b.l < k.r - .3 * H){ k.r = Math.max(k.r, b.r); k.o.push(b); } else cot.push({l:b.l, r:b.r, o:[b]}); });
  cot.forEach(k => { const h = dau.find(b => k.o.includes(b)); k.k = h && loai(h.t); });
  if (new Set(cot.map(k => k.k).filter(Boolean)).size < 3) return chu(van(D));
  /* hàng: mỗi hàng của bảng cách nhau xa hơn các dòng trong cùng một ô */
  const Y = duoi.slice().sort((a, b) => a.y - b.y), gi = []; let hang = [], day = -1e9;
  Y.forEach(b => { const tr = b.y - b.h / 2; if (hang.length) gi.push(tr - day); day = Math.max(day, b.y + b.h / 2); hang.push(b); });
  const hg = []; day = -1e9; const ng = Math.max(.12 * H, Math.max(0, ...gi) * .45);
  Y.forEach(b => { const tr = b.y - b.h / 2; if (tr - day > ng || !hg.length) hg.push([]); hg[hg.length - 1].push(b); day = Math.max(day, b.y + b.h / 2); });
  const kq = chu(van(D.slice(0, i))); kq.chu = van(D);
  hg.forEach(h => {
    const c = {}; cot.forEach(k => { if (!k.k) return; const s = sach(noi(h.filter(b => k.o.includes(b)).sort((a, b) => a.y - b.y || a.l - b.l).map(b => b.t))).trim(); if (!s) return;
      if (k.k === 'ten') c.ten = s; else if (k.k === 'dc'){ const z = s.match(ZIP); if (z && !c.zip) c.zip = z[1]; c.dc = dc(s) || s.replace(/〒?\s*\d{3}-\d{4}\s*/, ''); }
      else if (k.k === 'dt') c.dt = (s.replace(/\s/g, '').match(TEL) || [])[1] || s; else if (k.k === 'dn') c.dn = s.replace(/\D/g, ''); else if (k.k === 'zip') c.zip = s.replace(/[〒\s]/g, '');
      else if (k.k === 'viec') c.viec = s; else if (k.k === 'tg') ngayViec(c, s);
      else { const d = ngay(nm(s))[0]; if (d) c[k.k] = d.v; else if (k.k === 'den') c.con = 1; } });
    if (c.ten) kq.cty.push(gon(c)); });
  return kq.cty.length ? kq : chu(van(D));
}
window.TT.doc = {chu, o, ngay:s => ngay(nm(s))[0], sach};
})();
