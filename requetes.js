//=======================================================
// CODE Pour écran REQUETES
// Tout ce qui est lié à database
//=======================================================

//-------------------------------------------------------
// Afficher l'écran scrReq
//-------------------------------------------------------
async function AfficherEcranREQ()
{
  //----- Partie requêtes -----
  // Compte le nombre de requêtes mémorisées
  let lNbReq = CountFIFO();

  // Il y a des requêtes à envoyer
  if (lNbReq > 0)
  {
    pid('BarreReqHaut').style.backgroundColor = '#F00';
    pid('BarreReqHaut').style.color = 'white';
    pid('TxtReqNb').innerHTML = "Nombre de requêtes en cours : <b>" + lNbReq + "</b>";
    pid('DivRequetes').style.display = 'block';
  }

  // Pas de requêtes à envoyer
  else
  {
    pid('BarreReqHaut').style.backgroundColor = '#0F0';
    pid('BarreReqHaut').style.color = 'black';
    pid('TxtReqNb').innerHTML = "Aucune requête à envoyer";
    pid('DivRequetes').style.display = 'none';
  }

  pid('TxtEnvoiRequetesStatut').innerHTML = "";

  //----- Partie consultations -----
  if (IsConnected())
    MiseAjourConsultations();

  pid('scrReq').style.display = 'block';
}

//--------------------------------------------------------------------------------------------------
// Mise à jour des consultations
//--------------------------------------------------------------------------------------------------
async function MiseAjourConsultations()
{
  // Liste des consultations
  const lCmdRead = "user=eq." + USER
                 + "&type=eq.200"
                 + "&order=date.desc"
                 + "&limit=200"
  const lRet = await SupabaseRead(lCmdRead);
  if (lRet.status == "OK")
  {
    let lNb = lRet.length;
    console.log("Nombre de consultations : " + lNb);
    if (lNb == 0)
    {
      pid('lstConsultations').innerHTML = "Aucune consultation";
    }
    else
    {
      let lListe = "";
      for (let n = 0; n < lNb; n++)
      {
        const lDateAbsolue = lRet.data[n].date;
        const lDateRelative = FormaterDateRelative(Number(lDateAbsolue), 'partial');

        // Ajoute de la ligne au début
        lListe = lDateRelative.j + " à " + lDateRelative.h +"<br>" + lListe;
      }
      pid('lstConsultations').innerHTML = lListe;
      pid('lstConsultations').scrollTop = pid('lstConsultations').scrollHeight;

      let chaine = "<b>" + S(lNb, "</b> consultation") + S(lNb, " faite", false) + " par la famille";
      pid('TxtCountConsultations').innerHTML = chaine;
    }
  }
}

//--------------------------------------------------------------------------------------------------
// Demande d'effacement des requêtes
//--------------------------------------------------------------------------------------------------
function ButClearRequetesClicked()
{
  localStorage.setItem(STORAGE_KEY_FIFO, "");

  // On réaffiche l'écran pour la gestion du texte et des boutons
  AfficherEcranREQ();
}

//--------------------------------------------------------------------------------------------------
// Envoi des requêtes mémorisées
// Fonction qui ressemble à EnvoiRequetesFIFO() sauf qu'elle n'affiche pas les steps
//--------------------------------------------------------------------------------------------------
async function ButEnvoiRequetesClicked()
{
  pid('TxtEnvoiRequetesStatut').innerHTML = "Envoi en cours ..<br>";
  let lConnecte = IsConnected();

  // Pas connecté au réseau
  if (!lConnecte)
  {
      pid('TxtEnvoiRequetesStatut').innerHTML+= "Pas de connexion réseau !";
  }

  // On est connecté au réseau
  else
  {
    // Compte le nombre de requêtes mémorisées
    let lNbReq = CountFIFO();

    // S'il y a des requêtes à envoyer
    if (lNbReq > 0)
    {
      //----- Boucle sur toutes les requêtes mémorisées -----
      let lRequetesEnvoyees = 0;
      for (let n = 1; n <= lNbReq; n++)
      {
          const singleReq = PeekFIFO();   // Lecture sans suppression
          const lRet = await EnvoiSingleRequete(singleReq);

          // Vérifie la valeur de retour. Si OK, on supprime
          if (lRet == "OK")
          {
            lRequetesEnvoyees++;
            PopFIFO();
          }
      }

      // Statut après toutes les requêtes envoyées
      if (lRequetesEnvoyees == lNbReq)
      {
        pid('BarreReqHaut').style.backgroundColor = '#0F0';
        pid('BarreReqHaut').style.color = 'black';
        pid('TxtReqNb').innerHTML = "Aucune requête à envoyer";
        pid('DivRequetes').style.display = 'none';
      }

      // Au moins une erreur, on n'efface par le buffer, tant pis pour les doublons
      else
      {
        const lErreurs = lNbReq - lRequetesEnvoyees;
        pid('TxtEnvoiRequetesStatut').innerHTML += STexte("<b>", lErreurs, "</b> Erreur") + "<br>";
        // TODO afficher les erreurs rencontrées
      }
    }

    // Pas de requête à envoyer
    else
    {
        pid('BarreReqHaut').style.backgroundColor = '#0F0';
        pid('BarreReqHaut').style.color = 'black';
        pid('TxtReqNb').innerHTML = "Aucune requête à envoyer";
        pid('DivRequetes').style.display = 'none';
    }
  }
}

//--------------------------------------------------------------------------------------------------
// Envoi des requêtes à partir du FIFO
//--------------------------------------------------------------------------------------------------
async function EnvoiRequetesFIFO()
{
    let lConnecte = IsConnected();

    // Pas connecté au réseau
    if (!lConnecte)
    {
        pid("Step3").style.backgroundColor = ColErreur;
        pid('TxtStep3').innerHTML = "<b>Envoi</b><br>Pas de connexion réseau";
    }

    // On est connecté au réseau
    else
    {
        // Compte le nombre de requêtes mémorisées
        let lNbReq = CountFIFO();

        // S'il y a des requêtes à envoyer
        if (lNbReq > 0)
        {
            pid("Step3").style.backgroundColor = ColEnCours;
            pid('TxtStep3').innerHTML  = "<b>Envoi</b><br>";
            pid('TxtStep3').innerHTML += STexte("Envoi de <b>", lNbReq, "</b> requête") + "..";

            //----- Boucle sur toutes les requêtes mémorisées -----
            let lRequetesEnvoyees = 0;
            for (let n = 1; n <= lNbReq; n++)
            {
                const singleReq = PeekFIFO();   // Lecture sans suppression
                const lRet = await EnvoiSingleRequete(singleReq);

                // Vérifie la valeur de retour. Si OK, on supprime
                if (lRet == "OK")
                {
                  lRequetesEnvoyees++;
                  PopFIFO();
                }
            }

            // Statut après toutes les requêtes envoyées
            // On charge :
            // - le bulletin météo
            // - les consultations
            // - les positions (qui seront mises dans OlySee_positions, prêtes pour OlySee Offline)
            if (lRequetesEnvoyees == lNbReq)
            {
                pid("Step3").style.backgroundColor = ColOK;
                pid('TxtStep3').innerHTML = "<b>Envoi</b><br>"
                pid('TxtStep3').innerHTML += STexte("<b>", lNbReq, "</b> requête") + (lNbReq>1?" envoyées":" envoyée") + "<br>";

                //----- Chargement du bulletin météo -----
                pid("Step4").style.backgroundColor = ColEnCours;;
                await sleep(500);

                // Charge sans l'afficher
                gLatitudeMeteo = gGeoLatitude;
                gLongitudeMeteo = gGeoLongitude;
                gEmplacementMeteo = gGeoEmplacement;
                await DownloadBulletin(false);

                //----- Récupère les consultations -----
                await MiseAjourConsultations();

                //----- Récupère les positions -----
                await SupabaseLitPositions();

                // Fin du step 4
                pid("Step4").style.backgroundColor = ColOK;
                pid('TxtStep4').innerHTML += "Chargés";

                // Affiche le bouton pour ouvrir OlySee
                pid('ButOuvrirOlySee').style.display = 'block';

                // Si c'est le mode automatique, on ferme la fenêtre
                if (gAutoModeActive)
                {
                  ButTraitRetourClick();
                  gAutoModeActive = false;
                }
            }

            // Au moins une erreur, les requêtes non envoyées n'ont pas été effacées
            else
            {
                const lErreurs = lNbReq - lRequetesEnvoyees;
                pid("Step3").style.backgroundColor = ColErreur;
                pid('TxtStep3').innerHTML = "<b>Envoi</b><br>";
                pid('TxtStep3').innerHTML += STexte("<b>", lErreurs, "</b> Erreur") + "<br>";
                // TODO afficher les erreurs rencontrées
            }
        }

        // Pas de requête à envoyer
        else
        {
            pid("Step3").style.backgroundColor = ColInactif;
            pid('TxtStep3').innerHTML = "<b>Envoi</b><br>";
            pid('TxtStep3').innerHTML += "Aucune requête à envoyer";
        }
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
// Ajoute un 's' ou non à un texte
// avantTexte peut servir à ajouter un formatage
// Exemple STexte("<b>", second, "</b> secondes")
//--------------------------------------------------------------------------------------------------
function STexte(avantTexte, nombre, apresTexte)
{
  let textefinal = avantTexte + nombre + apresTexte;
  if (nombre > 1)
    textefinal += "s";
  return(textefinal);
}

//--------------------------------------------------------------------------------------------------
// Fermeture de cet écran
//--------------------------------------------------------------------------------------------------
function ButReqRetourClick(isFromPopState = false)
{
  // Gestion de la pile de navigation
  PopNavigationState(isFromPopState);

  pid('scrReq').style.display = 'none';
  AfficherEcranHOME();
}


//=======================================================
// GESTION FIFO (LocalStorage)
//=======================================================

const STORAGE_KEY_FIFO = 'RequetesFIFO';


//--------------------------------------------------------------------------------------------------
// Ajoute une requête à la fin de la file (FIFO)
//--------------------------------------------------------------------------------------------------
function WriteFIFO(pRequete)
{
  try
  {
    // Récupérer la file actuelle
    let lFile = [];
    const lData = localStorage.getItem(STORAGE_KEY_FIFO);

    if (lData)
    {
      lFile = JSON.parse(lData);
    }

    // Ajouter le nouvel objet à la fin
    lFile.push(pRequete);

    // Sauvegarder
    localStorage.setItem(STORAGE_KEY_FIFO, JSON.stringify(lFile));
  }
  catch (e)
  {
    console.error("Erreur WriteFIFO:", e);
  }
}

//--------------------------------------------------------------------------------------------------
// Récupère la requête la plus ancienne SANS la supprimer
//--------------------------------------------------------------------------------------------------
function PeekFIFO()
{
  try
  {
    const lData = localStorage.getItem(STORAGE_KEY_FIFO);
    if (!lData)
      return(null);

    let lFile = JSON.parse(lData);
    return (lFile.length > 0 ? lFile[0] : null);
  }
  catch (e)
  {
    console.error("Erreur PeekFIFO:", e);
    return(null);
  }
}

//--------------------------------------------------------------------------------------------------
// Supprime la requête la plus ancienne (à appeler après confirmation d'envoi)
//--------------------------------------------------------------------------------------------------
function PopFIFO()
{
  try
  {
    const lData = localStorage.getItem(STORAGE_KEY_FIFO);
    if (!lData)
      return;

    let lFile = JSON.parse(lData);
    if (lFile.length > 0)
    {
      lFile.shift(); // Retire le premier
      localStorage.setItem(STORAGE_KEY_FIFO, JSON.stringify(lFile));
    }
  }
  catch (e)
  {
    console.error("Erreur PopFIFO:", e);
  }
}

//--------------------------------------------------------------------------------------------------
// Vérifie s'il reste des requêtes en attente
//--------------------------------------------------------------------------------------------------
function CountFIFO()
{
  const lData = localStorage.getItem(STORAGE_KEY_FIFO);
  if (!lData)
    return(0);
  try
  {
    const lFile = JSON.parse(lData);
    return lFile.length;
  }
  catch (e)
  {
    return(0);
  }
}

//--------------------------------------------------------------------------------------------------
// Envoi de la requête
// Renvoie "OK" ou "Erreur .."
//--------------------------------------------------------------------------------------------------
async function EnvoiSingleRequete(nouveauPoint)
{
  // Ecriture
  const lStatus = await SupabaseWrite(nouveauPoint);
  return(lStatus);
}


//--------------------------------------------------------------------------------------------------
// Gestion du Download/Upload des fichiers en commun
//--------------------------------------------------------------------------------------------------
//----- Emplacements Météo -----
async function GestionDatabaseEmplacements()
{
  await GestionSynchronisationGenerique("201", "Emplacements");
}

//----- Messages -----
async function GestionDatabaseMessages()
{
  await GestionSynchronisationGenerique("202", "Messages");
}

//----- Route -----
async function GestionDatabaseRoute()
{
  await GestionSynchronisationGenerique("203", "Route");
}

//----- Fonction commune -----
async function GestionSynchronisationGenerique(lType, lNomStorage)
{
  const lSynchronisation = pid('ChkSynchronisation').checked;
  let lConnecte = IsConnected();

  console.log("Synchronisation: " + lSynchronisation + ", Connected: " + lConnecte);

  // Si Synchronisation activée et connecté au réseau
  if (lSynchronisation && lConnecte)
  {
    // Lecture date actuelle du fichier
    // Si elle n'existe pas, on la crée
    let lDateLocale = localStorage.getItem(lNomStorage + "Date") ?? 0;

    // Date la plus récente de la database
    let lCmd;
    let lRetRead;
    lCmd = "user=eq." + USER
         + "&type=eq." + lType
         + "&order=date.desc"
         + "&limit=1";
    lRetRead = await SupabaseRead(lCmd);

    // -1: erreur base   (valeur par défaut)
    // 0: pas de valeur
    // sinon date existante
    let lDateBase = -1;

    // Lecture OK
    if (lRetRead.status == "OK")
    {
      // S'il y a une valeur
      if (lRetRead.length > 0)
        lDateBase = lRetRead.data[0].date;

      // Pas de valeur dans la base, on met 0 car c'est la plus ancienne
      else
        lDateBase = 0;
    }

    // Erreur de lecture, on ne fait rien
    else
    {
      lDateLocale = -1;
    }

    //----- Traitement -----

    // Doit être écrit : Local -> Database
    if (lDateLocale > lDateBase)
    {
      const lListeJSON = localStorage.getItem(lNomStorage + "Liste") ?? ""; // Coalescence
      const nouveauFichier =
      {
          date: lDateLocale,
          user: USER,
          type: lType,
          msg: lListeJSON
      };
      const lRetWrite = await SupabaseWrite(nouveauFichier);
      console.log(lNomStorage+ ": écriture dans la Database");
    }

    // Doit être lu : Database ->  Local
    else if (lDateLocale < lDateBase)
    {
      const lListeJSON = lRetRead.data[0].msg;
      localStorage.setItem(lNomStorage + "Liste", lListeJSON);
      localStorage.setItem(lNomStorage + "Date", lDateBase);
      console.log(lNomStorage + ": lecture depuis la Database");
    }

    // Même date, on ne fait rien
    else
    {
      console.log(lNomStorage + ": déjà synchronisé");
    }
  }
}