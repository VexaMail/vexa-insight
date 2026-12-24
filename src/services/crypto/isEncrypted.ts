import { ENCRYPTED_BLOB_PATTERN } from './encryptedBlobPattern'

/**
 * Cheap structural check: does this string look like a `v1:` ciphertext blob?
 * Returns false for plaintext and empty strings. Does not attempt to decrypt.
 */
function isEncrypted(value: string): boolean {
  return ENCRYPTED_BLOB_PATTERN.test(value)
}

export { isEncrypted }
