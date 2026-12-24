// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { copyText } from '../src/utils/clipboard'

const setClipboard = (value: unknown) => {
  Object.defineProperty(navigator, 'clipboard', { value, configurable: true })
}
const setCopyCommand = (command: () => boolean) => {
  Object.defineProperty(document, 'execCommand', {
    value: command,
    configurable: true,
  })
}

afterEach(() => {
  setClipboard(undefined)
})

describe('copyText', () => {
  it.each([
    [async () => Promise.resolve(), true],
    [async () => Promise.reject(new Error('denied')), false],
  ])('reports what the browser answered', async (writeText, expected) => {
    setClipboard({ writeText })
    expect(await copyText('text')).toBe(expected)
  })

  it('uses the copy command where there is no clipboard API', async () => {
    setClipboard(undefined)
    const setData = vi.fn()
    setCopyCommand(() =>
      document.dispatchEvent(
        Object.assign(new Event('copy', { cancelable: true }), {
          clipboardData: { setData },
        }),
      ),
    )
    expect(await copyText('text')).toBe(true)
    expect(setData).toHaveBeenCalledWith('text/plain', 'text')
  })

  it('says so when that is refused too', async () => {
    setClipboard(undefined)
    setCopyCommand(() => false)
    expect(await copyText('text')).toBe(false)
  })
})
