import { useEffect, useState } from 'react'
import type { PublicDomainReport } from '../../../types/public-check/PublicDomainReport'
import type { PublicHistorySave } from '../../../types/public-check/PublicHistorySave'
import { clearPublicHistory } from '../clearPublicHistory'
import { savePublicHistory } from '../savePublicHistory'

export function usePublicReportHistory(report: PublicDomainReport) {
  const [saved, setSaved] = useState<PublicHistorySave>({
    entries: [],
    status: 'saved',
  })
  const [selected, setSelected] = useState<string | null>(null)
  useEffect(() => {
    // Deferred so server and first client render match (storage is client-only).
    const timer = setTimeout(() => {
      setSaved(savePublicHistory(report))
    }, 0)
    return () => {
      clearTimeout(timer)
    }
  }, [report])
  // Filtered at render time, so a stale state never compares across domains.
  const ofDomain = saved.entries.filter((r) => r.domain === report.domain)
  const older = ofDomain.filter(
    (r) => r.selector === report.selector && r.checkedAt < report.checkedAt,
  )
  const clear = () => {
    const cleared = clearPublicHistory(report.domain)
    setSaved((s) => ({
      entries: cleared
        ? s.entries.filter((r) => r.domain !== report.domain)
        : s.entries,
      status: cleared ? 'saved' : 'not-cleared',
    }))
  }
  return {
    older,
    compared: older.find((r) => r.checkedAt === selected) ?? older[0] ?? null,
    select: setSelected,
    count: ofDomain.length,
    status: saved.status,
    clear,
  }
}
