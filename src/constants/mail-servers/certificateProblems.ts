/** What Node's certificate errors mean, by code. */
export const CERTIFICATE_PROBLEMS: Readonly<Record<string, string>> = {
  CERT_HAS_EXPIRED: 'The certificate has expired',
  CERT_NOT_YET_VALID: 'The certificate is not valid yet',
  DEPTH_ZERO_SELF_SIGNED_CERT: 'The certificate is self-signed',
  ERR_TLS_CERT_ALTNAME_INVALID: 'The certificate is for another name',
  SELF_SIGNED_CERT_IN_CHAIN: 'The issuer of the certificate is not trusted',
  UNABLE_TO_GET_ISSUER_CERT_LOCALLY:
    'The issuer of the certificate is not trusted, or the server does not send its whole chain',
  UNABLE_TO_VERIFY_LEAF_SIGNATURE:
    'The server does not send the whole certificate chain',
}
