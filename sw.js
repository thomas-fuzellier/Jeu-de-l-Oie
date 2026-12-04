// Généré par build.js — ne pas modifier à la main
const CACHE = 'jeu-oie-f891e7e210';
const FICHIERS = ["./","./index.html","./manifest.webmanifest","./icones/apple-touch-icon.png","./icones/favicon-64.png","./icones/icone-192.png","./icones/icone-512.png","./icones/icone-masquable-512.png"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((cles) => Promise.all(cles.filter((k) => k.startsWith('jeu-oie-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Réseau d'abord pour la page (pour récupérer les mises à jour), mais pas plus de 3 s : au-delà, ou hors ligne, la copie en cache.
function reseauOuCache(requete) {
  const delai = new Promise((resoudre) => setTimeout(resoudre, 3000));
  const reseau = fetch(requete).then((reponse) => {
    if (reponse.ok) {
      const copie = reponse.clone();
      caches.open(CACHE).then((c) => c.put('./index.html', copie));
    }
    return reponse;
  });
  return Promise.race([reseau.catch(() => null), delai])
    .then((reponse) => reponse || caches.match('./index.html'))
    .then((reponse) => reponse || reseau);
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') {
    e.respondWith(reseauOuCache(e.request));
    return;
  }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
