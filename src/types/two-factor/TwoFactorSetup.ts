/** What an authenticator app needs, shown once while it is set up. */
export type TwoFactorSetup = {
  /** Base32, for typing it by hand. */
  readonly secret: string
  /** The `otpauth://` address the QR code carries. */
  readonly uri: string
}
