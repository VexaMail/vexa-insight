import type { ImapAccountConfig } from '@/types/config'
import type { ImapFlow } from 'imapflow'
import type { EnvelopeSummary } from './EnvelopeSummary'
import type { FetchAttachmentsOptions } from './FetchAttachmentsOptions'

/** A message whose envelope and MIME structure are known, before its download. */
export type CollectReportInput = {
  readonly account: ImapAccountConfig
  readonly client: ImapFlow
  readonly folder: string
  readonly options: FetchAttachmentsOptions
  readonly uidStr: string
  readonly bodyStructure: unknown
  readonly summary: EnvelopeSummary
}
