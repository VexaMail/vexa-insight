'use client'

import { InlineErrorBlock } from '@/components/ui'
import type { IpListFooterProps } from './IpListFooterProps'
import { IpLoadMoreButton } from './IpLoadMoreButton'

/** The end of an IP list: a failed request, then the next page. */
export function IpListFooter({
  hasFailed,
  hasMore,
  isLoading,
  label,
  onLoadMore,
}: Readonly<IpListFooterProps>) {
  return (
    <>
      {hasFailed ? (
        <InlineErrorBlock>
          The list could not be loaded. Change the filter or reload the page to
          try again.
        </InlineErrorBlock>
      ) : null}
      {hasMore ? (
        <IpLoadMoreButton
          isLoading={isLoading}
          label={label}
          onLoadMore={() => {
            void onLoadMore()
          }}
        />
      ) : null}
    </>
  )
}
