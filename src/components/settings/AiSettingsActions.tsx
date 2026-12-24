'use client'

import { Button } from '@/components/ui'
import type { AiSettingsActionsProps } from './AiSettingsActionsProps'
import { AiSettingsClearButton } from './AiSettingsClearButton'
import { getAiSaveButtonLabel } from './getAiSaveButtonLabel'

export function AiSettingsActions({
  providerLabel,
  saveStatus,
  isSaving,
  isConfigured,
  canSave,
  onSave,
  onClear,
}: AiSettingsActionsProps) {
  return (
    <div className="flex gap-2">
      <Button type="button" disabled={isSaving || !canSave} onClick={onSave}>
        {getAiSaveButtonLabel(saveStatus)}
      </Button>

      {isConfigured ? (
        <AiSettingsClearButton
          providerLabel={providerLabel}
          disabled={isSaving}
          onClear={onClear}
        />
      ) : null}
    </div>
  )
}
