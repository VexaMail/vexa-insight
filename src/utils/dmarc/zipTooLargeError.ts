import { MAX_UNCOMPRESSED_SIZE } from './constants'

/** The refusal for an archive that would inflate past the size limit. */
export function zipTooLargeError(): Error {
  return new Error(
    `ZIP uncompressed size too large. Possible zip bomb. Max ${String(MAX_UNCOMPRESSED_SIZE / 1024 / 1024)} MB.`,
  )
}
