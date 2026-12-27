//=======================================================
// CODE Pour écran PARAM
//=======================================================

//-------------------------------------------------------
// Afficher l'écran scrParamGo
//-------------------------------------------------------
async function AfficherEcranPARAMGo()
{
  // Affichage
  const lConnecte = IsConnected();
  const lIsPersistant = await navigator.storage.persisted();
  let lPersistanceTexte = "";
  if (lIsPersistant)
    lPersistanceTexte = "active";
  else
    lPersistanceTexte = "inactive";

  pid('TxtReseau').innerHTML = "Accès réseau : <b>" + (lConnecte?"Oui":"Non") + "</b>";
  pid('txtResultatTestID').innerHTML = "";
  pid('txtResultatCopierLien').innerHTML = "";
  pid('TxtPersistance').innerHTML = "Mémoire persistante : <b>" + lPersistanceTexte + "</b>";
  pid('TxtMemoryUsed').innerHTML = "Mémoire utilisée : " + await ReadStorage();
  pid('TxtCacheTuiles').innerHTML = "Tuiles : <b>énumération en cours ..</b>";
  pid('scrParamGo').style.display = 'block';

  // Comptage du nombre de tuiles
  CountTiles();
}

//-------------------------------------------------------
// Annulation des modifications
//-------------------------------------------------------
function ButParamAnnulerClick(isFromPopState = false)
{
  // On remet les valeurs qui sont dans le localStorage
  LitParametres();

  // Gestion de la pile de navigation
  PopNavigationState(isFromPopState);

  pid('scrParamGo').style.display = 'none';
  AfficherEcranHOME();
}

//-------------------------------------------------------
// Valider les modifications des paramètres
// Sauvegarde dans le localStorage et prise en compte des nouvelles valeurs
//-------------------------------------------------------
function ButParamValiderClick()
{
  let lModele;
  if (pid('RadArome').checked) lModele = 1;
  else if (pid('RadArpege').checked) lModele = 2;
  else if  (pid('RadIcon').checked) lModele = 3;
  else if  (pid('RadEcmwf').checked) lModele = 4;

  localStorage.setItem('TxtID', pid('TxtIdPrincipal').value);
  localStorage.setItem('TxtCodeConfidentiel', pid('TxtCodeConfidentiel').value);
  localStorage.setItem('Synchronisation', (pid('ChkSynchronisation').checked?"1":"0"));
  localStorage.setItem('Precision', pid('TxtPrecision').value);
  localStorage.setItem('TempsMaxLocalisation', pid('TxtTempsMaxLocalisation').value);
  localStorage.setItem('SimulationGeolocalisation', (pid('ChkSimulation').checked?"1":"0"));
  localStorage.setItem('SimulationCoordonnees', pid('TxtCoordonnees').value);
  localStorage.setItem('SeuilVent', pid('TxtSeuilVent').value);
  localStorage.setItem('Modele', lModele);
  localStorage.setItem('NbJours', (pid('TxtNbJours').value));
  localStorage.setItem('TaillePolice', pid('TxtTaillePolice').value);

  // On relit les paramètres et on ferme l'écran
  LitParametres();

  // Gestion de la pile de navigation
  PopNavigationState(false);

  pid('scrParamGo').style.display = 'none';
  AfficherEcranHOME();
}

//-------------------------------------------------------
// Lit les paramètres dans le local storage
//-------------------------------------------------------
async function LitParametres()
{
  let param;

  //----- Paramètres Cloud -----

  param = localStorage.getItem('TxtID') ?? "";
  pid('TxtIdPrincipal').value = param;

  if (param != "")
  {
    ID = param;
    const lRetDecode = await decodeSupabaseConfig(ID);
    API_URL = lRetDecode.url;
    API_KEY = lRetDecode.key;
    USER    = lRetDecode.usr;
  }
  else
  {
    API_URL = "";
    API_KEY = "";
    USER = "";
  }

  // Code confidentiel
  const lCode = localStorage.getItem('TxtCodeConfidentiel') ?? "";
  pid('TxtCodeConfidentiel').value = lCode;
  VerifierCodeConfidentiel();

  // Paramètres synchronisation -----
  param = localStorage.getItem('Synchronisation') ?? "1";
  pid('ChkSynchronisation').checked = (param=="1"?true:false);

  //----- Paramètres géolocalisation -----

  param = localStorage.getItem('Precision') ?? "15";
  if (isNaN(param)) param = "15";
  pid('TxtPrecision').value = param;
  iSeuilPrecision = Math.round(param);

  param = localStorage.getItem('TempsMaxLocalisation') ?? "30";
  if (isNaN(param)) param = "30";
  pid('TxtTempsMaxLocalisation').value = param;
  gTempsMaxLocalisation = Math.round(param);

  param = localStorage.getItem('SimulationGeolocalisation') ?? "0";
  pid('ChkSimulation').checked = (param=="1"?true:false);

  param = localStorage.getItem('SimulationCoordonnees') ?? "48.85826187,2.29449563";
  pid('TxtCoordonnees').value = param;

  //----- Paramètres météo  -----

  param = localStorage.getItem('SeuilVent') ?? "10";
  if (isNaN(param)) param = "10";
  pid('TxtSeuilVent').value = param;
  gSeuilVent = parseFloat(param);

  param = localStorage.getItem('Modele');
  if (param == 1 || param == null || isNaN(param))
  {
      pid('RadArome').checked = true;
      gModel = "AROME";
  }
  else if (param == 2)
  {
      pid('RadArpege').checked = true;
      gModel = "ARPEGE";
  }
  else if (param == 3)
  {
      pid('RadIcon').checked = true;
      gModel = "ICON";
  }
  else if (param == 4)
  {
      pid('RadEcmwf').checked = true;
      gModel = "ECMWF";
  }

  param = localStorage.getItem('NbJours') ?? "4";
  if (isNaN(param)) param = "4";
  if (Math.round(param) < 1)
    param = "1";
  else if (Math.round(param) > 15)
    param = "15";
  pid('TxtNbJours').value = param;

  //----- Personnalisation affichage -----

  // Taille de la police
  param = localStorage.getItem('TaillePolice') ?? "14";
  if (isNaN(param)) param = "14";
  if (Math.round(param) < 10)
    param = "10";
  else if (Math.round(param) > 24)
    param = "24";
  pid('TxtTaillePolice').value = param;
  ChangeTaillePolice();
}

//-------------------------------------------------------
// Change la taille de la police des éléments
//-------------------------------------------------------
function ChangeTaillePolice()
{
  const lFontSize = pid('TxtTaillePolice').value + "px";
  document.body.style.fontSize = lFontSize;
  pid('TxtEditInput').style.fontSize = lFontSize;
  changerTaillePoliceZoneSaisieQuery('.ZoneSaisie', lFontSize);
  changerTaillePoliceZoneSaisieQuery('.ZoneParamSaisie', lFontSize);
}

//-------------------------------------------------------
// Changer la taille dans la classe spécifiée
//-------------------------------------------------------
function changerTaillePoliceZoneSaisieQuery(NomClasse, nouvelleTaille)
{
  const elementsZoneSaisie = document.querySelectorAll(NomClasse);
  if (elementsZoneSaisie.length > 0)
  {
    elementsZoneSaisie.forEach(element =>
    {
      element.style.fontSize = nouvelleTaille;
    });
  }
}

//-------------------------------------------------------
// Copier l'adresse complète dans le presse-papier
//-------------------------------------------------------
async function ButCopierLienClick()
{
  BoutonEtat('ButCopierLien', 'actif');
  const lLien = CreeLienOlySeeFamille();
  try
  {
    await navigator.clipboard.writeText(lLien);
    await sleep(300);
    pid('txtResultatCopierLien').innerHTML = "Lien OlySee Famille copié";
  }
  catch (err)
  {
    console.error("Erreur lors de la copie : ", err);
    await sleep(300);
  }

  BoutonEtat('ButCopierLien', 'inactif');
}

//--------------------------------------------------------------------------------------------------
// Création d'un lien Famille vers OlySee
//--------------------------------------------------------------------------------------------------
function CreeLienOlySeeFamille()
{
  let lLien = "";
  const lTxtID = pid('TxtIdPrincipal').value;
  if (lTxtID != "")
    lLien = gServerSee + "see.html?id=" + lTxtID;
  return (lLien);
}

//--------------------------------------------------------------------------------------------------
// Création d'un ID Admin
//--------------------------------------------------------------------------------------------------
async function CreeIDOlySeeAdmin()
{
  let lID = "";
  const lTxtID = pid('TxtIdPrincipal').value;
  if (lTxtID != "")
  {
    const lRetDecode = await decodeSupabaseConfig(lTxtID);
    lID = await encodeSupabaseConfig(lRetDecode.url, lRetDecode.key, lRetDecode.usr, true);
  }
  return (lID);
}

//-------------------------------------------------------
// Test de la connexion à la base de données
//-------------------------------------------------------
async function ButTesterIDClick()
{
  BoutonEtat('ButTesterIdPrincipal', 'actif');
  pid('txtResultatTestID').innerHTML = "En cours...";
  await sleep(300);

  // Boucle unique
  do
  {
    // On Récupère l'ID du champ
    const ID = pid('TxtIdPrincipal').value;
    if (ID == "")
    {
      pid('txtResultatTestID').innerHTML = "Erreur ID vide";
      break;
    }

    // L'ID est incorrect
    const lRetDecode = await decodeSupabaseConfig(ID);
    if (lRetDecode.url == "")
    {
      pid('txtResultatTestID').innerHTML = "Erreur ID non valide";
      break;
    }

    if (lRetDecode.admin == true)
    {
      pid('txtResultatTestID').innerHTML = "Erreur, c'est un ID Admin";
      break;
    }

    // Test de connexion
    if (IsConnected() == false)
    {
      pid('txtResultatTestID').innerHTML = "Erreur pas de réseau";
      break;
    }

    // L'ID est correct
    API_URL = lRetDecode.url;
    API_KEY = lRetDecode.key;
    USER = lRetDecode.usr;
    const lRetTest = await SupabaseTestConnexion();

    // Erreur sur l'ID
    if (lRetTest != "OK")
    {
      pid('txtResultatTestID').innerHTML = lRetTest;
      break;
    }

    // Lecture Prénom
    const lRetPrenom = await SupabaseReadPrenom();
    if (lRetPrenom.status != "OK")
    {
      pid('txtResultatTestID').innerHTML = lRetPrenom.status;
      break;
    }

    // Lecture prénom OK mais prénom vide
    if (lRetPrenom.length == 0)
    {
      pid('txtResultatTestID').innerHTML = 'OK : "Suivi de <b>non renseigné</b>"';
      break;
    }

    // Tout est OK
    const lPrenom = lRetPrenom.data[0].msg;
    pid('txtResultatTestID').innerHTML = 'OK : "Suivi de <b>' + lPrenom + '</b>"';

  } while (0);
  BoutonEtat('ButTesterIdPrincipal', 'inactif');
}

//--------------------------------------------------------------------------------------------------
// Tester la géolocalisation
//--------------------------------------------------------------------------------------------------
async function ButTesterGeolocClick()
{
  BoutonEtat('ButTesterGeoloc', 'actif');
  pid('txtResultatTestGeoloc').innerHTML = "En cours...";
  await sleep(300);
  const precision = pid('TxtPrecision').value;

  // Lancement géolocalisation
  GeolocalisationWatch(Number(precision));

  // Boucle d'attente de la fin
  let lTimeout = pid('TxtTempsMaxLocalisation').value * 10; // Car tempo de 100ms
  do
  {
    // Période vérification de l'état
    await sleep(100);
    const lStatus = gGeoStatus;

    // Si nouvelle position valide, on l'affiche
    if (lStatus > 1)
    {
      pid('txtResultatTestGeoloc').innerHTML = "Précision = " + gGeoAccuracy + "m (reste " + Math.round(lTimeout/10) + "s)";
    }

    // Limitation temps
    lTimeout--;
    if (lTimeout <= 0)
    {
      gGeoStatus = -3;
      break;
    }
  } while (gGeoStatus > 0); // Sortie si précision atteinte ou Erreur

  // Géolocalisation réussie
  if (gGeoStatus == 0)
  {
    pid('txtResultatTestGeoloc').innerHTML  = "OK : Précision = <b>" + gGeoAccuracy + "m</b>";
  }

  // Géolocalisation échouée
  else
  {
    pid('TxtMeteo').innerHTML += "Erreur : ";
    if (gGeoStatus == -1)   pid('txtResultatTestGeoloc').innerHTML = "Géolocalisation non supportée";
    if (gGeoStatus == -2)   pid('txtResultatTestGeoloc').innerHTML = "Permission refusée";
    if (gGeoStatus == -3)   pid('txtResultatTestGeoloc').innerHTML = "Précision non atteinte";
  }
  BoutonEtat('ButTesterGeoloc', 'inactif');
}


//--------------------------------------------------------------------------------------------------
// Lit la place restante
//--------------------------------------------------------------------------------------------------
async function ReadStorage()
{
  let chaine = "(non accessible)";
  if (navigator.storage && navigator.storage.estimate)
  {
    chaine = "";
    const val = await navigator.storage.estimate();S
    chaine += "<b>"+ (val.usage / (1024 * 1024)).toFixed(0) + "Mo</b>";
    chaine += " sur <b>" + (val.quota / (1024 * 1024)).toFixed(0) + "Mo</b>";
  }
  return (chaine);
}

//--------------------------------------------------------------------------------------------------
// Demande la persistance des données
//--------------------------------------------------------------------------------------------------
async function CheckAndRequestPersistance()
{
  if (navigator.storage && navigator.storage.persist)
  {
    const isAlreadyPersisted = await navigator.storage.persisted();

    // Non, alors demande la persistance
    if (!isAlreadyPersisted)
    {
      const granted = await navigator.storage.persist();
    }
  }
}

//--------------------------------------------------------------------------------------------------
// Compte le nombre de tuiles
//--------------------------------------------------------------------------------------------------
function CountTiles()
{
  // Vérification de la compatibilité
  if (!('caches' in window))
  {
    pid('TxtCacheTuiles').innerHTML = "Tuiles : <b>Non supporté</b>";
    return;
  }

  // On lance l'opération en arrière-plan
  caches.open("OlyGoTiles")
    .then(cache =>
    {
      // Une fois le cache ouvert, on demande les clés
      return cache.keys();
    })
    .then(keys =>
    {
      // Une fois les clés récupérées, on met à jour l'interface
      pid('TxtCacheTuiles').innerHTML = "Tuiles : <b>" + S(keys.length, "</b> tuile") + " en mémoire";
    })
    .catch(error =>
    {
      // En cas d'erreur (ex: quota dépassé, mode privé strict)
      pid('TxtCacheTuiles').innerHTML = "Tuiles : <b>Erreur d'accès</b>";
    });
}

//--------------------------------------------------------------------------------------------------
// Effacer le cache
//--------------------------------------------------------------------------------------------------
async function ButEffacerCacheClick()
{
  BoutonEtat('ButEffacerCache', 'actif');
  let e = pid('TxtResultatEffacerCache')
  e.innerHTML = "En cours...";
  await sleep(300);

  try
  {
    do
    {
      if (!('caches' in window))
      {
        e.innerHTML = "Erreur : non supporté";
        break;
      }

      // Suppression effective du cache (opération asynchrone)
      const success = await caches.delete("OlyGoTiles");
      if (success)
      {
        e.innerHTML = "Cache effacé";
        pid('TxtCacheTuiles').innerHTML = "Tuiles : <b>" + S(0, "</b> tuile") + " en mémoire";
        break;
      }

      el.innerHTML = "Aucun cache à effacer";
      pid('TxtCacheTuiles').innerHTML = "Tuiles : <b>" + S(0, "</b> tuile") + " en mémoire";
    } while(0);
  }
  catch (error)
  {
    e.innerHTML = "Aucun cache à effacer";
    pid('TxtCacheTuiles').innerHTML = "Tuiles : <b>" + S(0, "</b> tuile") + " en mémoire";
  }
  BoutonEtat('ButEffacerCache', 'inactif');
}

//--------------------------------------------------------------------------------------------------
// Installer la mise à jour de l'application
//--------------------------------------------------------------------------------------------------
async function ButInstallerMAJClick()
{
  await InstallationMAJ();
}

//--------------------------------------------------------------------------------------------------
// Réinstaller
//--------------------------------------------------------------------------------------------------
async function ButReinstallerClick()
{
  BoutonEtat('ButReinstaller', 'actif');
  let e = pid('TxtResultatReinstaller');
  e.innerHTML = "En cours...";
  await sleep(300);

  try
  {
    if (!('caches' in window))
    {
      e.innerHTML = "Erreur : non supporté";
    }
    else
    {
      // Récupère tous les noms de caches
      const cacheNames = await caches.keys();

      // Filtre ceux qui commencent par OlyGoApp*
      const targets = cacheNames.filter(name => name.startsWith("OlyGoApp"));

      if (targets.length > 0)
      {
        // Supprime tous les caches cibles en parallèle
        await Promise.all(targets.map(name => caches.delete(name)));

        const n = targets.length;
        if (n == 1)
          e.innerHTML = "<b>1</b> Cache supprimé";
        else
          e.innerHTML = "<b>" + n + "</b> Caches supprimés";
      }
      else
      {
        e.innerHTML = "Aucun cache à supprimer";
      }
    }
  }
  catch (error)
  {
    console.error(error);
    e.innerHTML = "Erreur technique";
  }

  // Redémarrage dans tous les cas
  await sleep(300);
  window.location.reload();

  // Correction : on remet le bouton Réinstaller en inactif (votre code avait 'ButEffacerCache')
  BoutonEtat('ButReinstaller', 'inactif');
}

//-------------------------------------------------------
// Ouvre ou ferme le panel de l'ID
//-------------------------------------------------------
function TogglePanId(suffix)
{
  const butPlus = 'ButPanId' + suffix;
  const pan = document.getElementById('panId' + suffix);
  const but = document.getElementById('ButPanId' + suffix);

  if (pan && but)
  {
    if (pan.style.display === 'none' || pan.style.display === '')
    {
      pan.style.display = 'block';
      but.innerText = '-';
    }
    else
    {
      pan.style.display = 'none';
      but.innerText = '+';
    }
  }
}

//-------------------------------------------------------
// Validation du code confidentiel
//-------------------------------------------------------
//----- Via le bouton -----
async function ButVerifierCodeConfidentielClick()
{
  BoutonEtat('ButVerifierCodeConfidentiel', 'actif');
  pid('TxtTestCode').innerHTML = "Vérification en cours ..";
  await sleep(300);
  VerifierCodeConfidentiel();
  BoutonEtat('ButVerifierCodeConfidentiel', 'inactif');
}

//----- Fonction directe -----
async function VerifierCodeConfidentiel()
{
  const lId = pid('TxtIdPrincipal').value;
  const lCode = pid('TxtCodeConfidentiel').value;
  const lValue = Number(lCode);
  const lRetDecode = await decodeSupabaseConfig(lId);

  // Boucle unique
  do
  {
    // ID mauvais
    if (lRetDecode.url == "")
    {
      pid('TxtTestCode').innerHTML = "Erreur : ID invalide";
      break;
    }

    // Code vide
    if (lValue == "")
    {
      pid('TxtTestCode').innerHTML = "Erreur de Code";
      break;
    }

    // Code mauvais Code";
    if (lValue != lRetDecode.usr)
    {
      pid('TxtTestCode').innerHTML = "Erreur : mauvais Code";
      break;
    }

    // Tout est OK
    pid('TxtTestCode').innerHTML = "OK";
  } while(0);
}

//--------------------------------------------------------------------------------------------------
// Tout effacer les caches et les paramètres
//--------------------------------------------------------------------------------------------------
async function ButToutEffacerClick()
{
  BoutonEtat('ButToutEffacer', 'actif');
  const e = pid('TxtResultatToutEffacer');
  e.innerHTML = "En cours...";
  await sleep(300);

  // 1. Stockage synchrone
  localStorage.clear();
  sessionStorage.clear();

  // 2. Caches HTTP / assets de la PWA
  if ('caches' in window)
  {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));
  }

  // 3. Bases IndexedDB (si disponibles)
  if ('indexedDB' in window && typeof indexedDB.databases === 'function')
  {
    const dbs = await indexedDB.databases();
    await Promise.all(
      dbs
        .map((db) => db.name)
        .filter(Boolean)
        .map(
          (name) =>
            new Promise((resolve) => {
              const req = indexedDB.deleteDatabase(name);
              req.onsuccess = req.onerror = req.onblocked = () => resolve();
            })
        )
    );
  }

  // 4. Optionnel : désinscrire les Service Workers
  if ('serviceWorker' in navigator)
  {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map((reg) => reg.unregister()));
  }

 e.innerHTML = "OK";
 BoutonEtat('ButToutEffacer', 'inactif');
}

//--------------------------------------------------------------------------------------------------
// Vérifie si ID et Code confidentiel sont vides
//--------------------------------------------------------------------------------------------------
async function VerifieSiVide()
{
  const lID = localStorage.getItem('TxtID') ?? "";
  const lCode = localStorage.getItem('TxtCodeConfidentiel') ?? "";
  if (lID == "" || lCode == "")
  {
    AfficherAlerte("Vous devez saisir l'ID et le code confidentiel <br>dans l'écran Paramètres", '5px solid #F80', false);
    AfficheBoutonFermer();
    await sleep(500);
    await AttendFermetureAlerte();
  }
}
