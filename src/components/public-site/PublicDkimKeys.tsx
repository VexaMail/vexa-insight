import type { PublicDkimKeysProps } from '../../types/public-check/PublicDkimKeysProps'
import { publicDkimVerdictLabels } from './publicDkimVerdictLabels'

/** The key each selector publishes: whether it can be used, and its size. */
export function PublicDkimKeys({ keys }: Readonly<PublicDkimKeysProps>) {
  return (
    <ul aria-label="DKIM keys" className="mt-3 space-y-2 text-sm">
      {keys.map((key) => (
        <li key={key.selector}>
          <span className="flex flex-wrap justify-between gap-x-4">
            <code className="font-mono break-all">{key.selector}</code>
            <span className={key.verdict === 'usable' ? '' : 'text-warning'}>
              {publicDkimVerdictLabels[key.verdict]}
            </span>
          </span>
          <span className="text-muted-foreground">{key.detail}</span>
        </li>
      ))}
    </ul>
  )
}
