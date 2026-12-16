// @vitest-environment jsdom
import { DropdownMenu, DropdownMenuCopyItem } from '@/components/ui'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { openDropdownMenu } from './openDropdownMenu'
import { renderDropdownMenu } from './renderDropdownMenu'

describe('DropdownMenu', () => {
  it('names the trigger with the contextual label', () => {
    renderDropdownMenu()
    expect(
      screen.getByRole('button', { name: 'More actions for SPF policy' }),
    ).toBeTruthy()
  })

  it('focuses the first enabled item on open, then closes on choose', () => {
    const onSelect = renderDropdownMenu()
    openDropdownMenu()
    expect(document.activeElement?.textContent).toBe('Choose')
    fireEvent.click(screen.getByRole('menuitem', { name: 'Choose' }))
    expect(onSelect).toHaveBeenCalledOnce()
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('stays open for keepOpen items', () => {
    renderDropdownMenu()
    openDropdownMenu()
    fireEvent.click(screen.getByRole('menuitem', { name: 'Stay' }))
    expect(screen.getByRole('menu')).toBeTruthy()
  })

  it('shows copy feedback and keeps the menu open', async () => {
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    })
    render(
      <DropdownMenu label="Actions" trigger="Open">
        <DropdownMenuCopyItem label="record" value="v=spf1 -all" />
      </DropdownMenu>,
    )
    openDropdownMenu()
    fireEvent.click(screen.getByRole('menuitem'))
    expect(await screen.findByText('Copied record')).toBeTruthy()
    expect(screen.getByRole('menu')).toBeTruthy()
  })
})
