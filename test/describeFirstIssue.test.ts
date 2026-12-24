import { describeFirstIssue, settingsUpdateSchema } from '@/utils/validation'
import { expect, it } from 'vitest'

it('names the field and the problem of a rejected setting', () => {
  const { error } = settingsUpdateSchema.safeParse({ projectName: '' })
  const message = error ? describeFirstIssue(error) : ''
  expect(message).toMatch(/^projectName: \S/)
  expect(message).not.toContain('{')
})
