import type { LoginCredentials } from './LoginCredentials'

/** The typed username and password, or null when either is missing. */
export function readCredentials(formData: FormData): LoginCredentials | null {
  const username = formData.get('username')
  const password = formData.get('password')
  if (typeof username !== 'string' || typeof password !== 'string') return null
  return username && password ? { username, password } : null
}
