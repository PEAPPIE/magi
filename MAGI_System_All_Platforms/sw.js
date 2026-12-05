const CACHE_NAME = 'magi-system-auto';
const CORE_ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-First Strategy: always fetches latest index.html when online, updates cache automatically, falls back to cache offline
self.addEventListener('fetch', (e) => {
  const url = e.request.url;
  if (
    e.request.method !== 'GET' ||
    url.includes('googleapis.com') ||
    url.includes('openai.com') ||
    url.includes('anthropic.com') ||
    url.includes('deepseek.com') ||
    url.includes('groq.com') ||
    url.includes('x.ai') ||
    url.includes('openrouter.ai') ||
    url.includes('mistral.ai')
  ) {
    return;
  }
  e.respondWith(
    fetch(e.request, { cache: 'no-store' })
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
