// Clé publique : elle peut être visible, les règles de sécurité protègent la base
const base = supabase.createClient(
  "https://luxcnlubxydiaycutesi.supabase.co",
  "sb_publishable_Krrv8o6oBTbb9fFSf2pn9w_vUTkFXyT"
);
const $ = id => document.getElementById(id);
const dire = texte => { $("message").textContent = texte; window.scrollTo(0, 0); };
let enCours = null; // produit en cours de modification

async function verifier() {
  const { data: { session } } = await base.auth.getSession();
  let admin = false;
  if (session) {
    const { data } = await base.from("admins").select("user_id");
    admin = !!data && data.length > 0;
    if (!admin) dire("Ce compte n'a pas encore les droits admin.");
  }
  $("connexion").hidden = !!session && admin;
  $("espace").hidden = !admin;
  if (admin) charger();
}

$("connexion").addEventListener("submit", async e => {
  e.preventDefault();
  const { error } = await base.auth.signInWithPassword({ email: $("email").value.trim(), password: $("mdp").value });
  if (error) return dire("Connexion refusée : vérifie l'e-mail et le mot de passe.");
  dire("");
  verifier();
});

$("deconnexion").addEventListener("click", async () => {
  await base.auth.signOut();
  location.reload();
});

async function charger() {
  const { data, error } = await base.from("produits").select("*").order("id");
  if (error) return dire("Chargement impossible : " + error.message);
  $("liste").replaceChildren(...data.map(p => {
    const li = document.createElement("li");
    li.className = "article-panier";
    const img = document.createElement("img");
    img.src = p.image;
    img.alt = "";
    const infos = document.createElement("div");
    const titre = document.createElement("h3");
    titre.textContent = p.nom;
    const prix = document.createElement("p");
    prix.textContent = (p.prix ? p.prix + " FCFA" : "Prix à confirmer") + (p.disponible ? "" : " (indisponible)");
    const bouton = (texte, action) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "supprimer";
      b.style.marginRight = "20px";
      b.textContent = texte;
      b.addEventListener("click", action);
      return b;
    };
    infos.append(titre, prix, bouton("Modifier", () => modifier(p)), bouton("Supprimer", () => supprimer(p)));
    li.append(img, infos);
    return li;
  }));
}

function modifier(p) {
  enCours = p;
  ["nom", "prix", "categorie", "description"].forEach(c => $(c).value = p[c]);
  $("disponible").checked = p.disponible;
  $("titre-form").textContent = "Modifier le produit";
  $("form-produit").scrollIntoView();
}

function vider() {
  enCours = null;
  $("form-produit").reset();
  $("titre-form").textContent = "Ajouter un produit";
}
$("annuler").addEventListener("click", vider);

// Réduit la photo du téléphone avant l'envoi
async function envoyerPhoto(fichier) {
  const image = await createImageBitmap(fichier);
  const echelle = Math.min(1, 1000 / Math.max(image.width, image.height));
  const toile = document.createElement("canvas");
  toile.width = Math.round(image.width * echelle);
  toile.height = Math.round(image.height * echelle);
  const dessin = toile.getContext("2d");
  dessin.fillStyle = "#fff";
  dessin.fillRect(0, 0, toile.width, toile.height);
  dessin.drawImage(image, 0, 0, toile.width, toile.height);
  const blob = await new Promise(ok => toile.toBlob(ok, "image/jpeg", 0.82));
  const nom = `${Date.now()}.jpg`;
  const { error } = await base.storage.from("photos").upload(nom, blob, { contentType: "image/jpeg" });
  if (error) throw error;
  return base.storage.from("photos").getPublicUrl(nom).data.publicUrl;
}

$("form-produit").addEventListener("submit", async e => {
  e.preventDefault();
  $("enregistrer").disabled = true;
  try {
    const produit = {
      nom: $("nom").value.trim(),
      prix: Number($("prix").value),
      categorie: $("categorie").value,
      description: $("description").value.trim(),
      disponible: $("disponible").checked
    };
    const fichier = $("photo").files[0];
    if (fichier) produit.image = await envoyerPhoto(fichier);
    const requete = enCours
      ? base.from("produits").update(produit).eq("id", enCours.id)
      : base.from("produits").insert(produit);
    const { data, error } = await requete.select();
    if (error || !data.length) throw error || new Error("droits insuffisants");
    vider();
    dire("Produit enregistré.");
    charger();
  } catch (erreur) {
    dire("Échec : " + erreur.message);
  } finally {
    $("enregistrer").disabled = false;
  }
});

async function supprimer(p) {
  if (!confirm(`Supprimer « ${p.nom} » ?`)) return;
  const { data, error } = await base.from("produits").delete().eq("id", p.id).select();
  if (error || !data.length) return dire("Suppression refusée.");
  dire("Produit supprimé.");
  charger();
}

verifier();
