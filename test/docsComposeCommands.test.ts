import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const root = path.resolve(import.meta.dirname, '..')
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8')

const services = ['docker-compose.yml', 'docker-compose.watchtower.yml']
  .flatMap((file) => (read(file).split(/^services:$/m)[1] ?? '').split('\n'))
  .flatMap((line) => /^ {2}([a-z-]+):$/.exec(line)?.[1] ?? [])

const documents = [
  'README.md',
  ...fs
    .readdirSync(path.join(root, 'docs'))
    .filter((name) => name.endsWith('.md'))
    .map((name) => `docs/${name}`),
]

/** `docker compose stop vexa` fails when the service is called `web`. */
describe('docker compose commands in the documentation', () => {
  it('name services of the compose files', () => {
    const used = documents.flatMap((file) =>
      [
        ...read(file).matchAll(
          /docker compose (?:-f \S+ )*(?:stop|exec|run|logs|restart|up)(?: --?[a-z]+)* ([a-z]+)\b/g,
        ),
      ].map((match) => match[1] ?? ''),
    )
    expect(services).toContain('web')
    expect(used.length).toBeGreaterThan(5)
    expect(used.filter((name) => !services.includes(name))).toEqual([])
  })
})
