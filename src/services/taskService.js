import { api, isApiConfigured } from './api'

const tasksEndpoint = process.env.EXPO_PUBLIC_TASKS_ENDPOINT?.trim()

function ensureConfigured() {
  if (!isApiConfigured() || !tasksEndpoint) {
    const error = new Error('API_NOT_CONFIGURED')
    error.code = 'API_NOT_CONFIGURED'
    throw error
  }
}

export async function listTasks() {
  ensureConfigured()
  const response = await api.get(tasksEndpoint)
  return response.data
}

export async function createTask(task) {
  ensureConfigured()
  const response = await api.post(tasksEndpoint, task)
  return response.data
}

export async function updateTask(taskId, changes) {
  ensureConfigured()
  const response = await api.patch(`${tasksEndpoint}/${taskId}`, changes)
  return response.data
}

export async function deleteTask(taskId) {
  ensureConfigured()
  await api.delete(`${tasksEndpoint}/${taskId}`)
}
