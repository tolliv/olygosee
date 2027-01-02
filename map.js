//==================================================================================================
// Gestion de la carte
//==================================================================================================
const MAX_ZOOM = 15;
const NATIVE_ZOOM = 15;

var map;
var IconeDebut;
var IconePosition;
var IconeBivouac;
var IconeFin;
var IconeRepas;
var IconeRattDebut;
var IconeRattPosition;
var IconeRattBivouac;
var IconeRattFin;
var IconeRattRepas;


//--------------------------------------------------------------------------------------------------
// Création d'une icone dynamique
//--------------------------------------------------------------------------------------------------
function createDynamicIcon(texte, couleurFront, couleurBack)
{
    const svgString = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
            <!-- Ajout de " " autour de ${couleurBack} -->
            <rect x="2" y="2" width="96" height="96" rx="15" fill="${couleurBack}" />
            <rect x="2" y="2" width="96" height="96" rx="15" fill="none" stroke="#FFF" stroke-width="4" />
            <!-- Ajout de " " autour de ${couleurFront} -->
            <text x="50" y="75" font-family="Arial, sans-serif" font-size="70" text-anchor="middle" fill="${couleurFront}">${texte}</text>
        </svg>`.trim();

    // Encodage en Base64 pour compatibilité cross-browser
    const svgBase64 = btoa(unescape(encodeURIComponent(svgString)));
    const iconUrl = 'data:image/svg+xml;base64,' + svgBase64;

    return L.icon({
      iconUrl: iconUrl,
      iconSize: [26, 26],
      iconAnchor: [13, 13],
      popupAnchor: [0, -13]
    });
}

//--------------------------------------------------------------------------------------------------
// Création des icones statiques
//--------------------------------------------------------------------------------------------------
function createStaticIcons()
{
  //----- 1:Debut -----
  const svgStringRattDebut = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="10" height="10">
    <circle cx="5" cy="5" r="5" fill="#000" />
    <circle cx="5" cy="5" r="2" fill="#0F0" />
  </svg>`.trim();

  const iconUrlRattDebut = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgStringRattDebut)));
  IconeRattDebut = L.icon({
    iconUrl: iconUrlRattDebut,
    iconSize: [10, 10],
    iconAnchor: [5, 5],
    popupAnchor: [0, -5],
  });

  //----- 2:Position -----
  const svgStringRattPosition = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="10" height="10">
    <circle cx="5" cy="5" r="5" fill="#000" />
    <circle cx="5" cy="5" r="2" fill="#FFF" />
  </svg>`.trim();

  const iconUrlRattPosition = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgStringRattPosition)));
  IconeRattPosition = L.icon({
    iconUrl: iconUrlRattPosition,
    iconSize: [10, 10],
    iconAnchor: [5, 5],
    popupAnchor: [0, -5],
  });

  //----- 3:Bivouac -----
  const svgStringRattBivouac = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="10" height="10">
    <circle cx="5" cy="5" r="5" fill="#000" />
    <circle cx="5" cy="5" r="2" fill="#83A" />
  </svg>`.trim();

  const iconUrlRattBivouac = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgStringRattBivouac)));
  IconeRattBivouac = L.icon({
    iconUrl: iconUrlRattBivouac,
    iconSize: [10, 10],
    iconAnchor: [5, 5],
    popupAnchor: [0, -5],
  });

  //----- 4:Fin -----
  const svgStringRattFin = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="10" height="10">
    <circle cx="5" cy="5" r="5" fill="#000" />
    <circle cx="5" cy="5" r="2" fill="#F00" />
  </svg>`.trim();

  const iconUrlRattFin = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgStringRattFin)));
  IconeRattFin = L.icon({
    iconUrl: iconUrlRattFin,
    iconSize: [10, 10],
    iconAnchor: [5, 5],
    popupAnchor: [0, -5],
  });

  //----- 5:Repas -----
  const svgStringRattRepas = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="10" height="10">
    <circle cx="5" cy="5" r="5" fill="#000" />
    <circle cx="5" cy="5" r="2" fill="#9DF" />
  </svg>`.trim();

  const iconUrlRattRepas = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgStringRattRepas)));
  IconeRattRepas = L.icon({
    iconUrl: iconUrlRattRepas,
    iconSize: [10, 10],
    iconAnchor: [5, 5],
    popupAnchor: [0, -5],
  });
}

//--------------------------------------------------------------------------------------------------
// Affichage de la carte
//--------------------------------------------------------------------------------------------------
function AfficheCarte()
{
  map = L.map('map',
  {
      maxZoom: MAX_ZOOM,
      bounceAtZoomLimits: true,
      zoomControl: false,
  }).setView(gCurrentCenter, gCurrentZoom);

  // Écoute le changement de zoom
  map.on('zoomend', function()
  {
      const currentZoom = map.getZoom();
      pid('TxtZoom').innerHTML = "<small>Niv. </small><b>" + currentZoom + "</b>";
  });

  // Remet le fond de carte mémorisé
  const lFond = localStorage.getItem('OlySee_fond') ?? 'osm';
  switch (lFond)
  {
    case 'osm':
      pid('idOsm').checked = true;
      SelectionnerFond('osm');
      break;
    case 'topo':
      pid('idTopo').checked = true;
      SelectionnerFond('topo');
      break;
    case 'ignPlan':
      pid('idIgnPlan').checked = true;
      SelectionnerFond('ignPlan');
      break;
    case 'satellite':
      pid('idSatellite').checked = true;
      SelectionnerFond('satellite');
      break;
  }

  // Affiche la position mémorisée
  restaurerPositionMemorisée();
}

//--------------------------------------------------------------------------------------------------
// Affichage du panneau de zoom
//--------------------------------------------------------------------------------------------------
function ButMenuSeeZoomClick()
{
  // Affichage du menu
  if (pid('ButMenuSeeZoom').state != 'actif')
  {
    pid('panChoixZoom').style.display = 'block';
    BoutonEtat('ButMenuSeeZoom', 'actif');
  }

  // Masquage du menu
  else
  {
    pid('panChoixZoom').style.display = 'none';
    BoutonEtat('ButMenuSeeZoom', 'inactif');
  }
}

//--------------------------------------------------------------------------------------------------
// Zoom +
//--------------------------------------------------------------------------------------------------
async function ButMenuSeePlusClick()
{
  if (map)
  {
    BoutonEtat('ButMenuSeePlus', 'actif');
    map.zoomIn();
    await sleep(200);
    BoutonEtat('ButMenuSeePlus', 'inactif');
  }
}

//--------------------------------------------------------------------------------------------------
// Zoom -
//--------------------------------------------------------------------------------------------------
async function ButMenuSeeMoinsClick()
{
  if (map) {
    BoutonEtat('ButMenuSeeMoins', 'actif');
    map.zoomOut();
    await sleep(200);
    BoutonEtat('ButMenuSeeMoins', 'inactif');
  }
}

//--------------------------------------------------------------------------------------------------
// Affichage du panneau de cartes
//--------------------------------------------------------------------------------------------------
function ButMenuSeeCartesClick()
{
  // Affichage du menu
  if (pid('ButMenuSeeCartes').state != 'actif')
  {
    // Positionne le panneau juste sous le bouton
    const left = pid('ButMenuSeeCartes').offsetLeft;
    pid('panChoixCarte').style.left = left + 'px';
    pid('panChoixCarte').style.display = 'block';
    BoutonEtat('ButMenuSeeCartes', 'actif');
  }

  // Masquage du menu
  else
  {
    pid('panChoixCarte').style.display = 'none';
    BoutonEtat('ButMenuSeeCartes', 'inactif');
  }
}

//--------------------------------------------------------------------------------------------------
// Affichage du panneau des positions
//--------------------------------------------------------------------------------------------------
function ButMenuSeePositionsClick()
{
  // Affichage du menu
  if (pid('ButMenuSeePositions').state != 'actif')
  {
    // Positionne le panneau juste sous le bouton
    const left = pid('ButMenuSeePositions').offsetLeft;
    pid('panChoixPositions').style.left = left + 'px';
    pid('panChoixPositions').style.display = 'block';
    BoutonEtat('ButMenuSeePositions', 'actif');
  }

  // Masquage du menu
  else
  {
    pid('panChoixPositions').style.display = 'none';
    BoutonEtat('ButMenuSeePositions', 'inactif');
  }
}

//--------------------------------------------------------------------------------------------------
// Affichage du panneau du Résumé et des Légendes
//--------------------------------------------------------------------------------------------------
function ButMenuSeeResumeClick()
{
  if (pid('ButMenuSeeResume').state != 'actif')
  {
    BoutonEtat('ButMenuSeeResume', 'actif');
    pid('panAllProgression').style.display = 'block';
    pid('panAltigraphe').style.display = 'block';
    pid('panBottomContainer').style.height = '28px';
    const lAffichageResume = '1';
    localStorage.setItem('OlySee_affichageResume', lAffichageResume);
    // Repositionne la map (cas où viewport a changé)
    window.scrollTo(0, 0); // Revient en haut de l'écran
    setTimeout(() =>
    {
      if (map)
      {
        map.invalidateSize({ animate: false });
      }
    }, 0);
  }
  else
  {
    BoutonEtat('ButMenuSeeResume', 'inactif');
    pid('panAllProgression').style.display = 'none';
    pid('panAltigraphe').style.display = 'none';
    pid('panBottomContainer').style.height = '1px';
    const lAffichageResume = '0';
    localStorage.setItem('OlySee_affichageResume', lAffichageResume);
    // Repositionne la map (cas où viewport a changé)
    window.scrollTo(0, 0); // Revient en haut de l'écran
    setTimeout(() =>
    {
      if (map)
      {
        map.invalidateSize({ animate: false });
      }
    }, 0);
  }
}

//--------------------------------------------------------------------------------------------------
// Affichage de l'itinéraire
//--------------------------------------------------------------------------------------------------
function AfficheItineraire()
{
  // Création tableau pour la map
  if (gItineraire.length != 0)
  {
    const latLngs = [];
    const lLength = gItineraire.length;;
    for (let i = 0; i < lLength; i++)
    {
      const coord = [gItineraire[i].lat, gItineraire[i].lon];
      latLngs.push(coord);
    }

    var lastPosition;
    var indexCoupure;
    var cheminParcouru;
    var cheminRestant = latLngs;

    //-----  Si on a des points de position -----
    if (gPositions.length > 0)
    {
      // Dernier point de suivi
      lastPosition = gPositions[gPositions.length - 1];
      indexCoupure = lastPosition.numeroPointItineraire;
      cheminParcouru = latLngs.slice(0, indexCoupure + 1);
      cheminRestant = latLngs.slice(indexCoupure);

      // Affichage de la partie parcourue (Trait plein)
      const traceParcourue = L.polyline(cheminParcouru,
      {
          color: '#00F',
          weight: 4,
          opacity: 1
      }).addTo(map);
    }

    // Affichage de la partie restante (Pointillés)
    if (cheminRestant.length > 1) {
        const traceRestante = L.polyline(cheminRestant,
    {
            color: '#00F',
            weight: 4,
            opacity: 1,
            dashArray: '1, 8'
        }).addTo(map);
    }

    // Ajuste le zoom de la carte automatiquement pour englober toute la trace
    const bounds = L.polyline(latLngs).getBounds();
    map.fitBounds(bounds);
  }

  pid('PanStatusSee').style.display = 'none'; // Masque le panneau du status avant l'affichage

  // Gestion de l'affichage du résumé : toujours affiché
  pid('panAllProgression').style.display = 'block';
  pid('panAltigraphe').style.display = 'block';
  AfficheAltigraphe(gItineraire);
  BoutonEtat('ButMenuSeeResume', 'actif');

  // Permet d'afficher ou non le résumé
  const lAffichageResume= localStorage.getItem('OlySee_affichageResume') ?? '1';

  // Ne doit pas être affiché
  if (lAffichageResume == '0')
  {
    BoutonEtat('ButMenuSeeResume', 'actif');
    ButMenuSeeResumeClick();
  }

  // Doit être affiché
  else
  {
    BoutonEtat('ButMenuSeeResume', 'inactif');
    ButMenuSeeResumeClick();
  }
}

//--------------------------------------------------------------------------------------------------
// Affiche le profil altimétrique dans le conteneur panAltigraphe
//--------------------------------------------------------------------------------------------------
function AfficheAltigraphe(pointsItineraire)
{
  const container = pid('panAltigraphe');
  const refElement = pid('progressionRestante');

  if (!container || !refElement || !pointsItineraire || pointsItineraire.length === 0) return;

  // Extraction des altitudes numériques
  const altitudes = pointsItineraire.map(p => p.alt);

  // Récupérer la largeur de l'élément de référence pour l'alignement
  const width = refElement.offsetWidth + 1;
  const height = 100;

  // Nettoyage et création du canvas
  container.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');

  // Création du dégradé vertical
  const gradient = ctx.createLinearGradient(0, height, 0, 0);
  gradient.addColorStop(1.0, '#410');   // Haut
  gradient.addColorStop(0.3, '#480'); // 5A3
  gradient.addColorStop(0.0, '#3C3');   // Bas

  // Calcul des min/max pour la mise à l'échelle
  const minAlt = Math.min(...altitudes);
  const maxAlt = Math.max(...altitudes);
  const range = maxAlt - minAlt;
  const paddingY = 5;

  // Configuration du style
  ctx.beginPath();
  ctx.strokeStyle = '#320'; // Ligne de crête
  ctx.fillStyle = gradient;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';

  const stepX = width / (altitudes.length - 1);

  // Tracé de la ligne
  altitudes.forEach((alt, index) =>
  {
    const x = index * stepX;
    // Normalisation de Y : (valeur - min) / range, inversé pour le canvas (0 en haut)
    const y = height - paddingY - ((alt - minAlt) / (range || 1)) * (height - 2 * paddingY);

    if (index === 0)
    {
      ctx.moveTo(x, y);
    }
    else
    {
      ctx.lineTo(x, y);
    }
  });

  // Dessin de la ligne de contour
  ctx.stroke();

  // Fermeture de la forme pour le remplissage (bas droite -> bas gauche)
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
}

//--------------------------------------------------------------------------------------------------
// Formate une chaîne de date
// Aujourd'hui, Hier, ou Date complète
//--------------------------------------------------------------------------------------------------
function FormaterDateRelative(dateStr)
{
  const d = dateStr.toString();

  // Extraction des segments
  const annee = 2000 + parseInt(d.substring(0, 2), 10);
  const moisIndex = parseInt(d.substring(2, 4), 10) - 1;
  const jour = parseInt(d.substring(4, 6), 10);
  const heure = parseInt(d.substring(6, 8), 10);
  const min = d.substring(8, 10);

  // Création de l'objet Date pour la comparaison (à minuit pour ignorer l'heure)
  const dateCible = new Date(annee, moisIndex, jour);

  const aujourdhui = new Date();
  aujourdhui.setHours(0, 0, 0, 0);

  const hier = new Date(aujourdhui);
  hier.setDate(aujourdhui.getDate() - 1);

  // Préparation de l'heure
  const heureFormattee = `${heure}h${min}`;

  // Comparaison
  if (dateCible.getTime() === aujourdhui.getTime())
    return { j:"Aujourd'hui", h:heureFormattee };

  else if (dateCible.getTime() === hier.getTime())
    return { j:"Hier", h:heureFormattee };

  else
  {
    const moisNoms = ["janv", "févr", "mars", "avr", "mai", "juin",
                      "juil", "août", "sept", "oct", "nov", "déc"];
    return { j:jour + " " + moisNoms[moisIndex] + " " + annee, h:heureFormattee };
  }
}

//--------------------------------------------------------------------------------------------------
// Affichage des points de suivi
//--------------------------------------------------------------------------------------------------
function AffichePositions()
{
  if (gPositions.length > 0)
  {
    const latLngsItineraire = gItineraire.map(p => [p.lat, p.lon]);
    let bounds = L.latLngBounds(latLngsItineraire);

    var nb=-1;
    gPositions.forEach(pos =>
    {
      nb++;

      // Création du petit rond de rattachement
      var iconRattachement;
      if (pos.poi == 1)
        iconRattachement = IconeRattDebut;
      else if (pos.poi == 2)
        iconRattachement = IconeRattPosition;
      else if (pos.poi == 3)
        iconRattachement = IconeRattBivouac;
      else if (pos.poi == 4)
        iconRattachement = IconeRattFin;
      else if (pos.poi == 5)
        iconRattachement = IconeRattRepas;
      else
        iconRattachement = IconeRattPosition;

      // Suivant si on affiche tout ou seulement la dernière position
      if ( (gAffichagePositions == 'all') || ((gAffichagePositions == 'last') && (nb == gPositions.length-1)) )
      {
        // Icone rattachement sur l'itinéraire si existant
        if (gItineraire.length > 0)
        {
          const latItineraire = gItineraire[pos.numeroPointItineraire].lat;
          const lonItineraire = gItineraire[pos.numeroPointItineraire].lon;
          const rattachement = L.marker([latItineraire, lonItineraire], {icon:iconRattachement, zIndexOffset:-1000}).addTo(map);
        }

        // Icone du POI
        var iconChoisie;
        if (pos.poi == 1)
          iconChoisie = IconeDebut;
        else if (pos.poi == 2)
          iconChoisie = IconePosition;
        else if (pos.poi == 3)
          iconChoisie = IconeBivouac;
        else if (pos.poi == 4)
          iconChoisie = IconeFin;
        else if (pos.poi == 5)
          iconChoisie = IconeRepas;
        else
          iconChoisie = IconePosition;
        const marker = L.marker([pos.lat, pos.lon], {icon:iconChoisie}).addTo(map);

        // Prend en compte les markers dans les limites
        bounds.extend([pos.lat, pos.lon]);

        // Récupération des données
        let lPosMsg = pos.msg;
        if (pos.msg == null)
          lPosMsg = "";

        // Avancement affiché dans la bulle si possible
        let lPointItineraire;
        let lParcourue, lRestante;
        let lAvancement;
        if (gItineraire.length > 0)
        {
          lPointItineraire = pos.numeroPointItineraire;
          const lTotale = Math.round(gDistanceTotaleItineraire * 10) / 10;
          lParcourue = Math.round(gItineraire[lPointItineraire].distanceParcourue * 10) / 10;
          lRestante = lTotale - lParcourue;
          lAvancement = Math.round(100 * lParcourue / lTotale);
        }
        else
        {
          lDParcourueArrondie = 0;
          lDRestanteArrondie = 0;
          lAvancement = 0;
        }

        let lTexteBulle = "";
        const lDate = FormaterDateRelative(pos.date.toString());
        lTexteBulle += "<span style='font-size: 1.1em; color: #008;'><b>" + lDate.j + " à " + lDate.h + "</b></span>";
        lTexteBulle += "</span>&nbsp;<span style='color: #FFF; background: #000;'><b>&nbsp;" + lAvancement.toFixed(0) + "<small>%</small>&nbsp;</b></span><br>"
        if (gItineraire.length > 0) lTexteBulle += "<b>Parcouru:</b> " + lParcourue.toFixed(1) + "km - <b>Restant:</b> " + lRestante.toFixed(1) + "km<br>";
        lTexteBulle += "<b>Position:</b> " + pos.lat + "," + pos.lon + "&nbsp;+/- " + pos.prec + "m<br>";
        lTexteBulle += "<b>Alt:</b> " + pos.alt + "m<br>";
        lTexteBulle += "<span style='font-size: 11px;'><i>" + lPosMsg + "</i></span>";

        // Création de la Bulle de presque la taille de l'écran
        const rect = pid('map').getBoundingClientRect();
        marker.bindPopup(lTexteBulle,
        {
            className: 'custom-popup',
            maxWidth: rect.width*0.8,
            maxHeight: rect.height*0.8,
            closeButton: true,
            autoPan: true,
            autoPanPaddingTopLeft: L.point(10, 10)
        });
      }
    });

    // Englobe tout avec une marge
    if (bounds.isValid())
    {
        map.fitBounds(bounds, { padding: [10, 10] });
    }
  }
}

//--------------------------------------------------------------------------------------------------
// Définition des différents fonds de carte
//--------------------------------------------------------------------------------------------------

const fondsDeCarte =
{
    'osm': L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
        attribution: '©OpenStreetMap contributors',
        crossOrigin: true,
        maxNativeZoom: NATIVE_ZOOM,
        maxZoom: MAX_ZOOM,
        updateWhenZooming: false
    }),

    'topo': L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    {
        attribution: '©OpenTopoMap contributors',
        crossOrigin: true,
        maxNativeZoom: NATIVE_ZOOM,
        maxZoom: MAX_ZOOM,
        updateWhenZooming: false
    }),

    'ignPlan': L.tileLayer('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&FORMAT=image/png&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',
    {
        attribution: '©IGN contributors',
        crossOrigin: true,
        maxNativeZoom: NATIVE_ZOOM,
        maxZoom: MAX_ZOOM,
        updateWhenZooming: false
    }),

    'satellite': L.tileLayer('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&FORMAT=image/jpeg&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',
    {
        attribution: '©IGN contributors',
        crossOrigin: true,
        maxNativeZoom: NATIVE_ZOOM,
        maxZoom: MAX_ZOOM,
        updateWhenZooming: false
    })
};
var coucheActuelle = fondsDeCarte['osm'];

//--------------------------------------------------------------------------------------------------
// Affichage du fond de carte
//--------------------------------------------------------------------------------------------------
function SelectionnerFond(nomFond)
{
    // Vérifier si le fond demandé existe
    const nouveauFond = fondsDeCarte[nomFond];
    if (!nouveauFond) return;

    // Retirer la couche actuelle
    map.removeLayer(coucheActuelle);

    // Ajouter la nouvelle couche
    nouveauFond.addTo(map);

    // Mettre à jour la référence
    coucheActuelle = nouveauFond;

    // Mémoriser la nouvelle couche pour le prochain affichage
    localStorage.setItem('OlySee_fond', nomFond);

    // Fermer le menu après sélection (voir si on peut faire mieux)
    // pid('panChoixCarte').style.display = 'none';
    // BoutonEtat('ButMenuSeeCartes', 'inactif');
}


//===== Gestion de l'affichage de la Géolocalisation ===============================================


let positionMarker = null;
let accuracyCircle = null;
let lastCoord = null;

//--------------------------------------------------------------------------------------------------
// Activaiton de la géolocalisation
//--------------------------------------------------------------------------------------------------
function ButMenuSeeGeolocClick()
{
  if (pid('ButMenuSeeGeoloc').state != 'actif')
  {
    BoutonEtat('ButMenuSeeGeoloc', 'actif');
    RunGeoEtBoussole();
  }
  else
  {
    BoutonEtat('ButMenuSeeGeoloc', 'inactif');
    ArretGeoEtBoussole();
  }
}


//--------------------------------------------------------------------------------------------------
// Géolocalisation OlySee
//--------------------------------------------------------------------------------------------------
// Géolocalisation
let gGeoWatchId = 0;
let gGeoStatus = -99;
let gGeoLatitude = -1;
let gGeoLongitude = -1;
let gGeoAccuracy = 0;
let gGeoAltitude = 0;
let gNewGeo = false;
let gPrevLat = "";
let gPrevLon = "";
let gPrevAcc = "";

// Boussole
let gBoussoleActive = false;
let gBoussoleIdAbsolute = null;
let gBoussoleIdRelative = null;
let gBoussoleCap = -1;
let gNewCap = false;
let gPrevCap = "";

// Timer général
let gTimerId = null;

//--------------------------------------------------------------------------------------------------
// Géolocalisation et Boussole OlySee
//--------------------------------------------------------------------------------------------------
async function RunGeoEtBoussole()
{

  //----- Partie GEOLOCALISATION -------------------------------------------------------------------
  gGeoStatus = 1;

  // Options pour la demande de géolocalisation
  const lGeoOptions =
  {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0
  };

  // Vérifie si l'API de géolocalisation est supportée par le navigateur
  if (!navigator.geolocation)
  {
    Log("Erreur : Geolocalisation non supportée");
    return;
  }

  //----- Surveillance de la position -----
  gGeoWatchId = navigator.geolocation.watchPosition
  (
    // SUCCESS Fonction est appelée chaque fois que la position change -----
    (position) =>
    {
      gGeoLatitude = position.coords.latitude;
      gGeoLongitude = position.coords.longitude;
      gGeoAccuracy = Math.round(position.coords.accuracy);
      gGeoAltitude = Math.round(position.coords.altitude);
      gGeoStatus++;
      gNewGeo = true;
    },

    // ERROR Fonction appelée en cas d'erreur -----
    (error) =>
    {
      switch (error.code)
      {
        case error.PERMISSION_DENIED:
          gGeoStatus = -2; // L'utilisateur a refusé la demande de géolocalisation, on arrête
          break;

        case error.POSITION_UNAVAILABLE:
          // Les informations de localisation ne sont pas disponibles, on continue
          break;

        case error.TIMEOUT:
          // Expiration du timeout pour 1 mesure de position, on continue
          break;

        case error.UNKNOWN_ERROR:
          // Une erreur inconnue s'est produite, on continue
          break;
      }
    },
    lGeoOptions
  );

  Log("Géolocalisation : " + (navigator.geolocation ? "ON" : "off"));

  //----- Partie BOUSSOLE --------------------------------------------------------------------------
  // Vérifier si l'API globale est supportée
  gBoussoleActive = false;
  if (!window.DeviceOrientationEvent)
  {
    Log("Erreur : Boussole non supportée");
  }

  // Cas iOS 13+
  else if (typeof DeviceOrientationEvent.requestPermission === 'function')
  {
    try
    {
      const permissionState = await DeviceOrientationEvent.requestPermission();
      if (permissionState === 'granted')
        gBoussoleActive = true;
      else
        Log("Erreur : permission refusée");
    }
    catch (error)
    {
      Log("Erreur demande de permission boussole : " + error);
    }
  }

  // Android / navigateurs sans requestPermission()
  else
  {
    gBoussoleActive = true;
  }

  Log("Boussole : " + (gBoussoleActive ? "ON" : "off"));

  //----- Surveillance de la Boussole  -----
  if (gBoussoleActive)
  {
    let hasAbsoluteEvent = false;

    const handleOrientation = (event, isAbsoluteChannel) =>
    {
      if (event.webkitCompassHeading !== undefined && event.webkitCompassHeading !== null)
      {
        gBoussoleCap = event.webkitCompassHeading;
        gNewCap = true;
        return;
      }

      if (event.alpha === null || event.alpha === undefined)
        return;

      if (isAbsoluteChannel || event.absolute === true)
      {
        hasAbsoluteEvent = true;
        gBoussoleCap = (360 - event.alpha) % 360;
        gNewCap = true;
      }
      else if (!hasAbsoluteEvent)
      {
        // Repli si aucun événement absolu n'est émis par l'appareil
        gBoussoleCap = (360 - event.alpha) % 360;
        gNewCap = true;
      }
    };

    gBoussoleIdAbsolute = (e) => handleOrientation(e, true);
    window.addEventListener('deviceorientationabsolute', gBoussoleIdAbsolute, true);
    gBoussoleIdRelative = (e) => handleOrientation(e, false);
    window.addEventListener('deviceorientation', gBoussoleIdRelative, true);
  }

  //----- Partie TIMER pour la gestion complète ----------------------------------------------------
  gTimerId = setInterval(() =>
  {
    // Si la boussole est activée et qu'il y a déjà eu un cap
    let optionHeading;
    if (gBoussoleActive && gBoussoleCap != -1)
      optionHeading = gBoussoleCap;
    else
      optionHeading = -1; // Non utilisé

    //------------------------------
    if (1) // 0:debug,  1:release
      ;
    else
    {
      gGeoLatitude = 42.904530123;
      gGeoLongitude = 1.553550456;
      gGeoAccuracy = 10;
      gGeoAltitude = 234
      gGeoAccuracy = 11;
      gNewGeo = true;
    }
    //------------------------------

    // S'il n'y a pas eu encore de géolocalisation on efface les flags
    if (gGeoLatitude == -1 || gGeoLongitude == -1)
    {
      gNewGeo = false;
      gNewCap = false;
    }

    // Mise à jour de la carte si de nouvelles données sont disponibles
    if (gNewGeo || gNewCap)
    {
      // Limitation en longueur
      const newLat = gGeoLatitude.toFixed(6);
      const newLon = gGeoLongitude.toFixed(6);
      const newCap = optionHeading.toFixed(0);
      const newAcc = gGeoAccuracy.toFixed(0);

      // Changement que si différent des valeurs précédentes
      if (newLat != gPrevLat || newLon != gPrevLon || newCap != gPrevCap || newAcc != gPrevAcc)
      {
        gPrevLat = newLat;
        gPrevLon = newLon;
        gPrevCap = newCap;
        gPrevAcc = newAcc;

        // Nouveau point, on le mémorise
        Log("Lat: " + newLat + ", Lon: " + newLon + ", " + newAcc + "m, Cap: " + newCap);
        const positionAEnregistrer =
        {
          lat: newLat,
          lng: newLon
        };
        localStorage.setItem('OlySee_LastPosition', JSON.stringify(positionAEnregistrer));

        // Calculs par rapport à la position actuelle
        const lTextePositionActuelle = CalculsPositionActuelle( {lat:gGeoLatitude, lon:gGeoLongitude, alt: gGeoAltitude, prec: gGeoAccuracy} );
        localStorage.setItem('OlySee_LastPositionText', lTextePositionActuelle);

        // Affichage du point de la position actuelle
        AfficherPositionActuelleAvecCap(map, gGeoLatitude, gGeoLongitude,
        {
          heading: optionHeading,
          accuracy: gGeoAccuracy,
          popupText: lTextePositionActuelle
        });

      }

      // Réinitialiser les drapeaux après traitement
      gNewGeo = false;
      gNewCap = false;
    }
  }, 200);

  Log("Timer : " + (gTimerId ? "ON" : "off"));
}

//-------------------------------------------------------
// Arrêt géolocalisation
//-------------------------------------------------------
function ArretGeoEtBoussole()
{
  // Arrêt Géolocalisation
  if (gGeoWatchId != 0)
  {
    navigator.geolocation.clearWatch(gGeoWatchId);
    gGeoWatchId = 0;
    memoriserPositionActuelle();
    lastCoord = null;
  }

  // Arrêt Boussole
  if (gBoussoleIdAbsolute)
  {
    window.removeEventListener('deviceorientationabsolute', gBoussoleIdAbsolute, true);
    gBoussoleIdAbsolute = null;
  }

  if (gBoussoleIdRelative)
  {
    window.removeEventListener('deviceorientation', gBoussoleIdRelative, true);
    gBoussoleIdRelative = null;
  }

  // Arrêt timer
  if (gTimerId != null)
  {
    clearInterval(gTimerId);
    gTimerId = null;
  }
}

//--------------------------------------------------------------------------------------------------
// Détection de la perte de focus / extinction de l'écran
//--------------------------------------------------------------------------------------------------
document.addEventListener("visibilitychange", () =>
{
  if (document.visibilityState === 'hidden')
  {
    // Effacement des dernières valeurs
    gGeoLatitude = -1;
    gGeoLongitude = -1;
    gNewGeo = false;
    gNewCap = false;

    // Si la géolocalisation est en cours, on mémorise l'emplacement
    if (gGeoWatchId !== 0)
      memoriserPositionActuelle();
  }
});

//--------------------------------------------------------------------------------------------------
// Affichage d'une position avec un cap
//--------------------------------------------------------------------------------------------------
function AfficherPositionActuelleAvecCap(map, lat, lon, options = {})
{
  const
  {
    heading = null,
    autoHeading = false,
    minMoveMeters = 2,
    icon = null,
    accuracy = null,
    zoom = null,
    panTo = true,
    popupText = "Position actuelle"
  } = options;

  const latLng = [lat, lon];

  // Détermination du cap
  // On accepte -1 comme une valeur valide pour le traitement
  let resolvedHeading =
    typeof heading === "number" && !Number.isNaN(heading)
      ? heading
      : null;

  // Calcul auto du cap seulement si on n'a pas forcé à -1 et que autoHeading est actif
  if (resolvedHeading === null && autoHeading && lastCoord) {
    const distance = map.distance(lastCoord, latLng);
    if (distance >= minMoveMeters) {
      resolvedHeading = calculerCap(lastCoord[0], lastCoord[1], lat, lon);
    }
  }

  // CHOIX DE L'ICÔNE : Si cap est null ou égal à -1 -> Rond, sinon -> Flèche
  const activeIcon = (resolvedHeading === null || resolvedHeading === -1)
    ? creerIconeStatique()
    : (icon || creerIconeDirectionnelle());

  // Mise à jour ou création du marqueur
  if (!positionMarker)
  {
    positionMarker = L.marker(latLng, {
      icon: activeIcon,
      zIndexOffset: 1000
    }).addTo(map);

    if (popupText)
      positionMarker.bindPopup(popupText);
  }
  else
  {
    positionMarker.setLatLng(latLng);
    positionMarker.setIcon(activeIcon);
    positionMarker.setZIndexOffset(1000);
    if (popupText)
      positionMarker.setPopupContent(popupText);
  }

  // Appliquer la rotation seulement si on a un cap réel (différent de -1 et null)
  if (resolvedHeading !== null && resolvedHeading !== -1)
  {
    // Normalisation pour l'affichage (0-360) si c'est un cap de mouvement
    const displayHeading = ((resolvedHeading % 360) + 360) % 360;
    appliquerRotation(positionMarker, displayHeading);
  }

  lastCoord = latLng;

  // Conservation du cercle de précision (inchangé)
  if (typeof accuracy === "number" && accuracy > 0)
  {
    if (!accuracyCircle)
    {
      accuracyCircle = L.circle(latLng,
      {
        radius: accuracy,
        color: "#F00",
        fillColor: "#3b82f6",
        fillOpacity: 0.15,
        weight: 1
      }).addTo(map);
    }
    else
    {
      accuracyCircle.setLatLng(latLng).setRadius(accuracy);
    }
  }
  else if (accuracyCircle)
  {
    map.removeLayer(accuracyCircle);
    accuracyCircle = null;
  }

  if (typeof zoom === "number")
  {
    map.setView(latLng, zoom, { animate: true });
  }
  else if (panTo)
  {
    map.panTo(latLng, { animate: true });
  }
}

//--------------------------------------------------------------------------------------------------
// Calcule l'azimut (cap en degrés, 0..360) entre deux points [lat, lon].
//--------------------------------------------------------------------------------------------------
function calculerCap(lat1, lon1, lat2, lon2)
{
  const toRad = (deg) => (deg * Math.PI) / 180;
  const toDeg = (rad) => (rad * 180) / Math.PI;

  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const dLambda = toRad(lon2 - lon1);

  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);

  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

//--------------------------------------------------------------------------------------------------
// Crée une icône SVG directionnelle (pointe orientée vers le haut).
//--------------------------------------------------------------------------------------------------
function creerIconeDirectionnelle({
  color = "#F00",
  strokeColor = "#ffffff",
  size = 36
  } = {})
{
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 36 36" class="gps-heading-svg">
      <polygon
        points="18,3 30,30 18,23 6,30"
        fill="${color}"
        stroke="${strokeColor}"
        stroke-width="2"
        stroke-linejoin="round"
      />
    </svg>
  `.trim();

  return L.divIcon({
    html: svg,
    className: "gps-heading-marker",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2]
  });
}

//--------------------------------------------------------------------------------------------------
// Crée une icône SVG statique (rond rouge) quand le cap est nul ou inconnu.
//--------------------------------------------------------------------------------------------------
function creerIconeStatique({
  color = "#F00",
  strokeColor = "#ffffff",
  size = 24
} = {}) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" fill="${color}" stroke="${strokeColor}" stroke-width="2" />
    </svg>
  `.trim();

  return L.divIcon({
    html: svg,
    className: "gps-static-marker",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2]
  });
}

//--------------------------------------------------------------------------------------------------
// Crée une icône SVG en forme de croix rouge (+) pour mémoriser un point fixe.
//--------------------------------------------------------------------------------------------------
function creerIconeCroix({
  color = "#F00",
  strokeColor = "#ffffff",
  size = 30
} = {}) {
  // Dessin d'une croix "+" (M=Move, L=Line, Z=Close)
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24">
      <path
        d="M10,4 L14,4 L14,10 L20,10 L20,14 L14,14 L14,20 L10,20 L10,14 L4,14 L4,10 L10,10 Z"
        fill="${color}"
        stroke="${strokeColor}"
        stroke-width="1"
        stroke-linejoin="round"
      />
    </svg>
  `.trim();

  return L.divIcon({
    html: svg,
    className: "gps-fixed-marker",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2]
  });
}

//--------------------------------------------------------------------------------------------------
// Applique la rotation CSS sur l'élément SVG interne du marqueur.
//--------------------------------------------------------------------------------------------------
function appliquerRotation(marker, heading)
{
  if (!marker || typeof heading !== "number" || Number.isNaN(heading)) {
    return;
  }
  const el = marker.getElement();
  if (!el) return;
  const svg = el.querySelector(".gps-heading-svg");
  if (svg) {
    svg.style.transformOrigin = "center";
    svg.style.transform = `rotate(${heading}deg)`;
  }
}

//-------------------------------------------------------
// Supprime le marqueur de position actuelle et le cercle de précision de la carte.
//-------------------------------------------------------
function supprimerPositionActuelle(map, options = {})
{
  const { resetHeadingHistory = true } = options;

  // Marqueur
  if (positionMarker)
  {
    if (map && map.hasLayer(positionMarker))
      map.removeLayer(positionMarker);
    else
      positionMarker.remove();

    positionMarker = null;
  }

  // Rond de précision
  if (accuracyCircle)
  {
    if (map && map.hasLayer(accuracyCircle))
      map.removeLayer(accuracyCircle);
    else
      accuracyCircle.remove();

    accuracyCircle = null;
  }

  if (resetHeadingHistory)
    lastCoord = null;
}

//--------------------------------------------------------------------------------------------------
// Transforme le curseur actuel en croix rouge pour mémoriser la position
//--------------------------------------------------------------------------------------------------
function memoriserPositionActuelle()
{
  if (positionMarker)
  {
    const latLng = positionMarker.getLatLng();

    // 1. Sauvegarde dans le localStorage
    const positionAEnregistrer =
    {
      lat: latLng.lat,
      lng: latLng.lng
    };
    localStorage.setItem('OlySee_LastPosition', JSON.stringify(positionAEnregistrer));
    console.log("Position mémorisée");

    // 2. Mise à jour visuelle
    positionMarker.setIcon(creerIconeCroix());
    const el = positionMarker.getElement();
    if (el)
    {
      const svg = el.querySelector(".gps-heading-svg");
      if (svg) svg.style.transform = "none";
    }
    // TODO à supprimer ? positionMarker.setPopupContent("Position mémorisée");
  }
}

//--------------------------------------------------------------------------------------------------
// Remettre la croix sur la dernière position mémorisée
//--------------------------------------------------------------------------------------------------
function restaurerPositionMemorisée()
{
  const savedData = localStorage.getItem('OlySee_LastPosition');

  if (savedData)
  {
    try
    {
      const coords = JSON.parse(savedData);
      const latLng = [coords.lat, coords.lng];

      // On crée un nouveau marqueur (ou on réutilise positionMarker)
      // Note: Si la géoloc n'est pas active, positionMarker est probablement null
      positionMarker = L.marker(latLng,
      {
        icon: creerIconeCroix(),
        zIndexOffset: 1000
      }).addTo(map);

      const lTextePositionActuelle = localStorage.getItem('OlySee_LastPositionText') ?? "Position mémorisée";
      positionMarker.bindPopup(lTextePositionActuelle);
    }
    catch (e)
    {
      Log("Erreur lors de la lecture du localStorage", e);
    }
  }
}

//--------------------------------------------------------------------------------------------------
// Debug click
//--------------------------------------------------------------------------------------------------
function ButDebugClick() // Uniquement pour le Debug, à supprimer
{
}


//--------------------------------------------------------------------------------------------------
// Parcourt l'itinéraire point par point en attendant le chargement complet des tuiles.
//--------------------------------------------------------------------------------------------------
let gParcourirEnCours = false;
async function ButMenuSeeParcourirClick()
{
  // Si en cours, on l'arrête
  if (gParcourirEnCours)
  {
    gParcourirEnCours = false;
    pid('ButMenuSeeParcourir').innerHTML = 'Parcourir';new
    BoutonEtat('ButMenuSeeParcourir', 'inactif');
  }

  // Sinon on parcourt
  else
  {
    ActiverWakeLock();
    BoutonEtat('ButMenuSeeParcourir', 'actif');
    await ItineraireParcourir();
    pid('ButMenuSeeParcourir').innerHTML = 'Parcourir';
    BoutonEtat('ButMenuSeeParcourir', 'inactif');
    DesactiverWakeLock();
  }
}
//--------------------------------------------------------------------------------------------------
// Parcourt l'itinéraire point par point en attendant le chargement complet des tuiles.
//--------------------------------------------------------------------------------------------------
async function ItineraireParcourir()
{
  const lNbPoints = gItineraire.length;
  if (!gItineraire || lNbPoints == 0)
  {
    console.log("L'itinéraire est vide.");
    return;
  }

  // Affichage de la fenêtre zoom
  const IsBoutonZoomActif = pid('ButMenuSeeZoom').state ?? 'inactif';
  pid('panChoixZoom').style.display = 'block';
  BoutonEtat('ButMenuSeeZoom', 'actif');

  // C'est parti
  gParcourirEnCours = true;

  // On récupère la couche de tuiles (tileLayer) pour écouter le chargement
  const tileLayer = Object.values(map._layers).find(layer => layer instanceof L.TileLayer);

  // Seuil de distance en pixels : si le point suivant est à moins de X pixels, on le saute.
  // Réduire cette valeur (ex: 40) permet un tracé plus précis mais plus exigeant en CPU.
  const PIXEL_THRESHOLD = 200;

  // Du zoom 10 au zoom 15
  for (let zoom = 10; zoom <= 15; zoom++)
  {
    // Force le zoom et attend un peu
    map.setZoom(zoom);
    const delayMs = 2 * jitteredDelay();
    await new Promise(resolve => setTimeout(resolve, delayMs));

    // Parcourt tout l'itinéraire
    let lastProjectedPoint = null;
    for (let i = 0; i < lNbPoints; i++)
    {
      const point = gItineraire[i];
      const latLng = L.latLng(point.lat, point.lon);

      // Vérification de la distance par rapport au dernier point affiché (en pixels)
      if (i > 0 && i < lNbPoints - 1)
      {
        const currentProjectedPoint = map.latLngToLayerPoint(latLng);
        if (lastProjectedPoint)
        {
          const distPixels = currentProjectedPoint.distanceTo(lastProjectedPoint);
          if (distPixels < PIXEL_THRESHOLD)
            continue; // On passe au point suivant de la boucle sans déplacer la carte
        }
        lastProjectedPoint = currentProjectedPoint;
      }
      else
      {
        lastProjectedPoint = map.latLngToLayerPoint(latLng);
      }

      // Avancement en %
      pid('ButMenuSeeParcourir').innerHTML = Math.round(100 * i / lNbPoints) + '%';

      // On déplace la carte avec une animation linéaire et une durée fixe pour plus de fluidité
      map.panTo(latLng, {
        animate: true,
        duration: 0.5,      // Durée de la transition en secondes
        easeLinearity: 1.0, // 1.0 = vitesse constante (supprime l'effet de saccade à l'arrêt)
        noMoveStart: true   // Optimisation : évite de recalculer certains états Leaflet inutilement
      });

      // On attend que les tuiles soient chargées
      await waitTilesLoad(tileLayer, 10000);

      // Délai pour ne pas surcharger le serveur
      const delayMs = jitteredDelay();
      await new Promise(resolve => setTimeout(resolve, delayMs));

      // Si arrêt demandé, on arrête
      if (!gParcourirEnCours)
        break;
    }

    // Si arrêt demandé, on arrête
    if (!gParcourirEnCours)
      break;
  }

  // Remet le bouton zoom dans la position initiale
  console.log("Mémo: " + IsBoutonZoomActif);
  if (IsBoutonZoomActif == 'inactif')
  {
    pid('panChoixZoom').style.display = 'none';
    BoutonEtat('ButMenuSeeZoom', 'inactif');
  }

  // Fin du parcours
  gParcourirEnCours = false;
  console.log("Parcours terminé.");
}

//--------------------------------------------------------------------------------------------------
// Retourne une valeur aléatoire entre 300ms +/- 500ms
//--------------------------------------------------------------------------------------------------
function jitteredDelay()
{
  const baseMs = 400;
  const jitterMs = 100;
  const offset = (Math.random() * 2 - 1) * jitterMs; // [-jitterMs, +jitterMs]
  return (Math.max(0, Math.round(baseMs + offset)));
}

//--------------------------------------------------------------------------------------------------
// Retourne une promesse qui se résout quand le tileLayer a fini de charger
//--------------------------------------------------------------------------------------------------
function waitTilesLoad(tileLayer, timeoutMs)
{
  return new Promise((resolve) =>
  {
    if (!tileLayer || !tileLayer.isLoading())
    {
      resolve();
      return;
    }

    let done = false;
    const finish = () =>
    {
      if (done) return;
      done = true;
      clearTimeout(timer);
      tileLayer.off('load', finish);
      resolve();
    };

    const timer = setTimeout(finish, timeoutMs);
    tileLayer.once('load', finish);
  });
}

//--------------------------------------------------------------------------------------------------
// Gestion de la mise en veille (Wake Lock)
//--------------------------------------------------------------------------------------------------
let wakeLock = null;

//------------------------------------
// Fonction pour ACTIVER le Wake Lock
//------------------------------------
async function ActiverWakeLock()
{
  try
  {
    if ('wakeLock' in navigator)
    {
      // On ne demande le lock que si on ne l'a pas déjà
      if (wakeLock === null)
      {
        wakeLock = await navigator.wakeLock.request('screen');

        // Si le système libère le lock (extinction écran),
        // on remet la variable à null pour permettre une réactivation.
        wakeLock.addEventListener('release', () =>
        {
          console.log('Wake Lock a été libéré par le système');
          wakeLock = null;
        });

        console.log('Wake Lock ON');
      }
    }
  }
  catch (err)
  {
    console.error("Erreur Wake Lock: " + err.name + " " + err.message);
    wakeLock = null;
  }
}

//------------------------------------
// Fonction pour DÉSACTIVER le Wake Lock
//------------------------------------
async function DesactiverWakeLock()
{

  if (wakeLock !== null)
  {
    try
    {
      await wakeLock.release();
      wakeLock = null;
      console.log('Wake Lock OFF');
    }
    catch (err)
    {
      console.log("Wake Unlock Error");
    }
  }
}