/**
 * Attempts per username and window, whatever the client address. Higher than the
 * per-address limit so one address cannot lock an account out by itself.
 */
export const LOGIN_USER_LIMIT = 20
