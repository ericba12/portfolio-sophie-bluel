/**
 * admin.js
 * Bascule l'accueil en mode édition quand Sophie est connectée.
 *
 * Rappel : ce n'est que de l'affichage. Sans token valide,
 * l'API refuse de toute façon les ajouts et les suppressions.
 */
import { isLoggedIn, clearToken } from "./auth.js";

/**
 * Prépare la page pour l'administratrice : bandeau, bouton "modifier",
 * lien de déconnexion.
 * @returns {boolean} true si on est en mode édition
 */
export function setupEditMode() {
  // Visiteur : on laisse la page telle quelle
  if (!isLoggedIn()) {
    return false;
  }

  // Une seule classe sur le body suffit, le CSS se charge du reste
  document.body.classList.add("is-admin");

  // Le lien "login" du header sert maintenant à se déconnecter
  const loginLink = document.querySelector('header nav a[href="./login.html"]');
  loginLink.textContent = "logout";
  loginLink.href = "./index.html"; // repli si le JS ne prend pas la main

  loginLink.addEventListener("click", (event) => {
    event.preventDefault();
    clearToken();
    // Au rechargement, plus de token : retour à l'affichage visiteur
    window.location.reload();
  });

  return true;
}
