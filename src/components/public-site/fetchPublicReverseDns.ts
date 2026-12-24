import type {
  PublicCheckError,
  PublicReverseDnsReport,
} from '@/types/public-check'

export async function fetchPublicReverseDns(
  address: string,
): Promise<PublicReverseDnsReport> {
  const response = await fetch(
    `/api/public/reverse-dns?ip=${encodeURIComponent(address)}`,
    { signal: AbortSignal.timeout(20_000) },
  )
  const body = (await response.json()) as
    PublicReverseDnsReport | PublicCheckError
  if ('error' in body) throw new Error(body.error)
  return body
}
