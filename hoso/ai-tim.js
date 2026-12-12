// Nối web với máy chủ AI tìm. Chỉ gửi tên thủ tục và mã đăng nhập.
(() => {
  const API = 'https://ai-tim.duongkieu4409.workers.dev';
  const K = 'bhs-ai-token', KU = 'bhs-ai-user';
  async function call(path, body, token) {
    let r;
    try {
      r = await fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) });
    } catch { throw new Error('Không có mạng hoặc máy chủ AI đang bận.'); }
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && token) { localStorage.removeItem(K); localStorage.removeItem(KU); }
    if (!r.ok) throw new Error(j.loi || 'Không tìm được, thử lại sau.');
    return j;
  }
  window.AITim = {
    nguoiDung: () => localStorage.getItem(KU),
    async dangNhap(u, p) {
      const j = await call('/login', { u, p });
      localStorage.setItem(K, j.token); localStorage.setItem(KU, j.u);
      return j.u;
    },
    dangXuat() { localStorage.removeItem(K); localStorage.removeItem(KU); },
    // thư viện chung: hồ sơ người dùng dán từ Gemini
    async thuVien() {
      const r = await fetch(API + '/thu-vien?t=' + Date.now(), {cache:'no-store'}).catch(() => null);
      if (!r || !r.ok) throw new Error('Chưa tải được thư viện chung.');
      return r.json();
    },
    async them(dos) {
      const t = localStorage.getItem(K);
      if (!t) throw new Error('Chưa đăng nhập, hồ sơ chỉ lưu trên máy này.');
      return call('/them', { dos }, t);
    },
    // tải mẫu giấy tờ từ trang chính thức qua máy chủ (trình duyệt không tải thẳng được vì chặn CORS)
    async taiMau(u) {
      const r = await fetch(API + '/tai?u=' + encodeURIComponent(u)).catch(() => null);
      if (!r || !r.ok) return null;
      return { type: r.headers.get('content-type') || '', url: r.headers.get('x-url') || u, buf: new Uint8Array(await r.arrayBuffer()) };
    },
    // kiểm tra link giấy tờ, tìm file mẫu chính thức: docs = [{t, j, l}]
    async kiem(docs) {
      const r = await fetch(API + '/kiem', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ docs }) }).catch(() => null);
      const j = r ? await r.json().catch(() => ({})) : {};
      if (!r || !r.ok) throw new Error(j.loi || 'Không kiểm tra được lúc này.');
      return j.kq || [];
    },
    async xoa(n) {
      const t = localStorage.getItem(K);
      if (!t) return;
      return call('/xoa', { n }, t);
    },
    async tim(q) {
      const t = localStorage.getItem(K);
      if (!t) throw new Error('Cần đăng nhập tài khoản AI tìm trong Cài đặt.');
      return call('/tim', { q }, t);
    },
  };
  document.dispatchEvent(new Event('aitim-san-sang'));
})();
