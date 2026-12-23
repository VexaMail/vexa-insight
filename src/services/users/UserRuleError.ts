/** A refused user change whose message is written for the caller to read. */
export class UserRuleError extends Error {
  override name = 'UserRuleError'
}
