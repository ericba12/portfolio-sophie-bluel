/**
 * Gestion du menu de catégories au-dessus de la galerie.
 * Génère les boutons de filtre et prévient main.js quand l'utilisateur en choisit un.
 */

/**
 * Construit la liste des catégories présentes dans les travaux, chacune une seule fois.
 *
 * On garde les id déjà vus dans un Set. On compare des id plutôt que des objets,
 * car un Set compare les objets par référence : deux objets "Objets" issus de
 * deux travaux différents seraient tous les deux conservés.
 *
 * @param {Array} works - Travaux renvoyés par l'API
 * @returns {Array<{id:number, name:string}>} Catégories sans doublon
 */
export function getCategoriesFromWorks(works) {
  const seenIds = new Set();
  const categories = [];

  works.forEach((work) => {
    if (!seenIds.has(work.categoryId)) {
      seenIds.add(work.categoryId);
      categories.push(work.category);
    }
  });

  return categories;
}

/**
 * Renvoie les travaux de la catégorie choisie, ou tous les travaux pour "all".
 *
 * @param {Array} works - Liste complète des travaux
 * @param {string} categoryId - Valeur du bouton cliqué ("all" ou un id)
 * @returns {Array} Travaux à afficher
 */
export function filterWorks(works, categoryId) {
  if (categoryId === "all") {
    return works;
  }
  // La valeur lue dans data-category-id est une chaîne, l'API fournit un nombre :
  // sans conversion, "1" === 1 serait faux.
  return works.filter((work) => work.categoryId === Number(categoryId));
}

/**
 * Fabrique un bouton de filtre.
 *
 * @param {string} label - Texte du bouton
 * @param {string|number} categoryId - Catégorie associée ("all" pour Tous)
 * @param {boolean} isActive - Indique si le bouton est sélectionné au chargement
 * @returns {HTMLButtonElement}
 */
function buildFilterButton(label, categoryId, isActive) {
  const button = document.createElement("button");
  button.type = "button"; // pas de comportement de soumission
  button.className = "filter-btn";
  button.textContent = label;
  button.dataset.categoryId = categoryId;

  // Classe pour le style visuel, aria-pressed pour les lecteurs d'écran
  button.classList.toggle("active", isActive);
  button.setAttribute("aria-pressed", String(isActive));

  return button;
}

/**
 * Affiche les boutons de filtre et réagit aux clics.
 *
 * @param {HTMLElement} container - Zone .filters de la page
 * @param {Array<{id:number, name:string}>} categories - Catégories à proposer
 * @param {(categoryId: string) => void} onFilterChange - Fonction appelée avec la catégorie choisie
 */
export function renderFilters(container, categories, onFilterChange) {
  const fragment = document.createDocumentFragment();

  // "Tous" est toujours présent et sélectionné par défaut
  fragment.appendChild(buildFilterButton("Tous", "all", true));

  categories.forEach((category) => {
    fragment.appendChild(buildFilterButton(category.name, category.id, false));
  });

  container.replaceChildren(fragment);

  // Un seul écouteur sur le conteneur : on retrouve le bouton cliqué avec closest()
  container.addEventListener("click", (event) => {
    const clickedButton = event.target.closest(".filter-btn");
    if (!clickedButton) return; // clic dans l'espace entre les boutons

    // Seul le bouton cliqué devient actif
    container.querySelectorAll(".filter-btn").forEach((button) => {
      const isActive = button === clickedButton;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    onFilterChange(clickedButton.dataset.categoryId);
  });
}
