import { PageSkeleton } from '@/components/ui'
import { IPS_TABLE_MAX_ROWS } from '@/constants/ips'
import { filterSourcesByText, readSearchText } from '@/utils/ips'
import { Suspense } from 'react'
import { IpsSearchAll } from './IpsSearchAll'
import type { IpsSourcesSectionProps } from './IpsSourcesSectionProps'
import IpsTable from './IpsTable'

/** The sources table, with a search over all of them when it holds a part. */
export function IpsSourcesSection({
  sources,
  searchParams,
}: Readonly<IpsSourcesSectionProps>) {
  const search = readSearchText(searchParams['q'])
  const matching = filterSourcesByText(sources, search)

  return (
    <>
      <IpsSearchAll
        search={search}
        matching={matching.length}
        searchParams={searchParams}
      />
      <Suspense fallback={<PageSkeleton />}>
        <IpsTable ips={matching.slice(0, IPS_TABLE_MAX_ROWS)} />
      </Suspense>
    </>
  )
}
