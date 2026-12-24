// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import { ModelCombobox } from '../src/components/settings/ModelCombobox'

const scrolled = vi.fn()
beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn()
      unobserve = vi.fn()
      disconnect = vi.fn()
    },
  )
  Element.prototype.scrollIntoView = function scrollIntoView(this: Element) {
    scrolled(this.id)
  }
})
afterEach(cleanup)

const open = () => {
  const onChange = vi.fn()
  render(
    <ModelCombobox
      models={[
        { id: 'model-a', name: 'Model A', providerId: 'openai' },
        { id: 'model-b', name: 'Model B', providerId: 'openai' },
      ]}
      value="model-a"
      isLoading={false}
      error={null}
      savedModelMissing={false}
      onChange={onChange}
    />,
  )
  fireEvent.click(screen.getByRole('combobox'))
  return { onChange, search: screen.getByPlaceholderText('Search models…') }
}

it('announces and scrolls to the row the arrows reach', () => {
  const { onChange, search } = open()
  fireEvent.keyDown(search, { key: 'ArrowDown' })
  fireEvent.keyDown(search, { key: 'ArrowDown' })
  fireEvent.keyDown(search, { key: 'ArrowDown' })
  const row = screen.getByRole('option', { name: /Model B/ })
  expect(search.getAttribute('aria-activedescendant')).toBe(row.id)
  expect(scrolled).toHaveBeenLastCalledWith(row.id)
  fireEvent.keyDown(search, { key: 'Enter' })
  expect(onChange).toHaveBeenCalledWith('model-b')
})

it('reaches the default with the arrows', () => {
  const { onChange, search } = open()
  fireEvent.keyDown(search, { key: 'ArrowDown' })
  fireEvent.keyDown(search, { key: 'Enter' })
  expect(onChange).toHaveBeenCalledWith('')
})

it('names the search field and the button that clears it', () => {
  const { search } = open()
  expect(search.getAttribute('aria-label')).toBe('Search models')
  fireEvent.change(search, { target: { value: 'b' } })
  expect(screen.getByRole('button', { name: 'Clear search' })).toBeTruthy()
})
