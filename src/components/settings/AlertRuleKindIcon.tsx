import { ArrowDownToLine, Radar, TrendingDown } from 'lucide-react'
import type { AlertRuleKindIconProps } from './AlertRuleKindIconProps'

export function AlertRuleKindIcon({ kind }: Readonly<AlertRuleKindIconProps>) {
  if (kind === 'compliance_drop') return <TrendingDown />
  if (kind === 'compliance_below') return <ArrowDownToLine />
  return <Radar />
}
