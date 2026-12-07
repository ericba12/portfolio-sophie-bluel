/**
 * Gestion du token d'authentification.
 *
 * Le token est stocké dans sessionStorage : il est effacé à la fermeture
 * de l'onglet, contrairement à localStorage, ce qui limite les risques
 * sur un ordinateur partagé.
 */
const TOKEN_KEY = "sophie-bluel-token";

/**
 * Enregistre le token après une connexion réussie.
 * @param {string} token
 */
export function saveToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
}

/**
 * Renvoie le token, ou null si l'utilisateur n'est pas connecté.
 * @returns {string|null}
 */
export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

/**
 * Supprime le token (déconnexion).
 */
export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

/**
 * Indique si un utilisateur est connecté.
 * @returns {boolean}
 */
export function isLoggedIn() {
  return getToken() !== null;
}
