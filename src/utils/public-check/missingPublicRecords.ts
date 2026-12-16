export function missingPublicRecords(
  from: readonly string[] | undefined,
  within: readonly string[] | undefined,
): string[] {
  return (from ?? []).filter((r) => !within?.includes(r))
}
