// @vitest-environment jsdom
import { mountApiReference } from '@/utils/docs'
import { afterEach, describe, expect, it, vi } from 'vitest'

const LOADING = 'Loading the reference'

describe('mountApiReference', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.replaceChildren()
  })

  function addContainer(): void {
    document.body.innerHTML = `<div id="vexa-api-reference">${LOADING}</div>`
  }

  it('hands the viewer an empty container, which it does not hydrate', () => {
    addContainer()
    const createApiReference = vi.fn((selector: string) => {
      expect(document.querySelector(selector)?.textContent).toBe('')
    })
    vi.stubGlobal('Scalar', { createApiReference })

    mountApiReference()

    expect(createApiReference).toHaveBeenCalledOnce()
  })

  it('keeps the text when the viewer did not load', () => {
    addContainer()
    mountApiReference()
    expect(document.body.textContent).toBe(LOADING)
  })
})
