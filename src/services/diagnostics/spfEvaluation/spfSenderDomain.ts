/** The domain of a `local@domain` sender, lowercased. */
export function spfSenderDomain(sender: string): string {
  return sender.slice(sender.lastIndexOf('@') + 1).toLowerCase()
}
