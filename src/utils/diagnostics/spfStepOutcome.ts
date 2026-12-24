/** What one checked term did, as the sender check lists it. */
export function spfStepOutcome(matched: boolean | null): string {
  if (matched === null) return 'Stopped here'
  return matched ? 'Match' : 'No match'
}
