import type {
  AccountWithId,
  InstallRequestBody,
  InstallState,
} from '@/types/install'

/** Trims the form values into the install request; settings only when asked. */
export function buildInstallRequestBody(
  state: InstallState,
  accounts: AccountWithId[],
  isPartial: boolean,
): InstallRequestBody {
  const admin = {
    installToken: state.installToken.trim(),
    adminEmail: state.adminEmail.trim(),
    adminPassword: state.adminPassword,
  }
  if (isPartial) return admin
  return {
    ...admin,
    imapAccounts: accounts.map((a) => ({
      label: a.label.trim() || 'Account',
      server: a.server.trim(),
      port: a.port,
      username: a.username.trim(),
      password: a.password,
    })),
    ingestionIntervalMinutes: state.ingestionIntervalMinutes,
    ingestionDaysBack: state.ingestionDaysBack,
  }
}
