import { DropdownMenu, DropdownMenuItem } from '@/components/ui'
import { render } from '@testing-library/react'
import { vi } from 'vitest'

export function renderDropdownMenu(onSelect = vi.fn()) {
  render(
    <DropdownMenu
      label="More actions"
      triggerLabel="More actions for SPF policy"
      trigger="More"
    >
      <DropdownMenuItem disabled>Disabled</DropdownMenuItem>
      <DropdownMenuItem onSelect={onSelect}>Choose</DropdownMenuItem>
      <DropdownMenuItem keepOpen>Stay</DropdownMenuItem>
    </DropdownMenu>,
  )
  return onSelect
}
