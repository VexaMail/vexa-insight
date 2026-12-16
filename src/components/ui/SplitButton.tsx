import type { SplitButtonProps } from './SplitButtonProps'

/** A primary action with a menu of related ones attached to its right edge. */
export function SplitButton({
  children,
  onClick,
  disabled = false,
  menu,
}: Readonly<SplitButtonProps>) {
  return (
    <div className="bg-primary text-primary-foreground inline-flex h-10 items-stretch overflow-hidden rounded-md shadow-sm print:hidden">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-live="polite"
        className="hover:bg-foreground/10 focus-visible:ring-ring inline-flex cursor-pointer items-center gap-2 px-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-80"
      >
        {children}
      </button>
      {menu}
    </div>
  )
}
