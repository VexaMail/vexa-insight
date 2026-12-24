import type { ZodError } from 'zod'

/** The first problem of a rejected input as one line, with the field it is in. */
export function describeFirstIssue(error: ZodError): string {
  const [issue] = error.issues
  if (!issue) return 'Invalid input'
  const field = issue.path.join('.')
  return field === '' ? issue.message : `${field}: ${issue.message}`
}
