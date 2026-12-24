import type { LoginCredentials } from './LoginCredentials'

/** What was typed, or null without a username or a password. */
export function readCredentials(formData: FormData): LoginCredentials | null {
  const username = formData.get('username')
  const password = formData.get('password')
  if (typeof username !== 'string' || typeof password !== 'string') return null
  const code = formData.get('code')
  return username && password
    ? { username, password, code: typeof code === 'string' ? code : '' }
    : null
}
