import type { FieldErrorProps } from './FieldErrorProps'

/** A problem reported next to its control, read out when it appears. */
export function FieldError({ message }: Readonly<FieldErrorProps>) {
  return message ? (
    <p role="alert" className="text-danger text-xs">
      {message}
    </p>
  ) : null
}
