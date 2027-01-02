/* Các đơn của tab "Thủ tục của con". Nhận D = {bo, me, be, ch} từ con.js, trả về ô chữ theo điểm ảnh của ảnh mẫu.
   Mẫu gốc, tải ngày 2/1/2027:
   出生届 (A3): https://www.city.osaka.lg.jp/shimin/cmsfiles/contents/0000369/369742/syussyoutodoke2026.pdf
   児童手当 認定請求書: https://www.city.osaka.lg.jp/kodomo/cmsfiles/contents/0000370/370608/01_ninteiseikyu_20260819.pdf, ghi theo 03_ninteiseikyukisairei_20241001.pdf
   こども医療証 申請書: https://www.city.osaka.lg.jp/shimin/cmsfiles/contents/0000369/369443/kodomosinseisho.pdf
   出産手当金支給申請書 (協会けんぽ): https://www.kyoukaikenpo.or.jp/assets/k_shutte2607.pdf, ghi theo k_shutte_guide2607.pdf
   Không điền: chữ ký, ngày nộp, ô đồng ý, phần của bệnh viện, công ty và 区役所. */
(() => {
'use strict';
const T = window.TT, {CON:{khongDau}} = T.C, O = 'forms/osaka/', KK = 'forms/kyokai/';
const so = s => String(s || '').normalize('NFKC').replace(/\D/g, ''), cat = v => v ? v.split('-').map(Number) : ['', '', ''];
const ten = p => khongDau(p.ten), tach = s => { const p = String(s || '').trim().split(/[\s\u3000]+/); return [p[0] || '', p.slice(1).join(' ')]; };
/* tuổi tròn của ngày sinh s tính tới ngày v */
const tuoi = (s, v) => s && v ? +v.slice(0, 4) - +s.slice(0, 4) - (v.slice(5) < s.slice(5) ? 1 : 0) : '';
const namNhat = v => { if (!v) return ['', '']; const y = +v.slice(0, 4); return v >= '2019-05-01' ? ['令', y - 2018] : v >= '1989-01-08' ? ['平', y - 1988] : ['昭', y - 1925]; };
const chu = (x, w, y, t, s, a) => ({x, w, y, t:t === false ? '' : t, s:s || 10, a}), giua = (x, w, y, t, s) => chu(x, w, y, t, s, 'g');
const tron = (dk, x, y, rx, ry) => dk ? [{o:[x, y, rx || 11, ry || 10]}] : [], tick = (dk, x, y, r) => dk ? [{v:[x, y], r:r || 7}] : [];
/* từng chữ vào từng ô; b là các vạch dọc, phai: dồn về bên phải */
const oChu = (b, y, t, s, phai) => { const c = [...String(t || '')], n = b.length - 1, d = phai ? Math.max(0, n - c.length) : 0; return c.slice(0, n).map((k, i) => giua(b[i + d], b[i + d + 1] - b[i + d], y, k, s)); };
const deu = (x, n, w) => Array.from({length:n + 1}, (_, i) => x + i * w), hai = n => n === '' || n == null ? '' : String(n).padStart(2, '0');
/* Tách địa chỉ kiểu 梅田1丁目2番3号 hoặc 梅田1-2-3. Không chắc thì để nguyên cả dòng. */
const diaChi = t => { const v = String(t || '').normalize('NFKC').replace(/[‐‑‒–—−ー](?=\d)/g, '-').trim(), m = v.match(/^(\D+)(\d+)(?:丁目|-)(\d+)(?:番(?!地)|-)(\d+)(?!\d)号?(.*)$/); return m ? {dau:m[1], cho:m[2], ban:m[3], go:m[4], nha:m[5].replace(/^[-\s]+/, '')} : {het:v}; };
const kia = k => k === 'bo' ? 'me' : 'bo', QH = k => k === 'bo' ? '父' : '母';
const dcCua = (D, k) => { const o = D.ch.o || ''; return (k === 'bo' ? /^me/ : /^bo/).test(o) ? D[k].dc : D.ch.dc; }, dcBe = D => D.ch.dc;
const dtCua = (D, k) => D[k].dt || D.ch.dt, NN = p => p.qt === '日本', coKia = D => !/0$/.test(D.ch.o || ''), oNhat = (D, k) => !(new RegExp('^' + kia(k) + '[01]$')).test(D.ch.o || '');
const quan = D => ((String(D.ch.dc || '').match(/大阪市(.+?)区/) || [])[1]) || '', osaka = D => !D.ch.dc || /大阪市/.test(D.ch.dc);

/* ---------- 出生届, khổ A3 ngang ---------- */
const V = 20; /* lệch giữa ảnh đo và ảnh đủ trang */
function shussho(D){
  const {bo, me, be, ch} = D, chung = ch.o === 'ca' ? ch.songchung : '', [y, m, d] = cat(be.sinh), n = ch.nop, p = D[n] || {}, [h, ph] = (be.gio || '').split(':').map(Number), kt = ch.cuoi === 'co' ? '嫡' : ch.cuoi ? '非' : '';
  const dc = (t, y0, x0, xc, xb, xg, xn, wn) => { const a = diaChi(t); return a.het != null ? [chu(x0, xc - x0 + 20, y0, a.het, 9)] : [chu(x0, xc - x0 - 4, y0, a.dau, 9), giua(xc - 2, 26, y0, a.cho, 9), giua(xb, 32, y0 + 11, a.ban, 9), giua(xg, 54, y0 + 11, a.go, 9), chu(xn, wn, y0 + 4, a.nha, 8)]; };
  const ng = (q, x, X) => { const s = cat(q.sinh); return [chu(x, 262, 535, ten(q), 10), ...X.map(([a, w], i) => giua(a, w, 576, i < 3 ? s[i] : tuoi(q.sinh, be.sinh), 9))]; };
  const [kh, kt2] = tach(be.kana), [lh, lt] = tach(ten(be)), sc = cat(chung ? chung + '-01' : ''), nh = chung ? namNhat(chung + '-01') : ['', ''];
  const dsqt = [bo.qt && !NN(bo) ? '父 ' + bo.qt : '', me.qt && !NN(me) ? '母 ' + me.qt : ''].filter(Boolean).join('　');
  const o = [chu(262, 106, 209, quan(D), 12, 'g'), giua(323, 131, 253, kh, 9), giua(458, 130, 253, kt2, 9), giua(323, 131, 298, kh, 10), giua(458, 130, 298, kt2, 10), giua(323, 131, 319, lh, 8.5), giua(458, 130, 319, lt, 8.5),
    ...tick(kt === '嫡', 682, 247), ...tick(kt === '非', 682, 296), giua(820, 46, 279, be.thu, 10), ...tick(be.gt === '男', 876, 259), ...tick(be.gt === '女', 876, 288),
    giua(366, 64, 352, y && y - 2018), giua(455, 44, 352, m), giua(521, 46, 352, d), ...(be.gio ? [...tick(h < 12, 644, 336, 6), ...tick(h >= 12, 644, 352, 6), giua(696, 46, 352, h % 12), giua(766, 44, 352, ph)] : []),
    ...dc(be.bvdc, 393, 326, 545, 602, 656, 738, 180), ...dc(ch.dc, 440, 326, 545, 602, 656, 738, 180), chu(386, 232, 489, D[ch.chuho] && ten(D[ch.chuho])), chu(692, 222, 489, ch.chuho && '子'),
    ...ng(bo, 352, [[350, 62], [430, 30], [480, 30], [558, 26]]), ...ng(me, 652, [[652, 62], [733, 30], [783, 30], [860, 26]]), chu(328, 332, 622, dsqt),
    ...tron(nh[0] === '平', 342, 691, 17, 8), ...tron(nh[0] === '令', 342, 707, 17, 8), giua(366, 64, 706, nh[1]), giua(455, 44, 706, sc[1]),
    ...tick(ch.viec, 337, [0, 728, 744, 759, 790, 821, 837][+ch.viec || 0], 6), ...tick(n === 'bo', 214, 1025, 6), ...tick(n === 'me', 214, 1041, 6),
    ...dc(dcCua(D, n), 1104, 262, 489, 548, 602, 690, 226), chu(262, 250, 1152, !NN(p) && p.qt), ...[[652, 76], [757, 38], [822, 42]].map(([x, w], i) => giua(x, w, 1201, cat(p.sinh)[i])), giua(36, 108, 1192, dtCua(D, n), 10)];
  return [{file:O + 'shussho.pdf', so:1, anh:O + 'shussho.jpg', k:1 / 1.6, kt:[1207.56, 858.9], o:o.map(c => c.o ? {o:[c.o[0] + V, c.o[1] + V, c.o[2], c.o[3]]} : c.v ? {...c, v:[c.v[0] + V, c.v[1] + V]} : {...c, x:c.x + V, y:c.y + V})}];
}

/* ---------- 児童手当 認定請求書 ---------- */
const MN = [779, 807, 835, 864, 892, 920, 949, 977, 1005, 1034, 1062, 1091, 1117], T1 = {same:[266, 18], shi:[339, 29], ngoai:[411, 18], khac:[473, 29]}, NG = {nv:[305, 23], tu:[355, 23], cong:[406, 23], khong:[449, 17], khac:[486, 22]};
function jido(D, mn){
  const {be, ch} = D, n = ch.dung, q = kia(n), p = D[n] || {}, k = D[q] || {}, s = cat(p.sinh), b = cat(be.sinh), dt = String(dtCua(D, n) || '').split('-'), cd = String(p.ctydt || '').split('-'), nk = cat(p.nenkin), yu = ch.nh === 'yucho', coVC = ch.cuoi === 'co';
  const ba = (l, X, y, sz) => l.length === 3 ? l.map((t, i) => giua(X[i][0], X[i][1], y, t, sz)) : [chu(X[0][0], X[2][0] + X[2][1] - X[0][0], y, l.join('-'), sz)];
  const t1 = (v, t, y) => [...(T1[v] ? tron(1, T1[v][0], y, T1[v][1], 10) : []), chu(514, 554, y + 8, v === 'khac' ? t : '')], nghe = (v, y) => NG[v] ? tron(1, NG[v][0], y, NG[v][1], 10) : [];
  const nh = String(ch.nhten || ''), cn = String(ch.nhcn || ''), dn = nh.match(/(銀行|金庫|信組|農協)$/), dc = cn.match(/(支店|出張所)$/);
  return [{file:O + 'jido.pdf', so:1, anh:O + 'jido.jpg', k:.5, o:[
    giua(245, 418, 217, p.kana, 8), giua(245, 418, 250, ten(p), 12), ...tron(n === 'bo', 711, 241), ...tron(n === 'me', 735, 241), ...tron(n === 'bo', 824, 226, 10, 9), ...tron(n === 'me', 849, 226, 10, 9), ...tron(p.sinh, 988, 232, 16, 8), ...[[924, 52], [990, 34], [1040, 34]].map(([x, w], i) => giua(x, w, 262, s[i], 9)),
    chu(250, 410, 297, dcCua(D, n), 11), ...tron(coVC, 926, 289), ...tron(ch.cuoi === 'khong', 975, 289), ...t1(p.t1, p.t1dc, 383), ...ba(dt, [[300, 100], [420, 68], [508, 90]], 440, 11), ...oChu(MN, 442, so(mn[n]), 12), ...nghe(p.nghe, 477), chu(785, 328, 480, p.cty, 9.5), ...(p.ctydt ? ba(cd, [[941, 46], [998, 48], [1058, 54]], 500, 8) : []),
    ...tron(p.bh === 'cty' && p.nghe !== 'cong', 260, 513, 9, 8), ...tron(p.bh === 'kokuho', 260, 529, 9, 8), ...(p.nenkin ? [...tron(1, 1081, 520, 15, 8), ...[[954, 46], [1016, 32], [1066, 32]].map(([x, w], i) => giua(x, w, 548, nk[i], 8))] : []), ...tron(1, 260, 578, 9, 9),
    ...(ch.nh ? tick(1, 132, 612) : []), ...(yu ? [...oChu([677, 711, 745, 779], 660, so(ch.nhky).slice(1, 4), 12), ...oChu(deu(847, 7, 34), 660, so(ch.nhso).slice(0, -1), 12, 1)] : ch.nh ? [chu(250, 168, 704, nh.replace(/(銀行|金庫|信組|農協)$/, ''), 10), ...(dn ? tron(1, {銀行:434, 金庫:468, 信組:434, 農協:468}[dn[1]], /銀行|金庫/.test(dn[1]) ? 687 : 707, 16, 9) : []), chu(497, 190, 704, cn.replace(/(支店|出張所)$/, ''), 10), ...(dc ? tron(1, 713, dc[1] === '支店' ? 687 : 707, 21, 9) : []), ...oChu([881, 915, 949, 983], 706, so(ch.nhma), 12), ...tron(ch.nhloai !== '当座', 1037, 697, 16, 10), ...tron(ch.nhloai === '当座', 1069, 697, 16, 10), ...oChu(deu(342, 7, 34), 758, so(ch.nhso), 12, 1)] : []), ...(ch.nh ? [chu(785, 328, 757, ch.nhchu, 11)] : []),
    ...(coVC ? [giua(245, 332, 840, k.kana, 8), giua(245, 332, 872, ten(k), 12), ...tron(q === 'bo', 626, 864), ...tron(q === 'me', 650, 864), ...tron(q === 'bo', 767, 848, 10, 9), ...tron(q === 'me', 793, 848, 10, 9), ...tron(k.sinh, 960, 855, 16, 8), ...[[902, 48], [974, 36], [1036, 36]].map(([x, w], i) => giua(x, w, 883, cat(k.sinh)[i], 9)),
      ...(dcCua(D, q) && dcCua(D, q) === dcCua(D, n) ? tron(1, 266, 911, 18, 10) : dcCua(D, q) ? [...tron(1, 326, 911, 18, 10), chu(354, 704, 919, dcCua(D, q))] : []), ...t1(k.t1, k.t1dc, 959), ...nghe(k.nghe, 1007), ...oChu(MN, 1017, so(mn[q]), 12)] : []),
    giua(187, 261, 1095, be.kana, 8), giua(187, 261, 1131, ten(be), 11), ...tron(be.sinh, 514, 1082, 16, 9), ...[[454, 36], [505, 26], [548, 26]].map(([x, w], i) => giua(x, w, 1131, i ? b[i] : b[0] && b[0] - 2018)), giua(595, 60, 1119, tuoi(be.sinh, T.hom())), ...tron(be.gt === '男', 690, 1098), ...tron(be.gt === '女', 690, 1127), ...tron(1, 809, 1093, 19, 10), ...tron(1, 865, 1093), ...tron(dcCua(D, n) && dcCua(D, n) === dcBe(D), 921, 1093, 18, 10),
  ]}, {file:O + 'jido.pdf', so:2}];
}

/* ---------- こども医療証 申請書, A4 ngang ---------- */
const MI = [1370, 1390, 1410, 1428, 1446, 1464, 1482, 1502, 1521, 1540, 1560, 1583, 1608], MB = [428, 448, 467, 487, 507, 528, 549, 569, 590, 610, 631, 652, 672];
function iryo(D, mn){
  const {be, ch} = D, n = ch.dung, q = kia(n), cung = dcCua(D, q) && dcCua(D, q) === dcCua(D, n), a = diaChi(ch.dc), w = String(ch.dc || '').normalize('NFKC').match(/^(?:大阪府)?大阪市(.+?)区(.+)$/), b = cat(be.sinh), bh = D[be.bhai] || {};
  const ng = (k, y, v) => { const p = D[k] || {}, [kh, kt] = tach(p.kana), [h, t] = tach(ten(p)), [e, nam] = namNhat(p.sinh), s = cat(p.sinh), same = dcCua(D, k) && dcCua(D, k) === ch.dc;
    return [...tick(1, 70, y), ...tick(k === 'bo', v ? 73 : 70, y + (v ? 38 : 39)), ...tick(k === 'me', v ? 118 : 110, y + (v ? 38 : 39)), giua(183, 165, y + 1, kh, 7), giua(354, 170, y + 1, kt, 7), giua(183, 165, y + 54, h, 11), giua(354, 170, y + 54, t, 11), ...tron(e, {昭:559, 平:591, 令:623}[e], y - 10, 10, 9), ...[[529, 39], [571, 38], [612, 38]].map(([x, c], i) => giua(x, c, y + 54, i ? s[i] : nam)),
      ...tick(same, 662, y - 9, 6), ...(!same && dcCua(D, k) ? [chu(658, 368, y + 54, dcCua(D, k))] : []), ...(p.t1 === 'same' ? (v && cung && D[n].t1 === 'same' ? tick(1, 1042, y - 9, 6) : tick(1, 1042, v ? y + 11 : y - 9, 6)) : p.t1 === 'khac' ? [chu(1036, 330, y + 54, p.t1dc)] : p.t1 === 'ngoai' ? [chu(1036, 330, y + 54, '国外')] : []), ...oChu(MI, y + 42, so(mn[k]), 9)]; };
  const nha = w && a.cho ? [giua(165, 168, 441, w[1], 10), chu(354, 74, 441, a.dau.replace(/^.*?区/, ''), 10), giua(426, 27, 441, a.cho), giua(490, 90, 441, a.ban), giua(604, 80, 441, a.go), chu(170, 615, 471, a.nha, 9)] : [chu(170, 615, 471, ch.dc)];
  const [kh, kt] = tach(be.kana), [h, t] = tach(ten(be));
  return [{file:O + 'iryo.pdf', so:1, anh:O + 'iryo.jpg', k:.5, ngang:1, o:[...ng(n, 176, 0), ...(ch.cuoi === 'co' ? ng(q, 278, 1) : []), chu(192, 160, 409, ch.zip), ...nha, chu(842, 184, 506, dtCua(D, n), 11), ...tick(1, 1245, 492, 6),
    giua(86, 112, 651, kh, 7.5), giua(201, 108, 651, kt, 7.5), giua(86, 112, 697, h, 9), giua(201, 108, 697, t, 9), ...tron(be.sinh, 400, 640), ...[[312, 38], [352, 37], [390, 37]].map(([x, c], i) => giua(x, c, 704, i ? b[i] : b[0] && b[0] - 2018)), ...oChu(MB, 699, so(mn.be), 9),
    giua(818, 143, 699, be.kh), giua(965, 146, 699, be.so), ...tick(be.bhai === 'kokuho', 1343, 700, 6), ...tick(bh.bh === 'cty', 1513, 700, 6), giua(1335, 268, 797, bh.bh === 'cty' && ten(bh), 11), giua(1335, 125, 885, so(be.bhso), 10), giua(1335, 268, 958, be.bhten, 10)]}, {file:O + 'iryo.pdf', so:2}];
}

/* ---------- 出産手当金 (協会けんぽ), mẹ đứng tên ---------- */
function shussan(D){
  const {me, be, ch} = D, [e, nam] = namNhat(me.sinh), s = cat(me.sinh), B = (x, y, t) => oChu(deu(x, String(t).length, 34), y, t, 12), nk = (v, X, y) => v ? X.flatMap((x, i) => B(x, y, hai(i ? cat(v)[i] : cat(v)[0] - 2018))) : [];
  /* dấu ゛ và ゜ tính là một ô */
  const kana = String(me.kana || '').normalize('NFKC').replace(/\s+/g, ' ').normalize('NFD').replace(/\u3099/g, '゛').replace(/\u309a/g, '゜');
  const dc = String(dcCua(D, 'me') || '').replace(/^大阪市/, '大阪府大阪市'), m = dc.match(/^(東京|北海|京都|大阪|.{2,3}?)(都|道|府|県)(.*)$/), tk = ch.dung !== 'me' ? me : ch.nh === 'khac' ? ch : {}, me1 = !!tk.nhten, nh = String(tk.nhten || ''), cn = String(tk.nhcn || ''), dn = nh.match(/(銀行|金庫|信組|農協)$/);
  const kh = {都:[343, 708], 道:[371, 708], 府:[343, 742], 県:[371, 742]}[m && m[2]], bn = dn && {銀行:[467, 954], 金庫:[523, 954], 信組:[580, 954], 農協:[496, 979]}[dn[1]];
  return [{file:KK + 'shussan.pdf', so:1, anh:KK + 'shussan-1.jpg', k:.5, o:[...oChu(deu(214, 8, 34), 304, so(me.kh), 12), ...oChu(deu(498, 7, 34), 304, so(me.so), 12), ...(me.sinh ? [giua(759, 34, 304, {昭:1, 平:2, 令:3}[e], 12), ...B(846, 304, hai(nam)), ...B(946, 304, hai(s[1])), ...B(1045, 304, hai(s[2]))] : []),
      ...oChu(deu(214, 25, 34), 463, kana, 12), chu(222, 590, 556, ten(me), 14), ...oChu(deu(214, 7, 34), 644, so(ch.zip), 12), ...oChu(deu(696, 12, 34), 644, so(dtCua(D, 'me')), 12), ...(m ? [giua(212, 116, 732, m[1], 12), ...tron(kh, ...(kh || [0, 0]), 11, 10), chu(394, 738, 732, m[3], 12)] : [chu(394, 738, 732, dc, 12)]),
      ...(me1 ? [giua(243, 34, 865, '2', 12), chu(216, 215, 972, nh.replace(/(銀行|金庫|信組|農協)$/, ''), 11), ...(bn ? tron(1, bn[0], bn[1], 25, 10) : []), chu(754, 190, 972, cn.replace(/支店$/, ''), 11), ...tron(/支店$/.test(cn), 1061, 937, 25, 10), ...oChu(deu(827, 7, 34), 1064, so(tk.nhso), 12)] : [])]},
    {file:KK + 'shussan.pdf', so:2, anh:KK + 'shussan-2.jpg', k:.5, o:[chu(165, 630, 227, ten(me), 14), ...nk(me.nghitu, [396, 509, 622], 322), ...nk(me.nghiden, [810, 923, 1036], 322), giua(362, 34, 396, '2', 12), ...nk(be.dusinh, [407, 520, 634], 470), ...nk(be.sinh, [407, 520, 634], 545), giua(362, 34, 617, be.sobe || '1', 12), ...(me.luong ? [giua(362, 34, 765, me.luong, 12)] : [])]}, {file:KK + 'shussan.pdf', so:3}];
}
window.ConDon = {shussho, jido, iryo, shussan, diaChi, tach, tuoi, namNhat, so, dcCua, dtCua, coKia, oNhat, osaka, kia, ten, QH};
})();
