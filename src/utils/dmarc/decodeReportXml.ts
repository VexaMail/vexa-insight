import { detectUtf16 } from './detectUtf16'

/** Report bytes as text: UTF-16 when they start with its mark, else UTF-8. */
export function decodeReportXml(content: Buffer): string {
  const utf16 = detectUtf16(content)
  if (utf16 === null) return content.toString('utf-8')
  return new TextDecoder(utf16).decode(content)
}
