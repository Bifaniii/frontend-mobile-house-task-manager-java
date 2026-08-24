import axios from 'axios'

const baseURL = process.env.EXPO_PUBLIC_API_BASE_URL?.trim()

export const api = axios.create({
  baseURL: baseURL || undefined,
  headers: { 'Content-Type': 'application/json' },
})

export function isApiConfigured() {
  return Boolean(baseURL)
}

export function getApiConfigurationMessage() {
  return 'Configure EXPO_PUBLIC_API_BASE_URL para conectar ao backend.'
}

export function getApiErrorMessage(error) {
  if (!error?.response) return 'Não foi possível conectar ao backend.'
  return error.response.data?.message || 'O backend não conseguiu concluir a operação.'
}
