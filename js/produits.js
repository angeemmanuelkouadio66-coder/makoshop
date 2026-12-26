// Produits repris du catalogue WhatsApp. prix: 0 = prix à confirmer.
// Ordre : id, nom, prix, catégorie, description
const PRODUITS = [
  [1, "Poivre noir moulu Member's Mark", 0, "Herbes", "Poivre noir finement moulu."],
  [2, "Oignon émincé Member's Mark", 0, "Épices", "Oignon séché émincé pour vos plats."],
  [3, "Montreal Steak McCormick", 10000, "Assaisonnements", "Assaisonnement Grill Mates pour viandes et grillades."],
  [4, "Badia Complete Seasoning", 0, "Assaisonnements", "Assaisonnement complet, importé des USA."]
].map(([id, nom, prix, categorie, description]) => ({
  id, nom, prix, categorie, description,
  ancienPrix: null,
  image: `images/produit-${id}.jpg`,
  images: [`images/produit-${id}.jpg`],
  disponible: true
}));
