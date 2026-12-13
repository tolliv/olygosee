// ... à l'intérieur de afficherPositionAvecCap ...

  // Mise à jour ou création du marqueur
  if (!positionMarker)
  {
    positionMarker = L.marker(latLng, { 
      icon: activeIcon,
      zIndexOffset: 1000 // Force le marqueur au-dessus des autres
    }).addTo(map);
    
    if (popupText) positionMarker.bindPopup(popupText);
  }
  else
  {
    positionMarker.setLatLng(latLng);
    positionMarker.setIcon(activeIcon);
    positionMarker.setZIndexOffset(1000); // S'assure qu'il reste au-dessus après mise à jour
    
    if (popupText) positionMarker.setPopupContent(popupText);
  }

// ...