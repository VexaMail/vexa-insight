import type { PublicDkimKey } from '../../types/public-check/PublicDkimKey'

export const publicDkimVerdictLabels: Readonly<
  Record<PublicDkimKey['verdict'], string>
> = {
  usable: 'Usable',
  short: 'Usable, short',
  revoked: 'Revoked',
  invalid: 'Not usable',
}
