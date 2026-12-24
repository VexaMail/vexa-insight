// @vitest-environment jsdom

import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { useIpSectionList } from '../src/hooks/ips/useIpSectionList'

afterEach(cleanup)

const setup = (
  fetchPage: (offset: number, query: string) => Promise<number[]>,
) =>
  renderHook(() =>
    useIpSectionList<number, string>({
      initialRows: [1, 2],
      filterKey: 'ip',
      pageSize: 2,
      defaultQuery: '',
      keyOf: (row) => row,
      fetchPage,
    }),
  )

it('drops the old rows and says so when a new query fails', async () => {
  const { result } = setup(async () => Promise.reject(new Error('offline')))
  await act(async () => {
    result.current.handleQueryChange('new')
    await Promise.resolve()
  })
  expect(result.current).toMatchObject({
    rows: [],
    query: 'new',
    hasFailed: true,
    isLoading: false,
  })
})

it('keeps the rows when loading more fails, and can try again', async () => {
  const fetchPage = vi
    .fn<(offset: number, query: string) => Promise<number[]>>()
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce([3])
  const { result } = setup(fetchPage)
  await act(async () => result.current.handleLoadMore())
  expect(result.current).toMatchObject({ rows: [1, 2], hasFailed: true })
  await act(async () => result.current.handleLoadMore())
  expect(result.current).toMatchObject({
    rows: [1, 2, 3],
    hasFailed: false,
    hasMore: false,
  })
})

it('ignores the answer to a query that was replaced', async () => {
  const answers = new Map<string, (rows: number[]) => void>()
  const { result } = setup(
    async (_offset, query) =>
      new Promise((resolve) => {
        answers.set(query, resolve)
      }),
  )
  const settle = async (query: string, rows: number[]) =>
    act(async () => {
      answers.get(query)?.(rows)
      await new Promise((resolve) => {
        setTimeout(resolve, 0)
      })
    })
  act(() => {
    result.current.handleQueryChange('first')
    result.current.handleQueryChange('second')
  })
  await settle('second', [20])
  await settle('first', [10])
  expect(result.current.rows).toEqual([20])
})
