//--------------------------------------------------------------------------------------------------
// Gestion de l'installation et des mises à jour du Service Worker à la demande
//--------------------------------------------------------------------------------------------------
let gVersionDistante = null;

//--------------------------------------------------------------------------------------------------
// Initialisation au chargement de la page
//--------------------------------------------------------------------------------------------------
if ('serviceWorker' in navigator)
{
  window.addEventListener('load', async () =>
  {
    try
    {
      // 1. Si aucun SW ne contrôle encore la page (première installation), on enregistre la version courante
      if (!navigator.serviceWorker.controller)
      {
        const versionLocale = typeof VersionApp !== 'undefined' ? VersionApp : 'init';
        await navigator.serviceWorker.register(`./sw.js?v=${encodeURIComponent(versionLocale)}`, {
          scope: './',
          updateViaCache: 'none'
        });
      }
    }
    catch (err)
    {
      console.log("Erreur enregistrement initial ServiceWorker :", err);
    }
  });
}

//--------------------------------------------------------------------------------------------------
// Vérifie via la BDD si une version plus récente existe
//--------------------------------------------------------------------------------------------------
let gMustBeUpdated = false;
async function VerifierVersionSupabase()
{
  // Vérification du numéro sur le serveur
  let versionServeur;

  // DEBUG TODO
  if (pid('ChkSimulation').checked)
  {
    versionServeur = pid('TxtCoordonnees').value;
    gMustBeUpdated = true;
  }
  // DEBUG TODO

  if (gMustBeUpdated)
  {
    gVersionDistante = versionServeur;
    pid('TxtMAJ').innerHTML = "Mise à jour : <b>" + versionServeur + "</b> disponible";
    pid('TxtVersionFuture').innerHTML = "&nbsp;version " + versionServeur + " disponible&nbsp;";
    pid('ButInstallerMAJ').style.display = 'block';
  }
}

//--------------------------------------------------------------------------------------------------
// Installer la mise à jour de l'application (uniquement sur clic utilisateur)
//--------------------------------------------------------------------------------------------------
let gIsInstallingMAJ = false;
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
    // Enregistre le SW avec le paramètre ?v=<nouvelle_version> pour forcer une nouvelle instance
    const reg = await navigator.serviceWorker.register(
      `./sw.js?v=${encodeURIComponent(gVersionDistante)}`,
      { scope: './', updateViaCache: 'none' }
    );

    const newWorker = reg.installing || reg.waiting;
    if (!newWorker)
    {
      throw new Error("Aucun nouveau Service Worker détecté.");
    }

    // Attend que l'installation complète (téléchargement + vérification de 100 % des ASSETS) réussisse
    await AttendreInstallationComplete(newWorker);

    // À ce stade, tous les fichiers sont vérifiés dans le nouveau cache et le SW est passé en 'activated'
    pid('TxtMAJ').innerHTML = "Mise à jour : <b>redémarrage...</b>";
    window.location.reload();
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
// Attend la fin de l'installation et de l'activation du nouveau Service Worker
//--------------------------------------------------------------------------------------------------
function AttendreInstallationComplete(worker)
{
  return new Promise((resolve, reject) =>
  {
    const timeoutId = setTimeout(() =>
    {
      reject(new Error("Délai dépassé"));
    }, 30000); // 30 secondes max pour télécharger les assets

    const onStateChange = () =>
    {
      if (worker.state === 'activated')
      {
        clearTimeout(timeoutId);
        worker.removeEventListener('statechange', onStateChange);
        resolve();
      }
      else if (worker.state === 'redundant')
      {
        // Se produit si install() a rejeté (ex: un fichier en échec ou mauvais numéro de version)
        clearTimeout(timeoutId);
        worker.removeEventListener('statechange', onStateChange);
        reject(new Error("Fichiers incomplets ou version invalide"));
      }
    };

    if (worker.state === 'activated')
    {
      clearTimeout(timeoutId);
      resolve();
      return;
    }

    worker.addEventListener('statechange', onStateChange);
  });
}
