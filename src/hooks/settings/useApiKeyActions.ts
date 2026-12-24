import type {
  ConnectionTestResult,
  UseApiKeyActionsParams,
} from '@/types/settings'
import { copyText } from '@/utils/clipboard'
import { testImapConnection } from '@/utils/settings'

/** Copy, regenerate and test-connection handlers bound to the current key. */
export function useApiKeyActions({
  apiKey,
  setMessage,
  setSaveStatus,
}: UseApiKeyActionsParams) {
  async function copyApiKey() {
    const isCopied = await copyText(apiKey)
    setMessage(
      isCopied
        ? 'API key copied to clipboard.'
        : 'Could not copy the API key. Show it and copy it by hand.',
    )
    setSaveStatus(isCopied ? 'success' : 'error')
    setTimeout(() => {
      setMessage('')
    }, 2000)
  }

  function handleCopyApiKey() {
    if (apiKey.trim()) void copyApiKey()
  }

  async function handleTestConnection(
    accountId: number,
  ): Promise<ConnectionTestResult> {
    try {
      return await testImapConnection(accountId, apiKey)
    } catch {
      return { ok: false, message: 'Test request failed.' }
    }
  }

  return { handleCopyApiKey, handleTestConnection }
}
