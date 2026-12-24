/** One server a message passed through, as its Received field tells it. */
export type ReceivedHop = {
  /** Place among the fields of its kind, from the top. */
  id: number
  /** The name the client gave; it can be anything. */
  from: string | null
  ip: string | null
  by: string | null
  /** Milliseconds since the epoch. */
  at: number | null
  /** Milliseconds since the hop before; negative when the clocks differ. */
  delay: number | null
}
