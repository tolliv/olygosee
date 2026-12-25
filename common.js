/* Déclarations communes à OlyGo et OlySee pour les fonctions */

//========== GESTION PILE NAVIGATION ===============================================================

const navigationStack = [];           // Pile LIFO pour stocker le retour en arrière

  // Écouteur unique pour le retour arrière
  window.addEventListener('popstate', function(event)
  {
    if (navigationStack.length > 0)
    {
      // On récupère la dernière fonction ajoutée et on l'exécute
      const closeFunc = navigationStack.pop();
      if (typeof closeFunc === 'function')
        closeFunc(true);          // true indique que cela vient du bouton retour
    }
  });

//--------------------------------------------------------------------------------------------------
// Enregistre une action dans la pile et dans l'historique du navigateur
//--------------------------------------------------------------------------------------------------
function PushNavigationState(closeFunction)
{
  navigationStack.push(closeFunction);
  history.pushState({ stackDepth: navigationStack.length }, null, "");
  // console.log("PushNavigation: " + closeFunction.name + ", pile: " + navigationStack.length);
}

//--------------------------------------------------------------------------------------------------
// Gestion de la pile de retour arrière
// Appeler PopNavigationState()     pour les boutons de validation (sans action)
// Appeler PopNavigationState(true) pour les boutons d'annulation
//--------------------------------------------------------------------------------------------------
function PopNavigationState(isFromPopState = false)
{
  if (!isFromPopState)
    history.back();

  // console.log("PopNavigation: " + isFromPopState + ", pile: " + navigationStack.length);
}

//--------------------------------------------------------------------------------------------------
// Vide la pile de navigation et réinitialise l'historique du navigateur
//--------------------------------------------------------------------------------------------------
function ClearNavigation()
{
  // On vide la pile JS immédiatement
  navigationStack.length = 0;

  //  On remplace l'entrée actuelle par l'état racine (Home)
  history.replaceState({ stackDepth: 0 }, null, window.location.pathname);

  // console.log("ClearNavigation" + ", pile: " + navigationStack.length);
}
