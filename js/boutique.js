// Catalogue : recherche, filtres et tri
(() => {
  const grille = document.getElementById("grille-catalogue");
  const recherche = document.getElementById("recherche");
  const tri = document.getElementById("tri");
  const filtres = document.getElementById("filtres");
  const nombre = document.getElementById("nombre-produits");
  const vide = document.getElementById("aucun-resultat");
  const params = new URLSearchParams(location.search);

  // Ignore les majuscules et les accents
  const normaliser = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  // Boutons de catégories créés depuis produits.js
  const categories = [...new Set(PRODUITS.map(p => p.categorie))];
  categories.forEach(c => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "filtre";
    b.dataset.categorie = c;
    b.textContent = c;
    filtres.appendChild(b);
  });

  let active = categories.includes(params.get("categorie")) ? params.get("categorie") : "Toutes";

  function afficher() {
    const mot = normaliser(recherche.value.trim());
    const liste = PRODUITS.filter(p =>
      (active === "Toutes" || p.categorie === active) && normaliser(p.nom).includes(mot));

    // Les produits sans prix restent à la fin
    const parPrix = sens => (a, b) => (!a.prix - !b.prix) || sens * (a.prix - b.prix);
    if (tri.value === "prix-croissant") liste.sort(parPrix(1));
    if (tri.value === "prix-decroissant") liste.sort(parPrix(-1));
    if (tri.value === "alphabetique") liste.sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

    grille.innerHTML = liste.map(MAKO.carte).join("");
    nombre.textContent = `${liste.length} produit${liste.length > 1 ? "s" : ""}`;
    vide.hidden = liste.length > 0;

    filtres.querySelectorAll(".filtre").forEach(b => {
      const choisi = b.dataset.categorie === active;
      b.classList.toggle("actif", choisi);
      b.setAttribute("aria-pressed", choisi);
    });
  }

  filtres.addEventListener("click", e => {
    const b = e.target.closest(".filtre");
    if (b) { active = b.dataset.categorie; afficher(); }
  });
  recherche.addEventListener("input", afficher);
  tri.addEventListener("change", afficher);
  document.getElementById("reinitialiser").addEventListener("click", () => {
    active = "Toutes";
    recherche.value = "";
    tri.value = "defaut";
    afficher();
  });

  afficher();
  if (params.has("recherche")) recherche.focus();
})();
