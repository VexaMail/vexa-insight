import type { RetentionField } from '@/types/retention'

/** The retention settings, in the order the settings page lists them. */
export const RETENTION_FIELDS: readonly RetentionField[] = [
  {
    key: 'retentionReportsDays',
    label: 'Reports',
    help: 'Aggregate, TLS and failure reports, the totals built from them, and mail that could not be read.',
  },
  {
    key: 'retentionProcessedMessagesDays',
    label: 'Processed mail log',
    help: 'Never shorter than the ingestion window, so no mail is read twice.',
  },
  {
    key: 'retentionAuditLogDays',
    label: 'Audit log',
    help: 'Sign-ins and changes made by users.',
  },
  {
    key: 'retentionPollEventsDays',
    label: 'Job log',
    help: 'The step-by-step log of each mailbox check.',
  },
]
