// 2612.02a
//==================================================================================================
// id.html
//==================================================================================================

//--------------------------------------------------------------------------------------------------
// Démarrage de l'application
//--------------------------------------------------------------------------------------------------
//----- Démarrage de l'application -----
document.addEventListener('DOMContentLoaded', function()
{
  InfosConnexion();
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
// Affichage des informations de connexion
// Car on n'a pas pu entrer en mode Admin ou Famille
// Les données sont issues du LocalStorage
//--------------------------------------------------------------------------------------------------
function InfosConnexion()
{
  // Texte de démarrage
  pid('txtDemarrage').innerHTML = "<span style='font-size: 1em;'>" + VERSION + "</span><br>";

  let txtUrlLocal = "";
  let txtKeyLocal = "";
  let txtUsrLocal = "";

  // Lecture du local storage
  txtUrlLocal = localStorage.getItem('OlySee_url') ?? "";
  txtKeyLocal = localStorage.getItem('OlySee_key') ?? "";
  txtUsrLocal = localStorage.getItem('OlySee_usr') ?? "";

  pid('txtUsr').value = txtUsrLocal;
  pid('txtUrl').value = txtUrlLocal;
  pid('txtKey').value = txtKeyLocal;
  pid('panAdminConnexion').style.display = 'block';
}

//--------------------------------------------------------------------------------------------------
// Valider les informations de connexion
//--------------------------------------------------------------------------------------------------
async function ValiderAdmin()
{
  // Lecture des champs
  USER = pid('txtUsr').value;
  API_URL = pid('txtUrl').value;
  API_KEY = pid('txtKey').value;

  // Vérifications
  let flagOk = false;
  do
  {
    if ( (API_URL == "") || (!API_URL.includes('https:')) )
    {
      pid('txtValiderErreur').innerHTML = "Erreur sur l'adresse URL";
      break;
    }
    if ( (API_KEY == "") || (API_KEY == "?") || (!API_KEY.includes('sb_publishable')) )
    {
      pid('txtValiderErreur').innerHTML = "Erreur sur la clé";
      break;
    }
    if ( (USER == "") || (USER == "?") )
    {
      pid('txtValiderErreur').innerHTML = "Erreur sur le numéro d'utilisateur";
      break;
    }

    // Encodage et Décodage, puis vérification de la base de données
    ID = await encodeSupabaseConfig(API_URL, API_KEY, USER);
    const IDdecod = await(decodeSupabaseConfig(ID));
    API_URL = IDdecod.url;
    API_KEY = IDdecod.key;
    USER    = IDdecod.usr;
    if (await VerifieAccesBase() != "OK")
      break;

    // Sauvegarde dans le local storage
    localStorage.setItem('OlySee_usr', USER);
    localStorage.setItem('OlySee_url', API_URL);
    localStorage.setItem('OlySee_key', API_KEY);
    GenerationLiens();
    flagOk = true;
  } while (0);
}

//--------------------------------------------------------------------------------------------------
// Fonction appelée si un champ est modifié
//--------------------------------------------------------------------------------------------------
function ChampModifie()
{
  pid('panLiens').style.display = 'none';
  pid('txtValiderErreur').innerHTML = "";
}

//--------------------------------------------------------------------------------------------------
// Génération des liens
//--------------------------------------------------------------------------------------------------
async function GenerationLiens()
{
  pid('txtValeurID').innerHTML = await GenerationLienID();

  pid('txtLienOlyGo').innerHTML = gServerSee + "go.html";
  pid('txtLienOlySee').innerHTML = gServerSee + "see.html";
  pid('panLiens').style.display = 'block';
}

async function GenerationLienID()
{
  const lBase62 = await encodeSupabaseConfig(API_URL, API_KEY, USER, 0);
  return (lBase62);
}

//--------------------------------------------------------------------------------------------------
// Gestion des boutons de copie de lien et d'affichage
//--------------------------------------------------------------------------------------------------
//----- ID Copier -----
function ButAdminCopierIDClick()
{
  const but = pid('butAdminCopierID');
  but.style.backgroundColor = '#FC8';
  copierDansPressePapier(pid('txtValeurID').innerHTML);
  setTimeout(() =>
  {
    but.style.backgroundColor = '#EEE';
  }, 200);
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
// Vérifie l'accès à la base de données
//--------------------------------------------------------------------------------------------------
async function VerifieAccesBase()
{
  pid('txtValiderErreur').innerHTML = "";
  pid('txtValiderErreur').innerHTML = "<b>Vérification de la base de données : </b>";
  let status = await SupabaseTestConnexion();

  // Aller ligne suivante si erreur (car texte long)
  if (status != "OK")
    status = "<br>" + status;
  pid('txtValiderErreur').innerHTML += status;
  return(status);
}
