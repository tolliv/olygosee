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
  pid('txtVersion').innerHTML = "Version : <b>2612.27e</b>";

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
async function ButParamSeeAnnulerClick(isFromPopState = false)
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
  PopNavigationState(isFromPopState);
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

  PopNavigationState(false);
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
  const lGoValue = sessionStorage.getItem('go') ?? "0";
  if (lGoValue == "1")
  {
    pid('PanSeeRetour').style.display = 'block';
    pid('ButMenuSeeZoom').style.display = 'block';
    pid('ButMenuSeeParcourir').style.display = 'block';
  }

  // Juste une consultation
  else
  {
    pid('PanSeeRetour').style.display = 'none';
    pid('ButMenuSeeZoom').style.display = 'none';
    pid('ButMenuSeeParcourir').style.display = 'none';
  }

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
  await sleep(300);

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
      txt.innerHTML = "Erreur : ID vide";
      break;
    }

    // L'ID est incorrect
    const lRetDecode = await decodeSupabaseConfig(valID);
    if (lRetDecode.url == "")
    {
      txt.innerHTML = "Erreur : ID non valide";
      break;
    }

    if (lRetDecode.admin == true)
    {
      txt.innerHTML = "Erreur : c'est un ID Admin";
      break;
    }

    // Test de connexion
    if (IsConnected() == false)
    {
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
      txt.innerHTML = lRetTest;
      break;
    }

    // Lecture Prénom
    const lRetPrenom = await SupabaseReadPrenom();
    if (lRetPrenom.status != "OK")
    {
      txt.innerHTML = lRetPrenom.status;
      break;
    }

    // Lecture prénom OK mais prénom vide
    if (lRetPrenom.length == 0)
    {
      txt.innerHTML = 'OK : "Suivi de <b>non renseigné</b>"';
      break;
    }

    // Tout est OK
    const lPrenom = lRetPrenom.data[0].msg;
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
      pid('PanCommandesAdmin').style.display = 'none';
      break;
    }

    // Code vide
    if (lValue == "")
    {
      pid('TxtTestCode').innerHTML = "Erreur de Code";
      pid('PanCommandesAdmin').style.display = 'none';
      break;
    }

    // Code mauvais
    if (lValue != lRetDecode.usr)
    {
      pid('TxtTestCode').innerHTML = "Erreur : mauvais Code";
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
async function ButAdminTelechargerPositionsClick()
{
  if (IsConnected)
  {
    if (gPositions.length == 0)
      pid('TxtTestTelechargerPositions').innerHTML = "Aucune position";
    else
    {
      BoutonEtat('ButAdminTelechargerPositions', 'actif');
      pid('TxtTestTelechargerPositions').innerHTML = "En cours ..";
      CreeGpxPosIti(1);
      await sleep(300);
      BoutonEtat('ButAdminTelechargerPositions', 'inactif');
      pid('TxtTestTelechargerPositions').innerHTML = "OK";
    }
  }
}

//-------------------------------------------------------
// Téléchargement de l'itinéraire seul
//-------------------------------------------------------
async function ButAdminTelechargerItineraireClick()
{
  if (IsConnected)
  {
    if (gItineraire.length == 0)
      pid('TxtTestTelechargerItineraire').innerHTML = "Aucun itinéraire";
    else
    {
      BoutonEtat('ButAdminTelechargerItineraire', 'actif');
      pid('TxtTestTelechargerItineraire').innerHTML = "En cours ..";
      CreeGpxPosIti(2);
      await sleep(300);
      BoutonEtat('ButAdminTelechargerItineraire', 'inactif');
      pid('TxtTestTelechargerItineraire').innerHTML = "OK";
    }
  }
}

//-------------------------------------------------------
// Téléchargement de l'itinéraire et des positions
//-------------------------------------------------------
async function ButAdminTelechargerPosItiClick()
{
  if (IsConnected)
  {
    if (gPositions.length == 0)
      pid('TxtTestTelechargerPosIti').innerHTML = "Aucune position";
    else if (gItineraire.length == 0)
      pid('TxtTestTelechargerPosIti').innerHTML = "Aucun itinéraire";
    else
    {
      BoutonEtat('ButAdminTelechargerPosIti', 'actif');
      pid('TxtTestTelechargerPosIti').innerHTML = "En cours ..";
      CreeGpxPosIti(3);
      await sleep(300);
      BoutonEtat('ButAdminTelechargerPosIti', 'inactif');
      pid('TxtTestTelechargerPosIti').innerHTML = "OK";
    }
  }
}

//-------------------------------------------------------
// Convertit date OlyGo (AAMMJJHHMMSS) en date universelle ISO (GPX)
// Exemple : 261219142355 -> 2026-12-19T14:23:55Z
//-------------------------------------------------------
function ConvertitDateUniverselle(pDate)
{
  const lDate = pDate.toString();
  if (!lDate || lDate.length < 12)
    return ("");

  // Extraction des segments (format AAMMJJHHMMSS)
  const annee = "20" + lDate.substring(0, 2);
  const mois = lDate.substring(2, 4);
  const jour = lDate.substring(4, 6);
  const heure = lDate.substring(6, 8);
  const minute = lDate.substring(8, 10);
  const seconde = lDate.substring(10, 12);

  // Création de l'objet date (en supposant que la chaîne est en UTC/GMT)
  // Note : les mois commencent à 0 en JS (Janvier = 0)
  const dateObj = new Date(Date.UTC(annee, parseInt(mois) - 1, jour, heure, minute, seconde));
  return (dateObj.toISOString());
}

//-------------------------------------------------------
// Génère et télécharge un fichier GPX.
// pMode - 1: Positions uniquement, 2: Itinéraire uniquement, 3: Les deux.
//-------------------------------------------------------
function CreeGpxPosIti(pMode)
{
  const dateExport = DateSupabase();
  const isoDate = new Date().toISOString();
  let nomFichier;
  if (pMode === 1) nomFichier = "Export_Positions_"  + dateExport;
  if (pMode === 2) nomFichier = "Export_Itineraire_" + dateExport;
  if (pMode === 3) nomFichier = "Export_Complet_"    + dateExport;

  // 1. En-tête du fichier GPX
  let gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="OlySee" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>Export OlySee</name>
    <time>${isoDate}</time>
  </metadata>`;

  // 2. Ajout des Positions (Waypoints <wpt>) - Modes 1 et 3
  if ((pMode === 1 || pMode === 3) && gPositions.length > 0)
  {
    gPositions.forEach((pos) =>
    {
      const dateUniverselle = ConvertitDateUniverselle(pos.date);
      const datePartial = FormaterDateRelative(pos.date);
      const datePartialStr = datePartial.j + " à " + datePartial.h;

      // Mapping des types et symboles
      const types = { 1: "Début", 2: "Position", 3: "Bivouac", 4: "Fin", 5: "Repas" };
      const symbols = { 1: "depart", 2: "person", 3: "camping", 4: "arrivee", 5: "restaurant" };

      const typePoi = types[pos.poi] || "X";
      const symbPoi = symbols[pos.poi] || "Waypoint";

      // Type qui sera affiché dans <desc>
      let msg = "";
      msg += "Type: " + typePoi + "<br>";
      msg += "Lat,Lon: " + pos.lat + "," + pos.lon + "<br>";
      msg += "Alt: " + pos.alt + "m<br>";
      msg += "Précision: " + pos.prec + "m<br>";
      if (pos.msg !== undefined && pos.msg !== null && pos.msg !== "")
        msg += "Message: " + pos.msg;

      // Remplacement des <br> par des \n
      const messageNettoye = msg.replace(/<br\s*\/?>/gi, '\n');

      // On utilise <wpt> pour créer des marqueurs individuels
      gpx += `
  <wpt lat="${pos.lat}" lon="${pos.lon}">
    <ele>${pos.alt || 0}</ele>
    <time>${dateUniverselle}</time>
    <name>${datePartialStr}</name>
    <type>${symbPoi}</type>
    <desc>${messageNettoye}</desc>
  </wpt>`;
    });
  }

  // 3. Ajout de l'Itinéraire (Track <trk>) - Modes 2 et 3
  if ((pMode === 2 || pMode === 3) && gItineraire.length > 0) {
    const lNom = gNomItineraire || "Sans nom";

    gpx += `
  <trk>
    <name>${lNom}</name>
    <trkseg>`;

    gItineraire.forEach(pos =>
    {
      gpx += `
      <trkpt lat="${pos.lat}" lon="${pos.lon}">
        <ele>${pos.alt || 0}</ele>
      </trkpt>`;
    });

    gpx += `
    </trkseg>
  </trk>`;
  }

  // 4. Fermeture et Téléchargement
  gpx += `
</gpx>`;

  const blob = new Blob([gpx], { type: 'application/gpx+xml' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${nomFichier}.gpx`;

  if (1) // 0:debug , 1:release
  {
    // Déclenchement du téléchargement
    document.body.appendChild(link);
    link.click();

    // Nettoyage
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
  else
  {
    console.log("Nom : " + link.download);
    console.log(gpx);
  }
}

//===== NOTES ======================================================================================
/*
  setTimeout(() => { action; }, 200);
*/
