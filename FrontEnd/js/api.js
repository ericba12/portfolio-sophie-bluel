/**
 * Couche d'accès à l'API.
 * Tous les appels réseau passent par ce fichier.
 */
import { API_URL } from "./config.js";
import { getToken } from "./auth.js";

/**
 * Erreur renvoyée par l'API, avec son code HTTP.
 * Permet au code appelant de réagir selon le statut (401, 404, 500…).
 */
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/**
 * Fonction générique utilisée par tous les appels à l'API.
 *
 * @param {string} endpoint - Route appelée, ex. "/works"
 * @param {RequestInit} [options] - Options fetch (méthode, en-têtes, body…)
 * @returns {Promise<any|null>} Données JSON, ou null si la réponse est vide (204)
 * @throws {ApiError} Si le serveur répond avec un code d'erreur
 */
async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, options);

  // fetch ne rejette qu'en cas de panne réseau : un 401 ou un 500
  // est une réponse "réussie" pour lui, on vérifie donc le statut nous-mêmes.
  if (!response.ok) {
    throw new ApiError(
      `${options.method ?? "GET"} ${endpoint} : HTTP ${response.status}`,
      response.status
    );
  }

  return response.status === 204 ? null : response.json();
}

/**
 * Récupère la liste de tous les travaux.
 */
export function fetchWorks() {
  return request("/works");
}

/**
 * Récupère la liste des catégories.
 */
export function fetchCategories() {
  return request("/categories");
}

/**
 * Authentifie l'utilisateur.
 * Les identifiants partent dans le corps de la requête (POST),
 * jamais dans l'URL.
 *
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{userId:number, token:string}>}
 */
export function login(email, password) {
  return request("/users/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

/**
 * En-tête d'authentification pour les routes protégées.
 * Le token ne part que vers notre API (la CSP interdit toute autre destination).
 */
function authHeaders() {
  return { Authorization: `Bearer ${getToken()}` };
}

/**
 * Supprime un travail.
 * @param {number} id - Identifiant du travail
 * @returns {Promise<null>} null : l'API répond 204, sans contenu
 * @throws {ApiError} 401 si le token est absent ou expiré
 */
export function deleteWork(id) {
  return request(`/works/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
}
