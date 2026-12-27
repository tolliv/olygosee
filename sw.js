const APP_CACHE_PREFIX = "OlyGoApp";
const TILE_CACHE_NAME = "OlyGoTiles";

//-------------------------------------------------------------------------
// Installation : Aucune mise en cache automatique des fichiers applicatifs
//-------------------------------------------------------------------------
self.addEventListener('install', (event) => {
  console.log("Installation du Service Worker");
  self.skipWaiting();
});

//-------------------------------------------------------------------------
// Activation : Prise de contrôle immédiate sans toucher aux caches manuels
//-------------------------------------------------------------------------
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

//--------------------------------------------------------------------------------------------------
// FETCH pour les tuiles cartographiques et les fichiers de l'application
//--------------------------------------------------------------------------------------------------
self.addEventListener('fetch', (event) =>
{
  const url = new URL(event.request.url);
  const traceSw = false;
  // Laisser passer les téléchargements de mise à jour directement vers le réseau
  if (event.request.headers.get('X-OlyGo-MAJ') === '1')
  {
    if (traceSw) console.log("SW: MAJ " + event.request.url);
    return;
  }

  // Ignorer Supabase et les méthodes non-GET
  if (url.hostname.includes('supabase.co') || event.request.method !== 'GET')
  {
    if (traceSw) console.log("SW: supabase ou non-GET " + event.request.url);
    return;
  }

  // Ne jamais servir historyVersion.txt depuis le cache
  if (url.pathname.endsWith('historyVersion.txt'))
  {
    if (traceSw) console.log("SW: historyVersion.txt " + event.request.url);
    return;
  }

  // Vérifie si c'est une requête de tuile cartographique
  const isTileRequest = url.hostname.includes('tile.openstreetmap')
                     || url.hostname.includes('tile.opentopomap')
                     || url.hostname.includes('data.geopf.fr');

  event.respondWith((async () =>
  {
    try
    {
      // A. Cas des tuiles cartographiques : Cache First + mise en cache dynamique
      if (isTileRequest)
      {
        if (traceSw) console.log("SW: tuile demandée " + event.request.url);
        const tileCache = await caches.open(TILE_CACHE_NAME);
        const cachedTile = await tileCache.match(event.request, { ignoreSearch: true });
        if (cachedTile)
        {
          if (traceSw) console.log("SW: tuile déjà en cache " + event.request.url);
          return (cachedTile);
        }

        const networkTile = await fetch(event.request);
        if (networkTile && (networkTile.status === 200 || networkTile.status === 0))
        {
          if (traceSw) console.log("SW: tuile récupérée " + event.request.url);
          await tileCache.put(event.request, networkTile.clone());
          limitCacheSize(TILE_CACHE_NAME, 10000);
        }
        return (networkTile);
      }

      // B. Cas des fichiers de l'application : lecture uniquement dans les caches gérés manuellement
      const cacheNames = await caches.keys();
      const appCaches = cacheNames
        .filter((name) => name.startsWith(APP_CACHE_PREFIX))
        .sort()
        .reverse();

      for (const cacheName of appCaches)
      {
        const appCache = await caches.open(cacheName);
        const cachedResponse = await appCache.match(event.request);
        if (cachedResponse)
        {
          return cachedResponse;
        }
      }

      // Absent du cache manuel : passage direct au réseau SANS mise en cache automatique
      return await fetch(event.request);
    }
    catch (err)
    {
      // Hors réseau et absent du cache
      return new Response("Ressource indisponible hors ligne",
      {
        status: 503,
        statusText: "Offline"
      });
    }
  })());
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