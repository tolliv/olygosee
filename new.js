// 1. Mise à jour de la détection des domaines IGN
const isTileRequest = url.hostname.includes('tile.openstreetmap')
                     || url.hostname.includes('tile.opentopomap')
                     || url.hostname.includes('data.geopf.fr')
                     || url.hostname.includes('wxs.ign.fr');

event.respondWith((async () => {
  try {
    if (isTileRequest) {
      const tileCache = await caches.open(TILE_CACHE_NAME);
      
      // 2. SUPPRESSION de ignoreSearch: true
      // Les tuiles sont uniques grâce à leurs paramètres d'URL (Z, X, Y ou Layer, Row, Col)
      const cachedTile = await tileCache.match(event.request); 
      
      if (cachedTile) {
        return cachedTile;
      }

      const networkTile = await fetch(event.request);
      
      // 3. Vérification de la validité de la réponse
      // status === 0 est nécessaire pour les requêtes CORS opaques (si chargées sans mode cors)
      if (networkTile && (networkTile.status === 200 || networkTile.status === 0)) {
        await tileCache.put(event.request, networkTile.clone());
        limitCacheSize(TILE_CACHE_NAME, 10000);
      }
      return networkTile;
    }
    
    // ... reste du code (Cas B)
  } catch (err) {
    // ... gestion erreur
  }
})());