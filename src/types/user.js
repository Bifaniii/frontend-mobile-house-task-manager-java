/**
 * @typedef {Object} User
 * @property {string|number} [id]
 * @property {string} nome
 * @property {string} email
 * @property {string} [token]
 */

export const userPayload = (nome, email) => ({ nome, email })
