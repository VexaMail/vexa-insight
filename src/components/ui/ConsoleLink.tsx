'use client'

import type { ConsoleLinkProps } from '@/types/ui'
import { withGlobalFilters } from '@/utils/filters'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

/** A link between console pages; the date range and domain filter go along. */
export function ConsoleLink({ href, ...props }: ConsoleLinkProps) {
  return <Link {...props} href={withGlobalFilters(href, useSearchParams())} />
}
