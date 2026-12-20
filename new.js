//-------------------------------------------------------
// Exporter le fichier (MSG ou ROUTE) au format .doc
//-------------------------------------------------------
function ButTexteExporterClick() {
  // 1. Récupérer l'élément et son contenu
  const element = pid('TxtFormated');
  if (!element) return;

  // On récupère le HTML et on ajoute un vrai saut de ligne (\n) après chaque <br>
  // pour que la structure interne du fichier soit multi-ligne.
  const contenuHtml = element.innerHTML.replace(/<br>/gi, "<br>\n");

  // 2. Préparer le document avec les méta-données et la police par défaut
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
  // \ufeff (BOM UTF-8) est essentiel pour les accents
  const blob = new Blob(['\ufeff', htmlComplet], {
    type: 'application/msword'
  });

  // 4. Créer le lien de téléchargement temporaire
  const url = window.URL.createObjectURL(blob);
  const lien = document.createElement('a');

  // Nom du fichier : Export_TITRE_DATE.doc
  const titre = "Export_" + pid('TxtTexteTitre').innerHTML;
  const date = (typeof DateSupabase === 'function') ? DateSupabase() : new Date().toISOString().slice(0, 10);
  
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
}