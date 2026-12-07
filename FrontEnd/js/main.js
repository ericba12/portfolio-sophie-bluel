/**
 * Point d'entrée de la page d'accueil.
 */
import { fetchWorks } from "./api.js";
import { renderGallery, renderGalleryError } from "./gallery.js";
import { getCategoriesFromWorks, filterWorks, renderFilters } from "./filters.js";

const gallery = document.querySelector(".gallery");
const filtersContainer = document.querySelector(".filters");

async function init() {
  try {
    // Un seul appel réseau : les travaux sont gardés en mémoire
    // et filtrés côté navigateur à chaque clic.
    const works = await fetchWorks();
    renderGallery(gallery, works);

    const categories = getCategoriesFromWorks(works);
    renderFilters(filtersContainer, categories, (categoryId) => {
      renderGallery(gallery, filterWorks(works, categoryId));
    });
  } catch (error) {
    console.error(error);
    renderGalleryError(gallery, "Les projets n'ont pas pu être chargés.");
  }
}

init();
