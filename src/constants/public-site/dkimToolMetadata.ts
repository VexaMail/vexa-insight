import type { Metadata } from 'next'
import { publicSiteUrl } from './publicSiteUrl'

export const dkimToolMetadata: Metadata = {
  title: { absolute: 'DKIM Lookup by Selector | Vexa Insight' },
  description:
    'Look up the DKIM records published for one selector and domain. See whether the key can be used, its size, and what a DNS lookup cannot prove about signed mail.',
  alternates: { canonical: `${publicSiteUrl}/dkim-checker` },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'DKIM Lookup by Selector | Vexa Insight',
    description:
      'Look up the DKIM records published for a selector. Public DNS evidence, explained.',
    url: `${publicSiteUrl}/dkim-checker`,
    siteName: 'Vexa Insight',
    type: 'website',
  },
}
