'use client'

import {
  EMPTY_OWN_SENDER_FORM,
  OWN_SENDERS_API_PATH,
} from '@/constants/settings'
import type { OwnSender } from '@/types/senders'
import type { UseOwnSendersSectionReturn } from '@/types/settings'
import { toOwnSenderForm, toOwnSenderPayload } from '@/utils/settings'
import { useAdminCollection } from './useAdminCollection'
import { useEditorDialog } from './useEditorDialog'
import { useRowActions } from './useRowActions'

/** The operator's own servers: the list, the editor and row actions. */
export function useOwnSendersSection(): UseOwnSendersSectionReturn {
  const collection = useAdminCollection<OwnSender>(OWN_SENDERS_API_PATH)
  const editor = useEditorDialog({
    basePath: OWN_SENDERS_API_PATH,
    emptyForm: EMPTY_OWN_SENDER_FORM,
    toForm: toOwnSenderForm,
    toPayload: toOwnSenderPayload,
    onSaved: collection.reload,
  })
  const actions = useRowActions(OWN_SENDERS_API_PATH, collection.reload)
  return { collection, editor, actions }
}
