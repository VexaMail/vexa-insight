import type { PublicHistoryProps } from '../../types/public-check/PublicHistoryProps'
import { downloadPublicReport } from './downloadPublicReport'

export function PublicHistoryActions({
  report,
  compared,
  count,
  clear,
}: Readonly<PublicHistoryProps>) {
  const style =
    'hover:bg-accent focus-visible:ring-ring min-h-11 rounded-md border px-4 py-2 text-sm font-medium focus-visible:ring-2'
  return (
    <div className="mt-3 flex flex-wrap gap-2 print:hidden">
      <button
        type="button"
        className={style}
        onClick={() => {
          window.print()
        }}
      >
        Print or save as PDF
      </button>
      <button
        type="button"
        className={style}
        onClick={() => {
          downloadPublicReport(report)
        }}
      >
        Download JSON
      </button>
      {compared ? (
        <button
          type="button"
          className={style}
          onClick={() => {
            downloadPublicReport(compared)
          }}
        >
          Download the earlier scan
        </button>
      ) : null}
      <button
        type="button"
        className={style}
        onClick={clear}
        disabled={count < 1}
      >
        Clear saved history for {report.domain}
      </button>
    </div>
  )
}
