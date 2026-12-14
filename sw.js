const CACHE = "acadmz-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./videos/poster-promo.jpg",
  "./videos/poster-sumario.jpg",
  "./videos/poster-erros.jpg",
  "./videos/poster-apa.jpg",
  "./amostras/amostra-apa.jpg",
  "./amostras/amostra-abnt.jpg",
  "./amostras/amostra-tcc.jpg",
  "./amostras/amostra-estagio.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(chaves.filter((c) => c !== CACHE).map((c) => caches.delete(c)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  // Videos nao sao guardados em cache (ficheiros grandes, leitura por intervalos)
  if (url.pathname.endsWith(".mp4")) return;
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((resp) => {
          const copia = resp.clone();
          caches.open(CACHE).then((cache) => cache.put("./index.html", copia));
          return resp;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((emCache) =>
      emCache || fetch(event.request).then((resp) => {
        if (resp.ok && url.origin === location.origin) {
          const copia = resp.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copia));
        }
        return resp;
      })
    )
  );
});
