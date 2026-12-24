import type { ExportHrefs } from '@/types/ui'

/**
 * CSV and JSON download links of an API list. Empty and repeated filters are
 * left out, as the pages ignore them too.
 */
export function buildExportHrefs(
  path: string,
  filters: Readonly<
    Record<string, string | string[] | number | null | undefined>
  > = {},
): ExportHrefs {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value == null || value === '' || Array.isArray(value)) continue
    params.set(key, String(value))
  }
  const json = params.toString()
  params.set('format', 'csv')
  return {
    csv: `${path}?${params.toString()}`,
    json: json === '' ? path : `${path}?${json}`,
  }
}
