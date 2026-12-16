import Link from 'next/link'

export function PublicDkimGuide() {
  return (
    <>
      <section className="mt-12 space-y-3">
        <h2 className="text-xl font-semibold">Find your selector</h2>
        <p>
          Open the raw headers of a message you sent and read the{' '}
          <code className="font-mono">s=</code> tag of the DKIM-Signature
          header, or copy the selector from your sending provider’s domain
          settings. Common examples are{' '}
          <code className="font-mono">google</code> and{' '}
          <code className="font-mono">selector1</code>.
        </p>
      </section>
      <section className="mt-8 mb-16 space-y-3">
        <h2 className="text-xl font-semibold">
          What a DNS lookup cannot prove
        </h2>
        <p>
          A published record shows that a signing key was announced. It does not
          show that the key is valid, that a given message was signed with it,
          that the signature verified, or that the signing domain aligns with
          the From domain. Use the{' '}
          <Link className="text-primary underline" href="/">
            full domain checker
          </Link>{' '}
          for SPF, DMARC and MX, and DMARC reports for what receivers saw.
        </p>
      </section>
    </>
  )
}
