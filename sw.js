/* Web chính đã chuyển vào thư mục hoso/ (có service worker riêng). Bản này chỉ dọn bộ nhớ đệm cũ rồi tự gỡ. Không đụng localStorage. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('nencho-')).map(k => caches.delete(k)))).then(() => self.registration.unregister())));
