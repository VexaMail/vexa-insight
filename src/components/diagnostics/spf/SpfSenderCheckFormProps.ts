import type { SpfEvaluationInput } from '@/types/diagnostics'

export type SpfSenderCheckFormProps = {
  readonly domain: string
  readonly pending: boolean
  readonly onCheck: (input: SpfEvaluationInput) => void
}
