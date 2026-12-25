async function butEffaceClicked() {
  BoutonEtat('ButEffacer', 'actif');
  pid('TxtMessage').value = "";

  // Supprimer aussi du localStorage
  localStorage.removeItem('DraftMessage');

  await sleep(300);
  BoutonEtat('ButEffacer', 'inactif');
}