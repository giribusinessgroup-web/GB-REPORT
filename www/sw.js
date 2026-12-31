// Caches the app shell so it opens fast; report data always comes live from Firebase.
const CACHE = "gb-report-v121";
const SHELL = ["./", "index.html", "backend.js", "logo.png", "notice-month-end.webp", "notice-gas-shinhassamu.webp", "manifest.webmanifest", "manifest-owner.webmanifest", "occupancy.html", "occupancy.webmanifest", "icons/occupancy-192.png", "icons/icon-192.png", "icons/icon-512.png", "vendor/chart.umd.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; // Firebase traffic goes straight to network
  // Network first, so updates show immediately; cache when offline.
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request)));
});
