'use client'

import { useMessageHeaders } from '@/hooks/message-headers'
import { AuthResultsPanel } from './AuthResultsPanel'
import { HeaderInputPanel } from './HeaderInputPanel'
import { MessageEvidencePanel } from './MessageEvidencePanel'
import { ReceivedHopsPanel } from './ReceivedHopsPanel'

/** Explains the headers of a received message without sending them anywhere. */
export function MessageHeaderAnalyzer() {
  const headers = useMessageHeaders()
  const hasText = headers.text.trim() !== ''
  return (
    <div className="space-y-6">
      <HeaderInputPanel headers={headers} />
      {hasText ? (
        <>
          <MessageEvidencePanel headers={headers} />
          <AuthResultsPanel headers={headers} />
          <ReceivedHopsPanel headers={headers} />
        </>
      ) : null}
    </div>
  )
}
