//=======================================================
// CODE Texte (HTML commun pour écran ROUTE et MSG)
//=======================================================
// Mémorisaton du parent
let gParent = 0;

//-------------------------------------------------------
// Afficher l'écran ROUTE ou MSG
// 1: ROUTE
// 2: MSG
//-------------------------------------------------------
async function AfficherEcranTEXTE(pChoix)
{
  gParent = pChoix; // Mémorisaton du parent

  // Récupération du texte mémorisé
  let lTexte = "";
  let lScrollPosition = 0; // Position à restaurer

  if (pChoix == 1)
  {
    await GestionDatabaseRoute();
    lTexte= localStorage.getItem('RouteListe');
    pid('TxtTexteTitre').innerHTML = "ROUTE";
    lScrollPosition = localStorage.getItem('ScrollTxtRoute');
    if (lScrollPosition == null)
      lScrollPosition = 0;
  }
  else if (pChoix == 2)
  {
    await GestionDatabaseMessages();
    lTexte= localStorage.getItem('MessagesListe');
    pid('TxtTexteTitre').innerHTML = "MSG";
    lScrollPosition = localStorage.getItem('ScrollTxtMsg');
    if (lScrollPosition == null)
      lScrollPosition = 0;
  }

  // Conversion en HTML
  if (lTexte != null)
    ConversionHTML(lTexte);
  else
    pid('TxtFormated').innerHTML = "";

  // Affiche l'écran
  pid('scrTexte').style.display = 'block';

  // Laisse le temps à l'affichage de se faire, PUIS restaure la position de défilement
  setTimeout(function()
  {
    window.scrollTo(
    {
      top: lScrollPosition,
      behavior: 'smooth' // 'auto' est instantané, 'smooth' est animé
    });
  }, 50);
}

//-------------------------------------------------------
// Conversion en HTML ligne par ligne
// "!R " en Rouge
// "!V " en Vert
// "!B " en Bleu
// "!N " en Noir
// "!P " en Pourpre (Violet)
//-------------------------------------------------------
function ConversionHTML(pTexte)
{
  const lLignes = pTexte.split("\n");
  let lFormated = "";
  let lFlag = 0;
  let lLigne = "";
  for (let i = 0; i < lLignes.length; i++)
  {
    lLigne = lLignes[i];
    const lDebut = lLigne.substring(0, 3);
    const lFin = lLigne.substring(3);
    if (lDebut == "!R ")
    {
      lLigne = "<span style='color: red;'><b>" + lFin + "</b></span>";
    }
    else if (lDebut == "!V ")
    {
      lLigne = "<span style='color: green;'><b>" + lFin + "</b></span>";
    }
    else if (lDebut == "!B ")
    {
      lLigne = "<span style='color: blue;'><b>" + lFin + "</b></span>";
    }
    else if (lDebut == "!N ")
    {
      lLigne = "<span style='color: black;'><b>" + lFin + "</b></span>";
    }
    else if (lDebut == "!P ")
    {
      lLigne = "<span style='color: purple;'><b>" + lFin + "</b></span>";
    }
    else
    {
      lLigne = "<span style='color: black;'>" + lDebut + lFin + "</span>";
    }
    lFormated += lLigne + "<br>";
  }
  pid('TxtFormated').innerHTML = lFormated;
}

//-------------------------------------------------------
// Retour
//-------------------------------------------------------
function ButTexteRetourClick(isFromPopState = false)
{
  // On sauvegarde la position de défilement actuelle AVANT de quitter
  const lScrollPosition = window.scrollY;
  if (gParent == 1)
    localStorage.setItem('ScrollTxtRoute', lScrollPosition);
  else if (gParent == 2)
    localStorage.setItem('ScrollTxtMsg', lScrollPosition);

  // Gestion de la pile de navigation
  PopNavigationState(isFromPopState);

  pid('scrTexte').style.display = 'none';
  AfficherEcranHOME();
}

//-------------------------------------------------------
// Aller au début du fichier
//-------------------------------------------------------
function ButTexteBeginClick()
{
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
    });
}

//-------------------------------------------------------
// Aller à la fin du fichier
//-------------------------------------------------------
function ButTexteEndClick()
{
  window.scrollTo({
    top: document.body.scrollHeight,
    behavior: 'smooth'
    });
}

//-------------------------------------------------------
// Ajouter un bloc de lignes dans le fichier MSG uniquement
// Saut de ligne = '\n'
//-------------------------------------------------------
async function AjouterLigne(pNouvellesLignes)
{
  let lTexte = localStorage.getItem('MessagesListe');
  if (lTexte == null)
    lTexte = "";
  lTexte += pNouvellesLignes;
  localStorage.setItem('MessagesListe', lTexte);
  localStorage.setItem('MessagesDate', DateSupabase());
  await GestionDatabaseMessages();
}

//-------------------------------------------------------
// Exporter le fichier (MSG ou ROUTE) au format .doc
//-------------------------------------------------------
async function ButTexteExporterClick()
{
  BoutonEtat('ButTexteExporter', 'actif');
  await sleep(300);

  // 1. Récupérer l'élément et son contenu
  const element = pid('TxtFormated');

  // On récupère le HTML et on ajoute un vrai saut de ligne (\n) après chaque <br>
  // pour que la structure interne du fichier soit multi-ligne.
  const contenuHtml = element.innerHTML.replace(/<br>/gi, "<br>\n");

  // 2. Préparer le document avec les méta-données et la police par défaut
  // La font-family "sans-serif" active Arial sur Windows et Helvetica sur iOS
  const prefix = "<html xmlns:o='urn:schemas-microsoft-com:office:office' " +
                 "xmlns:w='urn:schemas-microsoft-com:office:word' " +
                 "xmlns='http://www.w3.org/TR/REC-html40'>" +
                 "<head><meta charset='utf-8'><title>Export</title>" +
                 "<style>" +
                 "  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 11pt; }" +
                 "</style>" +
                 "</head><body>";
  const suffix = "</body></html>";

  const htmlComplet = prefix + contenuHtml + suffix;

  // 3. Créer un Blob avec le type MIME application/msword
  // \ufeff est le BOM UTF-8 pour garantir l'affichage des accents
  const blob = new Blob(['\ufeff', htmlComplet], {
    type: 'application/msword'
  });

  // 4. Créer le lien de téléchargement temporaire
  const url = window.URL.createObjectURL(blob);
  const lien = document.createElement('a');

  // Nom du fichier avec le titre de l'écran (ROUTE ou MSG) et la date
  const titre = "Export_" + pid('TxtTexteTitre').innerHTML;
  const date = DateSupabase();
  lien.download = titre + "_" + date + ".doc";

  lien.href = url;
  lien.style.display = 'none';

  // 5. Déclencher le téléchargement et nettoyer
  document.body.appendChild(lien);
  lien.click();

  setTimeout(function() {
    document.body.removeChild(lien);
    window.URL.revokeObjectURL(url);
  }, 100);

  BoutonEtat('ButTexteExporter', 'inactif');
}
