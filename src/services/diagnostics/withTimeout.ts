import { DNS_TIMEOUT_CODE } from './dnsTimeoutCode'

export async function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_resolve, reject) =>
      setTimeout(() => {
        reject(
          Object.assign(new Error('DNS timeout'), { code: DNS_TIMEOUT_CODE }),
        )
      }, ms),
    ),
  ])
}
