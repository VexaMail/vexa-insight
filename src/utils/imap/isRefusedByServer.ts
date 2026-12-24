/** Whether the mail server itself answered the command with NO or BAD. */
export function isRefusedByServer(err: unknown): boolean {
  if (!(err instanceof Error) || !('responseStatus' in err)) return false
  return err.responseStatus === 'NO' || err.responseStatus === 'BAD'
}
