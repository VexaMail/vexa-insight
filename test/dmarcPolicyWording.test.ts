import { dmarcFieldsFromTags } from '@/utils/diagnostics'
import { expect, it } from 'vitest'
import { buildPublishedDmarcCheck } from '../src/services/public-check/buildPublishedDmarcCheck'

it('keeps a policy published in capitals in the record generator', () => {
  const tag = (name: string, value: string) => ({
    tag: `${name}=${value}`,
    value,
    description: '',
  })
  expect(
    dmarcFieldsFromTags([
      tag('p', 'Reject'),
      tag('sp', 'REJECT'),
      tag('adkim', 'S'),
      tag('aspf', 'S'),
    ]),
  ).toMatchObject({
    policy: 'reject',
    subdomainPolicy: 'inherit',
    strictDkim: true,
    strictSpf: true,
  })
})

it('names the published policy of a record in test mode', () => {
  const { summary } = buildPublishedDmarcCheck('v=DMARC1; p=reject; t=y')
  expect(summary).toContain('in test mode (t=y, published p=reject)')
  expect(buildPublishedDmarcCheck('v=DMARC1; p=reject').summary).not.toContain(
    'test mode',
  )
})
