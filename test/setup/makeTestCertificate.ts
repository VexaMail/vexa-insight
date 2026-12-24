import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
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
  // `ca` takes both dates; the newer `x509 -days` refuses a negative number.
  const date = (offset: number) =>
    new Date(Date.now() + offset * 86_400_000)
      .toISOString()
      .replaceAll(/[-:T]|\.\d+/g, '')
  const from = date(Math.min(0, days) - 1)
  try {
    writeFileSync(path.join(directory, 'index'), '')
    writeFileSync(
      path.join(directory, 'config'),
      `[req]
distinguished_name = name
prompt = no
[name]
O = Example
CN = ${host}
[ca]
default_ca = own
[own]
database = index
rand_serial = yes
new_certs_dir = .
default_md = sha256
policy = any
x509_extensions = san
[any]
organizationName = supplied
commonName = supplied
[san]
subjectAltName = DNS:${host}
`,
    )
    openssl(
      'req -new -newkey rsa:2048 -nodes -config config -keyout key -out request',
    )
    openssl(
      `ca -batch -selfsign -notext -config config -keyfile key -in request -startdate ${from} -enddate ${date(days)} -out cert`,
    )
    const read = (name: string) =>
      readFileSync(path.join(directory, name), 'utf-8')
    return { key: read('key'), cert: read('cert') }
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}
