import type { PublicDomainReport } from '../../types/public-check/PublicDomainReport'

export function downloadPublicReport(report: PublicDomainReport): void {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = `${report.domain}-${report.checkedAt.slice(0, 16).replace(':', '')}.json`
  link.click()
  URL.revokeObjectURL(url)
}
