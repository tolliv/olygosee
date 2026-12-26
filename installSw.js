//--------------------------------------------------------------------------------------------------
// Gestion de l'installation et des mises à jour du cache applicatif à la demande
//--------------------------------------------------------------------------------------------------
let gVersionDistante = "";
let gIsInstallingMAJ = false;
let gMustBeUpdated = false;

const APP_CACHE_PREFIX = "OlyGoApp";
const ASSETS = [
  'adrServerSee.js',
  'aide.css',
  'aide.js',
  'apple-touch-icon.png',
  'common.css',
  'common.js',
  'driverSupabaseGo.js',
  'driverSupabaseSee.js',
  'edit.css',
  'edit.js',
  'emplacements.css',
  'emplacements.js',
  'favicon.ico',
  'favicon-16x16.png',
  'favicon-32x32.png',
  'geolocalisation.js',
  'go.html',
  'home.css',
  'home.js',
  'icon-192.png',
  'icon-512.png',
  'imgAGrand.png',
  'imgAide.png',
  'imgAnnuler.png',
  'imgAPetit.png',
  'imgBas.png',
  'imgBivouac.png',
  'imgButSee.png',
  'imgCartes.png',
  'imgEditer.png',
  'imgEmplacements.png',
  'imgExporter.png',
  'imgGauche.png',
  'imgHaut.png',
  'imgMeteo.png',
  'imgMsg.png',
  'imgNewGPSBulletin.png',
  'imgParam.png',
  'imgPartager.png',
  'imgRafraichir.png',
  'imgRequetes.png',
  'imgRoute.png',
  'imgValider.png',
  'installSw.js',
  'main.css',
  'main.js',
  'map.css',
  'map.js',
  'manifest.json',
  'meteo.css',
  'meteo.js',
  'paramGo.css',
  'paramGo.js',
  'paramSee.css',
  'paramSee.js',
  'requetes.css',
  'requetes.js',
  'see.html',
  'texte.css',
  'texte.js',
  'traitements.css',
  'traitements.js',
  'version.js',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
];

//--------------------------------------------------------------------------------------------------
// Initialisation du Service Worker au chargement de la page
//--------------------------------------------------------------------------------------------------
if ('serviceWorker' in navigator)
{
  window.addEventListener('load', async () =>
  {
    try
    {
      // Enregistre un SW unique et stable (sans paramètre ?v= changeant)
      await navigator.serviceWorker.register('./sw.js',
      {
        scope: './',
        updateViaCache: 'none'
      });

      // Si aucun cache applicatif n'existe encore (premier lancement), on met en cache la version courante
      const cacheNames = await caches.keys();
      const hasAppCache = cacheNames.some((name) => name.startsWith(APP_CACHE_PREFIX));
      const VERSION = "2612.26g";
      if (!hasAppCache && typeof VERSION !== "undefined" && VERSION)
      {
        console.log("Première installation pour la version : 2612.26g");
        await TelechargerEtVerifierCache(VERSION, ASSETS);
      }

      // Vérifie si nouvelle version sur le réseau
      await VerifierMiseAJour();
    }
    catch (err)
    {
      console.log("Erreur initialisation ServiceWorker / cache :", err);
    }
  });
}

//--------------------------------------------------------------------------------------------------
// Vérifie si une mise à jour est disponible
//--------------------------------------------------------------------------------------------------
async function VerifierMiseAJour()
{
  if (IsConnected())
  {
    const lRet = await LireHistoryVersionDistante();
    console.log("Version actuelle = 2612.26g , version distante = " + lRet.version);

    if ((lRet.version != "") && (lRet.version != "2612.26g"))
    {
      gMustBeUpdated = true;
      gVersionDistante = lRet.version;
      pid('TxtMAJ').innerHTML = lRet.version;
      pid('TxtVersionFuture').innerHTML = "&nbsp;version " + lRet.version + " disponible&nbsp;";

      // Affichage du panneau d'installation dans ParamGo
      pid('TxtPasMAJ').style.display = 'none';
      pid('panInstallation').style.display = 'block';
    }
  }
  else
  {
    console.log("Version actuelle / distante : 2612.26g / (hors réseau)");
  }
}

//--------------------------------------------------------------------------------------------------
// Lire la version du fichier historyVersion.txt sur le serveur uniquement
//--------------------------------------------------------------------------------------------------
async function LireHistoryVersionDistante()
{
  const url = "./historyVersion.txt?t=" + DateSupabase();
  const resp = await fetch(url, { cache: 'no-store' });
  let versionDistante = "";
  let historiqueDistante = "";

  do
  {
    if (!resp || !resp.ok)
    {
      console.log("Erreur sur historyVersion.txt");
      break;
    }

    const texte = await resp.text();
    const lignes = texte
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !l.startsWith('#'));

    if (lignes.length === 0)
    {
      console.log("historyVersion.txt vide");
      break;
    }

    versionDistante = lignes[0];
    historiqueDistante = lignes.slice(1).join('\n');
  } while (0);

  return { version: versionDistante, historique: historiqueDistante };
}

//--------------------------------------------------------------------------------------------------
// Installer la mise à jour de l'application (uniquement sur clic utilisateur)
//--------------------------------------------------------------------------------------------------
async function InstallationMAJ()
{
  if (gIsInstallingMAJ) return;

  if (!navigator.onLine)
  {
    pid('TxtResultatInstallerMAJ').innerHTML = "Erreur, hors réseau";
    return;
  }

  if (!gVersionDistante)
  {
    pid('TxtResultatInstallerMAJ').innerHTML = "Erreur de version";
    return;
  }

  gIsInstallingMAJ = true;
  BoutonEtat('ButInstallerMAJ', 'actif');
  pid('TxtResultatInstallerMAJ').innerHTML = "Installation en cours ..";

  try
  {
    // Téléchargement et vérification manuelle de tous les fichiers dans le nouveau cache
    await TelechargerEtVerifierCache(gVersionDistante, ASSETS);

    // Attente fermeture de la fenêtre d'alerte
    gFenetreStatusClicked = false;
    do
    {
      await sleep(100);
      if (gFenetreStatusClicked)
        break;
    } while (1);
    pid('TxtResultatInstallerMAJ').innerHTML = "Redémarrage en cours...";
    await sleep(1000);
    window.location.reload();
  }
  catch (err)
  {
    console.log("Échec de l'installation de la mise à jour :", err);
    gIsInstallingMAJ = false;
    BoutonEtat('ButInstallerMAJ', 'inactif');
    pid('TxtResultatInstallerMAJ').innerHTML = "Erreur : échec (" + (err.message || "réseau") + ")";
  }
}

//--------------------------------------------------------------------------------------------------
// Ajoute un 's' ou non à un texte
//--------------------------------------------------------------------------------------------------
function SiPlusieurs(nombre, texte)
{
  let textefinal = texte;
  if (nombre > 1)
    textefinal += "s";
  return (textefinal);
}

//--------------------------------------------------------------------------------------------------
// Télécharge, vérifie 100 % des fichiers en cache et nettoie les anciens caches applicatifs
//--------------------------------------------------------------------------------------------------
async function TelechargerEtVerifierCache(versionCible, assets)
{
  const nomCache = APP_CACHE_PREFIX + versionCible;
  await caches.delete(nomCache);
  const cache = await caches.open(nomCache);
  let lFichiersIntrouvables = "";
  let lNbFichiersIntrouvables = 0;
  let lErreur = false;
  let lNumAsset = 0;
  const lNbTotal = assets.length;

  // Boite d'information
  const lChaine = "<b>Installation des fichiers</b><br>";
  AfficherAlerte(lChaine + "en cours ..", '5px solid #F80', true);

  for (const asset of assets)
  {
    try
    {
      const sep = asset.includes('?') ? '&' : '?';
      const urlDistante = `${asset}${sep}maj=${encodeURIComponent(versionCible)}&t=${Date.now()}`;

      const req = new Request(urlDistante,
      {
        cache: 'no-store',
        headers: { 'X-OlyGo-MAJ': '1' }
      });

      // Récupération du fichier sur le réseau
      const resp = await fetch(req);
      if (!resp || !resp.ok)
      {
        console.log("Erreur téléchargement sur : ", asset);
        lFichiersIntrouvables += asset + " (introuvable)<br>";
        lNbFichiersIntrouvables++;
        lErreur = true;
        lNumAsset++;
        continue;
      }

      lNumAsset++;

      // Mise en cache. Si erreur, passe dans le catch
      await cache.put(asset, resp);

      // Mise à jour de l'avancement
      let lTexte = lChaine;
      lTexte += (100 * lNumAsset/lNbTotal).toFixed(0) + "%";
      AfficherAlerte(lTexte, '5px solid #F80', true);
      await sleep(10);
    }
    catch (e)
    {
      lFichiersIntrouvables += asset + "(exception)<br>";
      lNbFichiersIntrouvables++;
      lErreur = true;
      console.log("Exception téléchargement sur :", asset, e);
    }
  }

  //----- Fin de la boucle de téléchargement -----

  // Boucle unique d'erreur
  do
  {
    // Si erreur fichier(s) introuvable()
    if (lErreur)
    {
      console.log("Echec téléchargement");
      await caches.delete(nomCache);
      let lTexte = lChaine;
      lTexte += "<b>" + lNbFichiersIntrouvables + "</b>" + SiPlusieurs(lNbFichiersIntrouvables, " fichier") + " en erreur :<br>" + lFichiersIntrouvables;
      AfficherAlerte(lTexte, '5px solid #F00', false);
      pid('ButInstallerMAJ').innerHTML = "Erreur";
      AfficheBoutonFermer();
      break;
    }

    // Vérification du cache
    const cachedKeys = await cache.keys();
    const cachedKeysLength = cachedKeys.length;
    const assetsLength = assets.length;
    if (cachedKeysLength !== assetsLength)
    {
      console.log("Echec mise en cache");
      await caches.delete(nomCache);
      let lTexte = lChaine;
      lTexte += "<br>Seulement <b>" + cachedKeysLength+ "</b>" + SiPlusieurs(cachedKeysLength, " fichier");
      lTexte += "<br>" + SiPlusieurs(cachedKeysLength, " mémorisé") + " sur <b>" + assetsLength + "</b>";
      AfficherAlerte(lTexte, '5px solid #F00', false);
      pid('ButInstallerMAJ').innerHTML = "Erreur";
      AfficheBoutonFermer();
      break;
    }

    // Suppression des anciens caches
    const allCaches = await caches.keys();
    for (const existingName of allCaches)
    {
      if (existingName.startsWith(APP_CACHE_PREFIX) && existingName !== nomCache)
      {
        console.log("Suppression ancien cache :", existingName);
        await caches.delete(existingName);
      }
    }

    // Tous s'est bien passé
    AfficherAlerte(lChaine + "Terminée avec succès", '5px solid #0F0', false);
    pid('ButInstallerMAJ').innerHTML = "OK";
    console.log("Téléchargement terminé avec succès");
    AfficheBoutonFermer();
    await AttendFermetureAlerte();
    window.location.reload();
  } while(0);
}
