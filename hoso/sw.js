/* Service worker riêng của Bộ hồ sơ (phạm vi thư mục hoso/). Có mạng: lấy bản mới; mất mạng: dùng bản đã lưu. */
const VERSION = 'hoso-v20';
const CORE = ['./', './index.html', './bo-me.html', './don.html', './don.js', './don.css', './hoso.css', './thu-tuc.html', './tt.css', './tt.js', './tt-visa.js', './tt-ds.js',
  './forms/isa/henko.pdf', './forms/isa/koshin.pdf', './forms/isa/daihyo.pdf', './forms/isa/tesuryo.pdf', './forms/isa/henko-1.jpg', './forms/isa/henko-2.jpg', './forms/isa/henko-ct1.jpg', './forms/isa/koshin-1.jpg', './forms/isa/koshin-2.jpg', './forms/isa/koshin-ct1.jpg', './forms/isa/tesuryo.jpg', './core.js', './ai-tim.js', './people.js', './lib.js', './app.js', './dan-gemini.js', './lam.js', './giay.js', './hoso.js', './bo-me.js', './vendor/pdf-lib.min.js', './vendor/jsQR.js',
  './fonts/be-vietnam-pro-latin-400-normal.woff2', './fonts/be-vietnam-pro-latin-600-normal.woff2', './fonts/be-vietnam-pro-latin-700-normal.woff2',
  './fonts/be-vietnam-pro-vietnamese-400-normal.woff2', './fonts/be-vietnam-pro-vietnamese-600-normal.woff2', './fonts/be-vietnam-pro-vietnamese-700-normal.woff2',
  './forms/shohei.pdf', './forms/taizai.pdf', './forms/hosho.pdf', './forms/meibo.pdf', './forms/shinsei.pdf',
  './forms/shohei.jpg', './forms/taizai.jpg', './forms/hosho.jpg', './forms/meibo.jpg', './forms/shinsei-1.jpg', './forms/shinsei-2.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, {cache:'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hoso-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const fresh = req => fetch(req, {cache:'no-cache'}).then(r => { if (r.ok){ const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return r; });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) e.respondWith(fresh(req).catch(() => caches.match(req, {ignoreSearch:true})));
});
