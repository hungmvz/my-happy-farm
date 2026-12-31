/* Service worker: lưu sẵn toàn bộ game để chơi offline. Không chạy trực tiếp file này:
   lúc build, vite.config.js chép nó ra dist/sw.js, điền danh sách file của bản build và mã phiên bản.
   Mỗi bản build có cache riêng; bản mới cài xong thì xoá cache cũ của game này (game khác cùng địa chỉ dùng chung kho cache, không đụng tới). */
const CACHE = 'my-happy-farm-1798737294844';
const FILES = ["./","assets/index-DTvizW5v.js","assets/browserAll--WKUzFP4.js","assets/init-h1TRFPrk.js","assets/webworkerAll-uO7RU57U.js","assets/index-BmithZcY.css","index.html","icon-180.png","icon-192.png","icon-512.png","icon-maskable-512.png","manifest.webmanifest","fonts/baloo2-latin-ext.woff2","fonts/baloo2-latin.woff2","fonts/baloo2-vietnamese.woff2"];

// cache: 'reload': tải thẳng từ máy chủ. Lấy qua HTTP cache (GitHub Pages cho giữ 10 phút) thì 2 lần deploy gần nhau
// có thể lưu index.html của bản trước, trỏ tới file JS / CSS đã bị xoá: mở app chỉ còn trang trắng không CSS.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('my-happy-farm-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Trang (index.html): lấy mạng trước (no-cache: hỏi lại máy chủ, không đổi thì 304) để luôn khớp file JS / CSS đang có trên máy chủ;
// mất mạng thì dùng bản đã lưu. File khác: có trong cache thì dùng luôn (tên có mã băm theo nội dung), không thì tải
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(new Request(e.request, { cache: 'no-cache' })).catch(() => caches.match(e.request, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit ?? fetch(e.request)));
});
