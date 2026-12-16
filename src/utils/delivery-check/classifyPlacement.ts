import type {
  DeliveryCheckFolderRole,
  DeliveryCheckPlacement,
} from '@/types/delivery-check'

/** Placement of an arrived message; an unknown folder is never read as inbox. */
export function classifyPlacement(
  role: DeliveryCheckFolderRole | null,
): DeliveryCheckPlacement {
  if (role === 'inbox') return 'inbox'
  if (role === 'junk') return 'spam'
  if (role === 'other') return 'otherFolder'
  return 'unobservable'
}
