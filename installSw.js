//--------------------------------------------------------------------------------------------------
// Gestion de l'installation et des mises à jour du Service Worker à la demande
//--------------------------------------------------------------------------------------------------
let gVersionDistante = "";
let gIsInstallingMAJ = false;
let gMustBeUpdated = false;

//--------------------------------------------------------------------------------------------------
// Initialisation du Service Worker au chargement de la page
//--------------------------------------------------------------------------------------------------
if ('serviceWorker' in navigator)
{
  window.addEventListener('load', async () =>
  {
    try
    {
      // Enregistre le SW initial uniquement si aucun contrôleur actif n'est présent
      if (!navigator.serviceWorker.controller)
      {
        const versionLocale = typeof VERSION !== "undefined" && VERSION ? VERSION : "init";
        console.log("Register SW initial :", versionLocale);

        await navigator.serviceWorker.register(
          './sw.js?v=' + encodeURIComponent(versionLocale),
          {
            scope: './',
            updateViaCache: 'none'
          }
        );
      }

      // Recharge automatiquement la page lorsque le nouveau SW prend le contrôle (après skipWaiting)
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () =>
      {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });
    }
    catch (err)
    {
      console.log("Erreur enregistrement initial ServiceWorker :", err);
    }
  });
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
    // Enregistre le SW avec ?v=<nouvelle_version> uniquement au clic utilisateur
    const reg = await navigator.serviceWorker.register(
      './sw.js?v=' + encodeURIComponent(gVersionDistante),
      {
        scope: './',
        updateViaCache: 'none'
      }
    );

    // S'assure que le navigateur vérifie bien les changements sur ce script
    await reg.update();

    // Attend que le nouveau SW ait fini l'étape 'install' (100 % des assets téléchargés)
    const readyWorker = await AttendreInstallationTerminee(reg);

    pid('TxtMAJ').innerHTML = "Mise à jour : <b>activation...</b>";

    // Demande explicitement au nouveau SW d'appeler self.skipWaiting()
    if (readyWorker)
    {
      readyWorker.postMessage({ type: 'SKIP_WAITING' });
    }
    else if (reg.waiting)
    {
      reg.waiting.postMessage({ type: 'SKIP_WAITING' });
    }

    // Le rechargement sera déclenché par l'événement 'controllerchange' une fois activé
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
function AttendreInstallationTerminee(reg)
{
  return new Promise((resolve, reject) =>
  {
    const timeoutId = setTimeout(() =>
    {
      reject(new Error("Délai dépassé"));
    }, 30000);

    const verifierEtatWorker = (worker) =>
    {
      if (!worker) return false;

      if (worker.state === 'installed' || worker.state === 'waiting' || worker.state === 'activated')
      {
        clearTimeout(timeoutId);
        resolve(worker);
        return true;
      }

      if (worker.state === 'redundant')
      {
        clearTimeout(timeoutId);
        reject(new Error("Fichiers incomplets ou version invalide"));
        return true;
      }

      return false;
    };

    // Cas 1 : un worker est déjà en attente ou en cours d'installation
    const candidate = reg.installing || reg.waiting;
    if (candidate && verifierEtatWorker(candidate))
    {
      return;
    }

    if (candidate)
    {
      const onStateChange = () =>
      {
        if (verifierEtatWorker(candidate))
        {
          candidate.removeEventListener('statechange', onStateChange);
        }
      };
      candidate.addEventListener('statechange', onStateChange);
      return;
    }

    // Cas 2 : 'updatefound' se déclenche juste après reg.update()
    const onUpdateFound = () =>
    {
      reg.removeEventListener('updatefound', onUpdateFound);
      const newWorker = reg.installing;
      if (!newWorker)
      {
        clearTimeout(timeoutId);
        reject(new Error("Worker introuvable"));
        return;
      }

      if (verifierEtatWorker(newWorker)) return;

      const onStateChange = () =>
      {
        if (verifierEtatWorker(newWorker))
        {
          newWorker.removeEventListener('statechange', onStateChange);
        }
      };
      newWorker.addEventListener('statechange', onStateChange);
    };

    reg.addEventListener('updatefound', onUpdateFound);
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