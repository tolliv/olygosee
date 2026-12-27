function AfficheCarte()
{
  map = L.map('map',
  {
      maxZoom: MAX_ZOOM,
      bounceAtZoomLimits: true,
      zoomControl: false,
  }).setView(gCurrentCenter, gCurrentZoom);

  // --- AJOUT ICI ---
  // Écoute le changement de zoom
  map.on('zoomend', function() {
      const currentZoom = map.getZoom();
      console.log("Niveau de zoom actuel : " + currentZoom);

      // Si vous voulez mémoriser le zoom pour la prochaine session
      localStorage.setItem('OlySee_zoom', currentZoom);

      // Optionnel : mettre à jour une variable globale si nécessaire
      gCurrentZoom = currentZoom;
  });
  // -----------------

  // ... reste du code (localStorage, fonds de carte, etc.)
}