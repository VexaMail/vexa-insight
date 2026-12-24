import { MessageHeaderAnalyzer } from '@/components/message-headers'
import { PageContainer, PageHeader } from '@/components/shell'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Message headers' }

/** /diagnostics/message-headers — explains the headers of a received message. */
export default function MessageHeadersPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Message headers"
        description="Paste the headers of a message to see who sent it, what your server verified and which servers it passed through."
      />
      <MessageHeaderAnalyzer />
    </PageContainer>
  )
}
