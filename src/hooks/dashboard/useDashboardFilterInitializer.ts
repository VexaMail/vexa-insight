import type { DashboardFilterInitializerProps } from '@/types/dashboard'
import { pickedDayRange } from '@/utils/filters'
import { useEffect } from 'react'
import { useDashboardFilters } from './useDashboardFilters'

export function useDashboardFilterInitializer(
  props: Readonly<DashboardFilterInitializerProps>,
): void {
  const setFilter = useDashboardFilters((s) => s.setFilter)

  useEffect(() => {
    const { from, to } = pickedDayRange(props.from, props.to)
    setFilter(props.days, from, to)
  }, [props.days, props.from, props.to, setFilter])
}
