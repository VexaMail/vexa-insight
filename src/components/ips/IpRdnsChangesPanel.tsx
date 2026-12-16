import { Panel } from '@/components/ui'
import type { IpRdnsChangesPanelProps } from '@/types/ip-rdns'
import { Network } from 'lucide-react'
import { IpRdnsChangeItem } from './IpRdnsChangeItem'

/**
 * The source's PTR and forward confirmation changes between scheduled
 * checks, newest first. Hidden until a check differs from the one before.
 */
export function IpRdnsChangesPanel({
  changes,
}: Readonly<IpRdnsChangesPanelProps>) {
  if (changes.length === 0) return null
  return (
    <Panel
      title="Reverse DNS changes"
      description="When this source's PTR name or its forward confirmation changed between lookups."
      icon={<Network />}
    >
      <ul className="divide-border -my-2 divide-y">
        {changes.map((change) => (
          <IpRdnsChangeItem
            key={`${String(change.observedAt)}-${change.hostname ?? ''}-${change.fcrdnsStatus}`}
            change={change}
          />
        ))}
      </ul>
    </Panel>
  )
}
