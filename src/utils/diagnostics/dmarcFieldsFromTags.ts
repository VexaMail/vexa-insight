import type { DmarcGeneratorFields, DmarcTagInfo } from '@/types/diagnostics'
import { dmarcTagValue } from './dmarcTagValue'
import { splitList } from './splitList'
import { stripMailto } from './stripMailto'

/** The DMARC form filled from the published record's tags. */
export function dmarcFieldsFromTags(
  tags: readonly DmarcTagInfo[],
): DmarcGeneratorFields {
  const value = (tag: string) => dmarcTagValue(tags, tag)
  const addresses = (tag: string) =>
    splitList(value(tag)).map(stripMailto).join(', ')
  // Receivers read these values without letter case.
  const keyword = (tag: string) => value(tag).toLowerCase()
  const policy = keyword('p') || 'none'
  const subdomainPolicy = keyword('sp')
  return {
    policy,
    subdomainPolicy:
      subdomainPolicy === '' || subdomainPolicy === policy
        ? 'inherit'
        : subdomainPolicy,
    percent: value('pct') || '100',
    rua: addresses('rua'),
    ruf: addresses('ruf'),
    strictDkim: keyword('adkim') === 's',
    strictSpf: keyword('aspf') === 's',
    reportAnyFailure: value('fo').includes('1'),
    keptTags: ['np', 'psd', 't']
      .filter((tag) => value(tag) !== '')
      .map((tag) => `${tag}=${value(tag)}`)
      .join('; '),
  }
}
