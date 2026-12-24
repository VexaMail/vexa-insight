import { copyTextWithoutClipboardApi } from './copyTextWithoutClipboardApi'

/** Copies `text` and answers whether that worked. */
export async function copyText(text: string): Promise<boolean> {
  // Typed as always there, but absent on a page served over plain HTTP.
  const clipboard = navigator.clipboard as Clipboard | undefined
  if (!clipboard) return copyTextWithoutClipboardApi(text)
  try {
    await clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
