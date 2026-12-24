import type { InstallTokenGlobal, InstallTokenStore } from '@/types/install'

/**
 * Process-scoped install token store. Single source of truth; do NOT mutate
 * from outside this module's accessors.
 *
 * Lives on `globalThis` because Next.js bundles `instrumentation.ts` and each
 * route handler separately: a module-scope object would be instantiated once
 * per bundle, so the token printed at boot would never match the one the
 * install route compares against.
 */
export const installTokenStore: InstallTokenStore = ((
  globalThis as typeof globalThis & InstallTokenGlobal
).__vexaInstallTokenStore ??= { value: null })
