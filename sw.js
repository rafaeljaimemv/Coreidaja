// Ao publicar uma nova versão, aumente o número abaixo.
const VERSAO = "corridaja-v1.0.0";
const ARQS = ["./", "./index.html", "./config.js", "./css/app.css", "./js/app.js", "./js/api-supabase.js", "./js/api-demo.js", "./manifest.webmanifest", "./icons/icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQS))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== VERSAO).map((x) => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; // mapa, servidor e rotas sempre ao vivo
  e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(VERSAO).then((x) => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("./index.html"))));
});
