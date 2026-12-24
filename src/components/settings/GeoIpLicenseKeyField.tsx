import { Button } from '@/components/ui'
import { SETTINGS_CONTROL_CLASS_NAME } from '@/constants/settings'
import { runOnEnter } from '@/utils/settings'
import { Save } from 'lucide-react'
import type { GeoIpLicenseKeyFieldProps } from './GeoIpLicenseKeyFieldProps'

/** MaxMind license key input and its save button. */
export function GeoIpLicenseKeyField({
  licenseKey,
  hasLicenseKey,
  isLoading,
  onChange,
  onSave,
}: GeoIpLicenseKeyFieldProps) {
  const canSave = !isLoading && licenseKey.trim() !== ''
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor="maxmind-license-key"
        className="text-foreground text-sm font-medium"
      >
        MaxMind License Key
      </label>
      <div className="flex gap-2">
        <input
          id="maxmind-license-key"
          type="password"
          placeholder={
            hasLicenseKey ? '••••••••••••••••' : 'Enter license key...'
          }
          className={SETTINGS_CONTROL_CLASS_NAME}
          value={licenseKey}
          onChange={(e) => {
            onChange(e.target.value)
          }}
          onKeyDown={runOnEnter(() => {
            if (canSave) onSave()
          })}
        />
        <Button
          type="button"
          variant="secondary"
          className="h-10 shrink-0"
          disabled={!canSave}
          onClick={onSave}
        >
          <Save className="mr-2 h-4 w-4" />
          {isLoading ? 'Saving...' : 'Save'}
        </Button>
      </div>
    </div>
  )
}
