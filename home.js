//----- CODE ---------------------------------------------------------------------------------------

//----- Variables -----
let sPlateforme = "Unknown";
let iSeuilPrecision;                  // Paramètre mémorisé
let gTempsMaxLocalisation = 10;       // Paramètre mémorisé
let gNewVersion = "";
let gNetWorker = null;

//--------------------------------------------------------------------------------------------------
// Gestionnaire d'événements DOM
//--------------------------------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', async function()
{
  console.log("********** Démarrage de l'application **********");

   //----- Ecran HOME -----
  // Lit les paramètres dans le local storage
  await LitParametres();

  // Vérifie si l'ID et Code ne sont pas renseignés
  // La fenêtre peut être effacée s'il y a un téléchargement via le Service Worker
  VerifieSiVide();

  // Création nom de domaine
  getServerSee();

  // Fin de l'initialisation et affichage version
  sPlateforme = getPlatform();

  // Dans écran PARAM
  pid('TxtVersion').innerHTML = "Version actuelle de l'application : <b>2701.02a</b>";
  pid('TxtPlateforme').innerHTML= "Plateforme  : <b>" + sPlateforme + "</b>";

  // Dans écran HOME
  pid('TxtVersionActuelle').innerHTML = "Version 2701.02a";

  // Affichage de l'écran HOME
  AfficherEcranHOME();

  // Choix de OlyGo ou OlySee
  const lAppliDirecte = localStorage.getItem('AppliDirecte') ?? 'Go';
  if (lAppliDirecte == 'See')
    OuvrirOlySee();
  else
    localStorage.setItem('AppliDirecte', 'Go');

  // Gestion Upload/Download des fichiers communs (fonctions bloquantes au démarrage)
  // !! Désactivé !!
  // await GestionDatabaseEmplacements();
  // await GestionDatabaseMessages();
  // await GestionDatabaseRoute();

  //----- Pour la mise au point -----
  // pid('scrHome').style.display = 'none';
  // pid('scrTrait').style.display = 'block';
  // pid('ButOuvrirOlySee').style.display = 'block';
});

//--------------------------------------------------------------------------------------------------
// Raccourci sur les éléments du DOM
//--------------------------------------------------------------------------------------------------
function pid(id)
{
  const element = document.getElementById(id);
  if (id == null)
    console.log("ID NULL (" + id + ")");
  return element;
}

//--------------------------------------------------------------------------------------------------
// Afficher l'écran Home
//--------------------------------------------------------------------------------------------------
function AfficherEcranHOME()
{
  let lNbReq = 0;

  // Gestion du nombre de requêtes en cours
  lNbReq = CountFIFO();

  // Il y a des requêtes à envoyer (donc bouton rouge)
  if (lNbReq > 0)
  {
    pid('ButMenuReq').style.backgroundColor = '#F00';
    pid('ButMenuReq').style.color = 'white';
  }

  // Pas de requêtes à envoyer
  else
  {
    pid('ButMenuReq').style.backgroundColor = '#0F0';
    pid('ButMenuReq').style.color = 'black';
  }
  pid('ButMenuReq').innerHTML = "<b>" + lNbReq + "</b> <small>Req</small>";

  // Récupération du message sauvegardé
  const texte = localStorage.getItem('TxtMessageDraft');
  if (texte)
  {
    pid('TxtMessage').value = texte;
    console.log("Récupération du message draft");
  }

  // Remise à zéro de la pile de navigation
  ClearNavigation();

  // Affichage écran
  pid('scrHome').style.display = 'block';
}

//--------------------------------------------------------------------------------------------------
// Lecture de la plateforme
//--------------------------------------------------------------------------------------------------
function getPlatform()
{
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes("android"))
        return "Android";
    else if (ua.includes("iphone") || ua.includes("ipad") || ua.includes("ipod"))
        return "iOS";
    else if (ua.includes("windows") || ua.includes("win32") || ua.includes("win64"))
        return "Windows";
    else if (ua.includes("macintosh") || ua.includes("mac os x"))
        return "MacOS";
    else if (ua.includes("linux"))
        return "Linux";
    else
        return "Unknown";
}

//--------------------------------------------------------------------------------------------------
// L'un des boutons est appuyé
//--------------------------------------------------------------------------------------------------
function butChoixClicked(choix)
{
  const txtResult = pid('TxtTestCode').innerHTML;
  console.log("Validité Code = " + txtResult);
  if (txtResult == "OK")
  {
    switch(choix)
    {
      case "BOUTON1":
        Localisation(choix, pid('ButActiviteDebut'));
        break;
      case "BOUTON2":
        Localisation(choix, pid('ButPosition'));
        break;
      case "BOUTON3":
        Localisation(choix, pid('ButBivouac'));
        break;
      case "BOUTON4":
        Localisation(choix, pid('ButActiviteFin'));
        break;
      case "BOUTON5":
        Localisation(choix, pid('ButRepas'));
        break;
      case "MEMO":
        Localisation(choix, pid('ButMemo'));
        break;
      case "AUTOMATIQUE":
        LanceModeAuto();
        break;
    }
  }

  // Pas de le droit d'envoyer les messages
  else
  {
    AfficherAlerte("Vérifier vos<br>informations de connexion<br>dans les paramètres.", '5px solid #F00', false);
    AfficheBoutonFermer();
  }
}

//--------------------------------------------------------------------------------------------------
// Boutons du menu
//--------------------------------------------------------------------------------------------------
async function ButMenuParamClicked()
{
  await CheckAndRequestPersistance();
  PushNavigationState(ButParamAnnulerClick);
  pid('scrHome').style.display = 'none';
  AfficherEcranPARAMGo();
}

async function ButMenuMsgClicked()
{
  pid('scrHome').style.display = 'none';
  AfficherEcranTEXTE(2);
  PushNavigationState(ButTexteRetourClick);
}

function ButMenuRouteClicked()
{
  pid('scrHome').style.display = 'none';
  AfficherEcranTEXTE(1);
  PushNavigationState(ButTexteRetourClick);
}

function ButMenuMeteoClicked()
{
  pid('scrHome').style.display = 'none';
  AfficherEcranMETEO();
  PushNavigationState(ButMeteoRetourClick);
}

function ButMenuReqClicked()
{
  pid('scrHome').style.display = 'none';
  AfficherEcranREQ();
  PushNavigationState(ButReqRetourClick);
}

function ButMenuSeeClicked()
{
  OuvrirOlySee();
}

function ButMenuAideClicked()
{
  pid('scrHome').style.display = 'none';
  AfficherEcranAIDE();
  PushNavigationState(ButAideRetourClick);
}

//--------------------------------------------------------------------------------------------------
// Ouvrir OlySee
//--------------------------------------------------------------------------------------------------
async function OuvrirOlySee()
{
  const lID = await CreeIDOlySeeAdmin();

  // Stockage dans le sessionStorage
// TODO vérifier si toujours utile   sessionStorage.setItem('id', lID);
  sessionStorage.setItem('go', '1');

  const lLien = "see.html";
  window.location.href = lLien;
}

//--------------------------------------------------------------------------------------------------
// Effacement du message
//--------------------------------------------------------------------------------------------------
async function butEffaceClicked()
{
  BoutonEtat('ButEffacer', 'actif');
  pid('TxtMessage').value = "";
  localStorage.removeItem('TxtMessageDraft');
  await sleep(300);
  BoutonEtat('ButEffacer', 'inactif');
}

//--------------------------------------------------------------------------------------------------
// Connexion réseau
//--------------------------------------------------------------------------------------------------
function IsConnected()
{
  let lConnected = navigator.onLine;
//  lConnected = false;     // Mode DEBUG : simulation pas de réseau (commenter si RELEASE)
  return(lConnected);
}

//--------------------------------------------------------------------------------------------------
// Activation/Désactivation d'un bouton
//--------------------------------------------------------------------------------------------------
function BoutonEtat(bouton, etat)
{
  const but = pid(bouton);
  if (etat == 'actif')
  {
    but.style.backgroundColor = '#FC8';
    but.style.color = '#000';
    but.style.border = '3px solid #DA6';
    but.state = 'actif';
  }

  if (etat == 'inactif')
  {
    but.style.backgroundColor = '#444';
    but.style.color = '#FFF';
    but.style.border = '1px solid #444';
    but.state = 'inactif';
  }
}


//--------------------------------------------------------------------------------------------------
// Gestion du panel pour les alertes
// pFlagIcon = true ou false
//--------------------------------------------------------------------------------------------------
//----- Affiche la fenêtre d'alerte -----
function AfficherAlerte(pMessage, pBorder, pFlagIcon)
{
  pid('panStatusText').innerHTML = pMessage;
  pid('status-card').style.border = pBorder;
  pid('panStatusIcon').style.display = (pFlagIcon?'block':'none');
  pid('ButFermerStatus').style.display = 'none';                                                    // Bouton invisible par défaut
  // Affichage
  pid('panStatus').style.display = 'flex';
}

//----- Ferme la fenêtre d'alerte -----
function MasquerAlerte()
{
  pid('panStatus').style.display = 'none';
}

//----- Ferme la fenêtre d'alerte et positionne le flag -----
let gFenetreStatusClicked = false;
function ButFermerStatusClick()
{
  gFenetreStatusClicked = true;
  MasquerAlerte();
}

//----- Affiche le bouton fermer -----
function AfficheBoutonFermer()
{
  gFenetreStatusClicked = false;
  pid('ButFermerStatus').style.display = 'block';
}

//----- Attend l'appui sur le bouton fermer pour afficher l'alerte -----
async function AttendFermetureAlerte()
{
  do
  {
    await sleep(10);
  } while (!gFenetreStatusClicked);
}

//--------------------------------------------------------------------------------------------------
// Test SMS
//--------------------------------------------------------------------------------------------------
function TestSMS()
{
  initierSMS("+33612345678", "Message de test\n2e ligne.");
}
function initierSMS(numero, message)
{
    const lienSMS = "sms:" + numero + "?body=" + encodeURIComponent(message);
    window.location.href = lienSMS;
}

//--------------------------------------------------------------------------------------------------
// Memorisation du message en cours de saisie
//--------------------------------------------------------------------------------------------------
let gtimerMessageId;          // ID du timeout
function TxtMessageChange()
{
  // On annule le compte à rebours précédent à chaque nouvelle touche
  clearTimeout(gtimerMessageId);

  // On lance un nouveau compte à rebours de 500ms
  gtimerMessageId = setTimeout(() =>
  {
    const texte = pid('TxtMessage').value;
    localStorage.setItem('TxtMessageDraft', texte);
    console.log("Message sauvegardé");
  }, 200);
}



//========== MODE AUTOMATIQUE ======================================================================


let gAutoModeActive = false;
let gAutoIntervalId = null;
let gAutoStopRequest = true;
let gAutoCntMn = 0;           // Compteur de minutes
let gAutoParamMn = 10;        // Paramètre de durée entre 2 envois
let gNbEnvoi = 0;             // Nombre d'envoi en mode automatique (incrémenté dans Traitements)

//--------------------------------------------------------------------------------------------------
// Lancement du mode automatique
//--------------------------------------------------------------------------------------------------
function LanceModeAuto()
{
  pid('panModeAuto').style.display = 'flex';
  gAutoStopRequest = false;

  // Affichage du texte permanent
  pid('TxtPermanent').innerHTML = "Mode automatique";
  pid('TxtPermanent').style.display = "block";

  // Allumage de l'écran
  ModeAutoReveil();

  // Clear nombre d'envoi
  gNbEnvoi = 0;

  // 1e exécution
  ExecuterTacheAuto();

  //----- Lance le thread appelé tous les 60 secondes -----
  gAutoCntMn = 0;
  gAutoIntervalId = setInterval(() =>
  {
    // 1 mn supplémentaire
    gAutoCntMn++;

    // Affichage du texte permanent
    const lMinute = gAutoCntMn % 16;
    let lTexte = "";
    for (let i = 0; i < lMinute; i++)
    {
      lTexte += "<br>";
    }
    lTexte += "Mode automatique";
    pid('TxtPermanent').innerHTML = lTexte;

    // Le temps est écoulé, on exécute la tâche
    if (gAutoCntMn >= gAutoParamMn)
    {
      if (!gAutoStopRequest)        // Robustesse
      {
        ExecuterTacheAuto();        // Tâche exécutée automatiquement toutes x minutes
        gAutoCntMn = 0;             // Remise à zéro du compteur
      }
    }
  }, 60000);
}

//--------------------------------------------------------------------------------------------------
// Fonction exécutée lors d'un envoi automatique
//--------------------------------------------------------------------------------------------------
function ExecuterTacheAuto()
{
  console.log("Auto : Exécution à " + new Date().toLocaleTimeString('fr-FR'));
  if (1) // 0:debug,  1:release
  {
    gAutoModeActive = true;  // Sera effacé dans Traitement après envoi
    Localisation("BOUTON2", pid('ButPosition'));
  }
}

//--------------------------------------------------------------------------------------------------
// Réveil du mode automatique
//--------------------------------------------------------------------------------------------------
async function ModeAutoReveil()
{
  // Si demande d'arrêt en cours
  if (gAutoStopRequest) return;

  // Force le wakelock et le fullscreen
  await StartLockScreen();

  // Affichage du texte permanent
  pid('TxtPermanent').style.display = "none";

  console.log('Auto : Allumage écran');
  const lHeure = new Date().toLocaleTimeString('fr-FR');
  const lBatt = await getBatteryLevel();
  let lColorBatt = "";
  if (lBatt >= 40)      lColorBatt = "#0F0";
  else if (lBatt >= 20) lColorBatt = "#F80";
  else                  lColorBatt = "#F00";
  const texte = "<div style='font-size: 3em;'>" + lHeure + "</div>"
              + "<br>"
              + "<div style='font-size: 1em;'>Nombre de positions envoyées</div>"
              + "<div style='font-size: 3em; color: #0F0;'>" + gNbEnvoi + "</div>"
              + "<br>"
              + "<div style='font-size: 1em;'>Niveau de batterie</div>"
              + "<div style='font-size: 3em; color: " + lColorBatt + "'>" + lBatt + "</div>"
              + "<br>";
  pid('TxtModeAuto').innerHTML = texte;

  // Allumage de l'écran
  pid('panAutoInfo').style.display = 'block';

  // Timeout de 1 seconde avant d'éteindre l'écran
  setTimeout(() =>
  {
    if (!gAutoStopRequest)
    {
      console.log('Auto : Extinction écran');
      pid('panAutoInfo').style.display = 'none';
      pid('TxtPermanent').style.display = "block";
    }
  }, 1000);
}

//--------------------------------------------------------------------------------------------------
// Quitter le mode Auto
//--------------------------------------------------------------------------------------------------
async function ButAutoQuitterClick()
{
  console.log('Arrêt du mode automatique');
  gAutoStopRequest = true;

  // Arrêt interval en cours
  if (gAutoIntervalId)
  {
    clearTimeout(gAutoIntervalId);
    gAutoIntervalId = null;
  }

  pid('panModeAuto').style.display = 'none';
  await StopLockScreen();
}

//--------------------------------------------------------------------------------------------------
// Lecture du niveau de batterie
//--------------------------------------------------------------------------------------------------
async function getBatteryLevel()
{
  if ('getBattery' in navigator)
  {
    try
    {
      const battery = await navigator.getBattery();
      return ((battery.level * 100).toFixed(0));
    }
    catch (e)
    {
      console.error("Erreur lecture batterie", e);
      return ("?");
    }
  }
  return ("?");
}

//--------------------------------------------------------------------------------------------------
// Plein écran et Wakelock
//--------------------------------------------------------------------------------------------------
async function StartLockScreen()
{
  // Vérification directe : si déjà en plein écran, on arrête la fonction
  const isAlreadyFull = !!(document.fullscreenElement ||
                           document.webkitFullscreenElement ||
                           document.msFullscreenElement);

  if (isAlreadyFull) return;

  // Si on n'est pas en plein écran, on tente de l'activer
  let elem = document.documentElement;

  if (elem.requestFullscreen)
    elem.requestFullscreen();

  /* Safari / iOS */
  else if (elem.webkitRequestFullscreen)
    elem.webkitRequestFullscreen();

  /* IE11 */
  else if (elem.msRequestFullscreen)
    elem.msRequestFullscreen();

  // Activation du lockscreen ici
  await ActiverWakeLock();
}

//--------------------------------------------------------------------------------------------------
// Quitter le plein écran et désactiver le Wake Lock
//--------------------------------------------------------------------------------------------------
async function StopLockScreen()
{
  // Vérifier si un élément est actuellement en plein écran
  const isFull = !!(document.fullscreenElement ||
                    document.webkitFullscreenElement ||
                    document.msFullscreenElement);

  // Si on n'est pas en plein écran, on ne fait rien
  if (!isFull) return;

  let elem = document;

  if (elem.exitFullscreen)
    elem.exitFullscreen();

  /* Safari / iOS */
  else if (elem.webkitExitFullscreen)
    elem.webkitExitFullscreen();

  /* IE11 */
  else if (elem.msExitFullscreen)
    elem.msExitFullscreen();

  // Désactivation wakelock
  await DesactiverWakeLock();
}

//--------------------------------------------------------------------------------------------------
// Gestion de la mise en veille (Wake Lock)
//--------------------------------------------------------------------------------------------------
let wakeLock = null;

//------------------------------------
// Fonction pour ACTIVER le Wake Lock
//------------------------------------
async function ActiverWakeLock()
{
  try
  {
    if ('wakeLock' in navigator)
    {
      // On ne demande le lock que si on ne l'a pas déjà
      if (wakeLock === null)
      {
        wakeLock = await navigator.wakeLock.request('screen');

        // Si le système libère le lock (extinction écran),
        // on remet la variable à null pour permettre une réactivation.
        wakeLock.addEventListener('release', () =>
        {
          console.log('Wake Lock a été libéré par le système');
          wakeLock = null;
        });

        console.log('Wake Lock ON');
      }
    }
  }
  catch (err)
  {
    console.error("Erreur Wake Lock: " + err.name + " " + err.message);
    wakeLock = null;
  }
}

//------------------------------------
// Fonction pour DÉSACTIVER le Wake Lock
//------------------------------------
async function DesactiverWakeLock()
{

  if (wakeLock !== null)
  {
    try
    {
      await wakeLock.release();
      wakeLock = null;
      console.log('Wake Lock OFF');
    }
    catch (err)
    {
      console.log("Wake Unlock Error");
    }
  }
}
