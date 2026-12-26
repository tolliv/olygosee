async function ItineraireParcourir()
{
  const lNbPoints = gItineraire ? gItineraire.length : 0;
  if (lNbPoints === 0)
  {
    console.warn("L'itinéraire est vide.");
    return;
  }

  gParcourirEnCours = true;
  const tileLayer = Object.values(map._layers).find(layer => layer instanceof L.TileLayer);
  const PIXEL_THRESHOLD = 150;
  let lastProjectedPoint = null;

  try
  {
    for (let i = 0; i < lNbPoints; i++)
    {
      if (!gParcourirEnCours) break;

      const latLng = L.latLng(gItineraire[i].lat, gItineraire[i].lon);
      const currentPt = map.latLngToLayerPoint(latLng);

      if (i > 0 && i < lNbPoints - 1 && lastProjectedPoint)
      {
        if (currentPt.distanceTo(lastProjectedPoint) < PIXEL_THRESHOLD)
          continue;
      }
      lastProjectedPoint = currentPt;

      pid('ButMenuSeeParcourir').textContent = Math.round((100 * i) / lNbPoints) + '%';

      // Déplacement sans animation pour éviter les saccades et le stop-and-go
      map.panTo(latLng, { animate: false });

      // On attend que le SW / réseau ait fini de charger les tuiles (timeout de sécurité 4s)
      await waitTilesLoad(tileLayer, 4000);

      // Pause légère pour ne pas matraquer le serveur si les tuiles ne sont pas encore en cache
      await new Promise(resolve => setTimeout(resolve, 150));
    }
  }
  finally
  {
    gParcourirEnCours = false;
  }
}

function waitTilesLoad(tileLayer, timeoutMs = 4000)
{
  return new Promise((resolve) =>
  {
    if (!tileLayer || !tileLayer.isLoading())
    {
      resolve();
      return;
    }

    let done = false;
    const finish = () =>
    {
      if (done) return;
      done = true;
      clearTimeout(timer);
      tileLayer.off('load', finish);
      resolve();
    };

    const timer = setTimeout(finish, timeoutMs);
    tileLayer.once('load', finish);
  });
}