import type { SenderMatch } from '@/types/senders'

/** What a sender was recognised by, as shown in tooltips. */
export function formatSenderMatch(match: SenderMatch): string {
  switch (match) {
    case 'address':
      return 'address'
    case 'hostname':
      return 'reverse DNS'
    case 'dkim':
      return 'DKIM domain'
  }
}
