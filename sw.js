const VersionSW = "2611.30u";
const APP_CACHE_NAME = "OlyGoApp" + VersionSW;
const TILE_CACHE_NAME = "OlyGoTiles";
const ASSETS = [
  'adrServerSee.js',
  'aide.css',
  'aide.js',
  'apple-touch-icon.png',
  'driverSupabaseGo.js',
  'driverSupabaseSee.js',
  'edit.css',
  'edit.js',
  'emplacements.css',
  'emplacements.js',
  'favicon.ico',
  'favicon-16x16.png',
  'favicon-32x32.png',
  'geolocalisation.js',
  'go.html',
  'home.css',
  'home.js',
  'icon-192.png',
  'icon-512.png',
  'imgAGrand.png',
  'imgAide.png',
  'imgAnnuler.png',
  'imgAPetit.png',
  'imgBas.png',
  'imgBivouac.png',
  'imgCartes.png',
  'imgEditer.png',
  'imgEmplacements.png',
  'imgGauche.png',
  'imgHaut.png',
  'imgMeteo.png',
  'imgMsg.png',
  'imgNewGPSBulletin.png',
  'imgOlySee.png',
  'imgParam.png',
  'imgPartager.png',
  'imgRafraichir.png',
  'imgRequetes.png',
  'imgRoute.png',
  'imgValider.png',
  'main.css',
  'main.js',
  'map.css',
  'map.js',
  'manifest.json',
  'meteo.css',
  'meteo.js',
  'paramGo.css',
  'paramSee.css',
  'paramGo.js',
  'paramSee.js',
  'requetes.css',
  'requetes.js',
  'see.html',
  'texte.css',
  'texte.js',
  'traitements.css',
  'traitements.js',
  'version.js',
];

//--------------------------------------------------------------------------------------------------
// Limite de taille du cache TILE_CACHE_NAME
//--------------------------------------------------------------------------------------------------
async function limitCacheSize(cacheName, maxItems)
{
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxItems) {
    await cache.delete(keys[0]);
    await limitCacheSize(cacheName, maxItems);
  }
}

//-------------------------------------------------------------------------
// Installation : On ne fait RIEN ici pour éviter le téléchargement auto
//-------------------------------------------------------------------------
self.addEventListener('install', (event) =>
{
  console.log("Réception d'une demande Install");
});

//-------------------------------------------------------------------------
// Réception du message : téléchargement à la demande
//-------------------------------------------------------------------------
self.addEventListener('message', (event) =>
{
  // Mise en cache suite à la demande de l'utilisateur
  if (event.data && event.data.type === 'SKIP_WAITING_AND_RECACHE')
  {
    event.waitUntil(
      caches.open(APP_CACHE_NAME).then((cache) =>
      {
        console.log("Téléchargement en cours ...");

        // On télécharge tous les assets
        return cache.addAll(ASSETS);
      }).then(() =>
      {
        // Une fois le cache rempli, on force l'activation
        console.log("Téléchargement terminé.")
        self.skipWaiting();
      })
    );
  }

  // Lecture de la nouvelle version
  if (event.data && event.data.type === 'GET_VERSION')
  {
    // On répond au port envoyé par le client
    event.ports[0].postMessage({ version: VersionSW });
  }
});

//-------------------------------------------------------------------------
// Activation : Nettoyage des anciens caches uniquement quand le SW prend le contrôle
//-------------------------------------------------------------------------
self.addEventListener('activate', (event) =>
{
  event.waitUntil(
    caches.keys().then((cacheNames) =>
    {
      return Promise.all(
        cacheNames.map((cacheName) =>
        {
          if (cacheName !== APP_CACHE_NAME && cacheName !== TILE_CACHE_NAME)
          {
            console.log('Suppression ancien cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() =>
    {
      return self.clients.claim();
    })
  );
});

//--------------------------------------------------------------------------------------------------
// Stratégie : Répondre avec le cache si hors-ligne
//--------------------------------------------------------------------------------------------------
self.addEventListener('fetch', (event) =>
{
  const url = new URL(event.request.url);

  // Les requêtes supabase ne sont pas gérées par le SW
  if (url.hostname.includes('supabase.co'))
  {
    return;
  }

  // Ne pas mettre en cache les requêtes non-GET (Supabase utilise souvent POST/PATCH)
  if (event.request.method !== 'GET')
  {
    return;
  }

  const isTileRequest = url.hostname.includes('tile.openstreetmap.org') || url.pathname.includes('/tiles/');

  event.respondWith(
    caches.match(event.request, { ignoreSearch: isTileRequest }).then((response) =>
    {
      // Si la ressource est dans le cache, on la retourne
      if (response)
        return (response);

      // Sinon, on va la chercher sur le réseau
      return fetch(event.request).then((networkResponse) =>
      {
        // Si c'est une tuile ou une ressource que l'on veut mettre en cache dynamiquement
        if (networkResponse && (networkResponse.status === 200 || networkResponse.status === 0))
        {
          const responseToCache = networkResponse.clone();

          // On choisit le cache de destination
          const targetCache = isTileRequest ? TILE_CACHE_NAME : APP_CACHE_NAME;

          caches.open(targetCache).then((cache) =>
          {
            cache.put(event.request, responseToCache);
            // console.log("Put cache ", event.request.url);

            // Limiter la taille du cache des tuiles uniquement
            if (isTileRequest)
            {
               limitCacheSize(TILE_CACHE_NAME, 1000);
            }
          });
        }
        return (networkResponse);
      });
    }).catch(() =>
    {
      // Hors-ligne et ressource absente du cache
    })
  );
});
