//==================================================================================================
// Gestion des requêtes pour Supabase
// Tag 2610.18
//==================================================================================================

// URL de votre application web Google Apps Script
var API_URL = "";
var API_KEY = "";
var USER    = "";
var ID      = "";

//--------------------------------------------------------------------------------------------------
// Date au format Supabase compacté par tolliv
// 261011093112 pour 2026 octobre 11 : 09h31m12s
//--------------------------------------------------------------------------------------------------
function DateSupabase()
{
  const now = new Date();

  // Récupération des composants de la date
  const yy = String(now.getFullYear()).slice(-2); // Les 2 derniers chiffres de l'année
  const mm = String(now.getMonth() + 1).padStart(2, '0'); // Mois (0-11 donc +1)
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mi = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');

  // Concaténation au format nombre 261011093112
  const result = yy + mm + dd + hh + mi + ss;
  return(Number(result, 10));
}

//--------------------------------------------------------------------------------------------------
// Formate une chaîne de date
// Aujourd'hui, Hier, ou Date complète
// mode = 'partial' ou 'complete'
//--------------------------------------------------------------------------------------------------
function FormaterDateRelative(dateStr, mode)
{
  const flagComplete = (mode=='complete'?true:false);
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
  if (!flagComplete && (dateCible.getTime() === aujourdhui.getTime()))
    return { j:"Aujourd'hui", h:heureFormattee };

  else if (!flagComplete && (dateCible.getTime() === hier.getTime()))
    return { j:"Hier", h:heureFormattee };

  else
  {
    const moisNoms = ["janv", "févr", "mars", "avr", "mai", "juin",
                      "juil", "août", "sept", "oct", "nov", "déc"];
    return { j:jour + " " + moisNoms[moisIndex] + " " + annee, h:heureFormattee };
  }
}

//--------------------------------------------------------------------------------------------------
// Vérification de la connexion à la base de données
// Lecture d'une ligne
//--------------------------------------------------------------------------------------------------
async function SupabaseTestConnexion()
{
  var lRet;
  var lCmd;
  var retStatus;
  do
  {
    // Connexion
    lCmd = "limit=1";
    lRet = await SupabaseRead(lCmd);
    if (lRet.status != "OK")
    {
      retStatus = lRet.status;
      break;
    }

    // Ecriture 301 (ne sert qu'au test écriture/lecture)
    const lDate = DateSupabase();
    const nouveauPoint =
    {
        date: lDate,
        user: USER,
        type: 301,
        msg: "test Write/Read"
    };
    lRet = await SupabaseWrite(nouveauPoint);
    if (lRet != "OK")
    {
      retStatus = "Erreur pendant le test d'écriture";
      break;
    }

    // Relecture 301 (ne sert qu'au test écriture/lecture)
    lCmd = "user=eq." + USER
         + "&type=eq.301"
         + "&order=date.desc"
         + "&limit=100";
    lRet = await SupabaseRead(lCmd);
    if ( (lRet.status != "OK") || (lRet.length == 0) )
    {
      retStatus = "Erreur pendant le test de lecture";
      break;
    }

    // Suppression si 301 existant
    if (lRet.length > 0)
    {
      const lCmd = "user=eq." + USER
                 + "&type=eq.301";
      let lStatus = await SupabaseDelete(lCmd);
      if (lStatus != "OK")
      {
        retStatus = "Erreur pendant le test de suppression";
        break;
      }
    }

    // Relecture 301 (on ne doit plus en avoir)
    lCmd = "user=eq." + USER
         + "&type=eq.301"
         + "&order=date.desc"
         + "&limit=100";
    lRet = await SupabaseRead(lCmd);
    if ( (lRet.status != "OK") || (lRet.length != 0) )
    {
      retStatus = "Erreur pendant le test de relecture";
      break;
    }

    // Tout est bon
    retStatus = "OK";
  } while(0);
  return (retStatus);
}


//--------------------------------------------------------------------------------------------------
// Ecrit le Prénom
// Depuis la variable dans gPrenom
//--------------------------------------------------------------------------------------------------
async function SupabaseWritePrenom(nouveau)
{
  // Effacement des anciens prénoms
  const lCmd = "user=eq." + USER
             + "&type=eq.1000";
  let lStatus = await SupabaseDelete(lCmd);

  // Ecriture du nouveau prénom
  const lDate = DateSupabase();
  const nouveauPoint =
  {
      date: lDate,
      user: USER,
      type: 1000,
      msg: nouveau
  };
  const lRet = await SupabaseWrite(nouveauPoint);
  return(lRet);
}

//--------------------------------------------------------------------------------------------------
// Lit le prénom
//--------------------------------------------------------------------------------------------------
async function SupabaseReadPrenom()
{
  var lRet;
  var lCmd;

  // Lecture 1000
  lCmd = "user=eq." + USER
       + "&type=eq.1000"
       + "&order=date.desc"
       + "&limit=1";
  lRet = await SupabaseRead(lCmd);
  return (lRet);
}

//--------------------------------------------------------------------------------------------------
// Ecrit le nom de l'itinéraire
// Depuis la variable dans gNomItineraire
//--------------------------------------------------------------------------------------------------
async function SupabaseWriteNomItineraire(nouveau)
{
  const lDate = DateSupabase();
  const nouveauPoint =
  {
      date: lDate,
      user: USER,
      type: 302,
      msg: nouveau
  };
  lRet = await SupabaseWrite(nouveauPoint);
  return (lRet);
}

//--------------------------------------------------------------------------------------------------
// Lit le nom de l'itinéraire
// Est mis dans gNomItineraire
//--------------------------------------------------------------------------------------------------
async function SupabaseReadNomItineraire()
{
  var lRet;
  var lCmd;
  var retStatus;

  // Lecture 302
  lCmd = "user=eq." + USER
       + "&type=eq.302"
       + "&order=date.desc"
       + "&limit=1";
  lRet = await SupabaseRead(lCmd);
  return (lRet);
}

//--------------------------------------------------------------------------------------------------
// Efface l'itinéraire en cours dans la base de données
//--------------------------------------------------------------------------------------------------
async function SupabaseEffaceItineraire()
{
  // Efface l'itinéraire 0
  const lCmd = "user=eq." + USER
             + "&type=eq.0";
  let lStatus = await SupabaseDelete(lCmd);
  return(lStatus);
}

//--------------------------------------------------------------------------------------------------
// Lit les positions depuis la base de données
//--------------------------------------------------------------------------------------------------
async function SupabaseLitPositions()
{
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
          console.log("Erreur chargement positions : " + status);
        else
          console.log("Chargement positions OK " + gPositions.length + " points");
        lRet = status;
      }

      // Aucun point mais ce n'est pas une erreur
      else
      {
        console.log("Aucune position mémorisée");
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
}

//==================================================================================================
// Chiffrement et déchiffrement
//==================================================================================================


//--------------------------------------------------------------------------------------------------
// Calcule un CRC16 (CCITT) sur un Uint8Array
//--------------------------------------------------------------------------------------------------
function calculateCRC16(buffer)
{
  let crc = 0xFFFF;
  for (let i = 0; i < buffer.length; i++)
  {
    crc ^= (buffer[i] << 8);
    for (let j = 0; j < 8; j++)
    {
      crc = (crc & 0x8000) ? (crc << 1) ^ 0x1021 : (crc << 1);
    }
  }
  return(crc & 0xFFFF);
}


//--------------------------------------------------------------------------------------------------
// Conversion binaire <-> base62
//--------------------------------------------------------------------------------------------------
// Alphabet Base62
const B62_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

// Encode un Uint8Array en chaîne Base62
function toBase62(bytes) {
    let n = BigInt('0x' + Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(''));
    if (n === 0n) return B62_CHARS[0];
    let res = '';
    while (n > 0n) {
        res = B62_CHARS[Number(n % 62n)] + res;
        n /= 62n;
    }
    return res;
}

// Décode une chaîne Base62 en Uint8Array
function fromBase62(str) {
    let n = 0n;
    for (const char of str) {
        const idx = B62_CHARS.indexOf(char);
        if (idx === -1) throw new Error("Caractère Base62 invalide");
        n = n * 62n + BigInt(idx);
    }
    let hex = n.toString(16);
    if (hex.length % 2) hex = '0' + hex;
    const bytes = new Uint8Array(hex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
    return bytes;
}

//--------------------------------------------------------------------------------------------------
// Encode et compresse la configuration
//--------------------------------------------------------------------------------------------------
async function encodeSupabaseConfig(url, key, usr, admin)
{
    try {
        const payload = JSON.stringify({ u: url, k: key, i: usr, a: admin ? 1 : 0 });

        const stream = new Blob([payload]).stream().pipeThrough(new CompressionStream('deflate-raw'));
        const compressedBuffer = await new Response(stream).arrayBuffer();
        let bytes = new Uint8Array(compressedBuffer);

        // --- EFFET AVALANCHE (Double passe non-linéaire) ---

        // Passe 1 : Avant
        let salt = 0x42;
        for (let i = 0; i < bytes.length; i++) {
            bytes[i] ^= salt;
            salt = (salt + bytes[i]) & 0xFF; // Mélange non-linéaire
        }

        // Passe 2 : Arrière (pour qu'un changement à la fin impacte le début)
        let salt2 = 0x99;
        for (let i = bytes.length - 1; i >= 0; i--) {
            bytes[i] ^= salt2;
            salt2 = (salt2 + bytes[i]) & 0xFF;
        }

        // Ajout du CRC16
        const crc = calculateCRC16(bytes);
        const finalBytes = new Uint8Array(bytes.length + 2);
        finalBytes.set(bytes);
        finalBytes[bytes.length] = (crc >> 8) & 0xFF;
        finalBytes[bytes.length + 1] = crc & 0xFF;

        return toBase62(finalBytes);
    } catch (error) {
        console.error("Erreur encode : " + error);
        return "";
    }
}

//--------------------------------------------------------------------------------------------------
// Décode et décompresse la configuration
//--------------------------------------------------------------------------------------------------
async function decodeSupabaseConfig(encodedStr)
{
    const emptyRes = { url: "", key: "", usr: "", admin: false };
    try {
        if (!encodedStr) return emptyRes;

        const allBytes = fromBase62(encodedStr);
        if (allBytes.length <= 2) return emptyRes;

        const dataBytes = allBytes.slice(0, allBytes.length - 2);
        const receivedCrc = (allBytes[allBytes.length - 2] << 8) | allBytes[allBytes.length - 1];

        if (calculateCRC16(dataBytes) !== receivedCrc) return emptyRes;

        // --- INVERSION DE L'EFFET AVALANCHE ---

        // Inverser Passe 2 (Arrière)
        let salt2 = 0x99;
        for (let i = dataBytes.length - 1; i >= 0; i--) {
            let current = dataBytes[i];
            dataBytes[i] ^= salt2;
            salt2 = (salt2 + current) & 0xFF;
        }

        // Inverser Passe 1 (Avant)
        let salt = 0x42;
        for (let i = 0; i < dataBytes.length; i++) {
            let current = dataBytes[i];
            dataBytes[i] ^= salt;
            salt = (salt + current) & 0xFF;
        }

        const stream = new Blob([dataBytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        const decompressedBuffer = await new Response(stream).arrayBuffer();
        const obj = JSON.parse(new TextDecoder().decode(decompressedBuffer));

        return { url: obj.u, key: obj.k, usr: obj.i, admin: obj.a === 1 };
    } catch (error) {
        return emptyRes;
    }
}


//====================== COMMANDES DE BASE =========================================================


//--------------------------------------------------------------------------------------------------
// Envoie un nouveau point dans la base de données
// renvoie "OK" ou "Erreur .."
//--------------------------------------------------------------------------------------------------
async function SupabaseWrite(data)
{
  let lErreurTimeout = false;
  const controller = new AbortController();
  const signal = controller.signal;

  // 1. Délai pour afficher le message "Travail en cours"
  const dialogId = setTimeout(() =>
  {
    AfficherAlerte("Accès cloud en cours..", '5px solid #FFF', true);
  }, 4000);

  // 2. Délai pour annuler la requête
  const timeoutId = setTimeout(() =>
  {
    controller.abort();
    console.log("SupabaseWrite : Délai dépassé");
    lErreurTimeout = true;
  }, 10000);

  try
  {
    const response = await fetch(API_URL,
    {
      method: 'POST',
      signal: signal,
      headers: {
        'apikey': API_KEY,
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal' // Ne renvoie pas la ligne insérée
      },
      body: JSON.stringify(data)
    });

    // Mauvaise réponse, on sort
    if (!response.ok)
    {
      const error = await response.json();

      // Nettoyage des timers et de l'affichage et retour
      clearTimeout(dialogId);
      clearTimeout(timeoutId);
      MasquerAlerte();
      return ("Erreur SupabaseWrite : " + error.message);
    }

    // Nettoyage des timers et de l'affichage et retour
    clearTimeout(dialogId);
    clearTimeout(timeoutId);
    MasquerAlerte();
    return ("OK");
  }
  catch (error)
  {
    // Si l'erreur vient de l'annulation (AbortController)
    if (error.name === 'AbortError')
    {
      // Nettoyage des timers et de l'affichage et retour
      clearTimeout(dialogId);
      clearTimeout(timeoutId);
      MasquerAlerte();
      return ("Erreur TIMEOUT");
    }

    // Si c'est une autre erreur
    // Nettoyage des timers et de l'affichage et retour
    clearTimeout(dialogId);
    clearTimeout(timeoutId);
    MasquerAlerte();
    return ("Erreur SupabaseWrite : " + error);
  }
  finally
  {
    // Nettoyage des timers
    clearTimeout(dialogId);
    clearTimeout(timeoutId);

    // Gestion de l'affichage final
    if (lErreurTimeout)
    {
      AfficherAlerte("Accès au cloud impossible.<br>Passez en mode avion<br>ou réessayez plus tard !", '5px solid #F00', false);
      AfficheBoutonFermer();
    }

    // Si pas d'erreur de timeout, on ferme le pannel
    else
      MasquerAlerte();
  }
}

//--------------------------------------------------------------------------------------------------
// Fonction bas niveau qui lit dans la base de données en fonction de pCmd
// Renvoie { status, length, data }
//--------------------------------------------------------------------------------------------------
async function SupabaseRead(pCmd)
{
  let lErreurTimeout = false;
  const controller = new AbortController();
  const signal = controller.signal;

  // 1. Délai pour afficher le message "Travail en cours"
  const dialogId = setTimeout(() =>
  {
    AfficherAlerte("Accès cloud en cours..", '5px solid #FFF', true);
  }, 2500);

  // 2. Délai pour annuler la requête
  const timeoutId = setTimeout(() =>
  {
    controller.abort();
    console.log("SupabaseRead : Délai dépassé");
    lErreurTimeout = true;
  }, 10000);

  try
  {
    const url = API_URL + "?" + pCmd;
    const response = await fetch(url,
    {
      method: 'GET',
      signal: signal, // On passe le signal à fetch
      headers: {
        'apikey': API_KEY,
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    // Mauvaise réponse, on sort
    if (!response.ok)
    {
      const error = await response.json();

      // Nettoyage des timers et de l'affichage et retour
      clearTimeout(dialogId);
      clearTimeout(timeoutId);
      MasquerAlerte();
      return { status: "Erreur SupabaseRead : " + error.message, length: 0, data: null };
    }

    const lData = await response.json();

    // On a eu une réponse mais pas de données
    if (lData && lData.length == 0)
    {
      // Nettoyage des timers et de l'affichage et retour
      clearTimeout(dialogId);
      clearTimeout(timeoutId);
      MasquerAlerte();
      return { status: "OK", length: 0, data: null };
    }

    // On a eu une réponse et des données
    if (lData && lData.length > 0)
    {
      // Nettoyage des timers et de l'affichage et retour
      clearTimeout(dialogId);
      clearTimeout(timeoutId);
      MasquerAlerte();
      return { status: "OK", length: lData.length, data: lData };
    }
  }
  catch (error)
  {
    // Si l'erreur vient de l'annulation (AbortController)
    if (error.name === 'AbortError')
    {
      // Nettoyage des timers et de l'affichage et retour
      clearTimeout(dialogId);
      clearTimeout(timeoutId);
      MasquerAlerte();
      return { status: "Erreur TIMEOUT", length: 0, data: null };
    }

    // Si c'est une autre erreur
    else
    {
      // Nettoyage des timers et de l'affichage et retour
      clearTimeout(dialogId);
      clearTimeout(timeoutId);
      MasquerAlerte();
      return { status: "Erreur SupabaseRead", length: 0, data: null };
    }
  }
  finally
  {
    // Nettoyage des timers et de l'affichage
    clearTimeout(dialogId);
    clearTimeout(timeoutId);

    // En cas d'erreur de timeout, on affiche un message d'erreur puis on ferme le pannel
    if (lErreurTimeout)
    {
      AfficherAlerte("Accès au cloud impossible<br>ou mauvais débit réseau !", '5px solid #F00', false);
      AfficheBoutonFermer();
    }

    // Si pas d'erreur de timeout, on ferme le pannel
    else
      MasquerAlerte();
  }
}

//--------------------------------------------------------------------------------------------------
// Supprime des éléments dans la base de données selon une condition
//--------------------------------------------------------------------------------------------------
async function SupabaseDelete(pCmd)
{
  try
  {
    const url = API_URL + "?" + pCmd;
    const response = await fetch(url,
    {
      method: 'DELETE', // Méthode HTTP pour supprimer
      headers: {
        'apikey': API_KEY,
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok)
    {
      const error = await response.json();
      return("Erreur SupabaseDelete : " + error.message);
    }
    return("OK");
  }
  catch (error)
  {
    return("Erreur SupabaseDelete : " + error);
  }
}

//--------------------------------------------------------------------------------------------------
// Compte le nombre de points correspondant à un critère
//--------------------------------------------------------------------------------------------------
async function SupabaseCount(pCmd)
{
  try
  {
    const url = API_URL + "?" + pCmd;
    const response = await fetch(url,
    {
      method: 'GET',
      headers: {
        'apikey': API_KEY,
        'Authorization': `Bearer ${API_KEY}`,
        'Prefer': 'count=exact' // Demande à Supabase de calculer le total
      }
    });

    if (!response.ok) {
      const error = await response.json();
      return { status: "Erreur SupabaseCount : " + error.message, count: -1 };
    }

    // Le résultat se trouve dans le header 'content-range'
    // Format reçu : "0-0/125" (où 125 est le total)
    const contentRange = response.headers.get('content-range');
    let total = 0;

    if (contentRange)
    {
      const parts = contentRange.split('/');
      if (parts.length > 1)
      {
        total = parseInt(parts[1], 10);
      }
    }
    return { status: "OK", count: total };
  }
  catch (error)
  {
    return { status: "Erreur SupabaseCount : " + error, count: -1 };
  }
}
