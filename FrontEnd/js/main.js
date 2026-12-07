/**
 * main.js
 * Script de la page d'accueil : galerie, filtres et mode édition.
 */
import { fetchWorks, fetchCategories } from "./api.js";
import { renderGallery, renderGalleryError } from "./gallery.js";
import { getCategoriesFromWorks, filterWorks, renderFilters } from "./filters.js";
import { setupEditMode } from "./admin.js";
import { initModal, openModal, renderModalGallery, fillCategorySelect } from "./modal.js";

const gallery = document.querySelector(".gallery");
const filtersContainer = document.querySelector(".filters");
const editButton = document.querySelector(".edit-button");

// Pas besoin d'attendre l'API pour savoir si on est connecté :
// on active le mode édition dès le départ, la page ne "saute" pas
const isAdmin = setupEditMode();

async function init() {
  try {
    // Je récupère les travaux une seule fois et je les garde sous la main
    const works = await fetchWorks();
    renderGallery(gallery, works);

    if (isAdmin) {
      // Écouteurs de la modale posés une seule fois
      initModal();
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
