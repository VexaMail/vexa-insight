import type { RecoveryCodesProps } from './RecoveryCodesProps'

/** The recovery codes, shown the only time they exist in clear. */
export function RecoveryCodes({ codes }: RecoveryCodesProps) {
  return (
    <div
      role="status"
      className="border-border bg-muted/40 space-y-3 rounded-md border p-4"
    >
      <p className="text-sm">
        Two-factor authentication is on. Keep these recovery codes somewhere
        safe: each one signs you in once without the app, and they are not shown
        again.
      </p>
      <ul className="grid max-w-xs grid-cols-2 gap-x-6 gap-y-1 font-mono text-sm">
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
    </div>
  )
}
