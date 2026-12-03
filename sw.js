const urlParams = new URL(self.location.href).searchParams;
const VersionSW = urlParams.get('v') || "2612.03a";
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
// Installation : Télécharge et vérifie TOUS les fichiers avant d'activer
//-------------------------------------------------------------------------
self.addEventListener('install', (event) => {
  console.log("Installation du SW version :", VersionSW);
  event.waitUntil(
    installerEtVerifierAssets(APP_CACHE_NAME, ASSETS, VersionSW)
      .then(() => {
        // Tout est validé et en cache : on peut prendre le contrôle immédiatement
        return self.skipWaiting();
      })
  );
});

//--------------------------------------------------------------------------------------------------
// Télécharge, met en cache et vérifie l'intégrité de la mise à jour
// En cas d'erreur sur un seul fichier, supprime le cache partiel et rejette l'installation
//--------------------------------------------------------------------------------------------------
async function installerEtVerifierAssets(cacheName, assets, expectedVersion)
{
  // Crée ou vide un éventuel cache résiduel portant le même nom
  await caches.delete(cacheName);
  const cache = await caches.open(cacheName);
  const enEchec = [];

  for (const asset of assets)
  {
    try
    {
      const req = new Request(asset, { cache: 'reload' });
      const resp = await fetch(req);

      if (!resp || !resp.ok)
      {
        enEchec.push(`${asset} (HTTP ${resp ? resp.status : 'err'})`);
        continue;
      }

      // Vérification de cohérence sur version.js : le fichier téléchargé doit correspondre à la version demandée
/*
      if (asset === 'version.js' && expectedVersion && expectedVersion !== 'init')
      {
        const texteVersion = await resp.clone().text();
        if (!texteVersion.includes(expectedVersion))
        {
          enEchec.push(`version.js ne contient pas ${expectedVersion}`);
          continue;
        }
      }
*/
      await cache.put(asset, resp);
    }
    catch (e)
    {
      enEchec.push(`${asset} (réseau)`);
    }
  }

  // Vérification finale : tous les fichiers doivent être présents dans le cache
  const cachedKeys = await cache.keys();
  if (enEchec.length > 0 || cachedKeys.length !== assets.length)
  {
    console.log("Échec installation SW, nettoyage du cache partiel :", enEchec.join(", "));
    await caches.delete(cacheName);
    throw new Error("Échec mise en cache : " + (enEchec[0] || "nombre de fichiers incohérent"));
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
