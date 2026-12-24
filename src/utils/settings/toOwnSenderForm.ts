import type { OwnSender } from '@/types/senders'
import type { OwnSenderFormState } from '@/types/settings'

/** The edit dialog's fields for a stored own server. */
export function toOwnSenderForm(sender: OwnSender): OwnSenderFormState {
  return { name: sender.name, addresses: sender.addresses.join('\n') }
}
