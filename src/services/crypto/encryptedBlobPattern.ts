/**
 * The exact shape `encryptSecret` writes: a 12-byte IV, a 16-byte tag and a
 * non-empty ciphertext in base64. Checking the lengths keeps a plaintext such
 * as `v1:a|b|c` from passing for ciphertext.
 */
export const ENCRYPTED_BLOB_PATTERN =
  /^v1:[A-Za-z0-9+/]{16}\|[A-Za-z0-9+/]{22}==\|[A-Za-z0-9+/]+={0,2}$/
