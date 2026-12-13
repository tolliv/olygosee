function creerIconeCroix({
  color = "#F00",
  strokeColor = "#ffffff",
  size = 30
} = {}) {
  // Dessin d'une croix "+" plus épaisse par le tracé (4 unités de large au lieu de 2)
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