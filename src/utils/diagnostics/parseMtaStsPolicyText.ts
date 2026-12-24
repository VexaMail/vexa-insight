import type { MtaStsPolicyFields } from '@/types/diagnostics'
import { findMtaStsPolicyProblem } from './findMtaStsPolicyProblem'

/** Reads the `key: value` lines of an MTA-STS policy body (RFC 8461 3.2). */
export function parseMtaStsPolicyText(policyText: string): MtaStsPolicyFields {
  const lines = policyText
    .split(/\r?\n/)
    .map((line) => /^\s*([a-z_]+)\s*:\s*(\S+)\s*$/.exec(line))
  const values = (key: string) =>
    lines.flatMap((line) => (line?.[1] === key ? [line[2] ?? ''] : []))
  const fields = {
    mode: values('mode')[0] ?? null,
    fileAge: values('max_age')[0] ?? null,
    mxRecords: values('mx'),
  }
  return {
    ...fields,
    policyProblem: findMtaStsPolicyProblem(
      values('version')[0] ?? null,
      fields,
    ),
  }
}
