//=======================================================
// CODE Pour écran EDIT
//=======================================================

//-------------------------------------------------------
// Afficher l'écran scrEdit
// Parent :
// 1 = ROUTE
// 2 = MSG
//-------------------------------------------------------
function AfficherEcranEdit()
{
  let lTxtInput;

  // Récupère le bon contenu à éditer
  pid('scrTexte').style.display = 'none';
  if (gParent == 1)
  {
    lTxtInput = localStorage.getItem('RouteListe');
    pid('TxtEditTitre').innerHTML = "Edition ROUTE";

    // Récupération du brouillon sauvegardé
    const texte = localStorage.getItem('TxtEditRouteDraft');
    if (texte)
    {
      lTxtInput = texte;
      console.log("Récupération de EditRoute draft");
    }
  }
  else if (gParent == 2)
  {
    lTxtInput= localStorage.getItem('MessagesListe');
    pid('TxtEditTitre').innerHTML = "Edition MSG";

    // Récupération du brouillon sauvegardé
    const texte = localStorage.getItem('TxtEditMSGDraft');
    if (texte)
    {
      lTxtInput = texte;
      console.log("Récupération de EditMSG draft");
    }
  }

  // Robustesse
  if (lTxtInput == null)
    lTxtInput = "";

  // Affecte le contenu à éditer
  pid('TxtEditInput').value = lTxtInput;

  // Ajoute le Retour arrière
  PushNavigationState(ButEditAnnulerClick);

  // Affiche l'écran maintenant
  pid('scrEdit').style.display = 'block';

  // Timeout pour mesurer la hauteur de l'écran // TODO vérifier en mettant  height: 100vh;
  setTimeout(function()
  {
    const lHauteur = window.innerHeight;
    pid('TxtEditInput').style.height = (lHauteur - 80) + 'px';
    pid('TxtEditInput').style.display = 'block';
  }, 500);
}

//-------------------------------------------------------
// Revient à l'écran parent d'avant l'édition
// Recharge le texte mémorisé
//-------------------------------------------------------
function RevientEcranParent()
{
  pid('scrEdit').style.display = 'none';
  AfficherEcranTEXTE(gParent);
}

//-------------------------------------------------------
// Annulation des modifications
// Et revient à l'écran parent
//-------------------------------------------------------
function ButEditAnnulerClick(isFromPopState = false)
{
  // Supprimer localStorage et revient à l'écran parent
  if (gParent == 1)
    localStorage.removeItem('TxtEditRouteDraft');
  else if (gParent == 2)
    localStorage.removeItem('TxtEditMSGDraft');

  // Gestion de la pile de navigation
  PopNavigationState(isFromPopState);

  RevientEcranParent();
}

//-------------------------------------------------------
// Validation des modifications
// Et revient à l'écran parent qui va gérer la database
//-------------------------------------------------------
async function ButEditValiderClick()
{
  let lTxtInput = pid('TxtEditInput').value;
  if (lTxtInput == null)
    lTxtInput = "";

  if (gParent == 1)
  {
    localStorage.setItem('RouteListe', lTxtInput);
    localStorage.setItem('RouteDate', DateSupabase());
    localStorage.removeItem('TxtEditRouteDraft');
  }

  else if (gParent == 2)
  {
    localStorage.setItem('MessagesListe', lTxtInput);
    localStorage.setItem('MessagesDate', DateSupabase());
    localStorage.removeItem('TxtEditMSGDraft');
  }

  // Gestion de la pile de navigation
  PopNavigationState(false);

  RevientEcranParent();
}

//-------------------------------------------------------
// Aller au début du fichier
//-------------------------------------------------------
function ButEditBeginClick()
{
  pid('TxtEditInput').scrollTop = 0;
}

//-------------------------------------------------------
// Aller à la fin du fichier
//-------------------------------------------------------
function ButEditEndClick()
{
  pid('TxtEditInput').scrollTop = pid('TxtEditInput').scrollHeight;
}


//--------------------------------------------------------------------------------------------------
// Memorisation d'un texte en cours de saisie
//--------------------------------------------------------------------------------------------------
let gtimerTexteId;          // ID du timeout
function TxtTexteChange()
{
  // On annule le compte à rebours précédent à chaque nouvelle touche
  clearTimeout(gtimerTexteId);

  // On lance un nouveau compte à rebours
  gtimerTexteId = setTimeout(() =>
  {
    const texte = pid('TxtEditInput').value;
    if (gParent == 1)
      localStorage.setItem('TxtEditRouteDraft', texte);
    else if (gParent == 2)
      localStorage.setItem('TxtEditMSGDraft', texte);
    console.log("Texte sauvegardé");
  }, 200);
}