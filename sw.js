const CACHE_VERSION = "akindo-v2";

const STATIC_CACHE = `${CACHE_VERSION}-static`;
const DYNAMIC_CACHE = `${CACHE_VERSION}-dynamic`;

const STATIC_FILES = [
  "/",
  "/index.html",
  "/contato.html",
  "/login.html",
  "/mikako.html",
  "/tsutomu.html",
  "/risa.html",
  "/mai.html",
  "/jiro.html",
  "/yuusuke.html",
  "/offline.html",
  "/style.css",
  "/main.js",
  "/pwa.js",
  "/manifest.json"
];

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => cache.addAll(STATIC_FILES))
      .catch(err => console.log("Erro ao cachear arquivos:", err))
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.map(key => {
          if (key !== STATIC_CACHE && key !== DYNAMIC_CACHE) {
            return caches.delete(key);
          }
        })
      ))
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;

  const acceptHeader = req.headers.get("accept");
  const isHTML = acceptHeader && acceptHeader.includes("text/html");
  const isImage = req.destination === "image";

  // Estratégia para HTML: network first com fallback para cache
  if (isHTML) {
    event.respondWith(
      fetch(req)
        .then(response => {
          const clone = response.clone();
          caches.open(DYNAMIC_CACHE)
            .then(cache => cache.put(req, clone))
            .catch(err => console.log("Erro ao cachear HTML:", err));
          return response;
        })
        .catch(() => {
          return caches.match(req)
            .then(cached => cached || caches.match("/offline.html"));
        })
    );
    return;
  }

  // Estratégia para imagens: cache first com fallback
  if (isImage) {
    event.respondWith(
      caches.match(req)
        .then(cached => {
          if (cached) return cached;
          return fetch(req)
            .then(response => {
              const clone = response.clone();
              caches.open(DYNAMIC_CACHE)
                .then(cache => cache.put(req, clone))
                .catch(err => console.log("Erro ao cachear imagem:", err));
              return response;
            })
            .catch(() => {
              return new Response("", {
                status: 200,
                headers: { "Content-Type": "image/png" }
              });
            });
        })
    );
    return;
  }

  // Estratégia para outros recursos: cache first
  event.respondWith(
    caches.match(req)
      .then(cacheRes => {
        if (cacheRes) return cacheRes;
        return fetch(req)
          .then(networkRes => {
            const clone = networkRes.clone();
            caches.open(DYNAMIC_CACHE)
              .then(cache => cache.put(req, clone))
              .catch(err => console.log("Erro ao cachear recurso:", err));
            return networkRes;
          });
      })
  );
});

self.addEventListener("message", event => {
  if (event.data === "SKIP_WAITING") {
    self.skipWaiting();
  }
  
  // Receber atualizações do carrinho
  if (event.data && event.data.type === "CART_UPDATED") {
    console.log("Carrinho atualizado no Service Worker:", event.data.cart);
    // Opcional: armazenar carrinho no IndexedDB para sincronização offline
  }
});