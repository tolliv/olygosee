//--------------------------------------------------------------------------------------------------
// Installation du Service Worker
//--------------------------------------------------------------------------------------------------
if ('serviceWorker' in navigator)
{
  window.addEventListener('load', () =>
  {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) =>
    {
      // Force une vérification côté réseau au chargement
      reg.update().catch(() => {});

      if (reg.waiting)
      {
        gNetWorker = reg.waiting;
        LitNouvelleVersion();
        console.log("Nouveau ServiceWorker installé");
      }

      reg.addEventListener('updatefound', () =>
      {
        const newWorker = reg.installing;
        if (!newWorker) return;

        newWorker.addEventListener('statechange', () =>
        {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller)
          {
            gNetWorker = newWorker;
            LitNouvelleVersion();
            console.log("Nouveau ServiceWorker installé");
          }
        });
      });
    }).catch((err) =>
    {
      console.error("Erreur enregistrement ServiceWorker :", err);
    });
  });

  let isReloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () =>
  {
    if (isReloading) return;
    isReloading = true;
    console.log("Reload de l'application");
    window.location.reload();
  });
}

//--------------------------------------------------------------------------------------------------
// Lit et affiche a nouvelle version
// Seul le ServiceWorker la connait
//--------------------------------------------------------------------------------------------------
function LitNouvelleVersion()
{
  const channel = new MessageChannel();
  channel.port1.onmessage = (event) =>
  {
    const newVersion = event.data.version;
    pid('TxtMAJ').innerHTML = "Mise à jour : <b>" + newVersion + "</b> disponible";
    pid('TxtVersionFuture').innerHTML = "&nbsp;version " + newVersion + " disponible&nbsp;";
    pid('ButInstallerMAJ').style.display = 'block';        // Affichage du bouton
  };

  // Demande de la version au ServiceWorker
  gNetWorker.postMessage({ type: 'GET_VERSION' }, [channel.port2]);
}
