/** The per-poll error line for a folder that was not read, or not to its end. */
export function describeFolderError(folder: string, err: unknown): string {
  const reason = err instanceof Error ? err.message : String(err)
  return `folder ${folder} could not be read: ${reason}`
}
