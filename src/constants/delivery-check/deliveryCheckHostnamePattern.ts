/**
 * Plain DNS hostname. Anything else (CR, LF, brackets, spaces) is refused
 * before it can reach a Message-ID header.
 */
export const deliveryCheckHostnamePattern =
  /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i
