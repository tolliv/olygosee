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
  'imgCartes.png',
  'imgEditer.png',
  'imgEmplacements.png',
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
  'paramSee.css',
  'paramGo.js',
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
      if (!hasAppCache && typeof VERSION !== "undefined" && VERSION)
      {
        console.log("Initialisation manuelle du cache pour la version :", VERSION);
        await TelechargerEtVerifierCache(VERSION, ASSETS);
      }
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
  const lRet = await LireHistoryVersionDistante();
  console.log("Version actuelle/distante : " + VERSION + "/" + lRet.version);

  if ((lRet.version != "") && (lRet.version != VERSION))
  {
    gMustBeUpdated = true;
    gVersionDistante = lRet.version;
    pid('TxtMAJ').innerHTML = "Mise à jour : <b>" + lRet.version + "</b> disponible";
    pid('TxtVersionFuture').innerHTML = "&nbsp;version " + lRet.version + " disponible&nbsp;";
    pid('ButInstallerMAJ').style.display = 'block';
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
    pid('TxtMAJ').innerHTML = "Mise à jour : <b>hors réseau !</b>";
    return;
  }

  if (!gVersionDistante)
  {
    pid('TxtMAJ').innerHTML = "Mise à jour : <b>version inconnue</b>";
    return;
  }

  gIsInstallingMAJ = true;
  BoutonEtat('ButInstallerMAJ', 'actif');
  pid('TxtMAJ').innerHTML = "Mise à jour : <b>téléchargement...</b>";

  try
  {
    // Téléchargement et vérification manuelle de tous les fichiers dans le nouveau cache
    await TelechargerEtVerifierCache(gVersionDistante, ASSETS);

    await sleep(1000);
    pid('TxtMAJ').innerHTML = "Mise à jour : <b>redémarrage...</b>";
    await sleep(1000);
    window.location.replace('go.html');
  }
  catch (err)
  {
    console.log("Échec de l'installation de la mise à jour :", err);
    gIsInstallingMAJ = false;
    BoutonEtat('ButInstallerMAJ', 'inactif');
    pid('TxtMAJ').innerHTML = "Mise à jour : <b>échec (" + (err.message || "réseau") + ")</b>";
  }
}

//--------------------------------------------------------------------------------------------------
// Télécharge, vérifie 100 % des fichiers en cache et nettoie les anciens caches applicatifs
//--------------------------------------------------------------------------------------------------
async function TelechargerEtVerifierCache(versionCible, assets)
{
  const nomCache = APP_CACHE_PREFIX + versionCible;
  await caches.delete(nomCache);
  const cache = await caches.open(nomCache);
  let lErreur = false;
  let nbTelecharges = 0;
  const total = assets.length;

  for (const asset of assets)
  {
    try
    {
      const sep = asset.includes('?') ? '&' : '?';
      const urlDistante = `${asset}${sep}maj=${encodeURIComponent(versionCible)}&t=${Date.now()}`;

      const req = new Request(urlDistante, {
        cache: 'no-store',
        headers: { 'X-OlyGo-MAJ': '1' }
      });

      const resp = await fetch(req);

      if (!resp || !resp.ok)
      {
        pid('TxtMAJ').innerHTML = "Mise à jour : <b>" + asset + " inexistant</b>";
        console.log("Erreur téléchargement sur :", asset);
        lErreur = true;
        continue;
      }

      // On stocke sous la clé "asset" (URL propre sans paramètres de téléchargement)
      await cache.put(asset, resp);

      // Mise à jour de l'avancement
      nbTelecharges++;
      pid('TxtMAJ').innerHTML = "Mise à jour : <b>" + (100 * nbTelecharges/total).toFixed(0) + "%</b>";
    }
    catch (e)
    {
      pid('TxtMAJ').innerHTML = "Mise à jour : <b>échec " + asset + "</b>";
      console.log("Exception téléchargement sur :", asset, e);
      lErreur = true;
    }
  }

  const cachedKeys = await cache.keys();
  if (lErreur || cachedKeys.length !== assets.length)
  {
    console.log("Échec mise en cache, suppression du cache partiel :", nomCache);
    await caches.delete(nomCache);
    throw new Error("Fichiers incomplets (" + cachedKeys.length + "/" + assets.length + ")");
  }

  // Chargement terminé
  pid('TxtMAJ').innerHTML = "Mise à jour : <b>100%</b>";

  const allCaches = await caches.keys();
  for (const existingName of allCaches)
  {
    if (existingName.startsWith(APP_CACHE_PREFIX) && existingName !== nomCache)
    {
      console.log("Suppression ancien cache :", existingName);
      await caches.delete(existingName);
    }
  }

  console.log("Cache prêt et vérifié :", nomCache);
}
