/**
 * Point d'entrée de la page de connexion.
 * Gère l'envoi du formulaire, le stockage du token et la redirection.
 */
import { login, ApiError } from "./api.js";
import { saveToken, isLoggedIn } from "./auth.js";

const form = document.querySelector("#login-form");
const emailInput = form.querySelector("#email");
const passwordInput = form.querySelector("#password");
const errorMessage = form.querySelector(".login-error");
const submitButton = form.querySelector(".login-submit");

// Déjà connecté : inutile de rester sur cette page
if (isLoggedIn()) {
  window.location.replace("./index.html");
}

/**
 * Affiche un message d'erreur sous les champs.
 * textContent : le message est toujours affiché comme du texte.
 * @param {string} message
 */
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

/**
 * Masque le message d'erreur.
 */
function hideError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

form.addEventListener("submit", async (event) => {
  // Empêche l'envoi classique du formulaire (rechargement de la page)
  event.preventDefault();
  hideError();

  const email = emailInput.value.trim();
  const password = passwordInput.value; // pas de trim : les espaces font partie du mot de passe

  if (!email || !password) {
    showError("Veuillez renseigner votre e-mail et votre mot de passe.");
    return;
  }

  // Bloque un second envoi pendant que la requête est en cours
  submitButton.disabled = true;

  try {
    const { token } = await login(email, password);
    saveToken(token);
    // replace() plutôt que href : le bouton "Retour" ne ramène pas
    // sur la page de connexion une fois connecté
    window.location.replace("./index.html");
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 404)) {
      // Même message pour les deux cas : on ne révèle pas
      // si l'e-mail existe ou non (énumération de comptes)
      showError("Erreur dans l’identifiant ou le mot de passe");
      passwordInput.value = "";
      passwordInput.focus();
    } else {
      // Serveur arrêté, erreur 500… : un problème technique, pas une erreur de saisie
      console.error(error);
      showError("Connexion impossible pour le moment. Réessayez plus tard.");
    }
  } finally {
    submitButton.disabled = false;
  }
});
