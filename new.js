function CreeGpxPositions()
{
  // Cas du mode Positions
  const lNom = new Date().toISOString();

  // En-tête du fichier GPX
  let gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="OlySee" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>Export Positions</name>
    <time>${lNom}</time>
  </metadata>`;

  // Ajout de chaque position en tant que Waypoint (<wpt>)
  gPositions.forEach((pos, index) =>
  {
    const dateUniverselle = ConvertitDateUniverselle(pos.date);
    const datePartial = FormaterDateRelative(pos.date);
    const datePartialStr = datePartial.j + " à " + datePartial.h;

    let typePoi;
    if (pos.poi == 1)       typePoi = "Début";
    else if (pos.poi == 2)  typePoi = "Position";
    else if (pos.poi == 3)  typePoi = "Bivouac";
    else if (pos.poi == 4)  typePoi = "Fin";
    else if (pos.poi == 5)  typePoi = "Repas";
    else                    typePoi = "X";

    let symbPoi;
    if (pos.poi == 1)       symbPoi = "depart";
    else if (pos.poi == 2)  symbPoi = "person";
    else if (pos.poi == 3)  symbPoi = "camping";
    else if (pos.poi == 4)  symbPoi = "arrivee";
    else if (pos.poi == 5)  symbPoi = "restaurant";
    else                    symbPoi = "Waypoint";

    // Type qui sera affiché dans <desc>
    let msg = "";
    msg += "Type: " + typePoi + "<br>";
    msg += "Lat,Lon: " + pos.lat + "," + pos.lon + "<br>";
    msg += "Alt: " + pos.alt + "m<br>";
    msg += "Précision: " + pos.prec + "m<br>";
    if (pos.msg !== undefined && pos.msg !== null && pos.msg !== "")
      msg += "Message: " + pos.msg;

    // Remplacement des <br> par des \n
    const messageNettoye = msg.replace(/<br\s*\/?>/gi, '\n');

    // On utilise <wpt> pour créer des marqueurs individuels
    gpx += `
  <wpt lat="${pos.lat}" lon="${pos.lon}">
    <ele>${pos.alt || 0}</ele>
    <time>${dateUniverselle}</time>
    <name>${datePartialStr}</name>
    <type>${symbPoi}</type>
    <desc>${messageNettoye}</desc>
  </wpt>`;
  });

  // Fermeture de la balise racine
  gpx += `
</gpx>`;

  // Création du Blob et téléchargement
  const blob = new Blob([gpx], { type: 'application/gpx+xml' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  // Nom du fichier
  const dateExport = DateSupabase();
  link.href = url;
  link.download = `Export_positions_${dateExport}.gpx`;

  if (1) // 0:debug , 1:release
  {
    // Déclenchement du téléchargement
    document.body.appendChild(link);
    link.click();

    // Nettoyage
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
  else
  {
    console.log("Nom : " + link.download);
    console.log(gpx);
  }
}

