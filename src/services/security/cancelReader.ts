/** Drops the rest of a stream; one that already failed has nothing to cancel. */
export async function cancelReader(
  reader: ReadableStreamDefaultReader<Uint8Array>,
): Promise<void> {
  try {
    await reader.cancel()
  } catch {
    // The read that failed already reported the error.
  }
}
