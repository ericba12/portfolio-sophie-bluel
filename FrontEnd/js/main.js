/**
 * main.js
 * Script de la page d'accueil : galerie, filtres et mode édition.
 */
import { fetchWorks, fetchCategories, deleteWork, ApiError } from "./api.js";
import { clearToken } from "./auth.js";
import { renderGallery, renderGalleryError } from "./gallery.js";
import { getCategoriesFromWorks, filterWorks, renderFilters } from "./filters.js";
import { setupEditMode } from "./admin.js";
import { initModal, openModal, renderModalGallery, fillCategorySelect } from "./modal.js";

const gallery = document.querySelector(".gallery");
const filtersContainer = document.querySelector(".filters");
const editButton = document.querySelector(".edit-button");

// Liste des travaux en mémoire : c'est elle qui fait foi pour l'affichage
let works = [];

// Pas besoin d'attendre l'API pour savoir si on est connecté :
// on active le mode édition dès le départ, la page ne "saute" pas
const isAdmin = setupEditMode();

/**
 * Supprime un travail côté API, puis le retire de la page.
 * Le DOM n'est modifié qu'après la confirmation du serveur.
 * @param {number} id
 */
async function handleDeleteWork(id) {
  try {
    await deleteWork(id);
  } catch (error) {
    // Token expiré ou invalide : on déconnecte et on renvoie vers la connexion
    if (error instanceof ApiError && error.status === 401) {
      clearToken();
      window.location.replace("./login.html");
      return;
    }
    throw error; // autre erreur : modal.js affichera le message
  }

  // 1. On met à jour les données
  works = works.filter((work) => work.id !== id);

  // 2. On retire les deux figures (galerie principale + modale)
  document
    .querySelectorAll(`figure[data-id="${id}"]`)
    .forEach((figure) => figure.remove());
}

async function init() {
  try {
    // Je récupère les travaux une seule fois et je les garde sous la main
    works = await fetchWorks();
    renderGallery(gallery, works);

    if (isAdmin) {
      // Écouteurs de la modale posés une seule fois
      initModal({ onDelete: handleDeleteWork });
      editButton.addEventListener("click", () => {
        renderModalGallery(works);
        openModal();
      });

      // Catégories du formulaire d'ajout : chargées une seule fois.
      // Un échec ici ne doit pas casser la galerie déjà affichée.
      try {
        const categories = await fetchCategories();
        fillCategorySelect(categories);
      } catch (error) {
        console.error("Catégories indisponibles :", error);
      }
    } else {
      // Les filtres ne concernent que les visiteurs
      const categories = getCategoriesFromWorks(works);
      renderFilters(filtersContainer, categories, (categoryId) => {
        renderGallery(gallery, filterWorks(works, categoryId));
      });
    }
  } catch (error) {
    console.error(error);
    renderGalleryError(gallery, "Les projets n'ont pas pu être chargés.");
  }
}

init();
