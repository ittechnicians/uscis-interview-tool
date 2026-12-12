// sw.js — makes the site installable as the "Immigration AI" app.
// Keeps it simple and safe: pages and code always come fresh from the internet (so every deploy shows up at once);
// a saved copy is used only when there is no connection. API calls and audio are never touched.
const CACHE = 'iai-v1';
const OFFLINE = '/offline.html';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([OFFLINE, '/icon-192.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;                       // Supabase, Stripe, OpenAI, fonts: not ours
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/audio/')) return;   // live data and audio (range requests)
  if (req.headers.has('range')) return;
  // Network first; keep a copy of pages, scripts and images for when the phone is offline.
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok && (req.mode === 'navigate' || /\.(js|css|png|ico|webmanifest|json)$/.test(url.pathname))) {
        const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req).then(hit => hit || (req.mode === 'navigate' ? caches.match(OFFLINE) : Response.error())))
  );
});
