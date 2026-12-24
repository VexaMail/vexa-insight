export function PublicFooter() {
  return (
    <footer className="text-muted-foreground border-t px-5 py-6 text-xs sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4">
        <p>Vexa Insight · Email observability on your infrastructure.</p>
        <div className="flex flex-wrap gap-x-5">
          <a
            href="/dkim-checker"
            className="hover:text-foreground inline-flex min-h-11 items-center"
          >
            DKIM lookup
          </a>
          <a
            href="/reverse-dns"
            className="hover:text-foreground inline-flex min-h-11 items-center"
          >
            Reverse DNS lookup
          </a>
          <a
            href="https://github.com/VexaMail/vexa-insight"
            className="hover:text-foreground inline-flex min-h-11 items-center"
          >
            Source code
          </a>
          <a
            href="https://github.com/VexaMail/vexa-insight/blob/main/LICENSE"
            className="hover:text-foreground inline-flex min-h-11 items-center"
          >
            Apache 2.0
          </a>
        </div>
      </div>
    </footer>
  )
}
