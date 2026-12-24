import type { ReportsGroupDefinition, ReportsGroupKey } from '@/types/reports'
import { Building2, Globe2, Network, Server, ShieldCheck } from 'lucide-react'

export const REPORTS_GROUP_DEFINITIONS: Readonly<
  Record<ReportsGroupKey, ReportsGroupDefinition>
> = {
  source: {
    label: 'By source',
    title: 'Messages by source',
    description: 'Each address that sent as your domains.',
    column: 'Source IP',
    icon: Network,
  },
  result: {
    label: 'By result',
    title: 'Messages by result',
    description:
      'What aligned with the From domain and, when nothing did, what the receiver did with the mail.',
    column: 'Result',
    icon: ShieldCheck,
  },
  receiver: {
    label: 'By receiver',
    title: 'Messages by receiver',
    description:
      'The organisation that received the mail and sent the report. Open one for its reports.',
    column: 'Receiver',
    icon: Building2,
  },
  host: {
    label: 'By host',
    title: 'Messages by host',
    description:
      'The domain of the reverse DNS name of each address, so one provider reads as one row.',
    column: 'Host',
    icon: Server,
  },
  country: {
    label: 'By country',
    title: 'Messages by country',
    description: 'Where each sending address is located.',
    column: 'Country',
    icon: Globe2,
  },
}
