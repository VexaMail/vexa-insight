/** The local-part of a `local@domain` sender. */
export function spfSenderLocalPart(sender: string): string {
  return sender.slice(0, sender.lastIndexOf('@'))
}
