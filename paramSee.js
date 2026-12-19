//=======================================================
// CODE Pour écran PARAM
//=======================================================
let gDoitEtreRafraichi = false;

//-------------------------------------------------------
// Afficher l'écran scrParam
//-------------------------------------------------------
async function AfficherEcranParamSee()
{
  //----- Remplissage des champs avant l'affichage -----
  // Prénom
  pid('txtAdminPrenom').value = gPrenom;

  // Nb Points
  pid('txtAdminNbPoints').innerHTML = S(gItineraire.length, "point");

  // Bouton Charger
  BoutonEtat('butAdminCharger', 'inactif');

  // Debug
  pid('txtAdminDebug').innerHTML = "";

  // Nom itinéraire
  pid('txtAdminNomItineraire').value = gNomItineraire;

  // Nb positions
  pid('txtAdminNbPositions').innerHTML = S(gPositions.length, "position");

  // Nb consultations (promesse)
  SupabaseCountConsultations().then(async (lConsultations) =>
  {
    pid('txtAdminNbConsultations').innerHTML = S(lConsultations.count, "consultation");
  });

  // Version
  pid('txtVersion').innerHTML = "Version : <b>2612.19c</b>";

  // Flag pour savoir si on doit rafraichir quand on désactive le menu Admin
  gDoitEtreRafraichi = false;

  // Affichage
  pid('panBottomContainer').style.height = '1px';
  pid('panAffichagePrincipal').style.display = 'none';
  pid('scrParamSee').style.display = 'block';
}

//-------------------------------------------------------
// Annulation des modifications
//-------------------------------------------------------
async function ButParamSeeAnnulerClick()
{
  // On remet les valeurs du local storage puis on ferme
  await LitParametresSee();
  if (pid('ButMenuSeeResume').state == 'actif')
    pid('panBottomContainer').style.height = '28px';
  pid('scrParamSee').style.display = 'none';
  pid('panAffichagePrincipal').style.display = 'flex';

  // Repositionne la map (cas où viewport a changé)
  window.scrollTo(0, 0); // Revient en haut de l'écran
  setTimeout(() =>
  {
    if (map)
    {
      map.invalidateSize({ animate: false });
    }
  }, 0);
}

//-------------------------------------------------------
// Valider les modifications des paramètres
// Sauvegarde dans le localStorage et prise en compte des nouvelles valeurs
//-------------------------------------------------------
async function ButParamSeeValiderClick()
{
  // Mémorise les paramètres
  const lIDPrincipal = pid('TxtIdPrincipal').value;
  localStorage.setItem('TxtID', lIDPrincipal);
  localStorage.setItem('OlySee_NomPrincipal', pid('TxtTitreIdPrincipal').innerHTML);
  ID = lIDPrincipal;

  const lIDSecondaire1 = pid('TxtIdSecondaire1').value;
  localStorage.setItem('OlySee_IDSecondaire1', lIDSecondaire1);
  localStorage.setItem('OlySee_CocheIdSecondaire1', pid('ChkIDSecondaire1').checked?"1":"0");
  localStorage.setItem('OlySee_NomSecondaire1', pid('TxtTitreIdSecondaire1').innerHTML);

  const lIDSecondaire2 = pid('TxtIdSecondaire2').value;
  localStorage.setItem('OlySee_IDSecondaire2', lIDSecondaire2);
  localStorage.setItem('OlySee_CocheIdSecondaire2', pid('ChkIDSecondaire2').checked?"1":"0");
  localStorage.setItem('OlySee_NomSecondaire2', pid('TxtTitreIdSecondaire2').innerHTML);

  const lIDSecondaire3 = pid('TxtIdSecondaire3').value;
  localStorage.setItem('OlySee_IDSecondaire3', lIDSecondaire3);
  localStorage.setItem('OlySee_CocheIdSecondaire3', pid('ChkIDSecondaire3').checked?"1":"0");
  localStorage.setItem('OlySee_NomSecondaire3', pid('TxtTitreIdSecondaire3').innerHTML);

  const lCode = pid('TxtCodeConfidentiel').value;
  localStorage.setItem('TxtCodeConfidentiel', lCode);

  // Ferme tous les panels
  FermeTousLesPanels();

  // Ferme la fenêtre
  if (pid('ButMenuSeeResume').state == 'actif')
    pid('panBottomContainer').style.height = '28px';
  pid('scrParamSee').style.display = 'none';
  pid('panAffichagePrincipal').style.display = 'flex';

  // Repositionne la map (cas où viewport a changé)
  window.scrollTo(0, 0); // Revient en haut de l'écran
  setTimeout(() =>
  {
    if (map)
    {
      map.invalidateSize({ animate: false });
    }
  }, 0);

  // Si on doit rafraichir, en quittant le menu
  if (gDoitEtreRafraichi)
  {
    gDoitEtreRafraichi = false;

    // On relit les paramètres depuis le localStorage pour le traitement
    await LitParametresSee();
    await SeeRafraichir("all");
  }
}

//-------------------------------------------------------
// Lit les paramètres
//-------------------------------------------------------
async function LitParametresSee()
{
  let txt = "";
  const lIDPrincipal = localStorage.getItem('TxtID') ?? "";
  pid('TxtIdPrincipal').value = lIDPrincipal;
  txt = localStorage.getItem('OlySee_NomPrincipal') ?? "Non renseigné";
  // TODO pid('TxtTitreIdPrincipal').innerText = txt;
  ID = lIDPrincipal;

  const lIDSecondaire1 = localStorage.getItem('OlySee_IDSecondaire1') ?? "";
  pid('TxtIdSecondaire1').value = lIDSecondaire1;
  const lCocheIdSecondaire1 = localStorage.getItem('OlySee_CocheIdSecondaire1') ?? "0";
  pid('ChkIDSecondaire1').checked = (lCocheIdSecondaire1 == "1");
  txt = localStorage.getItem('OlySee_NomSecondaire1') ?? "Non renseigné";
  // TODO pid('TxtTitreIdSecondaire1').innerText = txt

  const lIDSecondaire2 = localStorage.getItem('OlySee_IDSecondaire2') ?? "";
  pid('TxtIdSecondaire2').value = lIDSecondaire2;
  const lCocheIdSecondaire2 = localStorage.getItem('OlySee_CocheIdSecondaire2') ?? "0";
  pid('ChkIDSecondaire2').checked = (lCocheIdSecondaire2 == "1");
  txt = localStorage.getItem('OlySee_NomSecondaire2') ?? "Non renseigné";
  // TODO pid('TxtTitreIdSecondaire2').innerText = txt;

  const lIDSecondaire3 = localStorage.getItem('OlySee_IDSecondaire3') ?? "";
  pid('TxtIdSecondaire3').value = lIDSecondaire3;
  const lCocheIdSecondaire3 = localStorage.getItem('OlySee_CocheIdSecondaire3') ?? "0";
  pid('ChkIDSecondaire3').checked = (lCocheIdSecondaire3 == "1");
  txt = localStorage.getItem('OlySee_NomSecondaire3') ?? "Non renseigné";
  // TODO pid('TxtTitreIdSecondaire3').innerText = txt;

  // Récupération ID sur ligne d'adresse qui est prioritaire
  const queryString = window.location.search;
  const lineParams = new URLSearchParams(queryString);

  // Code confidentiel
  const lCode = localStorage.getItem('TxtCodeConfidentiel') ?? "";
  pid('TxtCodeConfidentiel').value = lCode;
  VerifierCodeConfidentiel();

  // Ferme tous les panels
  FermeTousLesPanels();

  // Vérification si OlySee est lancé depuis OlyGo
  pid('PanSeeRetour').style.display = 'none';    // Par défaut
  const lGoValue = sessionStorage.getItem('go') ?? "0";
  if (lGoValue == "1")
    pid('PanSeeRetour').style.display = 'block';

  // Vérifie si on a un ID dans le sessionStorage
  const lIdValue = sessionStorage.getItem('id') ?? "";
  if (lIdValue.length > 0)
    ID = lIdValue;

  // Lecture de l'ID passé en paramètre (prioritaire car c'est le lien famille)
  if (lineParams.has("id"))
  {
    ID = lineParams.get("id");
  }

  // Décodage de la configuration
  const lRetDecode = await decodeSupabaseConfig(ID);
  if (lRetDecode.url != "")
  {
    API_URL = lRetDecode.url;
    API_KEY = lRetDecode.key;
    USER = lRetDecode.usr;
  }

  else
  {
    API_URL = "";
    API_KEY = "";
    USER = "";
    gPrenom = PRENOM_DEFAUT;
    gPositions = [];
    gNomItineraire = NOM_ITINERAIRE_DEFAUT;
    gItineraire = [];
  }
}

//-------------------------------------------------------
// Ferme tous les panels
//-------------------------------------------------------
function FermeTousLesPanels()
{
  pid('panIdPrincipal').style.display = 'none';
  pid('ButPanIdPrincipal').innerText = '+';

  pid('panIdSecondaire1').style.display = 'none';
  pid('ButPanIdSecondaire1').innerText = '+';

  pid('panIdSecondaire2').style.display = 'none';
  pid('ButPanIdSecondaire2').innerText = '+';

  pid('panIdSecondaire3').style.display = 'none';
  pid('ButPanIdSecondaire3').innerText = '+';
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
// Tester
//-------------------------------------------------------
async function ButTesterIdCommonClick(element)
{
  const but = 'ButTesterId' + element;
  const val = pid('TxtId' + element);
  const txt = pid('TxtTestId' + element);

  BoutonEtat(but, 'actif');
  txt.innerHTML = "Test en cours...";

  // Boucle unique
  let API_URL_back = API_URL;
  let API_KEY_back = API_KEY;
  let USER_back = USER;
  do
  {
    // On Récupère l'ID du champ
    const valID = val.value;
    if (valID == "")
    {
      await sleep(300);
      txt.innerHTML = "Erreur : ID vide";
      break;
    }

    // L'ID est incorrect
    const lRetDecode = await decodeSupabaseConfig(valID);
    if (lRetDecode.url == "")
    {
      await sleep(300);
      txt.innerHTML = "Erreur : ID non valide";
      break;
    }

    if (lRetDecode.admin == true)
    {
      await sleep(300);
      txt.innerHTML = "Erreur : c'est un ID Admin";
      break;
    }

    // Test de connexion
    if (IsConnected() == false)
    {
      await sleep(300);
      txt.innerHTML = "Erreur : pas de réseau";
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
      await sleep(300);
      txt.innerHTML = lRetTest;
      break;
    }

    // Lecture Prénom
    const lRetPrenom = await SupabaseReadPrenom();
    if (lRetPrenom.status != "OK")
    {
      await sleep(300);
      txt.innerHTML = lRetPrenom.status;
      break;
    }

    // Tout est OK
    const lPrenom = lRetPrenom.data[0].msg;
    await sleep(300);
    txt.innerHTML = 'OK : "Suivi de <b>' + lPrenom + '</b>"';
  } while (0);

  // Restauration
  API_URL = API_URL_back;
  API_KEY = API_KEY_back;
  USER = USER_back;

  BoutonEtat(but, 'inactif');
}

//-------------------------------------------------------
// Validation du code confidentiel
//-------------------------------------------------------
//----- Via le bouton -----
async function ButVerifierCodeConfidentielClick()
{
  BoutonEtat('ButVerifierCodeConfidentiel', 'actif');
  VerifierCodeConfidentiel();
  await sleep(500);
  BoutonEtat('ButVerifierCodeConfidentiel', 'inactif');
}

//----- Fonction directe -----
async function VerifierCodeConfidentiel()
{
  const lId = pid('TxtIdPrincipal').value;
  const lCode = pid('TxtCodeConfidentiel').value;
  const lValue = Number(lCode);
  const lRetDecode = await decodeSupabaseConfig(lId);

  pid('TxtTestCode').innerHTML = "Vérification en cours ..";

  // Boucle unique
  do
  {
    // ID mauvais
    if (lRetDecode.url == "")
    {
      pid('TxtTestCode').innerHTML = "Erreur : ID invalide";
      // TODO pid('TxtTitreIdPrincipal').innerHTML = "Non renseigné";
      pid('PanCommandesAdmin').style.display = 'none';
      break;
    }

    // Code vide
    if (lValue == "")
    {
      pid('TxtTestCode').innerHTML = "Erreur de Code";
      // TODO pid('TxtTitreIdPrincipal').innerHTML = "Non renseigné";
      pid('PanCommandesAdmin').style.display = 'none';
      break;
    }

    // Code mauvais
    if (lValue != lRetDecode.usr)
    {
      pid('TxtTestCode').innerHTML = "Erreur : mauvais Code";
      // TODO pid('TxtTitreIdPrincipal').innerHTML = "Non renseigné";
      pid('PanCommandesAdmin').style.display = 'none';
      break;
    }

    // Tout est OK
    pid('TxtTestCode').innerHTML = "OK";
    pid('PanCommandesAdmin').style.display = 'block';
  } while(0);

   BoutonEtat('ButVerifierCodeConfidentiel', 'inactif');
}

//-------------------------------------------------------
// L'un des champs a été modifié.
// Cela nécessite de rafraichir si on valide les modifications.
//-------------------------------------------------------
function ChampModifie()
{
  gDoitEtreRafraichi = true;
}

//-------------------------------------------------------
// Téléchargement des positions seules
//-------------------------------------------------------
function ButAdminTelechargerPositionsClick()
{
  if (IsConnected)
  {
    if (gPositions.length == 0)
    {
      // TODO
    }
    else
    {
      CreeGpxPositions();
    }
  }
}

//-------------------------------------------------------
// Téléchargement de l'itinéraire seul
//-------------------------------------------------------
function ButAdminTelechargerItineraireClick()
{
  if (IsConnected)
  {
    if (gItineraire.length == 0)
    {
      // TODO
    }
    else
    {
      CreeGpxItineraire(gNomItineraire);
    }
  }
}

//-------------------------------------------------------
// Téléchargement de l'itinéraire et des positions
//-------------------------------------------------------
function ButAdminTelechargerPosItiClick()
{
  if (IsConnected)
  {
  }
}

//-------------------------------------------------------
// Génère et télécharge un fichier GPX contenant toutes les positions de gPositions
// Chaque position est enregistrée comme un marqueur (WayPoint <wpt>)
//-------------------------------------------------------
function CreeGpxPositions()
{
  if (!gPositions || gPositions.length === 0) return;

  // En-tête du fichier GPX
  let gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="OlySee" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>Export Positions</name>
    <time>${new Date().toISOString()}</time>
  </metadata>`;

  // Ajout de chaque position en tant que Waypoint (<wpt>)
  gPositions.forEach((pos, index) => {
    // On utilise <wpt> pour créer des marqueurs individuels
    gpx += `
  <wpt lat="${pos.lat}" lon="${pos.lon}">
    <ele>${pos.alt || 0}</ele>
    <time>${pos.date || ''}</time>
    <name>Point ${index + 1}</name>
    <desc>${pos.msg || ''}</desc>
  </wpt>`;
  });

  // Fermeture de la balise racine
  gpx += `
</gpx>`;

  // Création du Blob et téléchargement
  const blob = new Blob([gpx], { type: 'application/gpx+xml' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  // Nom du fichier
  const lNom = gPositions[0].date;
  link.href = url;
  link.download = `positions_${lNom}.gpx`;

  // Déclenchement du téléchargement
  document.body.appendChild(link);
  link.click();

  // Nettoyage
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

//-------------------------------------------------------
// Génère et télécharge un fichier GPX contenant l'itinéraire
//-------------------------------------------------------
function CreeGpxItineraire(pNom)
{
  // En-tête du fichier GPX
  let gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="OlySee" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${pNom}</name>
    <time>${new Date().toISOString()}</time>
  </metadata>
  <trk>
    <name>${pNom}</name>
    <trkseg>`;

  // Ajout de chaque point
  gItineraire.forEach(pos => {
    gpx += `
      <trkpt lat="${pos.lat}" lon="${pos.lon}">
        <ele>${pos.alt}</ele>
        <desc>${''}</desc>
      </trkpt>`;
  });

  // Fermeture des balises
  gpx += `
    </trkseg>
  </trk>
</gpx>`;

  // Création du Blob et téléchargement
  const blob = new Blob([gpx], { type: 'application/gpx+xml' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  // Nom du fichier
  const dateExport = gItineraire[0].date;

  link.href = url;
  link.download = `itineraire_${pNom}_${dateExport}.gpx`;

  // Déclenchement du téléchargement
  document.body.appendChild(link);
  link.click();

  // Nettoyage
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
//===== NOTES ======================================================================================
/*
  setTimeout(() => { action; }, 200);
*/
