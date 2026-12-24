import { createKnipConfig } from '@syntopica/quality-config/knip'

export default createKnipConfig({
  framework: 'nextjs',
  project: [
    'scripts/**/*.{ts,mjs}',
    'test/**/*.ts',
    // Tailwind is reached only from `@import 'tailwindcss'` in globals.css and
    // from postcss.config.mjs; without CSS in the project it reads as unused.
    'app/**/*.css',
  ],
  // Hand-run from the shell and from vitest, so nothing imports them: each is
  // its own entry point.
  entry: ['scripts/**/*.{ts,mjs}', 'test/**/*.test.ts'],
  // System binaries, not packages: `check:security` runs gitleaks and the tests
  // make their certificates with openssl.
  ignoreBinaries: ['gitleaks', 'openssl'],
})
