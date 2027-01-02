// ... dans afficherPositionAvecCap ...

  // Mise à jour ou création du marqueur
  if (!positionMarker)
  {
    positionMarker = L.marker(latLng, {
      icon: activeIcon,
      zIndexOffset: 1000
    }).addTo(map);

    // --- AJOUT DE L'ÉVÉNEMENT CLICK ---
    positionMarker.on('click', function(e) {
      // Appelez ici votre fonction personnalisée
      maFonctionSurClicMarqueur(lat, lon);
    });
    // ----------------------------------

    if (popupText)
      positionMarker.bindPopup(popupText);
  }
  else
  {
    positionMarker.setLatLng(latLng);
    positionMarker.setIcon(activeIcon);
    positionMarker.setZIndexOffset(1000);
    
    // Note : On ne rajoute pas le .on('click') ici car le marqueur 
    // existe déjà et l'écouteur est toujours actif.
    
    if (popupText)
      positionMarker.setPopupContent(popupText);
  }
// ...