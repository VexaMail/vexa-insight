import { once } from 'node:events'

/**
 * The result of `work`, or the reason of `signal` when that comes first. For
 * work that cannot be cancelled, such as a DNS lookup: a late answer is ignored.
 */
export async function untilAborted<T>(
  work: Promise<T>,
  signal: AbortSignal,
): Promise<T> {
  signal.throwIfAborted()
  const done = new AbortController()
  const aborted = once(signal, 'abort', { signal: done.signal })
  try {
    return await Promise.race([
      work,
      aborted.then(() => {
        throw signal.reason
      }),
    ])
  } finally {
    done.abort()
  }
}
