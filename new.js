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
            limitCacheSize(TILE_CACHE_NAME, 1000);
          }
        });

        return networkResponse;
      });
    }).catch(() => {
      // Optionnel : Retourner une page d'erreur ou une image par défaut si tout échoue
    })
  );
});