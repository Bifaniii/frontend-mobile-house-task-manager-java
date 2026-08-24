export const getRoom = (task) => task.comodo || task.room || 'Geral'
export const getTitle = (task) => task.titulo || task.title || ''
export const isDone = (task) => Boolean(task.concluida ?? task.completed)

export function normalizeTasks(data) {
  return Array.isArray(data) ? data : data?.tasks || data?.tarefas || []
}

export function normalizeUser(data, fallback) {
  return data?.user || data?.usuario || data || fallback
}
