// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { useEditorDialog } from '../src/hooks/settings/useEditorDialog'

afterEach(() => {
  vi.unstubAllGlobals()
})

it.each([
  ['saved', 200],
  ['refused', 400],
])(
  'keeps the dialog opened while an earlier save was still being %s',
  async (_name, status) => {
    let answer: (response: Response) => void = () => undefined
    vi.stubGlobal('fetch', async () => {
      return new Promise<Response>((resolve) => {
        answer = resolve
      })
    })
    const { result } = renderHook(() =>
      useEditorDialog({
        basePath: '/api/v1/items',
        emptyForm: '',
        toForm: (item: { id: number }) => `item ${String(item.id)}`,
        toPayload: (form) => ({ ok: true, data: { form } }),
        onSaved: async () => Promise.resolve(),
      }),
    )
    act(() => {
      result.current.openEdit({ id: 1 })
    })
    let saving: Promise<void> = Promise.resolve()
    act(() => {
      saving = result.current.submit()
    })
    act(() => {
      result.current.close()
      result.current.openEdit({ id: 2 })
    })
    expect(result.current.saving).toBe(false)
    await act(async () => {
      answer(Response.json({ data: {} }, { status }))
      await saving
    })
    expect(result.current).toMatchObject({
      open: true,
      form: 'item 2',
      error: null,
    })
  },
)
