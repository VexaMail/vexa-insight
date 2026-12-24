import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import type { TestCertificate } from './TestCertificate'

/** A self-signed certificate, made now; negative `days` make an expired one. */
export function makeTestCertificate(
  host: string,
  days: number,
): TestCertificate {
  const directory = mkdtempSync(path.join(tmpdir(), 'test-certificate-'))
  // Split on spaces: no argument here holds one.
  const openssl = (command: string) =>
    execFileSync('openssl', command.split(' '), {
      cwd: directory,
      stdio: 'ignore',
    })
  try {
    openssl(
      `req -x509 -newkey rsa:2048 -nodes -days 1 -subj /O=Example/CN=${host} -addext subjectAltName=DNS:${host} -keyout key -out first`,
    )
    openssl(`x509 -in first -signkey key -days ${String(days)} -out cert`)
    const read = (name: string) =>
      readFileSync(path.join(directory, name), 'utf-8')
    return { key: read('key'), cert: read('cert') }
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}
