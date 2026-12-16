import { createSpfTimeout } from './createSpfTimeout'

/** Waits for a query only until the evaluation's deadline, so one slow server cannot outlast it. */
export async function resolveBeforeDeadline<T>(
  query: Promise<T>,
  deadline: number,
): Promise<T> {
  let timer: NodeJS.Timeout | undefined
  const expiry = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(
      () => {
        reject(createSpfTimeout())
      },
      Math.max(0, deadline - Date.now()),
    )
  })
  try {
    return await Promise.race([query, expiry])
  } finally {
    clearTimeout(timer)
  }
}
