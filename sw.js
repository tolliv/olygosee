const VersionSW = "2612.01g";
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
  'installSw.js',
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

//-------------------------------------------------------------------------
// Installation : On ne fait RIEN ici pour éviter le téléchargement auto
//-------------------------------------------------------------------------
self.addEventListener('install', (event) =>
{
  console.log("Demande Install du sw");
});

//-------------------------------------------------------------------------
// Réception du message : téléchargement à la demande
//-------------------------------------------------------------------------
self.addEventListener('message', (event) =>
{
  // Mise en cache suite à la demande de l'utilisateur
  if (event.data && event.data.type === 'SKIP_WAITING_AND_RECACHE')
  {
    const replyPort = event.ports && event.ports[0];

    event.waitUntil(
     forcerRecacheAssets(APP_CACHE_NAME, ASSETS)
       .then(async () =>
       {
         await self.skipWaiting();
         if (replyPort) replyPort.postMessage({ ok: true });
       })
       .catch((err) =>
       {
         if (replyPort) replyPort.postMessage({ ok: false, error: err.message });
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

//--------------------------------------------------------------------------------------------------
// Recache tous les fichiers
//--------------------------------------------------------------------------------------------------
async function forcerRecacheAssets(cacheName, assets)
{
  const cache = await caches.open(cacheName);
  const enEchec = [];

  for (const asset of assets)
  {
    try
    {
      const req = new Request(asset, { cache: 'reload' });
      const resp = await fetch(req);
      if (!resp.ok)
      {
        enEchec.push(`${asset} (${resp.status})`);
        continue;
      }
      await cache.put(asset, resp);
    }
    catch (e)
    {
      enEchec.push(`${asset} (réseau)`);
    }
  }

  if (enEchec.length > 0)
  {
    console.log("Erreur SW fichiers en échec : " + enEchec.join(", "));
  }
  else
  {
    console.log("ServiceWorker mise en cache terminée");
  }
}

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
// Stratégie : Cache First (Le cache d'abord, sinon réseau)
//--------------------------------------------------------------------------------------------------
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // 1. Ignorer Supabase et les méthodes non-GET (pas de mise en cache possible)
  if (url.hostname.includes('supabase.co') || event.request.method !== 'GET') {
    return;
  }

  const isTileRequest = url.hostname.includes('tile.openstreetmap.org') || url.pathname.includes('/tiles/');

  event.respondWith(
    // On cherche dans tous les caches disponibles
    caches.match(event.request, { ignoreSearch: isTileRequest }).then((cachedResponse) => {

      // SI TROUVÉ : On renvoie immédiatement (Vitesse maximale)
      if (cachedResponse) {
        return cachedResponse;
      }

      // SINON : On va sur le réseau
      return fetch(event.request).then((networkResponse) => {

        // Validation minimale de la réponse
        if (!networkResponse || networkResponse.status !== 200) {
          return networkResponse;
        }

        // Mise en cache dynamique (surtout pour les tuiles)
        const responseToCache = networkResponse.clone();
        const targetCache = isTileRequest ? TILE_CACHE_NAME : APP_CACHE_NAME;

        caches.open(targetCache).then((cache) => {
          cache.put(event.request, responseToCache);

          if (isTileRequest) {
            // Nettoyage asynchrone pour ne pas ralentir le thread principal
            limitCacheSize(TILE_CACHE_NAME, 5000);
          }
        });

        return networkResponse;
      });
    }).catch(() => {
      // Optionnel : Retourner une page d'erreur ou une image par défaut si tout échoue
    })
  );
});

//--------------------------------------------------------------------------------------------------
// Limite de taille du cache TILE_CACHE_NAME
//--------------------------------------------------------------------------------------------------
async function limitCacheSize(cacheName, maxItems)
{
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxItems)
  {
    await cache.delete(keys[0]);
    await limitCacheSize(cacheName, maxItems);
  }
}
