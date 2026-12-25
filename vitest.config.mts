import path from 'node:path'
import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  // The shared Next tsconfig sets `jsx: preserve`, which is what Next itself
  // documents: SWC does the transform at build time. Vitest runs through
  // esbuild instead and would hand raw JSX to the parser, so the transform is
  // named here rather than weakening the tsconfig for the whole app.
  oxc: { jsx: { runtime: 'automatic' } },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
  test: {
    reporters: [
      ...configDefaults.reporters,
      '@syntopica/test-quality/slow-tests',
    ],
    environment: 'node',
    globals: true,
    // beforeAll runs every migration; 10 s is not enough on a busy machine.
    hookTimeout: 60_000,
    // Same reason: tests that run migrations or read the tree pass 5 s there.
    testTimeout: 30_000,
    include: ['test/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['test/a11y/**'],
    coverage: {
      thresholds: {
        // vitest's own ratchet: the first run with --coverage raises each
        // value to what the suite actually reaches and writes it back here.
        // Entering an existing repository at a flat 80 turns the build red on
        // day one, and a gate that starts red gets deleted rather than met.
        autoUpdate: true,
        lines: 0,
        functions: 0,
        branches: 0,
        statements: 0,
      },
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      include: [
        'src/actions/**',
        'src/formatters/**',
        'src/lib/**',
        'src/mappers/**',
        'src/services/**',
        'src/utils/**',
        'src/validators/**',
      ],
      exclude: [
        '**/index.ts',
        '**/*.d.ts',
        'src/**/types/**',
        'node_modules/**',
        '.next/**',
      ],
    },
  },
})
