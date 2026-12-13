//----- Partie BOUSSOLE --------------------------------------------------------------------------
gBoussoleActive = true;

// 1. Vérifier d'abord si l'API globale existe
if (!window.DeviceOrientationEvent) {
    gBoussoleActive = false;
    Log("Erreur : Boussole non supportée");
} else {
    // 2. Cas spécifique iOS (13+) : demande de permission
    // Utilisation de l'opérateur de chaînage optionnel ou vérification de type sécurisée
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        try {
            const permissionState = await DeviceOrientationEvent.requestPermission();
            if (permissionState !== 'granted') {
                Log("Erreur : permission refusée");
                gBoussoleActive = false;
            }
        } catch (error) {
            Log("Erreur lors de la demande de permission boussole:", error);
            gBoussoleActive = false;
        }
    } else {
        // Sur Android, la permission est généralement gérée via les permissions du navigateur
        // ou n'est pas requise explicitement via cette API.
        Log("iOS requestPermission non détecté (Android ou ancien iOS)");
    }
}