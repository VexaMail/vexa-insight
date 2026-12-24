'use client'

import { SplitButton } from '@/components/ui'
import { useDiagnosticsRerun } from '@/hooks/diagnostics'
import { cn } from '@/lib/utils'
import { Play, RefreshCw } from 'lucide-react'
import type { RerunDiagnosticsButtonProps } from './RerunDiagnosticsButtonProps'
import { RunDiagnosticsMenu } from './RunDiagnosticsMenu'

/** Runs the DNS checks again; the menu half leads to related views. */
export function RerunDiagnosticsButton({
  base,
}: Readonly<RerunDiagnosticsButtonProps>) {
  const { isPending, rerun } = useDiagnosticsRerun(base.domain)
  const Icon = isPending ? RefreshCw : Play
  return (
    <SplitButton
      onClick={rerun}
      disabled={isPending}
      menu={<RunDiagnosticsMenu base={base} />}
    >
      <Icon
        aria-hidden
        className={cn('h-4 w-4', isPending && 'animate-spin')}
      />
      {isPending ? 'Running diagnostics…' : 'Run diagnostics'}
    </SplitButton>
  )
}
