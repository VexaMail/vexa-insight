import {
  PublicFooter,
  PublicHeader,
  PublicReverseDnsGuide,
  PublicReverseDnsLookup,
} from '@/components/public-site'
import '../publicSite.css'

export { reverseDnsToolMetadata as metadata } from '@/constants/public-site'

export default function ReverseDnsPage() {
  return (
    <div
      data-public-site
      className="bg-background min-h-dvh overflow-x-clip scroll-smooth motion-reduce:scroll-auto"
    >
      <PublicHeader />
      <main id="main-content" className="mx-auto w-full max-w-3xl px-5 sm:px-8">
        <h1 className="text-3xl font-semibold tracking-tight">
          Reverse DNS lookup for mail servers
        </h1>
        <p className="text-muted-foreground mt-3">
          Enter the IP address your mail is sent from. The lookup reads its PTR
          names and checks whether one of them resolves back to the address,
          known as forward-confirmed reverse DNS.
        </p>
        <section aria-label="Reverse DNS lookup" className="mt-8">
          <PublicReverseDnsLookup />
        </section>
        <PublicReverseDnsGuide />
      </main>
      <PublicFooter />
    </div>
  )
}
