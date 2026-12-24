'use client'

import { useActiveSettingsSection } from '@/hooks/settings'
import type { SettingsConfigFormProps } from '@/types/settings'
import { useSettingsConfig } from '../../hooks/settings/useSettingsConfig'
import { OwnSendersSection } from './OwnSendersSection'
import { SettingsFormSections } from './SettingsFormSections'
import { SettingsNotificationSections } from './SettingsNotificationSections'
import { SettingsSaveBar } from './SettingsSaveBar'
import { SettingsSectionChips } from './SettingsSectionChips'
import { SettingsSectionNav } from './SettingsSectionNav'

export default function SettingsConfigForm({
  className = '',
  initialData,
}: Readonly<SettingsConfigFormProps>) {
  const settings = useSettingsConfig(initialData)
  const activeId = useActiveSettingsSection()
  const { apiKey, saveStatus, message, isDirty, handleSubmit } = settings

  return (
    <div
      className={`grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] ${className}`}
    >
      <SettingsSectionNav activeId={activeId} />
      <div className="min-w-0 space-y-4">
        <SettingsSectionChips activeId={activeId} />
        <form
          onSubmit={(e) => {
            void handleSubmit(e)
          }}
          className="grid gap-4 2xl:grid-flow-row-dense 2xl:grid-cols-2"
          aria-label="Instance settings"
        >
          {/* The answer replaces the form, so nothing may be typed meanwhile. */}
          <fieldset disabled={saveStatus === 'loading'} className="contents">
            <SettingsFormSections settings={settings} />
          </fieldset>

          <SettingsSaveBar
            saveStatus={saveStatus}
            message={message}
            canSave={apiKey.trim() !== ''}
            isDirty={isDirty}
          />
        </form>
        <SettingsNotificationSections
          reportDays={settings.form.retentionReportsDays}
        />
        <OwnSendersSection />
      </div>
    </div>
  )
}
