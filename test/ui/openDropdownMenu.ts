import { fireEvent, screen } from '@testing-library/react'

export function openDropdownMenu() {
  const trigger = screen.getByRole('button')
  fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false })
  fireEvent.click(trigger)
}
