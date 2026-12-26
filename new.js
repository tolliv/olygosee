async function ItineraireParcourir() {
  const lNbPoints = gItineraire.length;
  if (!gItineraire || lNbPoints == 0) {
    console.warn("L'itinéraire est vide.");
    return;
  }

  gParcourirEnCours = true;
  const tileLayer = Object.values(map._layers).find(layer => layer instanceof L.TileLayer);

  // Seuil de distance en pixels : si le point suivant est à moins de X pixels, on le saute.
  // 100 pixels est généralement un bon compromis pour garder de la fluidité.
  const PIXEL_THRESHOLD = 100; 
  let lastProjectedPoint = null;

  for (let i = 0; i < lNbPoints; i++) {
    const point = gItineraire[i];
    const latLng = L.latLng(point.lat, point.lon);

    // Vérification de la distance par rapport au dernier point affiché (en pixels)
    if (i > 0 && i < lNbPoints - 1) { // On n'ignore jamais le premier et le dernier point
      const currentProjectedPoint = map.latLngToLayerPoint(latLng);
      if (lastProjectedPoint) {
        const distPixels = currentProjectedPoint.distanceTo(lastProjectedPoint);
        if (distPixels < PIXEL_THRESHOLD) {
          continue; // On passe au point suivant de la boucle sans déplacer la carte
        }
      }
      lastProjectedPoint = currentProjectedPoint;
    } else {
      lastProjectedPoint = map.latLngToLayerPoint(latLng);
    }

    // Mise à jour de l'affichage du bouton
    pid('ButMenuSeeParcourir').innerHTML = Math.round(100 * i / lNbPoints) + '%';

    // Déplacement de la carte
    // Si vous voulez forcer le zoom 16, décommentez la ligne ci-dessous :
    // map.setView(latLng, 16, { animate: true });
    map.panTo(latLng, { animate: true });

    // Attente du chargement
    await waitTilesLoad(tileLayer);
    await new Promise(resolve => setTimeout(resolve, 25));

    if (!gParcourirEnCours) break;
  }

  gParcourirEnCours = false;
  pid('ButMenuSeeParcourir').innerHTML = 'Parcourir';
  console.log("Parcours terminé.");
}