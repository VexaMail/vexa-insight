import type { InstallPayload } from './InstallPayload'

export type ValidatedInstallBody =
  { ok: true; payload: InstallPayload } | { ok: false; message: string }
