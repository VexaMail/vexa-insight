import { describe, expect, it, vi } from 'vitest'
import { readCappedText } from '../src/services/security/readCappedText'

describe('readCappedText', () => {
  it('returns a body within the limits', async () => {
    await expect(readCappedText(new Response('héllo'), 64, 1000)).resolves.toBe(
      'héllo',
    )
  })

  it('cancels a body over the size limit', async () => {
    const cancel = vi.fn()
    const body = new ReadableStream<Uint8Array>({
      pull: (controller) => {
        controller.enqueue(new Uint8Array(40))
      },
      cancel,
    })
    await expect(readCappedText(new Response(body), 64, 1000)).rejects.toThrow(
      /too large/,
    )
    expect(cancel).toHaveBeenCalled()
  })

  it('cancels a body that never ends', async () => {
    const cancel = vi.fn()
    const body = new ReadableStream<Uint8Array>({ cancel })
    await expect(readCappedText(new Response(body), 64, 20)).rejects.toThrow(
      /timed out/,
    )
    expect(cancel).toHaveBeenCalled()
  })
})
