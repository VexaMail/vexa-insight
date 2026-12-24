import type { ApiErrorBody } from './ApiErrorBody'

/** Why a request was turned away before it reached its handler. */
export type ApiRejection<Status extends number> = ApiErrorBody & {
  readonly status: Status
}
