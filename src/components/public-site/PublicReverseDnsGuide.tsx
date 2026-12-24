import Link from 'next/link'

export function PublicReverseDnsGuide() {
  return (
    <>
      <section className="mt-12 space-y-3">
        <h2 className="text-xl font-semibold">Find the address to check</h2>
        <p>
          It is the address your mail leaves from, not the one your website or
          your MX uses. Open the raw headers of a message you sent and read the
          address in the topmost{' '}
          <code className="font-mono">Received: from</code> line that the
          receiving server added. If you send through a provider, the address
          and its name are theirs to set.
        </p>
      </section>
      <section className="mt-8 mb-16 space-y-3">
        <h2 className="text-xl font-semibold">What a matching name proves</h2>
        <p>
          Anyone who controls an address can give it any name, so a name counts
          only when it resolves back to the same address. A match says who runs
          the server. It does not authenticate a message: that takes SPF, DKIM
          and DMARC, which the{' '}
          <Link className="text-primary underline" href="/">
            domain checker
          </Link>{' '}
          reads.
        </p>
      </section>
    </>
  )
}
