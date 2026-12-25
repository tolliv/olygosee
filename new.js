/**
 * Vide la pile de navigation et réinitialise l'historique du navigateur
 * à son état initial (l'écran d'accueil).
 */
function ClearNavigation() {
    if (navigationStack.length > 0) {
        const stepsToBack = navigationStack.length;

        // 1. On vide d'abord la pile JavaScript
        // pour que l'événement popstate ne déclenche rien
        navigationStack.length = 0;

        // 2. On demande au navigateur de remonter n étapes dans le passé
        history.go(-stepsToBack);
    }
}