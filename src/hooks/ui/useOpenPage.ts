import { withGlobalFilters } from '@/utils/filters'
import { useRouter, useSearchParams } from 'next/navigation'

/** Opens a console page the way `ConsoleLink` does, keeping the filters. */
export function useOpenPage(): (href: string) => void {
  const router = useRouter()
  const searchParams = useSearchParams()
  return (href) => {
    router.push(withGlobalFilters(href, searchParams))
  }
}
