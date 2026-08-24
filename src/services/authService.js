import { api, isApiConfigured } from './api'

const loginEndpoint = process.env.EXPO_PUBLIC_AUTH_LOGIN_ENDPOINT?.trim()

export async function loginUser(credentials) {
  if (!isApiConfigured() || !loginEndpoint) {
    const error = new Error('API_NOT_CONFIGURED')
    error.code = 'API_NOT_CONFIGURED'
    throw error
  }

  const response = await api.post(loginEndpoint, credentials)
  return response.data
}
