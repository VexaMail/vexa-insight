import {
  createUserInputSchema,
  updateUserInputSchema,
} from '@/validators/users'
import { describe, expect, it } from 'vitest'

/**
 * `allowedDomains` is the input side of `getAllowedDomainIds`, which treats an
 * empty list as deny-all. Storing one is therefore a way to create a user who
 * silently sees nothing, so the boundary rejects it instead.
 */
describe('user input schemas', () => {
  const base = { username: 'someone', password: 'hunter2hunter2' }

  it('accepts a non-empty allow-list', () => {
    expect(
      createUserInputSchema.safeParse({
        ...base,
        allowedDomains: ['example.com'],
      }).success,
    ).toBe(true)
    expect(
      updateUserInputSchema.safeParse({ allowedDomains: ['example.com'] })
        .success,
    ).toBe(true)
  })

  it('accepts an omitted allow-list and null for all domains', () => {
    expect(createUserInputSchema.safeParse(base).success).toBe(true)
    expect(updateUserInputSchema.safeParse({ role: 'viewer' }).success).toBe(
      true,
    )
    expect(
      createUserInputSchema.parse({ ...base, allowedDomains: null })
        .allowedDomains,
    ).toBeNull()
    expect(
      updateUserInputSchema.parse({ allowedDomains: null }).allowedDomains,
    ).toBeNull()
  })

  it('rejects an empty allow-list on create and update', () => {
    const created = createUserInputSchema.safeParse({
      ...base,
      allowedDomains: [],
    })
    const updated = updateUserInputSchema.safeParse({ allowedDomains: [] })

    expect(created.success).toBe(false)
    expect(updated.success).toBe(false)
    expect(updated.error?.issues[0]?.message).toContain('at least one')
  })

  it('stores allowed domains trimmed and in lower case', () => {
    for (const schema of [
      createUserInputSchema.pick({ allowedDomains: true }),
      updateUserInputSchema,
    ]) {
      expect(
        schema.parse({ allowedDomains: [' Example.COM '] }).allowedDomains,
      ).toEqual(['example.com'])
      expect(schema.safeParse({ allowedDomains: [' '] }).success).toBe(false)
    }
  })

  it('refuses an unknown role and a short password', () => {
    const user = { username: 'someone', password: 'hunter2hunter2' }
    for (const role of ['root', 'toString']) {
      expect(createUserInputSchema.safeParse({ ...user, role }).success).toBe(
        false,
      )
      expect(updateUserInputSchema.safeParse({ role }).success).toBe(false)
    }
    expect(
      createUserInputSchema.safeParse({ ...user, password: 'short' }).success,
    ).toBe(false)
    expect(updateUserInputSchema.safeParse({ password: 'short' }).success).toBe(
      false,
    )
    expect(updateUserInputSchema.safeParse({ password: '' }).success).toBe(true)
  })
})
