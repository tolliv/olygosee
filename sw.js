const urlParams = new URL(self.location.href).searchParams;
const VersionSW = urlParams.get('v') || "2612.03g";
const APP_CACHE_NAME = "OlyGoApp" + VersionSW;
const TILE_CACHE_NAME = "OlyGoTiles";
const ASSETS = [
  'adrServerSee.js?v=2612.03g',
  'aide.css?v=2612.03g',
  'aide.js?v=2612.03g',
  'apple-touch-icon.png?v=2612.03g',
  'driverSupabaseGo.js?v=2612.03g',
  'driverSupabaseSee.js?v=2612.03g',
  'edit.css?v=2612.03g',
  'edit.js?v=2612.03g',
  'emplacements.css?v=2612.03g',
  'emplacements.js?v=2612.03g',
  'favicon.ico?v=2612.03g',
  'favicon-16x16.png?v=2612.03g',
  'favicon-32x32.png?v=2612.03g',
  'geolocalisation.js?v=2612.03g',
  'go.html?v=2612.03g',
  'home.css?v=2612.03g',
  'home.js?v=2612.03g',
  'icon-192.png?v=2612.03g',
  'icon-512.png?v=2612.03g',
  'imgAGrand.png?v=2612.03g',
  'imgAide.png?v=2612.03g',
  'imgAnnuler.png?v=2612.03g',
  'imgAPetit.png?v=2612.03g',
  'imgBas.png?v=2612.03g',
  'imgBivouac.png?v=2612.03g',
  'imgCartes.png?v=2612.03g',
  'imgEditer.png?v=2612.03g',
  'imgEmplacements.png?v=2612.03g',
  'imgGauche.png?v=2612.03g',
  'imgHaut.png?v=2612.03g',
  'imgMeteo.png?v=2612.03g',
  'imgMsg.png?v=2612.03g',
  'imgNewGPSBulletin.png?v=2612.03g',
  'imgOlySee.png?v=2612.03g',
  'imgParam.png?v=2612.03g',
  'imgPartager.png?v=2612.03g',
  'imgRafraichir.png?v=2612.03g',
  'imgRequetes.png?v=2612.03g',
  'imgRoute.png?v=2612.03g',
  'imgValider.png?v=2612.03g',
  'installSw.js?v=2612.03g',
  'main.css?v=2612.03g',
  'main.js?v=2612.03g',
  'map.css?v=2612.03g',
  'map.js?v=2612.03g',
  'manifest.json?v=2612.03g',
  'meteo.css?v=2612.03g',
  'meteo.js?v=2612.03g',
  'paramGo.css?v=2612.03g',
  'paramSee.css?v=2612.03g',
  'paramGo.js?v=2612.03g',
  'paramSee.js?v=2612.03g',
  'requetes.css?v=2612.03g',
  'requetes.js?v=2612.03g',
  'see.html?v=2612.03g',
  'texte.css?v=2612.03g',
  'texte.js?v=2612.03g',
  'traitements.css?v=2612.03g',
  'traitements.js?v=2612.03g',
  'version.js?v=2612.03g',
];

//-------------------------------------------------------------------------
// Installation : Télécharge et vérifie TOUS les fichiers avant d'activer
//-------------------------------------------------------------------------
self.addEventListener('install', (event) => {
  console.log("Installation du SW version :", VersionSW);
  event.waitUntil(
    installerEtVerifierAssets(APP_CACHE_NAME, ASSETS)
  );
});

//-------------------------------------------------------------------------
// Réception des messages de la page (activation sur clic utilisateur)
//-------------------------------------------------------------------------
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    console.log("Message SKIP_WAITING reçu, activation du SW version :", VersionSW);
    self.skipWaiting();
  }
});

//--------------------------------------------------------------------------------------------------
// Télécharge, met en cache et vérifie l'intégrité de la mise à jour
// En cas d'erreur sur un seul fichier, supprime le cache partiel et rejette l'installation
//--------------------------------------------------------------------------------------------------
async function installerEtVerifierAssets(cacheName, assets)
{
  await caches.delete(cacheName);
  const cache = await caches.open(cacheName);
  let lErreur = false;

  for (const asset of assets)
  {
    try
    {
      const req = new Request(asset, { cache: 'reload' });
      const resp = await fetch(req);

      if (!resp || !resp.ok)
      {
        console.log("Erreur SW sur " + asset);
        lErreur = true;
        continue;
      }

      await cache.put(asset, resp);
    }
    catch (e)
    {
      lErreur = true;
    }
  }

  const cachedKeys = await cache.keys();
  if (lErreur || cachedKeys.length !== assets.length)
  {
    console.log("Échec installation SW, nettoyage du cache partiel");
    await caches.delete(cacheName);
    throw new Error("Installation incomplète des assets");
  }

  console.log("ServiceWorker : 100 % des fichiers vérifiés et mis en cache (" + cacheName + ")");
}

//-------------------------------------------------------------------------
// Activation : Nettoyage des anciens caches UNIQUEMENT après succès complet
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
            limitCacheSize(TILE_CACHE_NAME, 5000);
          }
        });

        return networkResponse;
      });
    }).catch(() => {
      // Hors réseau et absent du cache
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
