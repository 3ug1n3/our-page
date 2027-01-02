// Opens instantly from the saved copy, refreshes it in the background (stale-while-revalidate).
// Each release has its own complete cache, so an old page never mixes with new files.
const C = "us-v116", V = "1798971600";
const CORE = ["./", "manifest.json", "icon.svg", "icon-192.png", "apple-touch-icon.png", ...["style.css", "firebase-config.js", "data.js", "i18n.js", "icons.js", "app.js", "glass.js"].map(f => f + "?v=" + V)];
const fresh = r => fetch(r, { cache: "no-cache" });

// a new release is saved completely before it takes over; if anything fails, the old one stays
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(CORE.map(u => new Request(u, { cache: "reload" }))))); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("us-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });

self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.startsWith(new URL("./", location).pathname)) return;
  // every way of opening the app (?src=app, ?join=…, index.html) is the same page
  const page = e.request.mode === "navigate", key = page ? new URL("./", location).href : e.request.url;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(key);
    if (hit && u.searchParams.has("v")) return hit; // numbered files never change
    const net = fresh(page ? key : e.request).then(r => { if (r.ok) return c.put(key, r.clone()).then(() => r, () => r); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net.catch(async err => (await c.match(key, { ignoreSearch: true })) || Promise.reject(err));
  }));
});
