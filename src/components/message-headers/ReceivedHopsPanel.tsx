import {
  Panel,
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui'
import type { MessageHeadersProps } from './MessageHeadersProps'
import { ReceivedHopRow } from './ReceivedHopRow'

/** The way the message took, last server first. */
export function ReceivedHopsPanel({ headers }: MessageHeadersProps) {
  const { hops, receiver } = headers
  if (hops.length === 0) return null
  const own = hops.findIndex(({ by }) => by === receiver)
  return (
    <Panel
      title="Servers on the way"
      description="From the last to the first. Lines below your server came with the message and can be made up."
      flush
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Received by</TableHead>
            <TableHead>From</TableHead>
            <TableHead>Time (UTC)</TableHead>
            <TableHead>Delay</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {hops.map((hop, index) => (
            <ReceivedHopRow
              key={hop.id}
              hop={hop}
              isOwn={index === own}
              isForgeable={own !== -1 && index > own}
            />
          ))}
        </TableBody>
      </Table>
    </Panel>
  )
}
