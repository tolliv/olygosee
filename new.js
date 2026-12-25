function memoriserPositionActuelle()
{
  if (positionMarker)
  {
    const latLng = positionMarker.getLatLng();
    
    // 1. Sauvegarde dans le localStorage
    const positionAEnregistrer =
    {
      lat: latLng.lat,
      lng: latLng.lng
    };
    localStorage.setItem('OlySee_LastPosition', JSON.stringify(positionAEnregistrer));

    // 2. Mise à jour visuelle
    positionMarker.setIcon(creerIconeCroix());
    const el = positionMarker.getElement();
    if (el)
    {
      const svg = el.querySelector(".gps-heading-svg");
      if (svg) svg.style.transform = "none";
    }
    positionMarker.setPopupContent("Position mémorisée");
  }
}



--------------------------------------------------------------



function restaurerPositionMemorisée(map)
{
  const savedData = localStorage.getItem('OlySee_LastPosition');

  if (savedData)
  {
    try
    {
      const coords = JSON.parse(savedData);
      const latLng = [coords.lat, coords.lng];

      // On crée un nouveau marqueur (ou on réutilise positionMarker)
      // Note: Si la géoloc n'est pas active, positionMarker est probablement null
      positionMarker = L.marker(latLng, {
        icon: creerIconeCroix(),
        zIndexOffset: 1000
      }).addTo(map);

      positionMarker.bindPopup("Position mémorisée (chargée)");

      // Optionnel : centrer la carte sur ce point au démarrage
      // map.setView(latLng, 15);

      Log("Position restaurée depuis le stockage local.");
    } catch (e) {
      console.error("Erreur lors de la lecture du localStorage", e);
    }
  }
}