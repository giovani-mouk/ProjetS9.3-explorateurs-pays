/* pays.js — Explorateur de pays via REST Countries API */

let tousLesPays = [];
let continentActif = "tous";
let triActif = "none";
let rechercheActive = "";

const grille = document.getElementById("grille-pays");
const etatVide = document.getElementById("etat-vide");

// ---------- Chargement des squelettes pendant le fetch ----------
function afficherSquelettes(n = 8) {
  grille.innerHTML = Array.from({ length: n })
    .map(
      () => `
      <div class="squelette">
        <div class="squelette__image"></div>
        <div class="squelette__ligne"></div>
        <div class="squelette__ligne" style="width:60%"></div>
      </div>
    `
    )
    .join("");
}

// ---------- Récupération des données ----------
async function chargerPays() {
  afficherSquelettes();
  try {
const reponse = await fetch("https://countries.dev/countries");
    if (!reponse.ok) throw new Error("Erreur réseau : " + reponse.status);
    tousLesPays = await reponse.json();
    appliquerFiltresEtAfficher();
  } catch (erreur) {
    console.error("Erreur chargement pays :", erreur);
    grille.innerHTML = `<p class="etat-vide">Impossible de charger les pays. Réessayez plus tard.</p>`;
  }
}

// ---------- filter + map + sort ----------
function appliquerFiltresEtAfficher() {
  let resultat = tousLesPays.filter((p) =>
    p.name.toLowerCase().includes(rechercheActive.toLowerCase())
  );

  if (continentActif !== "tous") {
    resultat = resultat.filter((p) => p.region === continentActif);
  }

  if (triActif === "population-desc") {
    resultat = [...resultat].sort((a, b) => b.population - a.population);
  } else if (triActif === "population-asc") {
    resultat = [...resultat].sort((a, b) => a.population - b.population);
  }

  afficherPays(resultat);
}

function afficherPays(liste) {
  if (liste.length === 0) {
    grille.innerHTML = "";
    etatVide.hidden = false;
    return;
  }
  etatVide.hidden = true;

  grille.innerHTML = liste
    .map((p) => {
const langues = p.languages ? p.languages.map((langue) => langue.name).join(", ") : "N/A";
      return `
        <article class="carte-pays">
          <img class="carte-pays__drapeau" src="${p.flags.svg}" alt="Drapeau ${p.name}">
          <div class="carte-pays__contenu">
            <p class="carte-pays__nom">${p.name}</p>
            <p class="carte-pays__info">Capitale : ${p.capital || "N/A"}</p>
            <p class="carte-pays__info">Population : ${p.population.toLocaleString("fr-FR")}</p>
            <p class="carte-pays__info">Région : ${p.region}</p>
            <p class="carte-pays__info">Langues : ${langues}</p>
          </div>
        </article>
      `;
    })
    .join("");
}

// ---------- Événements ----------
document.getElementById("recherche").addEventListener("input", (e) => {
  rechercheActive = e.target.value;
  appliquerFiltresEtAfficher();
});
document.getElementById("continent").addEventListener("change", (e) => {
  continentActif = e.target.value;
  appliquerFiltresEtAfficher();
});
document.getElementById("tri").addEventListener("change", (e) => {
  triActif = e.target.value;
  appliquerFiltresEtAfficher();
});

chargerPays();
