let gTimeoutAuto; // On passe d'un Interval à un Timeout
let gDelaiAuto = 10000;

function LanceModeAutomatique() {
  console.log("Lancement du mode automatique");

  // Affichage de l'écran
  pid('panModeAuto').style.display = 'flex';

  // Lancement du cycle
  boucleAutomatique();
}

function boucleAutomatique() {
  console.log("Exécution automatique");
  ExecuterTacheAutomatique();

  // On planifie la prochaine exécution
  // gDelaiAuto peut être modifié n'importe où ailleurs dans le code
  gTimeoutAuto = setTimeout(boucleAutomatique, gDelaiAuto);
}

// Pour arrêter le mode auto
function ArreterModeAutomatique() {
  clearTimeout(gTimeoutAuto);
}
