/** `format=csv` answers with a CSV file instead of `{ data }`. */
export const csvParameter = {
  name: 'format',
  in: 'query',
  schema: { type: 'string', enum: ['csv'] },
}
