// TODO à faire



async function ButOuvrirOlySeeDepuisParamClick() {
  BoutonEtat('ButOuvrirOlySeeDepuisParam', 'actif');

  const lID = await CreeIDOlySeeAdmin();

  // On stocke les paramètres en session au lieu de l'URL
  sessionStorage.setItem('param_id', lID);
  sessionStorage.setItem('param_go', '1');

  // On redirige vers l'URL simple, déjà présente dans le cache du Service Worker
  window.location.replace("./see.html");

  setTimeout(() => {
    BoutonEtat('ButOuvrirOlySeeDepuisParam', 'inactif');
  }, 300);
}




function RecupererParametresNavigation() {
  const lID = sessionStorage.getItem('param_id');
  const lGo = sessionStorage.getItem('param_go');

  if (lID) {
    // Utiliser l'ID...
    console.log("ID récupéré :", lID);
    // Nettoyage pour éviter les effets de bord au prochain rechargement
    sessionStorage.removeItem('param_id');
  }

  if (lGo === '1') {
    // Exécuter l'action "go"...
    sessionStorage.removeItem('param_go');
  }
}

// Appeler cette fonction au chargement (DOMContentLoaded ou similaire)