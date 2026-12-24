import type { InstallTokenStore } from './InstallTokenStore'

/** Where the token lives, so that every bundle of the process shares it. */
export type InstallTokenGlobal = {
  __vexaInstallTokenStore?: InstallTokenStore
}
