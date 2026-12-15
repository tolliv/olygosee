//--------------------------------------------------------------------------------------------------
// Compte le nombre de tuiles (Version non bloquante via Promesses)
//--------------------------------------------------------------------------------------------------
function CountTiles() {
  // Vérification de la compatibilité
  if (!('caches' in window)) {
    const element = pid('TxtCacheTuiles');
    if (element) element.innerHTML = "Tuiles : <b>Non supporté</b>";
    return;
  }

  // On lance l'opération en arrière-plan
  caches.open("OlyGoTiles")
    .then(cache => {
      // Une fois le cache ouvert, on demande les clés
      return cache.keys();
    })
    .then(keys => {
      // Une fois les clés récupérées, on met à jour l'interface
      const element = pid('TxtCacheTuiles');
      if (element) {
        element.innerHTML = "Tuiles : <b>" + keys.length + "</b>";
      }
    })
    .catch(error => {
      // En cas d'erreur (ex: quota dépassé, mode privé strict)
      console.error("Erreur d'accès au cache :", error);
      const element = pid('TxtCacheTuiles');
      if (element) {
        element.innerHTML = "Tuiles : <b>Erreur d'accès</b>";
      }
    });
    
  // La fonction s'arrête ici et rend la main au thread principal immédiatement
}