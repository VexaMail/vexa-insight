import type { PublicDkimKey } from './PublicDkimKey'

/** A selector's key with the TXT records it was read from. */
export type PublicDkimAnswer = PublicDkimKey & { records: string[] }
