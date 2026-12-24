import { RETENTION_FIELDS } from '@/constants/retention'
import { Archive } from 'lucide-react'
import { RetentionFieldSelect } from './RetentionFieldSelect'
import type { RetentionSectionProps } from './RetentionSectionProps'
import { SettingsSection } from './SettingsSection'

/** How long reports and logs are kept before the nightly clean-up. */
export function RetentionSection({ values, onChange }: RetentionSectionProps) {
  return (
    <SettingsSection
      anchorId="retention"
      headingId="settings-retention-heading"
      icon={<Archive />}
      title="Data retention"
      description="Anything older is deleted every night and cannot be recovered."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {RETENTION_FIELDS.map((field) => (
          <RetentionFieldSelect
            key={field.key}
            field={field}
            days={values[field.key]}
            onChange={(days) => {
              onChange(field.key, days)
            }}
          />
        ))}
      </div>
    </SettingsSection>
  )
}
