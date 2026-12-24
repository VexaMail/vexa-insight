#!/usr/bin/env tsx
/**
 * Vexa Insight - completes the standalone build.
 *
 * `next build` leaves the public files and the static assets out of
 * `.next/standalone`, and its server answers 404 for them. `pnpm run build`
 * runs this last, so an update leaves a server that can start.
 */
import fs from 'node:fs'

export function main(): void {
  const standalone = '.next/standalone'

  if (fs.existsSync(standalone)) {
    fs.cpSync('public', `${standalone}/public`, { recursive: true })
    fs.cpSync('.next/static', `${standalone}/.next/static`, { recursive: true })
  }
}

main()
