/**
 * @typedef {Object} Task
 * @property {string|number} id
 * @property {string} titulo
 * @property {string} comodo
 * @property {boolean} concluida
 */

/**
 * @typedef {Object} TaskSummary
 * @property {number} [total]
 * @property {number} [concluidas]
 * @property {number} [progresso]
 */

export const taskPayload = (title, room) => ({ titulo: title, comodo: room })
