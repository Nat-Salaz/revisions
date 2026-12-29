/* Mode hors ligne : tous les fichiers du jeu sont mis en cache à l'installation. */
const CACHE = 'infojeu-40fdfa8e86';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'fonts/departure-mono.woff2', 'fonts/infomath.woff2', 'js/avatar.js', 'js/draw.js', 'js/engine.js', 'js/fill1.js', 'js/fill2.js', 'js/fill3.js', 'js/fill4.js', 'js/fill5.js', 'js/fill6.js', 'js/game.js', 'js/gen.js', 'js/gen2.js', 'js/gen3.js', 'js/gen4.js', 'js/illus.js', 'js/mini.js', 'js/nd.js', 'js/prob.js', 'js/reduc.js', 'js/render.js', 'js/turing.js', 'js/ui.js', 'data/algo.js', 'data/archi.js', 'data/bdd.js', 'data/c.js', 'data/calc.js', 'data/compil.js', 'data/cours.js', 'data/exo1.js', 'data/exo2.js', 'data/exo3.js', 'data/exo4.js', 'data/fiches.js', 'data/genie.js', 'data/ia.js', 'data/logique.js', 'data/ocaml.js', 'data/python.js', 'data/reseau.js', 'data/systeme.js', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon32.png', 'icons/maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// d'abord le cache (le jeu marche sans réseau), puis le réseau pour le reste
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
