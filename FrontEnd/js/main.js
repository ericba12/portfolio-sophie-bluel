/**
 * main.js
 * Script de la page d'accueil : galerie, filtres et mode édition.
 */
import { fetchWorks } from "./api.js";
import { renderGallery, renderGalleryError } from "./gallery.js";
import { getCategoriesFromWorks, filterWorks, renderFilters } from "./filters.js";
import { setupEditMode } from "./admin.js";

const gallery = document.querySelector(".gallery");
const filtersContainer = document.querySelector(".filters");

// Pas besoin d'attendre l'API pour savoir si on est connecté :
// on active le mode édition dès le départ, la page ne "saute" pas
const isAdmin = setupEditMode();

async function init() {
  try {
    // Je récupère les travaux une seule fois et je les garde sous la main
    const works = await fetchWorks();
    renderGallery(gallery, works);

    // Les filtres ne concernent que les visiteurs
    if (!isAdmin) {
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
