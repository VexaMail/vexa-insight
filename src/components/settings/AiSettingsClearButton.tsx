'use client'

import { Button } from '@/components/ui'
import { useClearConfirmation } from '@/hooks/settings'
import { Trash2 } from 'lucide-react'
import type { AiSettingsClearButtonProps } from './AiSettingsClearButtonProps'
import { ConfirmDeleteDialog } from './ConfirmDeleteDialog'

/** Clears the stored provider, key and model once the dialog is confirmed. */
export function AiSettingsClearButton({
  providerLabel,
  disabled,
  onClear,
}: AiSettingsClearButtonProps) {
  const { isAsking, ask, cancel, confirm } = useClearConfirmation(onClear)

  return (
    <>
      <Button type="button" variant="outline" disabled={disabled} onClick={ask}>
        <Trash2 className="mr-2 h-4 w-4" />
        Clear
      </Button>
      <ConfirmDeleteDialog
        target={isAsking ? { id: 0, name: providerLabel } : null}
        noun="AI configuration"
        consequence="The saved API key and model go with it."
        onCancel={cancel}
        onConfirm={confirm}
      />
    </>
  )
}
