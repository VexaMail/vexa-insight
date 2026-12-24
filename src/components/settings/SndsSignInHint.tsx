import type { SndsSignInHintProps } from './SndsSignInHintProps'

/** Where the Microsoft sign-in went, with a link in case no tab opened. */
export function SndsSignInHint({
  authorizeUrl,
}: Readonly<SndsSignInHintProps>) {
  return (
    <p className="text-muted-foreground text-sm">
      A Microsoft sign-in opened in a new tab. If it did not,{' '}
      <a
        href={authorizeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="underline"
      >
        open it here
      </a>
      .
    </p>
  )
}
