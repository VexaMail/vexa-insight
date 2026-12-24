import { tableResponse } from '@/utils/api'
import type { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'

describe('tableResponse', () => {
  it('keeps a hostile name from changing the download header', () => {
    const request = new Request(
      'https://vexa.example.com/x?format=csv',
    ) as unknown as NextRequest
    const res = tableResponse(
      request,
      [],
      () => '',
      'a"; filename=b.exe\r\nx: é.example.com',
    )
    expect(res.headers.get('content-disposition')).toBe(
      'attachment; filename="a___filename_b.exe__x___.example.com.csv"',
    )
  })
})
