'use client'

import { FORENSIC_HEADER_SECTION_MAX_BYTES } from '@/constants/forensic'
import type { UseMessageHeadersReturn } from '@/types/message-test'
import {
  listAuthResultsFields,
  listReceivedHops,
  parseHeaderFields,
  readMessageAuthEvidence,
} from '@/utils/message-test'
import { useMemo, useState } from 'react'

/**
 * Reads pasted message headers in the browser: they are sent nowhere. No
 * server is trusted until the reader picks one, because every line can have
 * been written by the sender.
 */
export function useMessageHeaders(): UseMessageHeadersReturn {
  const [text, setText] = useState('')
  const [picked, setPicked] = useState('')

  const { fields, hops, servers, section } = useMemo(() => {
    const section = text.trimStart().slice(0, FORENSIC_HEADER_SECTION_MAX_BYTES)
    const fields = parseHeaderFields(section)
    const hops = listReceivedHops(fields)
    const servers = new Set(hops.flatMap(({ by }) => (by === null ? [] : [by])))
    return { fields, hops, servers: [...servers], section }
  }, [text])
  const receiver = servers.includes(picked) ? picked : ''

  return {
    text,
    setText,
    receiver,
    setReceiver: setPicked,
    servers,
    hops,
    authResults: useMemo(
      () => listAuthResultsFields(fields, receiver),
      [fields, receiver],
    ),
    evidence: useMemo(
      () => readMessageAuthEvidence(section, receiver),
      [section, receiver],
    ),
  }
}
