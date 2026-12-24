/** Fields of POST /api/install that are settings, not the administrator. */
export const INSTALL_SETTINGS_FIELDS = [
  'imapAccounts',
  'ingestionIntervalMinutes',
  'ingestionDaysBack',
] as const
