import { resolveDomainIdByName } from './resolveDomainIdByName'

/**
 * The domain a reports list is limited to, by id, by name or by both:
 * undefined without a limit, null when no domain matches.
 */
export async function resolveReportsDomainId(
  id: number | undefined,
  name: string | undefined,
): Promise<number | null | undefined> {
  if (!name) return id
  const namedId = await resolveDomainIdByName(name)
  return id === undefined || id === namedId ? namedId : null
}
