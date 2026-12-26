// Panier et commande WhatsApp
(() => {
  const $ = id => document.getElementById(id);

  const lignes = () => Object.entries(MAKO.lirePanier())
    .map(([id, q]) => ({ p: MAKO.trouver(id), q }));

  function texteTotal(articles) {
    const total = articles.reduce((s, { p, q }) => s + p.prix * q, 0);
    const incomplet = articles.some(({ p }) => !p.prix);
    return MAKO.formatPrix(total) + (total && incomplet ? " (hors prix à confirmer)" : "");
  }

  function afficher() {
    const articles = lignes();
    $("panier-vide").hidden = articles.length > 0;
    $("panier-contenu").hidden = articles.length === 0;
    $("liste-panier").innerHTML = articles.map(({ p, q }) => `
      <li class="article-panier">
        <img src="${MAKO.echapper(p.image)}" alt="${MAKO.echapper(p.nom)}">
        <div>
          <h3>${MAKO.echapper(p.nom)}</h3>
          <p>${MAKO.formatPrix(p.prix)}</p>
          <div class="quantite">
            <button type="button" data-id="${p.id}" data-action="moins" aria-label="Diminuer">−</button>
            <span>${q}</span>
            <button type="button" data-id="${p.id}" data-action="plus" aria-label="Augmenter">+</button>
          </div>
          <p>Sous-total : ${MAKO.formatPrix(p.prix * q)}</p>
          <button type="button" class="supprimer" data-id="${p.id}" data-action="supprimer">Supprimer</button>
        </div>
      </li>`).join("");
    $("total-panier").textContent = texteTotal(articles);
  }

  $("liste-panier").addEventListener("click", e => {
    const bouton = e.target.closest("[data-action]");
    if (!bouton) return;
    const { id, action } = bouton.dataset;
    const panier = MAKO.lirePanier();
    if (action === "plus") panier[id] = Math.min(panier[id] + 1, 99);
    if (action === "moins") panier[id] = Math.max(panier[id] - 1, 1);
    if (action === "supprimer") delete panier[id];
    MAKO.ecrirePanier(panier);
    afficher();
  });

  $("frais-livraison").textContent = CONFIG.fraisLivraison;
  $("liste-zones").innerHTML = CONFIG.zones
    .map(z => `<option value="${MAKO.echapper(z)}"></option>`).join("");

  $("form-commande").addEventListener("submit", e => {
    e.preventDefault();
    const valeur = id => $(id).value.trim();
    const erreur = $("erreur-formulaire");
    let probleme = "";
    if (["nom", "telephone", "zone", "adresse"].some(id => !valeur(id))) {
      probleme = "Remplissez le nom, le téléphone, la zone et l'adresse.";
    } else if (valeur("telephone").replace(/\D/g, "").length < 10) {
      probleme = "Entrez un numéro d'au moins 10 chiffres.";
    }
    erreur.textContent = probleme;
    erreur.hidden = !probleme;
    const articles = lignes();
    if (probleme || !articles.length) return;

    const detail = articles.map(({ p, q }) =>
      `${p.nom}\nQuantité : ${q}\nPrix unitaire : ${MAKO.formatPrix(p.prix)}\nSous-total : ${MAKO.formatPrix(p.prix * q)}`
    ).join("\n\n");

    const envoye = MAKO.envoyerWhatsApp(
`Bonjour ${CONFIG.nom}, je souhaite passer une commande.

Nom : ${valeur("nom")}
Téléphone : ${valeur("telephone")}
Zone de livraison : ${valeur("zone")}
Adresse : ${valeur("adresse")}

PRODUITS COMMANDÉS :

${detail}

TOTAL PRODUITS : ${texteTotal(articles)}

Informations complémentaires : ${valeur("infos") || "Aucune"}`);

    if (!envoye) {
      erreur.textContent = "Le numéro WhatsApp de la boutique n'est pas encore configuré.";
      erreur.hidden = false;
    }
  });

  window.addEventListener("pageshow", afficher);
  window.addEventListener("storage", afficher);
  afficher();
})();
