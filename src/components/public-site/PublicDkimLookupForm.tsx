import type { PublicDkimLookupFormProps } from '../../types/public-check/PublicDkimLookupFormProps'
import { publicInputClassName } from './publicInputClassName'

export function PublicDkimLookupForm({
  pending,
  submit,
}: Readonly<PublicDkimLookupFormProps>) {
  return (
    <form
      onSubmit={(event) => {
        void submit(event)
      }}
      aria-busy={pending}
      className="grid gap-4 sm:grid-cols-2"
    >
      <label className="block text-sm font-medium">
        Domain
        <input
          name="domain"
          required
          placeholder="example.com"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={publicInputClassName}
        />
      </label>
      <label className="block text-sm font-medium">
        DKIM selector
        <input
          name="selector"
          required
          maxLength={128}
          placeholder="google or selector1"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={publicInputClassName}
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="bg-primary text-primary-foreground min-h-11 rounded-md px-5 font-medium disabled:opacity-60 sm:col-span-2 sm:w-fit"
      >
        {pending ? 'Looking up…' : 'Look up DKIM key'}
      </button>
    </form>
  )
}
