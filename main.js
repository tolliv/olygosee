//==================================================================================================
// OlySee : fichier principal
//==================================================================================================
const NOM_ITINERAIRE_DEFAUT = "(aucun itinéraire)";
const PRENOM_DEFAUT = "Non renseigné";
var gPrenom = PRENOM_DEFAUT;
var gPositions = [];
var gNomItineraire = NOM_ITINERAIRE_DEFAUT;
var gItineraire = [];
var gDistanceTotaleItineraire = 0;
var gDistanceParcourue = 0;
var gCurrentZoom = 5;
var gCurrentCenter = [46.5397, 2.4303];
var gRafraichirEnCours = false;
var gMapInitialized = false;
var gAffichagePositions = 'last';
var gPassageCntAdmin = 0;
const C_OR = "🟨"; // ⌛🟧
const C_OK = "🟩"; // 👍✅🆗🟩
const C_KO = "🟥"; // 🟥
const C_DIV = "<div style='height: 4px;'></div>";

//----- Démarrage de l'application -----
document.addEventListener('DOMContentLoaded', function()
{
  Log("********** Démarrage de l'application **********");
  observer.observe(pid('panBottomContainer'));
});

//----- Observer sur le redimmensionnement -----
const observer = new ResizeObserver(() =>
{
  // Redimensionnement de panTopContainer
  const heightBottom = pid('panBottomContainer').offsetHeight;
  pid('panTopContainer').style.bottom = (heightBottom + 1) + "px";

  // On peut afficher la carte maintenant
  if (gMapInitialized == false)
  {
    gMapInitialized = true;
    Run();
  }
});

//--------------------------------------------------------------------------------------------------
// Raccourci sur les éléments du DOM
//--------------------------------------------------------------------------------------------------
function pid(id)
{
  const element = document.getElementById(id);
  if (element == null)
    console.warn("Element NULL (" + id + ")");
  return(element);
}

//--------------------------------------------------------------------------------------------------
// Sleep
//--------------------------------------------------------------------------------------------------
const sleep = ms => new Promise(res => setTimeout(res, ms));


//--------------------------------------------------------------------------------------------------
// Vérification d'un version plus récente
//--------------------------------------------------------------------------------------------------
async function verifierGlobalDateRef()
{
  if (IsConnected())
  {
    try
    {
      const urlSansCache = "./GlobalDate.ref?t=" + Date.now();
      const response = await fetch(urlSansCache,
      {
        method: "GET",
        cache: "no-store",
        headers:
        {
          "Cache-Control": "no-cache, no-store, must-revalidate",
          "Pragma": "no-cache",
          "Expires": "0"
        }
      });

      if (!response.ok)
      {
        console.error("Erreur lecture GlobalDate.ref");
        return;
      }

      const texteServeur = (await response.text()).trim();
      if (!texteServeur)
      {
        console.error("GlobalDate.ref est vide.");
        return;
      }

      // Nouvelle référence détectée sur le serveur
      const refLocale = "2701.02a";
      Log("Version locale : " + refLocale + " / " + " Version serveur : " + texteServeur);
      if (refLocale !== texteServeur)
      {
        window.location.reload();
      }
    }
    catch (erreur)
    {
      console.error("Erreur lors de la vérification de GlobalDate.ref :", erreur);
    }
  }
}

//--------------------------------------------------------------------------------------------------
// Connexion réseau
//--------------------------------------------------------------------------------------------------
function IsConnected()
{
  let lConnected = navigator.onLine;
//  lConnected = false;     // Mode DEBUG : simulation pas de réseau (commenter si RELEASE)
  return(lConnected);
}

//--------------------------------------------------------------------------------------------------
// Vérification des ID
//--------------------------------------------------------------------------------------------------
async function Run()
{
  // Création nom de domaine
  getServerSee();

  // Affichage du panneau de démarrage
  pid('PanStatusSeeText').innerHTML = "";
  AjouteTexteChargement("<span style='font-size: 1.2em;color: #00F;'><b>OlySee</b></span>&nbsp;&nbsp;<small>version2701.02a</small>");
  AjouteTexteChargement("<br><br>");

  // Lit les paramètres depuis le local storage
  AjouteTexteChargement(C_OR + " Configuration..");
  await LitParametresSee();
  RemplaceTexteChargement(C_OK + " Configuration" + C_DIV);

  // ID
  AjouteTexteChargement(C_OR + " ID de l'utilisateur..");
  if (API_URL == "")
    RemplaceTexteChargement(C_KO + " ID de l'utilisateur" + C_DIV);
  else
    RemplaceTexteChargement(C_OK + " ID de l'utilisateur" + C_DIV);

  // On passe en mode OlySee
  localStorage.setItem('AppliDirecte', 'See');

  // Lancement du MAIN
  AfficheMain();
}

//--------------------------------------------------------------------------------------------------
// Copie dans le presse papier
//--------------------------------------------------------------------------------------------------
async function copierDansPressePapier(texte)
{
  try
  {
    await navigator.clipboard.writeText(texte);
  }
  catch (err)
  {
    console.error("Erreur lors de la copie : ", err);
  }
}

//--------------------------------------------------------------------------------------------------
// Renvoie : [Nombre] + Texte + 's' conditionné par Nombre
//--------------------------------------------------------------------------------------------------
function S(nombre, texte, flagNombre = true)
{
  let textefinal = "";
  if (flagNombre)
    textefinal += nombre + " ";
  textefinal += texte;
  if (nombre > 1)
    textefinal += "s";
  return (textefinal);
}

//--------------------------------------------------------------------------------------------------
// Ajoute un texte de chargement
//--------------------------------------------------------------------------------------------------
let gTexteChargement = "";
function AjouteTexteChargement(texte)
{
  gTexteChargement = pid('PanStatusSeeText').innerHTML; // Mémorise le texte avant modification
  pid('PanStatusSeeText').innerHTML += texte;
}
function RemplaceTexteChargement(texte)
{
  pid('PanStatusSeeText').innerHTML = gTexteChargement; // Restore le texte initial
  pid('PanStatusSeeText').innerHTML += texte;
}

//--------------------------------------------------------------------------------------------------
// Affichage du main
//--------------------------------------------------------------------------------------------------
async function AfficheMain()
{
  // Si on a un ID valide
  if (API_URL !="")
  {
    // Prénom et marqueurs
    await LecturePrenom();
    Log("Prénom = " + gPrenom);
    CreationMarqueurs();

    // Chargement Positions
    AjouteTexteChargement(C_OR + " Chargement des positions.. ");
    const lRetChargementPositions  = await ChargementPositions();
    RemplaceTexteChargement(C_OK + " Chargement des positions" + C_DIV);

    // Lecture du nom et de l'itinéraire
    AjouteTexteChargement(C_OR + " Chargement de l'itinéraire..");
    await LectureNomItinéraire();
    Log("Nom itinéraire = " + gNomItineraire);
    AfficheNomItineraire();
    pid('txtNomItineraire').style.display = 'block';
    const lRetChargement = await ChargementItineraire();
    RemplaceTexteChargement(C_OK + " Chargement de l'itinéraire" + C_DIV);
  }

  // Affiche le prénom avec le vrai ou celui par défaut
  AffichePrenom();

  // On efface les panels de démarrage et de chargement
  pid('panChargement').style.display = 'none';

  // Afficher le panel principal
  pid('panAffichagePrincipal').style.display = 'flex';

  AjouteTexteChargement(C_OR + " Affichage de la carte ..");
  AfficheCarte();

  if (gItineraire.length > 0)
  {
    CalculeDistanceTotaleEtParcourue(); // TODO ne le mettre qu'une seule fois
    AfficheRattachements();
    AfficheItineraire();
  }

  AffichePositions();
  if (gItineraire.length > 0)
  {
    CalculeDistanceTotaleEtParcourue();
    AfficheProgression();
  }

  RemplaceTexteChargement(C_OK + " Affichage de la carte" + C_DIV);
  await sleep(500);
  pid('PanStatusSee').style.display = 'none';
}

//--------------------------------------------------------------------------------------------------
// Affiche le prénom
//--------------------------------------------------------------------------------------------------
function AffichePrenom()
{
  pid('txtPrenom').innerHTML = "<small>Suivi de </small><b>" + gPrenom + "</b>";
}

//--------------------------------------------------------------------------------------------------
// Affiche nom itinéraire
//--------------------------------------------------------------------------------------------------
function AfficheNomItineraire()
{
  pid('txtNomItineraire').innerHTML = "Itinéraire <b>" + gNomItineraire + "</b>";
}

//--------------------------------------------------------------------------------------------------
// Récupère le nom de la ville de la famille qui consulte
//--------------------------------------------------------------------------------------------------
async function getIPlocation()
{
  try
  {
    const response = await fetch('https://ipwho.is/');
    const data = await response.json();
    if (data.success == true)
      detailConsultant = data.city + " (" + data.postal + ")";
    else
      detailConsultant = "Localisation inconnue";
  }
  catch (e)
  {
    detailConsultant += "(quidam)";
  }
  return (detailConsultant);
}

//--------------------------------------------------------------------------------------------------
// Chargement des Positions (100) depuis la base de données
// Si mode Famille, on enregistre la consultations
//--------------------------------------------------------------------------------------------------
async function ChargementPositions()
{
  let lRet = "";
  let htmlInt = "";
  let longueurPositions = 0;
  let longueurPrev = 0;

  //----- CONSULTATION -----
  // const detailConsultant = await getIPlocation();
  // Log("Consultant: " + detailConsultant);

  // Mémorise cette consultation si mode famille

  if (IsConnected())
  {
    Log("Mode Admin : " + pid('TxtTestCode').innerHTML);
    if (pid('TxtTestCode').innerHTML != "OK")
    {
      Log("Mode famille, mémorisation consultation");
      const lDate = DateSupabase();
      const nouveauPoint =
      {
          date: lDate,
          user: USER,
          type: 200,
          msg: ""
      };
      lRet = await SupabaseWrite(nouveauPoint);
      if (lRet != "OK")
      {
        // TODO cas d'erreur
      }
    }
  }

  //----- POSITIONS -----
  if (IsConnected())
  {
    // Compte le nombre de points avant de les charger
    const lCmd = "user=eq." + USER
               + "&type=eq.100"     // Type trace
               + "&order=id.asc"
               + "&limit=0";        // Ne charge rien
    let { status, count } = await SupabaseCount(lCmd);
    if (status == "OK")
    {
      longueurPositions = count;
      gPositions = [];                // Effacement avant la lecture
      if (longueurPositions > 0)
      {
        let offset = 0;

        // Limitation par GET
        const batchSize = 1000;
        while (1)
        {
          const lCmd = "user=eq." + USER
                     + "&type=eq.100"     // Type trace
                     + "&order=id.asc"
                     + "&offset=" + offset
                     + "&limit=" + batchSize;
          let { status, length, data } = await SupabaseRead(lCmd);

          // Si erreur
          if (status != "OK")
            break;

          // Si OK
          else
          {
            // Nouveaux points
            if (length > 0)
            {
              gPositions = gPositions.concat(data);
              longueurPrev = gPositions.length;

              // Sinon, on continue avec la prochaine page
              offset += batchSize;
             }

            // Fin du chargement
             else
                break;
          }
        }

        // Fin du chargement
        if (status !== "OK")
          Log("Erreur chargement positions : " + status);
        else
          Log("Chargement positions OK " + gPositions.length + " points");
        lRet = status;
      }

      // Aucun point mais ce n'est pas une erreur
      else
      {
        Log("Aucune position mémorisée");
        lRet = "OK";
      }
    }
    else
    {
      lRet = status;
    }

    // Mémorisation dans le localstorage même si le tableau est vide
    localStorage.setItem('OlySee_positions', JSON.stringify(gPositions));
  }

  // Pas de connexion, on récupère ce qu'il y a dans le localstorage
  else
  {
    gPositions = JSON.parse(localStorage.getItem('OlySee_positions'));
    Log("Pas de connexion pour les Positions, restore : " + gPositions.length + " points");
  }

  // Affichage et retour
  AfficheNbPositions();
  return (lRet);
}

//--------------------------------------------------------------------------------------------------
// Affichage nombre de positions dans le panneau admin
//--------------------------------------------------------------------------------------------------
function AfficheNbPositions()
{
  const nbPositions = gPositions.length;
  pid('txtAdminNbPositions').innerHTML = S(nbPositions, "position");
}

//--------------------------------------------------------------------------------------------------
// Chargement de l'itinéraire depuis la base de données
// Retourne un status
//--------------------------------------------------------------------------------------------------
async function ChargementItineraire()
{
  let lRet = "";
  let htmlInt = "";
  let longueurItineraire = 0;
  let longueurPrev = 0;

  if (IsConnected())
  {
    // Vérifie si l'itinéraire a été modifié sur la base de données et doit être rechargé
    const lDoitEtreRafraichi = await VerifieMAJitineraire();
    if (lDoitEtreRafraichi)
    {
      pid('panChargement').style.display = 'block';

      htmlInt = "<br><b>Chargement de l'itinéraire</b><br>";
      pid('panChargement').innerHTML = htmlInt;

      // Compte le nombre de points avant de les charger
      const lCmd = "user=eq." + USER
                 + "&type=eq.0"
                 + "&order=id.asc"
                 + "&limit=0";        // Ne charge rien
      let { status, count } = await SupabaseCount(lCmd);
      if (status == "OK")
      {
        longueurItineraire = count;
        htmlInt += "Itinéraire (" + longueurItineraire + " points) : ";
        pid('panChargement').innerHTML = htmlInt + "0%";

        if (longueurItineraire > 0)
        {
          gItineraire = [];
          let offset = 0;

          // Limitation par GET
          const batchSize = 1000;
          while (1)
          {
            const lCmd = "user=eq." + USER
                       + "&type=eq.0"
                       + "&order=id.asc"
                       + "&offset=" + offset
                       + "&limit=" + batchSize;
            let { status, length, data } = await SupabaseRead(lCmd);

            // Si erreur
            if (status != "OK")
              break;

            // Si OK
            else
            {
              // Nouveaux points
              if (length > 0)
              {
                gItineraire = gItineraire.concat(data);
                for (let x = longueurPrev; x < gItineraire.length; x++)
                {
                  pid('panChargement').innerHTML = htmlInt + "<b>"+ Math.round(100*x/longueurItineraire) + "%</b>";
                }
                await sleep(50);
                longueurPrev = gItineraire.length;

                // Sinon, on continue avec la prochaine page
                offset += batchSize;
               }

              // Fin du chargement
               else
                  break;
            }
          }

          // Fin du chargement
          if (status !== "OK")
            Log("Erreur chargement itinéraire : " + status);
          else
            Log("Chargement itinéraire OK " + gItineraire.length + " points");
          lRet = status;
        }

        // Aucun point mais ce n'est pas une erreur
        else
          lRet = "OK";
      }
      else
        lRet = status;

      pid('panChargement').style.display = 'none';

      // Mémorisation dans le localstorage même si le tableau est vide
      localStorage.setItem('OlySee_itineraire', JSON.stringify(gItineraire));

      // Si l'itinéraire n'est pas vide, on mémorise sa date
      let lDate = "";
      if (gItineraire.length > 0)
        lDate = gItineraire[0].date;
      else
        lDate = DateSupabase();

      localStorage.setItem('OlySee_date_itineraire', lDate);
      lRet = "OK";
    }

    // Itinéraire à jour, on récupère celui du local storage
    // On a aussi le cas où aucun itinéraire n'a été chargé avant
    else
    {
      gItineraire = JSON.parse(localStorage.getItem('OlySee_itineraire')) ?? [];
      if (gItineraire.length > 0)
      {
        Log("Itinéraire mémorisé déjà à jour : " + gItineraire.length + " points");
        lRet = "OK";
      }
      else
      {
        Log("Aucun itinéraire mémorisé");
        lRet = "OK";
      }
    }
  }

  // Pas de connexion
  else
  {
    gItineraire = JSON.parse(localStorage.getItem('OlySee_itineraire'));
    Log("Pas de connexion pour l'itinéraire mais restore : " + gItineraire.length + " points");
    lRet = "OK";
  }
  return(lRet);
}

//--------------------------------------------------------------------------------------------------
// Vérification si l'itinéraire a été modifié sur la base de données
//--------------------------------------------------------------------------------------------------
async function VerifieMAJitineraire()
{
  let lDoitEtreRafraichi = false;
  let lRet;
  let lCmd;

  // Lecture du dernier point de l'itinéraire
  lCmd = "user=eq." + USER
       + "&type=eq.0"
       + "&order=date.desc"
       + "&limit=1";
  lRet = await SupabaseRead(lCmd);

  // Si au moins un point, on compare la date avec cette du local storage
  if (lRet.status == 'OK' && lRet.data && lRet.data.length > 0)
  {
    const lDate = lRet.data[0].date;
    const lDateMemorisee = localStorage.getItem('OlySee_date_itineraire') ?? "0";
    if (lDate != lDateMemorisee)
      lDoitEtreRafraichi = true;
  }

  return (lDoitEtreRafraichi);
}

//--------------------------------------------------------------------------------------------------
// Activation/Désactivation d'un bouton
//--------------------------------------------------------------------------------------------------
function BoutonEtat(bouton, etat)
{
  const but = pid(bouton);
  if (etat == 'actif')
  {
    but.style.backgroundColor = '#FC8';
    but.style.color = '#000';
    but.style.border = '3px solid #DA6';
    but.state = 'actif';
  }

  if (etat == 'inactif')
  {
    but.style.backgroundColor = '#444';
    but.style.color = '#FFF';
    but.style.border = '3px solid #444';
    but.state = 'inactif';
  }
}

//--------------------------------------------------------------------------------------------------
// Met à jour la position du randonneur sur la barre
//--------------------------------------------------------------------------------------------------
async function AfficheProgression()
{
  // Debug
//   gDistanceTotaleItineraire = 20000;
//   gDistanceParcourue = 1000;
  // Debug

  let lTotale = Math.round(gDistanceTotaleItineraire * 10) / 10;
  let lTotaleStr;
  if (lTotale >= 1000)
  {
    lTotale = Math.round(lTotale);
    lTotaleStr = lTotale.toFixed(0);
  }
  else
  {
    lTotaleStr = lTotale.toFixed(1);
  }
  let lParcourue = Math.round(gDistanceParcourue * 10) / 10;
  const lRestant = lTotale - lParcourue;
  const lPourcentage = Math.round(lParcourue * 100 / lTotale);

  // Echelle des distances
  pid('spanDistanceMin').innerHTML = "<b>" + 0 + "</b><small>km</small>";
  pid('spanDistanceMax').innerHTML = "<b>" + lTotaleStr + "</b><small>km</small>";

  // Calcul général de la progression
  let p = Math.max(0, Math.min(100, lPourcentage));

  // Calcul de la position graphique de l'avancement (en retranchant 13 pixels pour centrer le curseur)
  const largeurProgression = pid('progressionRestante').offsetWidth;

  // Si on a des positions
  if (gPositions.length > 0)
  {
    const pos = gPositions[gPositions.length - 1];
    const lDate = (pos.date).toString();
    const lDateAffichee = FormaterDateRelative(lDate);

    //----- Affichage du curseur  -----
    // Image du curseur
    if (pos.poi == 1) // Début
      pid('imgCurseur').src = IconeDebut.options.iconUrl;
    if (pos.poi == 2) // Position
      pid('imgCurseur').src = IconePosition.options.iconUrl;
    if (pos.poi == 3) // Bivouac
      pid('imgCurseur').src = IconeBivouac.options.iconUrl;
    if (pos.poi == 4) // Fin
      pid('imgCurseur').src = IconeFin.options.iconUrl;
    pid('imgCurseur').style.opacity = '1';

    // positionPx = trait vertical de référence
    const positionPx = (pid('progressionRestante').offsetLeft + largeurProgression * p / 100 - 12);
    pid('imgCurseur').style.left = positionPx.toFixed(0)+ 'px';

    //----- Tracé parcouru et Tracé restant -----
    // Barre de progression
    const positionRestante = largeurProgression * p / 100;
    pid('progressionParcourue').style.opacity = '1';
    pid('progressionParcourue').style.width = positionRestante.toFixed(0) + 'px';

    //----- Attente de la fin de déplacement de la position pour afficher le reste -----
    let flagFini = false;
    if (p > 0)
    {
      pid('imgCurseur').addEventListener('transitionend', () =>
      {
        flagFini = true;
      }, { once: true });
    }
    else
      flagFini = true;
    let count = 0;
    for (count = 0; count < 15; count++)
    {
      if (flagFini == true)
        break;
      await sleep(100);
    }

    //----- Remplissage du pourcentage d'avancement -----
    // lPourcentage à 100% si on est à la fin
    if (pos.poi == 4) // Fin
      pid('txtPourcentage').innerHTML = "100<small>%</small>";

    // Pas la fin, on affiche le % normal
    else
      pid('txtPourcentage').innerHTML = p.toFixed(0) + "<small>%</small>";

    //----- Affichage de la date de la dernière position -----
    pid('txtHeurePosition').style.display = 'block';
    pid('txtHeurePosition').innerHTML = "<b>" + lDateAffichee.j + "</b><br>" + lDateAffichee.h;
    const largeurDate = pid('panDateHeure').offsetWidth;
    let positionDateHeure, positionLientDateHeure;
    if (p < 50)
    {
      positionLientDateHeure = positionPx + 19;
      positionDateHeure = positionPx + 40;
    }
    else
    {
      positionLientDateHeure = positionPx - 20;
      positionDateHeure = positionPx - largeurDate - 10;
    }
    pid('panDateHeure').style.left = positionDateHeure.toFixed(0) + 'px';
    pid('panDateHeure').style.opacity = '1';
    pid('spanLienDateHeure').style.left = positionLientDateHeure.toFixed(0) + 'px';
    pid('spanLienDateHeure').style.opacity = '1';

    //----- Affichage distances Parcourue et Restante -----
    pid('txtDistanceParcourue').style.display = 'block';
    pid('txtDistanceParcourue').innerHTML = "<b>" + lParcourue.toFixed(1) + "</b><small>km</small>"
                                       + " | <b>" + lRestant.toFixed(1) + "</b><small>km</small>";
    const xP = pid('panDateHeure').offsetLeft;
    pid('txtDistanceParcourue').style.left = xP.toFixed(0) + 'px';
  }

  // Pas de position en mémoire
  else
  {
    pid('imgCurseur').style.opacity = '0';
    pid('panDateHeure').style.opacity = '0';
    pid('progressionParcourue').style.opacity = '0';
    pid('spanLienDateHeure').style.opacity = '0';
    pid('txtDistanceParcourue').style.display = 'none';
    pid('txtDistanceRestante').style.display = 'none';
  }
}

//--------------------------------------------------------------------------------------------------
// Calcule la distance totale et la distance parcourue
//--------------------------------------------------------------------------------------------------
function CalculeDistanceTotaleEtParcourue()
{
  gDistanceTotaleItineraire = 0;
  gDistanceParcourue = 0;
  const R = 6371;                                                   // Rayon moyen de la Terre en km

  if (gItineraire.length < 2) return;

  let dernierePosition = 0;
  if (gPositions.length > 0)
    dernierePosition = gPositions[gPositions.length - 1].numeroPointItineraire;;

  // Parcourt tous les points de l'itinéraire
  for (let i = 0; i < gItineraire.length - 1; i++)
  {
    const p1 = gItineraire[i];
    const p2 = gItineraire[i + 1];
    const dLat = (p2.lat - p1.lat) * Math.PI / 180;
    const dLon = (p2.lon - p1.lon) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(p1.lat * Math.PI / 180) * Math.cos(p2.lat * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    gDistanceTotaleItineraire += distance;

    // Mémorisation directement dans gIinéraire[]
    gItineraire[i].distanceParcourue = gDistanceTotaleItineraire;

    // Position actuelle
    if (i == dernierePosition)
    {
      gDistanceParcourue = gDistanceTotaleItineraire;
    }
  }

  // Cas particulier du dernier point
  if (dernierePosition == (gItineraire.length - 1) )
      gDistanceParcourue = gDistanceTotaleItineraire;

  // Mémorisation du dernier point de gIinéraire[]
  gItineraire[gItineraire.length - 1].distanceParcourue = gDistanceTotaleItineraire;
}


//--------------------------------------------------------------------------------------------------
// Calcule une distance approximative mais très rapide pour les courtes distances.
// On retourne la distance au carré pour éviter la racine carrée (Math.sqrt)
//--------------------------------------------------------------------------------------------------
function calculeDistanceEntrePoints(p1, p2)
{
  // 111.32 km est la distance approximative d'un degré de latitude
  const ky = 111.32;

  // On ajuste la longitude en fonction de la latitude moyenne
  const kx = Math.cos(p1.lat * Math.PI / 180) * 111.32;
  const dx = (p1.lon - p2.lon) * kx;
  const dy = (p1.lat - p2.lat) * ky;
  return(dx * dx + dy * dy);
}

//--------------------------------------------------------------------------------------------------
// Affiche les rattachements des positions à l'itinéraire (point le plus proche)
// Contraintes :
// - le point Départ doit se trouver dans le 1er tiers de l'itinéraire
// - les points suivants se font entre le point précédent et la fin de l'itinéraire
//--------------------------------------------------------------------------------------------------
function AfficheRattachements()
{
  let indexPosition = 0;
  let distanceMin = Infinity;
  let indexLePlusProche = 0;
  let lIndexStart, lIndexStop;

  // Pour chaque position mémorisée
  for (let p = 0; p < gPositions.length; p++)
  {
    pos = gPositions[p];
    distanceMin = Infinity;
    indexPosition++;

    //----- Définition des limites de recherche -----
    // Cas Début de la rando (entre le début et le tiers de l'itinéraire)
    if (pos.poi == 1)
    {
      lIndexStart = 0;
      lIndexStop = Math.floor(gItineraire.length*1/3);
    }

    // Après, on regarde le point d'itinéraire le plus proche à partir du point précédent
    else
    {
      lIndexStart = indexLePlusProche;
      lIndexStop = gItineraire.length;
    }

    // On cherche dans tout l'itinéraire le point le plus proche de la position actuelle
    for (let i = lIndexStart; i < lIndexStop; i++)
    {
      const d = calculeDistanceEntrePoints(pos, gItineraire[i]);
      if (d < distanceMin)
      {
        distanceMin = d;
        indexLePlusProche = i;
      }
    }

    // On stocke l'index trouvé
    pos.numeroItineraire = 0;                           // Numéro de l'itinéraire (pas encore utilisé)
    pos.numeroPointItineraire = indexLePlusProche;      // Numéro du point de l'itinéraire
    pos.distance = Math.sqrt(distanceMin);
//    Log("Position " + indexPosition +" -> point " + indexLePlusProche + " (Dist: " + pos.distance.toFixed(3) + " km) " + "POI : " + pos.poi + "  Start=" + lIndexStart + " Stop=" + lIndexStop);
  }
}

//--------------------------------------------------------------------------------------------------
// Calculs par rapport à la position actuelle
// - Position sur l'itinéraire
// - Distance parcourue
// - Distance restante
// Retourne le texte à afficher dans le popup
//--------------------------------------------------------------------------------------------------
function CalculsPositionActuelle(pos)
{
  let indexPosition = 0;
  let distanceMin = Infinity;
  let indexLePlusProche = 0;
  let lIndexStart, lIndexStop;
  let lTexteBulle = "";

  // Boucle unique
  do
  {
    // Si Itinéraire vide
    if (gItineraire.length == 0)
    {
      break;
    }

    // Si aucune position mémorisée
    const nbPositions = gPositions.length;
    if (nbPositions == 0)
    {
      lIndexStart = 0;
      lIndexStop = Math.floor(gItineraire.length*1/3);
    }

    // Si au moins une position mémorisée, on part de la plus récente
    else
    {
      lIndexStart = 0;
      lIndexStop = gItineraire.length;
    }

    // On cherche dans tout l'itinéraire le point le plus proche de la position actuelle
    for (let i = lIndexStart; i < lIndexStop; i++)
    {
      const d = calculeDistanceEntrePoints(pos, gItineraire[i]);
      if (d < distanceMin)
      {
        distanceMin = d;
        indexLePlusProche = i;
      }
    }

    // Calcule et prépare le texte à afficher
    const lTotale = Math.round(gDistanceTotaleItineraire * 10) / 10;
    const lParcourue = Math.round(gItineraire[indexLePlusProche].distanceParcourue * 10) / 10;
    const lRestante = lTotale - lParcourue;
    const lAvancement = Math.round(100 * lParcourue / lTotale);
    console.log("lTotale=" + lTotale + " lParcourue=" + lParcourue + " lRestante=" + lRestante + " lAvancement=" + lAvancement + "%");

    const lDateHeure = DateSupabase();
    const lDate = FormaterDateRelative(lDateHeure.toString());
    lTexteBulle += "<span style='font-size: 1.1em; color: #008;'><b>" + lDate.h + "</b></span>";
    lTexteBulle += "</span>&nbsp;<span style='color: #FFF; background: #000;'><b>&nbsp;" + lAvancement.toFixed(0) + "<small>%</small>&nbsp;</b></span><br>"
    if (gItineraire.length > 0) lTexteBulle += "<b>Parcouru:</b> " + lParcourue.toFixed(1) + "km - <b>Restant:</b> " + lRestante.toFixed(1) + "km<br>";
    lTexteBulle += "<b>Position:</b> " + pos.lat.toFixed(6) + "," + pos.lon.toFixed(6) + "&nbsp;+/- " + pos.prec.toFixed(0) + "m<br>";
    lTexteBulle += "<b>Alt:</b> " + pos.alt.toFixed(0) + "m<br>";

  } while (0);

  return (lTexteBulle);
}

//--------------------------------------------------------------------------------------------------
// Rafraichir tout
// 'partial' : tout sauf l'itinéraire
// 'all'     : tout y compris l'itinéraire
//--------------------------------------------------------------------------------------------------
async function SeeRafraichir(pMode)
{
  // Uniquement si pas en cours
  if (gRafraichirEnCours == false)
  {
    gRafraichirEnCours = true;

    // Mémorise vue actuelle avant de rafraichir
    gCurrentZoom = map.getZoom();
    gCurrentCenter = map.getCenter();

    //---------- Remet tout à 0 ----------
    // Remet les curseurs à 0 rapidement
    const backupTransitionBarre = pid('progressionParcourue').style.transition;
    const backupTransitionImage = pid('imgCurseur').style.transition;
    pid('progressionParcourue').style.transition = 'width 0s ease';
    pid('imgCurseur').style.transition = 'left 0s ease';
    pid('imgCurseur').style.left = '0%';
    pid('imgCurseur').style.opacity = '0';

    pid('spanLienDateHeure').style.opacity = '0';
    pid('panDateHeure').style.opacity = '0';
    pid('progressionParcourue').style.width = '0%';
    pid('txtDistanceParcourue').innerHTML = "";
    pid('txtDistanceRestante').innerHTML = "";

    // Effacement
    if (pMode == 'all')
    {
      // Efface l'itinéraire et les marqueurs mais pas la carte
      map.eachLayer(function (layer)
      {
        // On ne supprime pas la couche de tuiles (TileLayer)
        if (layer instanceof L.Polyline || layer instanceof L.Marker || layer instanceof L.CircleMarker)
        {
          map.removeLayer(layer);
        }
      });
    }
    else // 'partial'
    {
      // N'efface que les marqueurs
      map.eachLayer(function (layer)
      {
        // On ne supprime pas la couche de tuiles (TileLayer)
        if (layer instanceof L.Marker || layer instanceof L.CircleMarker)
        {
          map.removeLayer(layer);
        }
      });
    }

    // Attente pour que tout soit effacé
    await sleep(300);
    pid('progressionParcourue').style.transition = backupTransitionBarre;
    pid('imgCurseur').style.transition = backupTransitionImage;

    //---------- Relire tout ----------
    if (API_URL != "")
    {
      await LecturePrenom();
      CreationMarqueurs();
    }
    AffichePrenom();

    // Rechargement de l'itinéraire
    if (API_URL != "")
    {
      if (pMode == 'all')
      {
        await LectureNomItinéraire();
        const lRetChargementItineraire = await ChargementItineraire();

        // Rechargement des positions
        const lRetChargementPositions  = await ChargementPositions();
      }
    }
    AfficheNomItineraire();

    if (gItineraire.length > 0) CalculeDistanceTotaleEtParcourue();
    if (gItineraire.length > 0) AfficheRattachements();
    if (gItineraire.length > 0) AfficheItineraire();

    AffichePositions();
    if (gItineraire.length > 0) CalculeDistanceTotaleEtParcourue();
    if (gItineraire.length > 0) AfficheProgression();
  }

  // Fin du rafraichissement
  gRafraichirEnCours = false;

  // Bouton désactivé
}

//--------------------------------------------------------------------------------------------------
// Lecture du nom de l'itinéraire
//--------------------------------------------------------------------------------------------------
async function LectureNomItinéraire()
{
  let lRet = "";

  // Si réseau
  if (IsConnected())
  {
    lRet = await SupabaseReadNomItineraire();
    if (lRet.status == "OK" && lRet.length > 0)
      gNomItineraire = lRet.data[0].msg;
    else
      gNomItineraire = NOM_ITINERAIRE_DEFAUT;
    localStorage.setItem('SeeNomItineraire', gNomItineraire);
  }

  // Si pas de réseau
  else
  {
    gNomItineraire = localStorage.getItem('SeeNomItineraire');
  }
}

//--------------------------------------------------------------------------------------------------
// Lit le Prénom
//--------------------------------------------------------------------------------------------------
async function LecturePrenom()
{
  let lRet = "";

  // Si réseau
  if (IsConnected())
  {
    lRet = await SupabaseReadPrenom();
    if (lRet.status == "OK" && lRet.length > 0)
      gPrenom = lRet.data[0].msg;
    else
      gPrenom = PRENOM_DEFAUT;
    localStorage.setItem('SeePrenom', gPrenom);
  }

  // Si pas de réseau
  else
  {
    gPrenom = localStorage.getItem('SeePrenom');
  }
}

//--------------------------------------------------------------------------------------------------
// Création des marqueurs à partir du Prénom
// Tous avec la lettre ${initiale}
//--------------------------------------------------------------------------------------------------
function CreationMarqueurs()
{
  const lettre = gPrenom[0];

  // Icones dynamiques                            Texte   Fond
  IconeDebut =         createDynamicIcon(lettre, '#000', '#0F0');
  IconeFin =           createDynamicIcon(lettre, '#FFF', '#F00');
  IconePosition =      createDynamicIcon(lettre, '#FFF', '#008');
  IconeBivouac =       createDynamicIcon(lettre, '#FFF', '#83A');
  IconeRepas =         createDynamicIcon(lettre, '#000', '#9DF');

  // Icones statiques
  createStaticIcons();

  // Attribution des images
  pid('imgCurseur').src = IconePosition.options.iconUrl;
  pid('imgCurseur').style.width = '26px';
  pid('imgCurseur').style.height = '26px';

  pid('imgLegendeDebut').src = IconeDebut.options.iconUrl;
  pid('imgLegendeDebut').style.width = '20px';
  pid('imgLegendeDebut').style.height = '20px';

  pid('imgLegendePosition').src = IconePosition.options.iconUrl;
  pid('imgLegendePosition').style.width = '20px';
  pid('imgLegendePosition').style.height = '20px';

  pid('imgLegendeRepas').src = IconeRepas.options.iconUrl;
  pid('imgLegendeRepas').style.width = '20px';
  pid('imgLegendeRepas').style.height = '20px';

  pid('imgLegendeBivouac').src = IconeBivouac.options.iconUrl;
  pid('imgLegendeBivouac').style.width = '20px';
  pid('imgLegendeBivouac').style.height = '20px';

  pid('imgLegendeFin').src = IconeFin.options.iconUrl;
  pid('imgLegendeFin').style.width = '20px';
  pid('imgLegendeFin').style.height = '20px';
}

//--------------------------------------------------------------------------------------------------
// Partager l'adresse pour la famille ou les secours
//--------------------------------------------------------------------------------------------------
async function ButMenuSeePartagerClick()
{
  if (pid('ButMenuSeePartager').state != 'actif')
  {
    BoutonEtat('ButMenuSeePartager', 'actif');
    pid('TxtSuiviDe').innerHTML = "<b>Suivi de " + gPrenom + "</b>";
    const Lienfamille = await GenerationLienFamille();
    pid('TxtLienFamille').innerHTML = Lienfamille;
    pid('panPartageLien').style.display = 'block';
  }
  else
  {
    BoutonEtat('ButMenuSeePartager', 'inactif');
    pid('ButMenuSeePartager').style.border = '1px solid #444';
    pid('panPartageLien').style.display = 'none';
  }
}

//--------------------------------------------------------------------------------------------------
// Générer le lien pour la famille
//--------------------------------------------------------------------------------------------------
async function GenerationLienFamille()
{
  const lBase62 = await encodeSupabaseConfig(API_URL, API_KEY, USER, 0);
  const lLien = gServerSee + "see.html?id=" + lBase62;
  return (lLien);
}

//--------------------------------------------------------------------------------------------------
// Copier le lien pour la famille
//--------------------------------------------------------------------------------------------------
async function ButCopierLienFamilleClick()
{
  BoutonEtat('ButCopierLienFamille', 'actif');
  copierDansPressePapier(pid('TxtLienFamille').innerHTML);
  await sleep(300);
  BoutonEtat('ButCopierLienFamille', 'inactif');
  await sleep(100);
  await ButMenuSeePartagerClick();
}

//--------------------------------------------------------------------------------------------------
// Choix de l'affichage de la position
//--------------------------------------------------------------------------------------------------
function SelectionnerChoixPosition(choix)
{
  let lRefresh = false;
  if (choix == 'last')
  {
    gAffichagePositions = 'last';
    lRefresh = true;
  }
  if (choix == 'all')
  {
    gAffichagePositions = 'all';
    lRefresh = true;
  }

  // Si on doit rafraichir
  if (lRefresh)
  {
    // Efface les marqueurs mais pas la carte ni l'itinéraire
    map.eachLayer(function (layer)
    {
      if (layer instanceof L.Marker)
      {
        map.removeLayer(layer);
      }
    });
    AffichePositions();
  }
}


//========== COMMANDES ADMIN =======================================================================


//--------------------------------------------------------------------------------------------------
// Affiche les commandes admin
//--------------------------------------------------------------------------------------------------
async function ButMenuSeeParamClick()
{
  AfficherEcranParamSee();
  PushNavigationState(ButParamSeeAnnulerClick);
}

//--------------------------------------------------------------------------------------------------
// Charger un itinéraire
//--------------------------------------------------------------------------------------------------
async function ButAdminChargerClick()
{
  BoutonEtat('butAdminCharger', 'actif');

  // Chargement du fichier et écriture dans la base de données
  const lRet = await LoadGPX();
}


//--------------------------------------------------------------------------------------------------
// Modifier le nom de l'itinéraire
//--------------------------------------------------------------------------------------------------
async function ButAdminModifierNomClick()
{
  BoutonEtat('butAdminModifierNom', 'actif');
  pid('TxtTestNomItineraire').innerHTML = "En cours ..";

  // Boucle unique
  do
  {
    let lStatus;

    // Ecriture du nom de l'itinéraire dans la base de données
    const nouveauNomItineraire = pid('txtAdminNomItineraire').value;
    lStatus = await SupabaseWriteNomItineraire(nouveauNomItineraire);
    if (lStatus != "OK")
    {
      await sleep(300);
      pid('TxtTestNomItineraire').innerHTML = lStatus;
      break;
    }

    // Relecture du nom de l'itinéraire
    lStatus = await SupabaseReadNomItineraire();
    if (lStatus.status != "OK" || lStatus.length == 0)
    {
      gNomItineraire = NOM_ITINERAIRE_DEFAUT;
      await sleep(300);
      pid('TxtTestNomItineraire').innerHTML = lStatus.status;
      break;
    }

    gNomItineraire = lStatus.data[0].msg;
    pid('TxtTestNomItineraire').innerHTML = "OK";
  } while (0);

  // Affichage
  gDoitEtreRafraichi = true;
  BoutonEtat('butAdminModifierNom', 'inactif');
}


//--------------------------------------------------------------------------------------------------
// Modifier le Prénom dans la base de données
//--------------------------------------------------------------------------------------------------
async function ButAdminModifierPrenomClick()
{
  BoutonEtat('butAdminModifierPrenom', 'actif');
  pid('TxtTestPrenom').innerHTML = "En cours ..";

  // Boucle unique
  do
  {
    let lStatus;

    // Ecriture du prénom
    const nouveauPrenom = pid('txtAdminPrenom').value;
    lStatus = await SupabaseWritePrenom(nouveauPrenom);
    if (lStatus != "OK")
    {
      await sleep(300);
      pid('TxtTestPrenom').innerHTML = lStatus;
      break;
    }

    // Relecture
    lStatus = await SupabaseReadPrenom();
    if (lStatus.status != "OK")
    {
      gPrenom = PRENOM_DEFAUT;
      await sleep(300);
      pid('TxtTestPrenom').innerHTML = lStatus;
      break;
    }
    gPrenom = lStatus.data[0].msg;
    pid('TxtTestPrenom').innerHTML = "OK";
  } while(0);

  // Affichage
  gDoitEtreRafraichi = true;
  BoutonEtat('butAdminModifierPrenom', 'inactif');
}


//--------------------------------------------------------------------------------------------------
// Effacer Dernière position
//--------------------------------------------------------------------------------------------------
async function ButAdminEffacerDernierePositionClick()
{
  BoutonEtat('butAdminEffacerDernierePosition', 'actif');
  pid('TxtTestEffacerDernierePosition').innerHTML = "En cours ..";
  await sleep(300);

  if (IsConnected() == false)
  {
    pid('TxtTestEffacerDernierePosition').innerHTML = "Pas de réseau";
  }

  else if (gPositions.length > 0)
  {
    const confirmation = await confirmerAction("Voulez-vous vraiment effacer la dernière position ?");
    if (confirmation == true)
    {
      do
      {
        const lRet = await SupabaseEffaceDernierePosition();
        if (lRet != "OK")
        {
          pid('TxtTestEffacerDernierePosition').innerHTML = lRet;
          break;
        }

        gPositions.pop();
        pid('txtAdminNbPositions').innerHTML = S(gPositions.length, "position");
        pid('TxtTestEffacerDernierePosition').innerHTML = "OK";
        gDoitEtreRafraichi = true;
      } while (0);
    }
    else
    {
      pid('TxtTestEffacerDernierePosition').innerHTML = "Annulé";
    }
  }

  else
  {
    pid('TxtTestEffacerDernierePosition').innerHTML = "Aucune position";
  }

  // Affichage
  BoutonEtat('butAdminEffacerDernierePosition', 'inactif');
}

//--------------------------------------------------------------------------------------------------
// Effacer toutes les positions
// On efface aussi les consultations
//--------------------------------------------------------------------------------------------------
async function ButAdminEffacerToutesPositionsClick()
{
  BoutonEtat('butAdminEffacerToutesPositions', 'actif');
  pid('TxtTestEffacerToutesPositions').innerHTML = "En cours ..";
  await sleep(300);

  if (IsConnected() == false)
  {
    pid('TxtTestEffacerToutesPositions').innerHTML = "Pas de réseau";
  }

  else if (gPositions.length > 0)
  {
    const confirmation = await confirmerAction("Voulez-vous vraiment effacer toutes les positions ?");
    if (confirmation == true)
    {
      do
      {
        const lRet = await SupabaseEffaceToutesPositions();
        if (lRet != "OK")
        {
          await sleep(300);
          pid('TxtTestEffacerToutesPositions').innerHTML = lRet;
          break;
        }

        gPositions = [];
        pid('txtAdminNbPositions').innerHTML = S(gPositions.length, "position");
        pid('TxtTestEffacerToutesPositions').innerHTML = "OK";
        gDoitEtreRafraichi = true;
      } while (0);
    }
    else
    {
      pid('TxtTestEffacerToutesPositions').innerHTML = "Annulé";
    }
  }

  // Affichage
  BoutonEtat('butAdminEffacerToutesPositions', 'inactif');
}


//--------------------------------------------------------------------------------------------------
// Effacer toutes les consultations
//--------------------------------------------------------------------------------------------------
async function ButAdminEffacerToutesConsultationsClick()
{
  BoutonEtat('butAdminEffacerToutesConsultations', 'actif');
  pid('TxtTestEffacerConsultations').innerHTML = "En cours ..";

  const lRetConsultations = await SupabaseEffaceConsultations();
  await sleep(300);
  // TODO traiter cas d'erreur
  pid('txtAdminNbConsultations').innerHTML = "0 consultation";
  pid('TxtTestEffacerConsultations').innerHTML = "OK";

  // Affichage
  BoutonEtat('butAdminEffacerToutesConsultations', 'inactif');
}

//--------------------------------------------------------------------------------------------------
// Affiche une boîte de dialogue de confirmation générique.
//--------------------------------------------------------------------------------------------------
async function confirmerAction(message)
{
  return window.confirm(message); // TODO faire une boite plus jolie
}

//--------------------------------------------------------------------------------------------------
// Effacer Tout
//--------------------------------------------------------------------------------------------------
async function ButAdminEffacerToutClick()
{
  BoutonEtat('butAdminEffacerTout', 'actif');
  pid('TxtTestEffacerTout').innerHTML = "En cours ..";

  // Effacement de la base de données
  // Itinéraire
  // Positions
  // Prénom
  // Nom itinéraire
  // Consultations
  const confirmation = await confirmerAction("Voulez-vous vraiment tout réinitialiser ?");
  if (confirmation == true)
  {
    await SupabaseClearAllInformations();
    gItineraire = [];
    gPositions = [];
    pid('txtAdminNbPoints').innerHTML = S(gItineraire.length, "point");
    pid('txtAdminNomItineraire').value = NOM_ITINERAIRE_DEFAUT;
    pid('txtAdminNbPositions').innerHTML = S(gPositions.length, "position");
    pid('txtAdminPrenom').value = PRENOM_DEFAUT;

    await sleep(300);
    pid('TxtTestEffacerTout').innerHTML = "OK";
    gDoitEtreRafraichi = true;
  }
  else
  {
    pid('TxtTestEffacerTout').innerHTML = "Annulé";
  }

  // Affichage
  BoutonEtat('butAdminEffacerTout', 'inactif');
}


//==================================================================================================
// Lecture d'un fichier GPX
//==================================================================================================


//--------------------------------------------------------------------------------------------------
// Charge un fichier GPX, l'analyse et extrait les coordonnées lat,lon,alt
//--------------------------------------------------------------------------------------------------
async function LoadGPX()
{
  pid('TxtTestChargerItineraire').innerHTML = "Sélection ..";
  pid('txtAdminDebug').innerHTML  = "";

  //----- Sélection du fichier et lecture -----
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = '.gpx';
  fileInput.addEventListener('change', async function(event)
  {
    const lFile = event.target.files[0];
    if (!lFile)
    {
      pid('txtAdminDebug').innerHTML += "<br>Erreur sélection fichier";
      return;
    }

    pid('txtAdminDebug').innerHTML += "<br>Fichier sélectionné, nom: " + lFile.name;
    pid('txtAdminDebug').innerHTML += "<br>Fichier sélectionné, taille: " + lFile.size;
    try
    {

      // Lecture du fichier Méthode 1
      let gpxContent1 = "";
      gpxContent1 = await lFile.text();
      pid('txtAdminDebug').innerHTML += "<br>Méthode: file.text";
      pid('txtAdminDebug').innerHTML += "<br>Taille lue: " + gpxContent1.length;
      if (gpxContent1 && gpxContent1.length > 0)
      {
        await LoadGPXSuite(lFile.name, gpxContent1);
      }

      // Lecture du fichier Méthode 2
      else
      {
        let gpxContent2 = "";
        const response = new Response(lFile);
        gpxContent2 = await response.text();
        pid('txtAdminDebug').innerHTML += "<br>méthode: response.text";
        pid('txtAdminDebug').innerHTML += "<br>Taille lue: " + gpxContent2.length;
        if (gpxContent2 && gpxContent2.length > 0)
        {
          await LoadGPXSuite(lFile.name, gpxContent2);
        }

        // Impossible de lire le fichier
        else
        {
          pid('TxtTestChargerItineraire').innerHTML = "Fichier protégé";
          pid('txtAdminDebug').innerHTML += "<br>Erreur fichier vide";
          BoutonEtat('butAdminCharger', 'inactif');
        }
      }
    }

    // Erreur survenue
    catch (error)
    {
      pid('TxtTestChargerItineraire').innerHTML = "Erreur critique";
      pid('txtAdminDebug').innerHTML += "<br>Erreur critique";
    }
  });

  //----- Annulation de chargement -----
  fileInput.addEventListener('cancel', () =>
  {
    pid('TxtTestChargerItineraire').innerHTML = "Annulation";
    BoutonEtat('butAdminCharger', 'inactif');
  });

  // Choix du fichier
  fileInput.click();
}

//--------------------------------------------------------------------------------------------------
// Suite lecture fichier GPX
// - parsing
// - écriture du fichier
// - écriture du nom
//--------------------------------------------------------------------------------------------------
async function LoadGPXSuite(pFileName, gpxContent)
{
  const { length, data } = parseGpxToCoords(gpxContent);

  //----- Effacement de l'itinéraire dans la base de données -----
  let lStatusSupabase;
  lStatusSupabase = await SupabaseEffaceItineraire();

  //----- Ecriture dans la base de données par bloc de 1000 points -----
  pid('TxtTestChargerItineraire').innerHTML = "Ecriture fichier ..";
  pid('txtAdminDebug').innerHTML += "<br>Ecriture BdD";
  const batchSize = 1000;
  for (let i = 0; i < data.length; i += batchSize)
  {
    if (i > 0)
      pid('TxtTestChargerItineraire').innerHTML = "Ecriture " + i + "points";

    // Découpage
    const chunk = data.slice(i, i + batchSize);

    // Envoi du paquet
    lStatusSupabase = await SupabaseWrite(chunk);
    if (lStatusSupabase !== "OK")
      break;
  }

  //----- Finalisation -----
  // Itinéraire complet dans la variable globale
  gItineraire = data;
  pid('txtAdminNbPoints').innerHTML = gItineraire.length + " points";
  pid('TxtTestChargerItineraire').innerHTML = "OK";

  // Ecriture du Nom de l'itinéraire dans la base de données
  gNomItineraire = pFileName.substring(0, pFileName.lastIndexOf('.')) || pFileName;
  pid('txtAdminNomItineraire').value = gNomItineraire;
  lStatusSupabase = await SupabaseWriteNomItineraire(gNomItineraire);
  if (lStatusSupabase !== "OK")
      pid('TxtTestChargerItineraire').innerHTML = "Erreur écriture";

  gDoitEtreRafraichi = true;

  // Bouton repasse en gris
  BoutonEtat('butAdminCharger', 'inactif');
}

//--------------------------------------------------------------------------------------------------
// Analyse le contenu XML d'un fichier GPX pour en extraire les points

//--------------------------------------------------------------------------------------------------
function parseGpxToCoords(xmlContent)
{
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlContent, "text/xml");
  const trackPoints = xmlDoc.querySelectorAll("trkpt");
  const coords = [];

  let lNb = 0;
  const lDate = DateSupabase();   // Même date pour tous les points
  trackPoints.forEach(pt =>
  {
    const lat = parseFloat(pt.getAttribute("lat"));
    const lon = parseFloat(pt.getAttribute("lon"));

    // Balise <ele>158.2</ele> pour l'altitude
    const eleTag = pt.querySelector("ele");
    let alt = 0;
    if (eleTag && eleTag.textContent)
      alt = parseFloat(eleTag.textContent);

    // Arrondi
    alt = Math.round(alt);

    // Si les coordonnées existent
    if (!isNaN(lat) && !isNaN(lon))
    {
      coords.push({ user:USER,
                    date:lDate,
                    type:0,           // Itinéraire
                    lat:lat,
                    lon:lon,
                    alt:alt,
                    prec:0,
                    poi:0,
                    msg:""
                    });
      lNb++;
    }
  });
  pid('txtAdminDebug').innerHTML += "<br>Points XML validés: " + lNb;
  return{ length:lNb, data:coords };
}


//==================================================================================================
// Simulation
//==================================================================================================


//--------------------------------------------------------------------------------------------------
// Ajout d'un point par raport au tracé
//--------------------------------------------------------------------------------------------------
async function ButAdminTstAddPoint()
{
  //----- Parcourt l'itinéraire pour ajouter une position -----
  const increment = Math.floor(gItineraire.length / 9);
  let nb = 0;
  for (let i = 0; i < (gItineraire.length - 0*increment); i++)
  {

    // Nouvelle position possible
    if (i%increment == 0)
    {
      nb++;


      // On ne met pas plus de positions
      if (nb == 11)
        break;

      // On mémorise cette position
      if (nb > gPositions.length)
      {
        Log("add nb = " + nb);

        let lLigne = {...gItineraire[i]};
        Log("Coordonnées mémorisées: ", lLigne.lat, lLigne.lon);

        // POINT 1
        if (nb == 1)
        {
          lLigne.lat += 0.000;
          lLigne.lon -= 0.005;
          const t0 = performance.now();
          const nouveauPoint =
          {
              date: DateSupabase(),    // Format personnalisé (2026/10/11 09:31:12)
              user: USER,
              type: 100,               // Trace
              lat:  lLigne.lat,
              lon:  lLigne.lon,
              alt:  1234,
              prec: 5,
              poi:  1,                // Début
              msg: "Départ de la randonnée"
          };

          // Ecriture
          const lStatus = await SupabaseWrite(nouveauPoint);
          const delta = Math.round(0.100*(performance.now() - t0))/100;
          Log("Ecriture " + lStatus + " (" + delta + "s)");
        }

        // POINT 2..5
        if ((nb >= 2) && (nb <= 5))
        {
          lLigne.lat += 0.000;
          lLigne.lon -= 0.000;
          const t0 = performance.now();
          const nouveauPoint =
          {
              date: DateSupabase(),    // Format personnalisé (2026/10/11 09:31:12)
              user: USER,
              type: 100,               // Trace
              lat:  lLigne.lat,
              lon:  lLigne.lon,
              alt:  1234,
              prec: 5,
              poi:  2,                // Point normal
              msg: "Tout va bien au point n°" + nb
          };

          // Ecriture
          const lStatus = await SupabaseWrite(nouveauPoint);
          const delta = Math.round(0.100*(performance.now() - t0))/100;
          Log("Ecriture " + lStatus + " (" + delta + "s)");
        }

        // POINT 6
        if (nb == 6)
        {
          lLigne.lat += 0.005;
          lLigne.lon -= 0.000;
          const t0 = performance.now();
          const nouveauPoint =
          {
              date: DateSupabase(),    // Format personnalisé (2026/10/11 09:31:12)
              user: USER,
              type: 100,               // Trace
              lat:  lLigne.lat,
              lon:  lLigne.lon,
              alt:  1250,
              prec: 6,
              poi:  3,                // Bivouac
              msg: "C'est l'heure de faire dodo.\nEt ça va faire du bien\n" + nb
          };

          // Ecriture
          const lStatus = await SupabaseWrite(nouveauPoint);
          const delta = Math.round(0.100*(performance.now() - t0))/100;
          Log("Ecriture " + lStatus + " (" + delta + "s)");
        }

        // POINT 7..9
        if ((nb >= 7) && (nb <= 9))
        {
          lLigne.lat += 0.000;
          lLigne.lon -= 0.000;
          const t0 = performance.now();
          const nouveauPoint =
          {
              date: DateSupabase(),    // Format personnalisé (2026/10/11 09:31:12)
              user: USER,
              type: 100,               // Trace
              lat:  lLigne.lat,
              lon:  lLigne.lon,
              alt:  1250,
              prec: 6,
              poi:  2,                // Point normal
              msg: "Ça continue\n" + nb
          };

          // Ecriture
          const lStatus = await SupabaseWrite(nouveauPoint);
          const delta = Math.round(0.100*(performance.now() - t0))/100;
          Log("Ecriture " + lStatus + " (" + delta + "s)");
        }

        // POINT 10
        if (nb === 10)
        {
          lLigne.lat += 0.005;
          lLigne.lon -= 0.000;
          const t0 = performance.now();
          const nouveauPoint =
          {
              date: DateSupabase(),    // Format personnalisé (2026/10/11 09:31:12)
              user: USER,
              type: 100,               // Trace
              lat:  lLigne.lat,
              lon:  lLigne.lon,
              alt:  1250,
              prec: 6,
              poi:  4,                // Point final
              msg: "C'est fini, youpi \n"
          };

          // Ecriture
          const lStatus = await SupabaseWrite(nouveauPoint);
          const delta = Math.round(0.100*(performance.now() - t0))/100;
          Log("Ecriture " + lStatus + " (" + delta + "s)");
        }

        // 1 point à la fois
        break;
      }
    }
  }
}

//--------------------------------------------------------------------------------------------------
// Retour au menu principal
//--------------------------------------------------------------------------------------------------
function ButMenuSeeRetourClick()
{
  localStorage.setItem('AppliDirecte', 'Go'); //
  window.location.replace("go.html");
}


//===== GESTION DU LOG =============================================================================


//--------------------------------------------------------------------------------------------------
// Gestion du panneau Log
//--------------------------------------------------------------------------------------------------
// Affichage du panneau
function SeeLog()
{
  pid('PanLog').style.display = 'block';
}

// Fermeture du panneau
function ButQuitLogClick()
{
  pid('PanLog').style.display = 'none';
}

// Effacement du log
function ButClearLogClick()
{
  pid('TxtLogText').innerHTML = "";
}

//--------------------------------------------------------------------------------------------------
// Ajoute une ligne dans le log
//--------------------------------------------------------------------------------------------------
function Log(texte)
{
  let message = texte;
  console.log(texte);

  // Vérifie si le texte commence par "ERREUR" (insensible à la casse)
  if (texte.toUpperCase().startsWith("ERREUR"))
  {
    // Applique un style rouge pour les erreurs
    message = "<span style='color: red;'>" + texte + "</span>";
  }

  // Ajoute le message
  pid('TxtLogText').innerHTML += message + "<br>";
}

