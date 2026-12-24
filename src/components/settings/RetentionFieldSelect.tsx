import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui'
import { RETENTION_DAY_OPTIONS } from '@/constants/retention'
import { SETTINGS_LABEL_CLASS_NAME } from '@/constants/settings'
import { retentionDaysLabel } from '@/utils/retention'
import type { RetentionFieldSelectProps } from './RetentionFieldSelectProps'

/** How long one kind of data is kept. */
export function RetentionFieldSelect({
  field,
  days,
  onChange,
}: RetentionFieldSelectProps) {
  // The API accepts periods the list does not offer; keep one that is set.
  const options = RETENTION_DAY_OPTIONS.includes(days)
    ? RETENTION_DAY_OPTIONS
    : [...RETENTION_DAY_OPTIONS, days]
  const id = `settings-${field.key}`
  return (
    <div>
      <label htmlFor={id} className={SETTINGS_LABEL_CLASS_NAME}>
        {field.label}
      </label>
      <Select
        value={String(days)}
        onValueChange={(value) => {
          onChange(Number(value))
        }}
      >
        <SelectTrigger id={id} aria-describedby={`${id}-help`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={String(option)}>
              {retentionDaysLabel(option)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p id={`${id}-help`} className="text-muted-foreground mt-1 text-xs">
        {field.help}
      </p>
    </div>
  )
}
