import { Input } from '@/components/ui'
import type { AccountFieldProps } from './AccountFieldProps'

export function AccountField({
  id,
  name,
  label,
  type = 'text',
  autoComplete,
}: AccountFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-foreground block text-sm font-medium">
        {label}
      </label>
      <Input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        autoCapitalize="none"
        spellCheck={false}
        required
        className="h-10 max-w-xs"
      />
    </div>
  )
}
