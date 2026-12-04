const V = "softsignal-maro-v3";
const CORE = ["./", "style_maro.css", "app_maro.js", "suonerie_maro.js", "manifest_maro.json", "assets/foto/icon-192.png", "assets/foto/icon-512.png", "tamagochi/pou_maro.html", "tamagochi/pou_maro.css", "tamagochi/pou_maro.js", "mama/mama.html", "mama/mama.css", "mama/mama.js", "games/index.html", "games/galaga.html", "games/peggle.html", "games/block-blaster.html", "daily-meme/daily-meme.html", "daily-meme/daily-meme.css", "daily-meme/daily-meme.js", "daily-meme/config.js"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok && new URL(e.request.url).origin === location.origin) { const cp = r.clone(); caches.open(V).then((c) => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request)));
});