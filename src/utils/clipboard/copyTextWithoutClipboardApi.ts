/**
 * Copies through the browser's own copy command, the only way on a page served
 * over plain HTTP, as many self-hosted instances are.
 */
export function copyTextWithoutClipboardApi(text: string): boolean {
  let copied = false
  const put = (event: ClipboardEvent) => {
    event.preventDefault()
    event.stopPropagation()
    if (!event.clipboardData) return
    event.clipboardData.setData('text/plain', text)
    copied = true
  }
  document.addEventListener('copy', put, { capture: true })
  try {
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- no replacement without a secure context
    document.execCommand('copy')
  } finally {
    document.removeEventListener('copy', put, { capture: true })
  }
  return copied
}
