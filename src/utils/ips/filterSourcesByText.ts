import type { IpSourceRow } from '@/types/ips'

/** The sources whose address, hostname or sender contains `text`. */
export function filterSourcesByText(
  rows: IpSourceRow[],
  text: string,
): IpSourceRow[] {
  const wanted = text.toLowerCase()
  if (wanted === '') return rows
  return rows.filter((row) =>
    [row.ip, row.hostname, row.sender?.name].some((value) =>
      value?.toLowerCase().includes(wanted),
    ),
  )
}
