import { cancelReader } from './cancelReader'

/**
 * Reads a response body as text, giving up past `maxBytes` or `timeoutMs`.
 * `safeFetch` stops timing once the headers arrive, so a body from a host we
 * do not control needs its own limits. Throws when a limit is reached.
 */
export async function readCappedText(
  response: Response,
  maxBytes: number,
  timeoutMs: number,
): Promise<string> {
  const reader = response.body?.getReader()
  if (!reader) return ''

  let timer: NodeJS.Timeout | undefined
  const deadline = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error('Response body timed out'))
    }, timeoutMs)
  })
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    for (;;) {
      const { done, value } = await Promise.race([reader.read(), deadline])
      if (done) return Buffer.concat(chunks).toString('utf8')
      size += value.byteLength
      if (size > maxBytes) throw new Error('Response body is too large')
      chunks.push(value)
    }
  } finally {
    clearTimeout(timer)
    void cancelReader(reader)
  }
}
