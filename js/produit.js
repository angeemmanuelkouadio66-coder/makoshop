// Fiche produit : produit.html?id=1
(() => {
  const $ = id => document.getElementById(id);
  const produit = MAKO.trouver(new URLSearchParams(location.search).get("id"));

  if (!produit) {
    $("etat-produit").textContent = "Produit introuvable. Retournez à la boutique.";
    return;
  }

  document.title = `${produit.nom} | ${CONFIG.nom}`;
  $("etat-produit").hidden = true;
  $("fiche-produit").hidden = false;
  $("nom-produit").textContent = produit.nom;
  $("categorie-produit").textContent = produit.categorie;
  $("description-produit").textContent = produit.description;
  $("prix-produit").textContent = MAKO.formatPrix(produit.prix);
  if (produit.ancienPrix > produit.prix) {
    $("ancien-prix").textContent = MAKO.formatPrix(produit.ancienPrix);
    $("ancien-prix").hidden = false;
  }

  // Galerie
  const image = $("image-principale");
  image.src = produit.image;
  image.alt = produit.nom;
  if (produit.images.length > 1) {
    produit.images.forEach((src, i) => {
      const bouton = document.createElement("button");
      bouton.type = "button";
      bouton.setAttribute("aria-label", `Voir la photo ${i + 1}`);
      bouton.innerHTML = `<img src="${MAKO.echapper(src)}" alt="">`;
      bouton.addEventListener("click", () => image.src = src);
      $("miniatures").appendChild(bouton);
    });
  }

  // Quantité entre 1 et 99
  const champ = $("quantite");
  const quantite = () => Math.min(Math.max(parseInt(champ.value, 10) || 1, 1), 99);
  $("moins").addEventListener("click", () => champ.value = Math.max(quantite() - 1, 1));
  $("plus").addEventListener("click", () => champ.value = Math.min(quantite() + 1, 99));
  champ.addEventListener("change", () => champ.value = quantite());

  $("ajouter-fiche").disabled = !produit.disponible;
  $("commander-fiche").disabled = !produit.disponible;
  $("ajouter-fiche").addEventListener("click", () => MAKO.ajouter(produit.id, quantite()));
  $("commander-fiche").addEventListener("click", () => MAKO.envoyerWhatsApp(
    `Bonjour ${CONFIG.nom}, je souhaite commander :\n${produit.nom}\nQuantité : ${quantite()}\nPrix unitaire : ${MAKO.formatPrix(produit.prix)}`
  ));

  // Produits similaires (même catégorie d'abord)
  const similaires = PRODUITS.filter(p => p.id !== produit.id)
    .sort((a, b) => (b.categorie === produit.categorie) - (a.categorie === produit.categorie))
    .slice(0, 4);
  if (similaires.length) {
    $("section-similaires").hidden = false;
    $("produits-similaires").innerHTML = similaires.map(MAKO.carte).join("");
  }
})();
