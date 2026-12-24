import { Panel } from '@/components/ui'
import type { MessageHeadersProps } from './MessageHeadersProps'
import { TrustedServerSelect } from './TrustedServerSelect'

export function HeaderInputPanel({ headers }: MessageHeadersProps) {
  return (
    <Panel
      title="Headers"
      description="In your mail program this is called Show original, View source or Internet headers. The text stays in this browser."
    >
      <div className="space-y-4">
        <textarea
          aria-label="Message headers"
          rows={10}
          spellCheck={false}
          autoComplete="off"
          value={headers.text}
          onChange={(event) => {
            headers.setText(event.target.value)
          }}
          placeholder={'Received: from …\nFrom: …'}
          className="border-input bg-background focus-visible:ring-ring w-full rounded-md border px-3 py-2 font-mono text-base shadow-sm focus-visible:ring-1 focus-visible:outline-none sm:text-xs"
        />
        {headers.servers.length > 0 ? (
          <TrustedServerSelect headers={headers} />
        ) : null}
      </div>
    </Panel>
  )
}
