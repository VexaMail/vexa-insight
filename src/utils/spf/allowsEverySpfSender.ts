import { findSpfAllTerm } from './findSpfAllTerm'

/** Whether a record ends in `+all` or a bare `all`, which means the same. */
export function allowsEverySpfSender(record: string): boolean {
  const all = findSpfAllTerm(record)
  return all !== null && (all.qualifier === '' || all.qualifier === '+')
}
