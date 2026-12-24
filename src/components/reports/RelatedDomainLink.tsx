'use client'

import {
  ConsoleLink,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui'
import type { RelatedDomainLinkProps } from './RelatedDomainLinkProps'

/** One domain of the related-domains cell, truncated with a tooltip. */
export function RelatedDomainLink({
  domainName,
  showSeparator,
}: RelatedDomainLinkProps) {
  return (
    <div className="flex items-center">
      <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger asChild>
            <ConsoleLink
              href={`/domains/${encodeURIComponent(domainName)}`}
              onClick={(e) => {
                e.stopPropagation()
              }}
              className="text-foreground hover:text-primary max-w-[200px] truncate font-medium transition-colors hover:underline"
            >
              {domainName}
            </ConsoleLink>
          </TooltipTrigger>
          <TooltipContent>
            <p>{domainName}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      {showSeparator ? <span>,</span> : null}
    </div>
  )
}
