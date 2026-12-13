//--------------------------------------------------------------------------------------------------
// Ajoute une ligne dans le log
//--------------------------------------------------------------------------------------------------
function Log(texte)
{
  console.log(texte);
  const logPanel = pid('PanLog');

  if (logPanel)
  {
    let message = texte;

    // Vérifie si le texte commence par "ERREUR" (insensible à la casse)
    if (texte.toUpperCase().startsWith("ERREUR"))
    {
      // Applique un style rouge pour les erreurs
      message = `<span style="color: red; font-weight: bold;">${texte}</span>`;
      
      // Affiche automatiquement le panneau de log pour alerter l'utilisateur
      SeeLog();
    }

    // Ajoute le message et défile vers le bas
    logPanel.innerHTML += message + "<br>";
    logPanel.scrollTop = logPanel.scrollHeight;
  }
}