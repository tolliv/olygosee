async function TelechargerEtVerifierCache(versionCible, assets) {
  const nomCache = APP_CACHE_PREFIX + versionCible;
  await caches.delete(nomCache);
  const cache = await caches.open(nomCache);
  let lErreur = false;
  let nbTelecharges = 0;
  const total = assets.length;

  for (const asset of assets) {
    try {
      const sep = asset.includes('?') ? '&' : '?';
      const urlDistante = `${asset}${sep}maj=${encodeURIComponent(versionCible)}&t=${Date.now()}`;

      const req = new Request(urlDistante, {
        cache: 'no-store',
        headers: { 'X-OlyGo-MAJ': '1' }
      });

      const resp = await fetch(req);

      if (!resp || !resp.ok) {
        pid('TxtMAJ').innerHTML = "Mise à jour : <b>" + asset + " inexistant</b>";
        lErreur = true;
        continue;
      }

      await cache.put(asset, resp);

      nbTelecharges++;
      pid('TxtMAJ').innerHTML = "Mise à jour : <b>" + nbTelecharges + "/" + total + "</b>";
    } catch (e) {
      pid('TxtMAJ').innerHTML = "Mise à jour : <b>échec " + asset + "</b>";
      lErreur = true;
    }
  }

  const cachedKeys = await cache.keys();
  if (lErreur || cachedKeys.length !== assets.length) {
    await caches.delete(nomCache);
    throw new Error("Fichiers incomplets");
  }

  // --- Modification ici ---
  pid('TxtMAJ').innerHTML = "Mise à jour : <b>OK</b>";
  // ------------------------

  const allCaches = await caches.keys();
  for (const existingName of allCaches) {
    if (existingName.startsWith(APP_CACHE_PREFIX) && existingName !== nomCache) {
      await caches.delete(existingName);
    }
  }
}