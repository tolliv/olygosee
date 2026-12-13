trackPoints.forEach(pt => {
    const lat = parseFloat(pt.getAttribute("lat"));
    const lon = parseFloat(pt.getAttribute("lon"));
    
    // 1. Chercher la balise enfant <ele>
    const eleTag = pt.querySelector("ele");
    
    // 2. Extraire la valeur seulement si la balise existe
    // Sinon, on met 0 par défaut
    let alt = 0;
    if (eleTag && eleTag.textContent) {
        alt = parseFloat(eleTag.textContent);
    }

    // Sécurité supplémentaire si la valeur dans <ele> n'est pas un nombre
    if (isNaN(alt)) alt = 0;

    if (!isNaN(lat) && !isNaN(lon)) {
        coords.push({ 
            user: USER,
            date: lDate,
            type: 0,
            lat: lat,
            lon: lon,
            alt: alt, // Sera 0 si <ele> est absent
            prec: 0,
            poi: 0,
            msg: ""
        });
        lNb++;
    }
});