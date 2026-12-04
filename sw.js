/* 모잉 MoEng · 통합 학원 앱 — 최소 서비스 워커
   설치/활성화만 처리하고, 모든 요청은 네트워크로 그대로 통과시킵니다.
   (홈 화면에 설치 가능한 앱으로 인식되기 위한 최소 구성) */
const CACHE = 'moeng-app-v2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  // 네트워크 우선, 실패하면 캐시된 껍데기로 대체 (오프라인에서도 앱이 열리도록)
  event.respondWith(
    fetch(req).catch(() =>
      caches.match(req).then((hit) => hit || caches.match('./index.html'))
    )
  );
});
