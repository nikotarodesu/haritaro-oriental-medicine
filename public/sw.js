// はり太郎 Service Worker
const CACHE_NAME = "haritaro-cache-v5-platform";
// 初回はオフライン時の遷移先だけを確保し、他のページは閲覧時に保存する。
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      if (!(await cache.match("/"))) await cache.add("/");
    }).catch((err) => console.warn("PWA pre-cache warning:", err))
  );
  self.skipWaiting();
});

// アクティベーション時に古いキャッシュを整理
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// フェッチ制御: ネットワークファースト ➜ 失敗時にキャッシュフォールバック
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  // 検索、旧会員導線、臨床記録、広告認証はキャッシュ対象外。
  if (
    event.request.method !== "GET" ||
    url.origin !== self.location.origin ||
    /^\/(?:api|search|auth|login|account|checkout|pricing|notes|mynote)(?:\/|$)/.test(url.pathname) ||
    /^\/clinical\/workspace(?:\/|$)/.test(url.pathname) ||
    url.pathname === "/ads.txt"
  ) {
    return;
  }

  // バージョン固定の静的ファイルだけを再利用。HTMLは常にネットワーク優先。
  const request = event.request;
  const versioned = url.pathname.startsWith("/_next/static/") &&
    /\.(?:js|css|woff2)$/.test(url.pathname) && !url.search &&
    !request.headers.has("range") && request.cache === "default";
  event.respondWith((async () => {
    if (versioned) {
      const cached = await caches.match(request, { cacheName: CACHE_NAME }).catch(() => null);
      if (cached && /\bimmutable\b/i.test(cached.headers.get("Cache-Control") || "")) return cached;
    }

    let response;
    try {
      response = await fetch(request);
    } catch {
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === "navigate") {
        const home = await caches.match("/");
        if (home) return home;
      }
      return new Response("Offline", { status: 503, statusText: "Offline" });
    }
    if (response.status === 200 && response.type === "basic") {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, copy)).catch(() => {}));
    }
    return response;
  })());
});
