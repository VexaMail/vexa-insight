/**
 * The `from`/`to` (ISO dates) and `days` query parameters shared by the
 * date-ranged read routes.
 */
export const dateRangeParameters = [
  { name: 'from', in: 'query', schema: { type: 'string' } },
  { name: 'to', in: 'query', schema: { type: 'string' } },
  { name: 'days', in: 'query', schema: { type: 'integer' } },
]
