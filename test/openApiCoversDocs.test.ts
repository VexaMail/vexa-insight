import { buildOpenApiDocument } from '@/services/api'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const root = path.resolve(import.meta.dirname, '..')
const documented = Object.keys(
  buildOpenApiDocument()['paths'] as Record<string, unknown>,
)

describe('OpenAPI document', () => {
  it('has every route that docs/agent-access.md says it has', () => {
    const text = readFileSync(path.join(root, 'docs/agent-access.md'), 'utf8')
    const routes = [...text.matchAll(/`GET (\/api\/v1\/[^`?]+)/g)].map(
      (match) => (match[1] ?? '').replace('{id}', '{domainId}'),
    )
    expect(routes.length).toBeGreaterThan(5)
    expect(routes.filter((route) => !documented.includes(route))).toEqual([])
  })

  it('has no route the app does not serve', () => {
    const missing = documented.filter((route) => {
      const folder = route.replaceAll('{', '[').replaceAll('}', ']')
      return !existsSync(path.join(root, 'app', folder, 'route.ts'))
    })
    expect(missing).toEqual([])
  })
})
