import { encode } from 'uqr'
import type { TwoFactorQrCodeProps } from './TwoFactorQrCodeProps'

/** The QR code an app scans, drawn here so the secret goes nowhere else. */
export function TwoFactorQrCode({ uri }: TwoFactorQrCodeProps) {
  const { data, size } = encode(uri, { border: 3 })
  const path = data
    .flatMap((row, y) =>
      row.map((isDark, x) =>
        isDark ? `M${String(x)} ${String(y)}h1v1h-1z` : '',
      ),
    )
    .join('')
  return (
    <svg
      viewBox={`0 0 ${String(size)} ${String(size)}`}
      role="img"
      aria-label="QR code for your authenticator app"
      className="border-border h-48 w-48 rounded-md border bg-white"
      shapeRendering="crispEdges"
    >
      <path d={path} fill="black" />
    </svg>
  )
}
