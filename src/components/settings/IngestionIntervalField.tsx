'use client'

import { Input } from '@/components/ui'
import {
  SETTINGS_INPUT_CLASS_NAME,
  SETTINGS_LABEL_CLASS_NAME,
} from '@/constants/settings'
import { useNumberDraft } from '@/hooks/settings'
import type { IngestionIntervalFieldProps } from './IngestionIntervalFieldProps'

export function IngestionIntervalField({
  value,
  onChange,
}: IngestionIntervalFieldProps) {
  const draft = useNumberDraft({ value, fallback: 60, onCommit: onChange })
  return (
    <div>
      <label
        htmlFor="settings-ingestion-interval"
        className={SETTINGS_LABEL_CLASS_NAME}
      >
        Interval (minutes)
      </label>
      <Input
        id="settings-ingestion-interval"
        type="number"
        min={1}
        max={1440}
        {...draft}
        className={SETTINGS_INPUT_CLASS_NAME}
      />
    </div>
  )
}
