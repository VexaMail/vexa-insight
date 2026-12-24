import type { NavigatorProps } from '@/types/ui'
import { useOpenPage } from './useOpenPage'

/** Opens an item through the caller's handler, else by pushing its route. */
export function useNavigateTo(props: NavigatorProps): (id: string) => void {
  const openPage = useOpenPage()

  return (id: string) => {
    if (props.onNavigate) props.onNavigate(id)
    else if (props.basePath) openPage(`${props.basePath}/${id}`)
  }
}
