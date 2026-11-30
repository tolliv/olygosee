//----- CODE ---------------------------------------------------------------------------------------

//----- Variables -----
let sPlateforme = "Unknown";
let iSeuilPrecision;                  // Paramètre mémorisé
let gTempsMaxLocalisation = 10;       // Paramètre mémorisé
let gNewVersion = "";
let gNetWorker = null;

//--------------------------------------------------------------------------------------------------
// Installation du Service Worker
//--------------------------------------------------------------------------------------------------
if ('serviceWorker' in navigator)
{
  window.addEventListener('load', () =>
  {
    navigator.serviceWorker.register('./sw.js').then((reg) =>
    {
      // Vérifie si un SW est déjà en attente au démarrage (ex: après un redémarrage)
      if (reg.waiting)
      {
        gNetWorker = reg.waiting;
        console.log("Mise à jour en attente (démarrage)");
        LitNouvelleVersion();
      }

      // Détecte si un nouveau SW est trouvé pendant que l'app tourne
      reg.addEventListener('updatefound', () =>
      {
        const newWorker = reg.installing;
        newWorker.addEventListener('statechange', () =>
        {
          console.log("Mise à jour en attente (pendant run)");
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller)
          {
            gNetWorker = newWorker;
            LitNouvelleVersion();
          }
        });
      });
    });
  });

  // Recharge la page quand le nouveau SW a pris le contrôle
  navigator.serviceWorker.addEventListener('controllerchange', () =>
  {
    console.log("Reload de l'application");
    window.location.reload();
  });
}

//--------------------------------------------------------------------------------------------------
// Lit la nouvelle version
// Seul le SW la connait pour l'instant
//--------------------------------------------------------------------------------------------------
function LitNouvelleVersion()
{
  const channel = new MessageChannel();
  channel.port1.onmessage = (event) =>
  {
    const newVersion = event.data.version;
    pid('TxtMAJ').innerHTML = "Mise à jour : <b>" + newVersion + "</b> disponible";
    pid('TxtVersionFuture').innerHTML = "&nbsp;version " + newVersion + " disponible&nbsp;";
    pid('ButInstallerMAJ').style.display = 'block';
  };

  // On envoie le message au worker en attente
  gNetWorker.postMessage({ type: 'GET_VERSION' }, [channel.port2]);
}

//--------------------------------------------------------------------------------------------------
// Gestionnaire d'événements DOM
//--------------------------------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', async function()
{
   //----- Ecran HOME -----
  // Lit les paramètres dans le local storage
  await LitParametres();

  // Fin de l'initialisation et affichage version
  sPlateforme = getPlatform();

  // Dans écran PARAM
  pid('TxtVersion').innerHTML = "Version actuelle de l'application : <b>" + VERSION + "</b>";
  pid('TxtPlateforme').innerHTML= "Plateforme  : <b>" + sPlateforme + "</b>";

  // Dans écran HOME
  pid('TxtVersionActuelle').innerHTML = "Version " + VERSION;

  console.log("Serveur OlySee: " + gServerSee);

  // Affichage de l'écran HOME
  AfficherEcranHOME();

  // Gestion Upload/Download des fichiers communs (fonctions bloquantes au démarrage) TODO
  await GestionDatabaseEmplacements();
  await GestionDatabaseMessages();
  await GestionDatabaseRoute();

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
  // Flag de Simulation de géolocalisation
  if (pid('ChkSimulation').checked)
  {
    console.log("Mode Simulation activé");
  }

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
    case "MEMO":
      Localisation(choix, pid('ButMemo'));
      break;
  }
}

//--------------------------------------------------------------------------------------------------
// Boutons du menu
//--------------------------------------------------------------------------------------------------
async function ButMenuParamClicked()
{
  await CheckAndRequestPersistance();
  pid('scrHome').style.display = 'none';
  AfficherEcranPARAM();
}

async function ButMenuMsgClicked()
{
  pid('scrHome').style.display = 'none';
  AfficherEcranTEXTE(2);
}

function ButMenuRouteClicked()
{
  pid('scrHome').style.display = 'none';
  AfficherEcranTEXTE(1);
}

function ButMenuMeteoClicked()
{
  pid('scrHome').style.display = 'none';
  AfficherEcranMETEO();
}

function ButMenuReqClicked()
{
  pid('scrHome').style.display = 'none';
  AfficherEcranREQ();
}

function ButMenuAideClicked()
{
  pid('scrHome').style.display = 'none';
  AfficherEcranAIDE();
}


//--------------------------------------------------------------------------------------------------
// Effacement du message
//--------------------------------------------------------------------------------------------------
async function butEffaceClicked()
{
  BoutonEtat('ButEffacer', 'actif');
  pid('TxtMessage').value = "";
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
function AfficherAlerte(pMessage, pBorder, pFlagIcon)
{
  pid('panStatusText').innerHTML = pMessage;
  pid('status-card').style.border = pBorder;
  pid('panStatusIcon').style.display = (pFlagIcon?'block':'none');

  // Affichage
  pid('panStatus').style.display = 'flex';
}
function MasquerAlerte()
{
  pid('panStatus').style.display = 'none';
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



