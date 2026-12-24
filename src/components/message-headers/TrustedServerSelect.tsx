import type { MessageHeadersProps } from './MessageHeadersProps'

/** Asks which server is the reader's own: only its lines can be believed. */
export function TrustedServerSelect({ headers }: MessageHeadersProps) {
  return (
    <div>
      <label
        htmlFor="trusted-server"
        className="text-foreground block text-sm font-medium"
      >
        Your mail server
      </label>
      <select
        id="trusted-server"
        aria-describedby="trusted-server-help"
        value={headers.receiver}
        onChange={(event) => {
          headers.setReceiver(event.target.value)
        }}
        className="border-input bg-background focus-visible:ring-ring mt-1.5 h-10 w-full max-w-md rounded-md border px-3 text-sm focus-visible:ring-1 focus-visible:outline-none"
      >
        <option value="">Choose the server that received it for you</option>
        {headers.servers.map((server) => (
          <option key={server} value={server}>
            {server}
          </option>
        ))}
      </select>
      <p
        id="trusted-server-help"
        className="text-muted-foreground mt-1.5 text-xs"
      >
        Servers are listed from the last to the first. Pick the one of your
        provider that took the message from outside: whatever is below its line
        came with the message and can be forged.
      </p>
    </div>
  )
}
