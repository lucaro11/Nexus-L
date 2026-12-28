const V = "nexus-l-v4", NUCLEO = ["./", "index.html", "datos/base.json", "manifest.webmanifest", "firebase-config.js", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(NUCLEO)).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.hostname.endsWith("googleapis.com") && !u.hostname.startsWith("fonts.")) return;
  // Librerías y tipografías externas: primero la copia guardada
  if (u.hostname === "www.gstatic.com" || u.hostname.startsWith("fonts.")) {
    e.respondWith(caches.match(r).then(c => c || fetch(r).then(x => { if (x.ok || x.type === "opaque") { const cp = x.clone(); caches.open(V).then(ca => ca.put(r, cp)); } return x; })));
    return;
  }
  // Imágenes de la carpeta img: se muestra la guardada y en segundo plano se revisa si cambió (así una imagen reemplazada se actualiza sola)
  if (u.origin === location.origin && u.pathname.includes("/img/")) {
    e.respondWith(caches.open(V).then(ca => ca.match(r).then(c => {
      const red = fetch(r, { cache: "no-cache" }).then(x => { if (x.ok) ca.put(r, x.clone()); return x; }).catch(() => c || Response.error());
      return c || red;
    })));
    return;
  }
  // Resto del sitio: primero la red, y la copia guardada si no hay conexión
  if (u.origin === location.origin) {
    e.respondWith(fetch(r).then(x => { if (x.ok) { const cp = x.clone(); caches.open(V).then(ca => ca.put(r, cp)); } return x; }).catch(() => caches.match(r).then(c => c || caches.match("index.html"))));
  }
});
