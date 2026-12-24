import type { Metadata } from 'next'
import { publicSiteUrl } from './publicSiteUrl'

export const reverseDnsToolMetadata: Metadata = {
  title: { absolute: 'Reverse DNS Lookup for Mail Servers | Vexa Insight' },
  description:
    'Look up the PTR names of an IP address and see whether one of them resolves back to it, as large mailbox providers ask of the servers that send to them.',
  alternates: { canonical: `${publicSiteUrl}/reverse-dns` },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Reverse DNS Lookup for Mail Servers | Vexa Insight',
    description:
      'The PTR names of an IP address, and whether forward and reverse DNS agree.',
    url: `${publicSiteUrl}/reverse-dns`,
    siteName: 'Vexa Insight',
    type: 'website',
  },
}
