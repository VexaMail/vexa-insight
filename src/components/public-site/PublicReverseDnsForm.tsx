import type { PublicReverseDnsFormProps } from '@/types/public-check'
import { publicInputClassName } from './publicInputClassName'

export function PublicReverseDnsForm({
  pending,
  submit,
}: Readonly<PublicReverseDnsFormProps>) {
  return (
    <form
      onSubmit={(event) => {
        void submit(event)
      }}
      aria-busy={pending}
      className="grid gap-4"
    >
      <label className="block text-sm font-medium">
        IP address
        <input
          name="ip"
          required
          maxLength={45}
          placeholder="192.0.2.10 or 2001:db8::10"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={publicInputClassName}
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="bg-primary text-primary-foreground min-h-11 w-fit rounded-md px-5 font-medium disabled:opacity-60"
      >
        {pending ? 'Looking up…' : 'Look up names'}
      </button>
    </form>
  )
}
