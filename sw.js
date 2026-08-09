// ===== IRIS CORP — Service Worker =====
// Objectif : chargement rapide dès la 1ère visite, puis de plus en plus rapide
// (cache-first pour les fichiers statiques versionnés, network-first pour les pages HTML,
// nettoyage automatique des anciens caches à chaque mise à jour du site).

const CACHE_VERSION = 'iris-corp-v1.1.0'; // ⚠️ à incrémenter à chaque déploiement pour vider le cache des visiteurs
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const PAGES_CACHE = `${CACHE_VERSION}-pages`;

const CORE_ASSETS = [
  'styles.css',
  'script.js',
  'assets/scene-init.js',
  'assets/three-scene.js',
  'assets/star-scene.js',
  'assets/tree-scene.js',
  'assets/creations-init.js',
  'assets/vendor/three.module.min.js',
  'assets/logo-horizontal.png',
  'assets/logo-horizontal-white.png',
  'assets/logo-mark.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('iris-corp-') && key !== STATIC_CACHE && key !== PAGES_CACHE)
          .map((key) => caches.delete(key)) // vide les caches obsolètes -> le site reste rapide et à jour
      )
    ).then(() => self.clients.claim())
  );
});

function isStaticAsset(url) {
  return /\.(css|js|mjs|png|jpg|jpeg|webp|svg|gif|woff2?|ttf)$/i.test(url.pathname);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Pages HTML : network-first (contenu toujours à jour), repli sur le cache si hors-ligne/lenteur
  if (req.mode === 'navigate' || (url.origin === location.origin && url.pathname.endsWith('.html'))) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(PAGES_CACHE).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Fichiers statiques du site (même origine) : cache-first + revalidation en arrière-plan
  if (url.origin === location.origin && isStaticAsset(url)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const network = fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        }).catch(() => cached);
        return cached || network;
      })
    );
    return;
  }

  // Ressources externes (polices, images distantes) : cache-first simple
  if (url.origin !== location.origin) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        }).catch(() => cached);
      })
    );
  }
});
