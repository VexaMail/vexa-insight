import type { HeaderField } from '@/types/message-test'
import { parseHeaderBlock } from '@/utils/mail-headers'

/**
 * The header fields of a header section in their original top-to-bottom
 * order, which decides who wrote a trace field. Each field is unfolded by
 * the same parser the forensic reader uses.
 */
export function parseHeaderFields(headerSection: string): HeaderField[] {
  const lines = headerSection.replace(/\r\n/g, '\n').split('\n')
  const end = lines.findIndex((line) => line.trim() === '')
  const fields: string[] = []
  for (const line of end === -1 ? lines : lines.slice(0, end)) {
    const last = fields.at(-1)
    if (/^[ \t]/.test(line) && last !== undefined) {
      fields[fields.length - 1] = `${last}\n${line}`
      continue
    }
    fields.push(line)
  }
  return fields.flatMap((text) =>
    [...parseHeaderBlock(text)].map(([name, values]) => ({
      name,
      value: values[0] ?? '',
    })),
  )
}
