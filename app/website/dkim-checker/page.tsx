import {
  PublicDkimGuide,
  PublicDkimLookup,
  PublicFooter,
  PublicHeader,
} from '@/components/public-site'
import '../publicSite.css'

export { dkimToolMetadata as metadata } from '@/constants/public-site'

export default function DkimCheckerPage() {
  return (
    <div
      data-public-site
      className="bg-background min-h-dvh overflow-x-clip scroll-smooth motion-reduce:scroll-auto"
    >
      <PublicHeader />
      <main id="main-content" className="mx-auto w-full max-w-3xl px-5 sm:px-8">
        <h1 className="text-3xl font-semibold tracking-tight">
          DKIM lookup by selector
        </h1>
        <p className="text-muted-foreground mt-3">
          Enter a domain and the selector your mail provider signs with. The
          lookup reads the TXT records at{' '}
          <code className="font-mono">selector._domainkey.domain</code> and
          shows whether the key can be used, its size, and whether it was
          revoked.
        </p>
        <section aria-label="DKIM lookup" className="mt-8">
          <PublicDkimLookup />
        </section>
        <PublicDkimGuide />
      </main>
      <PublicFooter />
    </div>
  )
}
