  // 1. Création du dégradé vertical
  const gradient = ctx.createLinearGradient(0, height, 0, 0);
  
  // On définit des paliers pour favoriser le marron
  gradient.addColorStop(0, '#3A3');   // Vert en bas (0%)
  gradient.addColorStop(0.4, '#5A3'); // Encore vert/jaune à 40% de la hauteur
  gradient.addColorStop(0.7, '#620'); // Le marron commence déjà à 70% de la hauteur
  gradient.addColorStop(1, '#410');   // Marron plus foncé au sommet (100%)

  // ... 

  // Configuration du style
  ctx.beginPath();
  ctx.strokeStyle = '#320'; // Ligne de crête marron foncé
  ctx.fillStyle = gradient; // Application du nouveau dégradé
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';