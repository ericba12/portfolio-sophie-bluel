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
const modalError = modal.querySelector(".modal-error");

// Fonction de suppression fournie par main.js (voir initModal)
let deleteHandler = null;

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
 * Affiche un message d'erreur dans la vue galerie.
 * @param {string} message
 */
function showModalError(message) {
  modalError.textContent = message;
  modalError.hidden = false;
}

/**
 * Masque le message d'erreur.
 */
function hideModalError() {
  modalError.textContent = "";
  modalError.hidden = true;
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
/**
 * Branche les écouteurs de la modale.
 * À appeler une seule fois : jamais à chaque ouverture,
 * sinon les écouteurs s'empileraient.
 *
 * @param {{ onDelete: (id: number) => Promise<void> }} handlers
 *   onDelete : supprime le travail côté API et met la page à jour
 */
export function initModal({ onDelete }) {
  deleteHandler = onDelete;

  closeButton.addEventListener("click", closeModal);
  backButton.addEventListener("click", () => showView("gallery"));
  goToAddButton.addEventListener("click", () => showView("add"));

  // Clic à l'extérieur : seul un clic sur le fond a le <dialog> pour cible
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  // À chaque fermeture : formulaire vide, message effacé, retour à la galerie
  modal.addEventListener("close", () => {
    addForm.reset();
    hideModalError();
    showView("gallery");
  });

  // Un seul écouteur pour toutes les corbeilles, présentes et futures
  modalGallery.addEventListener("click", handleDeleteClick);
}

/**
 * Gère le clic sur une corbeille.
 * @param {MouseEvent} event
 */
async function handleDeleteClick(event) {
  const deleteButton = event.target.closest(".modal-delete");
  if (!deleteButton) return; // clic ailleurs dans la grille

  const id = Number(deleteButton.dataset.id);
  const title = deleteButton.closest(".modal-thumb").querySelector("img").alt;

  // Action définitive : on demande confirmation
  if (!window.confirm(`Supprimer « ${title} » ?`)) return;

  hideModalError();
  deleteButton.disabled = true; // évite un double clic pendant la requête

  // On prépare l'élément qui recevra le focus après la suppression
  const thumb = deleteButton.closest(".modal-thumb");
  const nextThumb = thumb.nextElementSibling ?? thumb.previousElementSibling;

  try {
    await deleteHandler(id);
    // Le bouton cliqué a disparu : on place le focus sur une corbeille voisine,
    // ou sur "Ajouter une photo" s'il n'y a plus de vignette
    const nextFocus = nextThumb?.querySelector(".modal-delete") ?? goToAddButton;
    nextFocus.focus();
  } catch (error) {
    console.error(error);
    deleteButton.disabled = false;
    showModalError("La suppression a échoué. Réessayez plus tard.");
  }
}
