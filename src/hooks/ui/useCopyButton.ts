'use client'

import { copyText } from '@/utils/clipboard'
import { useCallback, useState } from 'react'

export function useCopyButton(text: string) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    if (!(await copyText(text))) return
    setCopied(true)
    setTimeout(() => {
      setCopied(false)
    }, 2000)
  }, [text])

  return { copied, handleCopy }
}
