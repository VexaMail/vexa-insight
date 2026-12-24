import type { SpfDroppedTermsProps } from './SpfDroppedTermsProps'

/** Lists what the generated SPF record leaves out, and what to do about it. */
export function SpfDroppedTerms({ terms }: Readonly<SpfDroppedTermsProps>) {
  if (terms.length === 0) return null
  const redirects = terms.some((term) => /^redirect=/i.test(term))
  return (
    <p className="text-warning text-xs">
      Not carried over from the published record:{' '}
      <code className="font-mono break-all">{terms.join(' ')}</code>.{' '}
      {redirects
        ? 'Do not add redirect= back: receivers ignore it in a record that ends in ~all or -all. Add its domain to the includes to keep those senders.'
        : 'Add them back to the copied value if they are still needed.'}
    </p>
  )
}
