/**
 * modal.js
 * Modale d'administration, construite sur l'élément <dialog> natif.
 *
 * La modale est écrite une seule fois dans index.html :
 * ici, on ne fait que l'ouvrir, la fermer et changer de vue.
 */

// Je récupère les éléments une fois pour toutes
const modal = document.querySelector("#modal");
const modalTitle = modal.querySelector("#modal-title");
const backButton = modal.querySelector(".modal-back");
const closeButton = modal.querySelector(".modal-close");
const goToAddButton = modal.querySelector('[data-goto="add"]');
const views = modal.querySelectorAll(".modal-view");
const modalGallery = modal.querySelector(".modal-gallery");
const addForm = modal.querySelector("#add-work-form");
const categorySelect = modal.querySelector("#work-category");

// Titre affiché pour chaque vue
const TITLES = {
  gallery: "Galerie photo",
  add: "Ajout photo",
};

/**
 * Affiche la vue demandée et cache l'autre.
 * @param {"gallery"|"add"} viewName
 */
export function showView(viewName) {
  views.forEach((view) => {
    view.hidden = view.dataset.view !== viewName;
  });
  modalTitle.textContent = TITLES[viewName];
  // La flèche de retour n'a de sens que dans la vue "ajout"
  backButton.hidden = viewName === "gallery";
}

/**
 * Ouvre la modale, toujours sur la galerie.
 */
export function openModal() {
  showView("gallery");
  modal.showModal();
}

/**
 * Ferme la modale.
 */
export function closeModal() {
  modal.close();
}

/**
 * Remplit la grille de vignettes à partir des travaux.
 * @param {Array} works
 */
export function renderModalGallery(works) {
  const fragment = document.createDocumentFragment();

  works.forEach((work) => {
    const figure = document.createElement("figure");
    figure.className = "modal-thumb";
    figure.dataset.id = work.id;

    const img = document.createElement("img");
    img.src = work.imageUrl;
    img.alt = work.title;

    // Bouton de suppression : il sera branché à l'étape suivante
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "modal-delete";
    deleteButton.dataset.id = work.id;
    deleteButton.setAttribute("aria-label", `Supprimer « ${work.title} »`);

    const trashIcon = document.createElement("img");
    trashIcon.src = "./assets/icons/trash-can.svg";
    trashIcon.alt = "";
    deleteButton.appendChild(trashIcon);

    figure.append(img, deleteButton);
    fragment.appendChild(figure);
  });

  modalGallery.replaceChildren(fragment);
}

/**
 * Remplit la liste déroulante des catégories du formulaire d'ajout.
 * La première option, vide, reste en place : elle oblige à faire un choix.
 * @param {Array<{id:number, name:string}>} categories
 */
export function fillCategorySelect(categories) {
  const fragment = document.createDocumentFragment();

  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category.id;           // l'API attend l'id de la catégorie
    option.textContent = category.name;   // ce que l'utilisateur voit
    fragment.appendChild(option);
  });

  categorySelect.appendChild(fragment);
}

/**
 * Branche les écouteurs de la modale.
 * À appeler une seule fois : jamais à chaque ouverture,
 * sinon les écouteurs s'empileraient.
 */
export function initModal() {
  closeButton.addEventListener("click", closeModal);
  backButton.addEventListener("click", () => showView("gallery"));
  goToAddButton.addEventListener("click", () => showView("add"));

  // Clic à l'extérieur : le fond assombri fait partie du <dialog>.
  // Tout le contenu est dans .modal-wrapper, donc si la cible
  // est le <dialog> lui-même, on a cliqué sur le fond.
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  // Quelle que soit la façon de fermer (croix, fond, Échap),
  // je repars d'un formulaire vide et de la vue galerie
  modal.addEventListener("close", () => {
    addForm.reset();
    showView("gallery");
  });
}
