// Keeps the planner usable without a connection. Pages come from the network first, so updates always arrive.
const CACHE = "heftly-1";
const CORE = ["/app", "/app/courses", "/app/add"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const { request: r } = e;
  const url = new URL(r.url);
  if (r.method !== "GET" || url.origin !== location.origin) return;
  const keep = (res) => { if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(r.mode === "navigate" ? url.pathname : r, copy))); } return res; };
  if (url.pathname.startsWith("/_next/static/")) e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then(keep)));
  else if (r.mode === "navigate") e.respondWith(fetch(r).then(keep).catch(() => caches.match(url.pathname).then((hit) => hit || caches.match("/app"))));
});
