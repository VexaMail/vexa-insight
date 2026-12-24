import type { OptionalDmarcTagRule } from '@/types/diagnostics'

/** Valid values and default of the optional DMARC tags with a fixed syntax. */
export const optionalDmarcTagRules: ReadonlyMap<string, OptionalDmarcTagRule> =
  new Map([
    ['adkim', { pattern: /^[rs]$/i, fallback: 'r' }],
    ['aspf', { pattern: /^[rs]$/i, fallback: 'r' }],
    ['pct', { pattern: /^(?:\d{1,2}|100)$/, fallback: '100' }],
    ['psd', { pattern: /^[ynu]$/i, fallback: 'u' }],
    ['t', { pattern: /^[yn]$/i, fallback: 'n' }],
  ])
