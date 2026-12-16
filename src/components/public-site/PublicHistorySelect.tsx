import type { PublicHistorySelectProps } from '../../types/public-check/PublicHistorySelectProps'

/** Chooses which saved scan the current one is compared with. */
export function PublicHistorySelect({
  older,
  compared,
  onSelect,
}: Readonly<PublicHistorySelectProps>) {
  return (
    <label className="flex flex-wrap items-center gap-2">
      Compared with the scan of
      <select
        className="bg-background focus-visible:ring-ring min-h-11 rounded-md border px-3 focus-visible:ring-2"
        value={compared.checkedAt}
        onChange={(event) => {
          onSelect(event.target.value)
        }}
      >
        {older.map((scan) => (
          <option key={scan.checkedAt} value={scan.checkedAt}>
            {new Date(scan.checkedAt).toLocaleString()}
          </option>
        ))}
      </select>
    </label>
  )
}
