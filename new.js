// En variables globales (ou dans ton objet d'état)
let gBoussoleIdAbsolute = null;
let gBoussoleIdRelative = null;

function StartBoussole() {
  if (gBoussoleActive) return; // Évite de doubler les écouteurs

  let hasAbsoluteEvent = false;

  const handleOrientation = (event, isAbsoluteChannel) => {
    if (event.webkitCompassHeading !== undefined && event.webkitCompassHeading !== null) {
      gBoussoleCap = event.webkitCompassHeading;
      gNewCap = true;
      return;
    }

    if (event.alpha === null || event.alpha === undefined) {
      return;
    }

    if (isAbsoluteChannel || event.absolute === true) {
      hasAbsoluteEvent = true;
      gBoussoleCap = (360 - event.alpha) % 360;
      gNewCap = true;
    } else if (!hasAbsoluteEvent) {
      gBoussoleCap = (360 - event.alpha) % 360;
      gNewCap = true;
    }
  };

  gBoussoleIdAbsolute = (e) => handleOrientation(e, true);
  gBoussoleIdRelative = (e) => handleOrientation(e, false);

  window.addEventListener('deviceorientationabsolute', gBoussoleIdAbsolute, true);
  window.addEventListener('deviceorientation', gBoussoleIdRelative, true);

  gBoussoleActive = true;
}

function StopBoussole() {
  if (gBoussoleIdAbsolute) {
    window.removeEventListener('deviceorientationabsolute', gBoussoleIdAbsolute, true);
    gBoussoleIdAbsolute = null;
  }

  if (gBoussoleIdRelative) {
    window.removeEventListener('deviceorientation', gBoussoleIdRelative, true);
    gBoussoleIdRelative = null;
  }

  gBoussoleActive = false;
  gNewCap = false;
}