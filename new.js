#BarreMainSubBoutons {
    /* 1. Aligne les boutons sur une seule ligne */
    display: flex;
    
    /* 2. Empêche le retour à la ligne automatique */
    flex-wrap: nowrap;
    
    /* 3. Active le défilement horizontal si le contenu dépasse */
    overflow-x: auto;
    
    /* 4. Pour un défilement fluide sur mobile (iOS) */
    -webkit-overflow-scrolling: touch;
    
    /* 5. Optionnel : Masque la barre de défilement pour un look plus "app" */
    scrollbar-width: none; /* Firefox */
    padding: 5px; /* Un peu d'espace interne */
}

/* Masque la barre de défilement pour Chrome, Safari et Edge */
#BarreMainSubBoutons::-webkit-scrollbar {
    display: none;
}

/* 6. Important : Empêche les boutons de rétrécir */
#BarreMainSubBoutons .ClassSubButton {
    flex-shrink: 0;
    margin-right: 10px; /* Espace entre les boutons */
}