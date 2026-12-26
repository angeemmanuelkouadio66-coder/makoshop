// Fonctions communes à toutes les pages
const MAKO = (() => {
  const CLE = "makoshop_panier";
  let memoire = {};

  // Image de secours intégrée (évite les images cassées)
  const SECOURS = "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#141414"/><text x="200" y="208" fill="#FF6B00" font-family="sans-serif" font-size="32" text-anchor="middle">MAKOSHOP</text></svg>'
  );

  const formatPrix = n => `${n.toLocaleString("fr-FR")} ${CONFIG.devise}`;
  const echapper = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const trouver = id => PRODUITS.find(p => p.id === Number(id));

  // Panier : objet { idProduit: quantité }
  function lirePanier() {
    let brut = memoire;
    try { brut = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) {}
    const propre = {};
    for (const [id, q] of Object.entries(brut)) {
      const produit = trouver(id);
      if (produit && produit.disponible && q > 0) propre[id] = Math.min(Math.floor(q), 99);
    }
    return propre;
  }

  function ecrirePanier(panier) {
    memoire = panier;
    try { localStorage.setItem(CLE, JSON.stringify(panier)); } catch (e) {}
    majCompteur();
  }

  function ajouter(id, quantite = 1) {
    const produit = trouver(id);
    if (!produit || !produit.disponible) return;
    const panier = lirePanier();
    panier[id] = Math.min((panier[id] || 0) + quantite, 99);
    ecrirePanier(panier);
    notifier(`${produit.nom} ajouté au panier`);
  }

  function majCompteur() {
    const total = Object.values(lirePanier()).reduce((a, b) => a + b, 0);
    document.querySelectorAll(".compteur-panier").forEach(el => el.textContent = total);
  }

  let minuteur;
  function notifier(texte) {
    const boite = document.getElementById("notification");
    boite.textContent = texte;
    boite.classList.add("visible");
    clearTimeout(minuteur);
    minuteur = setTimeout(() => boite.classList.remove("visible"), 3000);
  }

  // Ouvre WhatsApp avec un message ; renvoie false si aucun numéro
  function envoyerWhatsApp(message) {
    const numero = CONFIG.whatsapp.replace(/\D/g, "");
    if (!numero) {
      notifier("Numéro WhatsApp non configuré (js/config.js).");
      return false;
    }
    window.location.href = `https://wa.me/${numero}?text=${encodeURIComponent(message)}`;
    return true;
  }

  function carte(p) {
    const promo = p.ancienPrix > p.prix
      ? `<span class="badge">-${Math.round((1 - p.prix / p.ancienPrix) * 100)} %</span>` : "";
    return `
      <article class="carte-produit">
        ${promo}
        <img src="${echapper(p.image)}" alt="${echapper(p.nom)}" loading="lazy" width="600" height="600">
        <h3>${echapper(p.nom)}</h3>
        <p class="prix"><strong>${formatPrix(p.prix)}</strong>${promo ? `<del>${formatPrix(p.ancienPrix)}</del>` : ""}</p>
        <div class="carte-actions">
          <button type="button" class="bouton bouton-principal" data-ajouter="${p.id}" ${p.disponible ? "" : "disabled"}>${p.disponible ? "Ajouter au panier" : "Indisponible"}</button>
          <a class="bouton bouton-contour" href="produit.html?id=${p.id}">Voir le produit</a>
        </div>
      </article>`;
  }

  return { SECOURS, formatPrix, echapper, trouver, lirePanier, ecrirePanier, ajouter, majCompteur, notifier, envoyerWhatsApp, carte };
})();

// ===== Initialisation =====

// Images manquantes
const secourir = img => { if (img.src !== MAKO.SECOURS) img.src = MAKO.SECOURS; };
document.addEventListener("error", e => { if (e.target.tagName === "IMG") secourir(e.target); }, true);
document.querySelectorAll("img").forEach(img => { if (img.complete && !img.naturalWidth) secourir(img); });

// Menu mobile
const boutonMenu = document.getElementById("menu-toggle");
const nav = document.getElementById("nav");
const basculerMenu = ouvert => {
  nav.classList.toggle("ouvert", ouvert);
  boutonMenu.setAttribute("aria-expanded", ouvert);
  boutonMenu.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");
};
boutonMenu.addEventListener("click", () => basculerMenu(!nav.classList.contains("ouvert")));
nav.addEventListener("click", e => { if (e.target.closest("a")) basculerMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") basculerMenu(false); });

// Boutons « Ajouter au panier » et liens WhatsApp
document.addEventListener("click", e => {
  const bouton = e.target.closest("[data-ajouter]");
  if (bouton) MAKO.ajouter(bouton.dataset.ajouter);
  if (e.target.closest(".js-whatsapp")) {
    e.preventDefault();
    MAKO.envoyerWhatsApp(`Bonjour ${CONFIG.nom}, je souhaite passer une commande.`);
  }
});

// Retour en haut
const haut = document.getElementById("retour-haut");
window.addEventListener("scroll", () => haut.classList.toggle("visible", window.scrollY > 500), { passive: true });
haut.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// Pied de page
document.getElementById("annee").textContent = new Date().getFullYear();
if (CONFIG.zones.length) {
  document.getElementById("zones-livraison").textContent = "Livraison : " + CONFIG.zones.join(", ");
}
if (CONFIG.reseaux.length) {
  document.getElementById("reseaux").innerHTML = CONFIG.reseaux
    .map(r => `<a href="${MAKO.echapper(r.url)}" target="_blank" rel="noopener">${MAKO.echapper(r.nom)}</a>`)
    .join(" | ");
}

// Produits populaires (accueil)
const populaires = document.getElementById("produits-populaires");
if (populaires) populaires.innerHTML = PRODUITS.slice(0, 8).map(MAKO.carte).join("");

// Compteur, y compris au retour arrière ou depuis un autre onglet
MAKO.majCompteur();
window.addEventListener("pageshow", MAKO.majCompteur);
window.addEventListener("storage", MAKO.majCompteur);
