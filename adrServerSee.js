let  gServerSee = "";

function getServerSee()
{
  // Configuration pour les tests GitHub
  if (window.location.hostname.includes('github.io'))
    gServerSee = "https://tolliv.github.io/olygosee/";

  // Configuration pour la production Netlify
  else if (window.location.hostname.includes('netlify.app'))
    gServerSee = "https://olygosee.netlify.app/";

  // Configuration pour le développement local (localhost)
  else
    gServerSee = "http://localhost:63342/OlyGoSee/";
}