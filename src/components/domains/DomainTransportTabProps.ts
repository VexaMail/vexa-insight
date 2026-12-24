import type { DomainDetailData } from '@/types/domains'

export type DomainTransportTabProps = {
  readonly domainId: number
  readonly domainName: string
  readonly data: Pick<DomainDetailData, 'tls' | 'forensic'>
}
