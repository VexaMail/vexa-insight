import { withApiAuth } from '@/services/api'
import { getVisiblePollStatus } from '@/services/ingest'
import {
  pageQuerySchema,
  pollStatusPageSizeQuerySchema,
} from '@/validators/query'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export const GET = withApiAuth(
  async (request: NextRequest): Promise<NextResponse> => {
    const { searchParams } = new URL(request.url)
    const page = pageQuerySchema.parse(searchParams.get('page') ?? undefined)
    const pageSize = pollStatusPageSizeQuerySchema.parse(
      searchParams.get('pageSize') ?? undefined,
    )

    const status = await getVisiblePollStatus(page, pageSize)

    return NextResponse.json({ data: status })
  },
)
