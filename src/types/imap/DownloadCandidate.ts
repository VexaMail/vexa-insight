/** A MIME part worth downloading, with its encoded size when the server gave one. */
export type DownloadCandidate = {
  partId: string
  size: number | undefined
}
