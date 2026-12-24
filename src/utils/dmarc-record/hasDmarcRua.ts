import { readDmarcTags } from './readDmarcTags'

/** Whether the record asks for aggregate reports at a well-formed address. */
export function hasDmarcRua(record: string): boolean {
  const uris = readDmarcTags(record).get('rua')?.split(',') ?? []
  return uris.some((uri) => /^mailto:[^@\s]+@[^@\s]+$/i.test(uri.trim()))
}
