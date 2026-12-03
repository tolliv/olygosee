const urlParams = new URL(self.location.href).searchParams;
const VersionSW = urlParams.get('v') || "2612.03i";
const APP_CACHE_NAME = "OlyGoApp" + VersionSW;
const TILE_CACHE_NAME = "OlyGoTiles";
const ASSETS = [
  'adrServerSee.js?v=2612.03i',
  'aide.css?v=2612.03i',
  'aide.js?v=2612.03i',
  'apple-touch-icon.png?v=2612.03i',
  'driverSupabaseGo.js?v=2612.03i',
  'driverSupabaseSee.js?v=2612.03i',
  'edit.css?v=2612.03i',
  'edit.js?v=2612.03i',
  'emplacements.css?v=2612.03i',
  'emplacements.js?v=2612.03i',
  'favicon.ico?v=2612.03i',
  'favicon-16x16.png?v=2612.03i',
  'favicon-32x32.png?v=2612.03i',
  'geolocalisation.js?v=2612.03i',
  'go.html?v=2612.03i',
  'home.css?v=2612.03i',
  'home.js?v=2612.03i',
  'icon-192.png?v=2612.03i',
  'icon-512.png?v=2612.03i',
  'imgAGrand.png?v=2612.03i',
  'imgAide.png?v=2612.03i',
  'imgAnnuler.png?v=2612.03i',
  'imgAPetit.png?v=2612.03i',
  'imgBas.png?v=2612.03i',
  'imgBivouac.png?v=2612.03i',
  'imgCartes.png?v=2612.03i',
  'imgEditer.png?v=2612.03i',
  'imgEmplacements.png?v=2612.03i',
  'imgGauche.png?v=2612.03i',
  'imgHaut.png?v=2612.03i',
  'imgMeteo.png?v=2612.03i',
  'imgMsg.png?v=2612.03i',
  'imgNewGPSBulletin.png?v=2612.03i',
  'imgOlySee.png?v=2612.03i',
  'imgParam.png?v=2612.03i',
  'imgPartager.png?v=2612.03i',
  'imgRafraichir.png?v=2612.03i',
  'imgRequetes.png?v=2612.03i',
  'imgRoute.png?v=2612.03i',
  'imgValider.png?v=2612.03i',
  'installSw.js?v=2612.03i',
  'main.css?v=2612.03i',
  'main.js?v=2612.03i',
  'map.css?v=2612.03i',
  'map.js?v=2612.03i',
  'manifest.json?v=2612.03i',
  'meteo.css?v=2612.03i',
  'meteo.js?v=2612.03i',
  'paramGo.css?v=2612.03i',
  'paramSee.css?v=2612.03i',
  'paramGo.js?v=2612.03i',
  'paramSee.js?v=2612.03i',
  'requetes.css?v=2612.03i',
  'requetes.js?v=2612.03i',
  'see.html?v=2612.03i',
  'texte.css?v=2612.03i',
  'texte.js?v=2612.03i',
  'traitements.css?v=2612.03i',
  'traitements.js?v=2612.03i',
  'version.js?v=2612.03i',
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
