import { ConsoleLink } from '@/components/ui'
import { APP_NAME } from '@/lib/constants'
import VexaLogoMark from './VexaLogoMark'
import type { VexaLogoProps } from './VexaLogoProps'

export default function VexaLogo({
  collapsed = false,
  projectName = APP_NAME,
}: Readonly<VexaLogoProps>) {
  return (
    <ConsoleLink
      href="/"
      className="group flex items-center gap-2.5 px-2 py-1"
      suppressHydrationWarning
    >
      <VexaLogoMark collapsed={collapsed} projectName={projectName} />
    </ConsoleLink>
  )
}
