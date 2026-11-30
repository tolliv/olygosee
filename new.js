// ... dans navigator.serviceWorker.register('./sw.js').then((reg) => ...

      // 1. Un SW est déjà en attente (ex: l'utilisateur a ignoré la MAJ et rechargé)
      if (reg.waiting) {
        gNetWorker = reg.waiting;
        LitNouvelleVersion();
      }

      // 2. Détection d'un nouveau SW
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        newWorker.addEventListener('statechange', () => {
          // CONDITION CRUCIALE :
          // state === 'installed' : le worker est prêt en cache
          // navigator.serviceWorker.controller : il y a déjà un ANCIEN worker actif
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            console.log("Nouvelle version détectée (Update)");
            gNetWorker = newWorker;
            LitNouvelleVersion();
          }
          else if (newWorker.state === 'installed') {
            console.log("Première installation du Service Worker réussie.");
            // Optionnel : vous pouvez afficher un message "App prête pour l'utilisation hors-ligne"
          }
        });
      });