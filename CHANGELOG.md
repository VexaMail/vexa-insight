# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

Upgrading signs every user out once. A mailbox on a port other than 993 now
needs a server that offers STARTTLS; see `VEXA_IMAP_ALLOW_CLEARTEXT` below.
After the upgrade, going back to 0.6.0 breaks webhook signatures until each
signing secret is entered again, and needs the database backup taken before the
upgrade: reports are now unique by more than their id.

**If a source install runs `node .next/standalone/server.js`, as the systemd
example does, do not build before reading
[this](docs/UPDATING.md#if-the-server-runs-as-node-nextstandaloneserverjs).** Up
to 0.6.0 its database could be inside the folder that a build deletes.
`pnpm run build` now refuses to delete it.

### Security

- **Limits per client work behind Caddy.** The example in
  `docs/DEPLOY-BEHIND-PROXY.md` sent the port of the connection with the client
  address, so each connection counted as another client. The port is now
  ignored, and the example no longer sends it.
- Users restricted to some domains no longer see alert rules set for other
  domains.
- **The reports list keeps to the caller's domains.** `GET /api/v1/reports` with
  a `domainId` listed the reports of that domain to users restricted to other
  domains.
- **Sessions are stored as digests.** A copy of the database no longer holds
  values that sign anyone in.
- **Webhook signing secrets are encrypted at rest** with the key derived from
  `SECRET_KEY`, like mailbox passwords. Existing ones are encrypted on the first
  start. When a secret cannot be decrypted nothing is sent to that endpoint, and
  its last error says so.
- **Rotating the encryption key is all or nothing.** It now covers webhook
  secrets, stops without changes when one stored secret cannot be read, and
  removes the values encrypted with the old key from the database file.
- **IMAP requires encryption.** Outside port 993 the connection fails when the
  server does not offer STARTTLS. `VEXA_IMAP_ALLOW_CLEARTEXT=true` restores the
  old behaviour for a server without TLS on a trusted network.
- **Sign-in is limited per username** as well as per address, takes the same
  time whether or not the account exists, and no longer writes an unknown
  username in full to the audit log.
- New passwords need at least 8 characters, and a user's role must be one of the
  known roles.
- SSO accounts are matched on verified claims, and answers from the identity
  provider are limited in size and time.
- The install token is spent before the installation starts.
- **Users restricted to some domains** no longer see mail subjects or mailbox
  errors in the ingestion status.
- The same users no longer see the SNDS reputation panel, and can refresh the
  hostname only of addresses that sent mail for their domains.
- **The audit log records** sign-outs, account creation, edits, role changes and
  deletion, settings, webhook and alert rule changes, and the recovery commands.
- Mail attachments over the size limit are skipped before they are downloaded,
  and the attachments of one message share that limit, before and after they are
  decompressed.
- `POST /api/v1/tlsrpt` stops reading at 1 MB when a request declares no length.
- **Failure reports are kept only for monitored domains** and their subdomains,
  at most 5,000 per domain and day whatever date they claim.
- Database snapshots are readable by their owner only.
- The recovery commands apply the 8 character minimum for passwords, and live
  DNS checks are limited to 60 per minute and user.
- User, GeoIP and hostname endpoints no longer return internal error text.
- Values, periods and message counts in DMARC reports are bounded, and so is the
  size of a fetched MTA-STS policy.
- **Oversized DMARC reports are refused before parsing.** The markup is counted
  first, so a small attachment that expands to millions of tags no longer costs
  seconds of parsing and gigabytes of memory.
- **Webhooks caused by reports are bounded.** `unauthorizedIps` and `failures`
  carry at most 50 entries, with the total in `unauthorizedIpCount` and
  `failureCount`, and each event is sent at most 20 times per hour and domain. A
  failed delivery stores only its error code.
- AI insights are checked before they are shown, and report prompts label IPv4
  and IPv6 addresses instead of sending them.
- The raw XML view renders the first 500,000 characters or 5,000 lines; the
  download is still complete.
- The source detail page no longer shows SNDS data to users limited to some
  domains.
- `GET /api/v1/ips/{ip}/hostname` needs the permission to read reports and
  answers only for sources in the caller's reports.
- `GET /api/v1/metrics` answers 403 to accounts limited to some domains; the API
  key and unrestricted accounts are not affected.
- API changes made with a session are accepted only from the app's own origin,
  no longer from sibling subdomains or other ports.
- **Reports are told apart by receiver, domain and period**, not only by the id
  the receiver chose, and their domain, id, organisation and dates are checked
  before anything is stored.
- **A saved AI key stays with its provider.** Choosing another provider asks for
  its key, and changing one AI setting no longer rewrites the others.
- Report prompts remove whole mail addresses whatever the spacing, and mark
  report and DNS text as data.
- The model list cache no longer logs part of the AI key.
- The counts and dates of TLS reports are bounded, and a report sent over HTTPS
  is kept only for monitored domains, like one received by mail.
- Failure reports with an implausible date are refused.
- Changing the server or user name of a mailbox asks for its password again.
- Mailbox passwords and the MaxMind license key stored by older versions are
  encrypted, and the database file is rewritten so that no plain copy stays in
  it. An interrupted rewrite is finished at the next start.
- Linking an SSO identity by email never replaces the identity an account
  already has.
- Requests refused by the per-visitor limit of the public checker no longer use
  up the shared one.
- `PUBLIC_SITE_HOST` is compared with the host name the visitor used, so the
  boundary between the public site and the app applies.

### Added

- `backup` in the recovery command writes a consistent copy of the database,
  also inside the container and while the app runs.
- The API reference at `/docs` covers the sources of a domain and the upload of
  a report file.
- **Mail servers**, under `TLS and reporting` in a domain's diagnostics: tests
  whether each MX server answers, encrypts and holds a certificate that is valid
  for its name, and until when. It runs when asked and sends no message.
- **Message headers**, under `Diagnostics`: paste the headers of a message to
  see what your mail server verified, which results anyone could have written,
  and the servers and delays on the way. The text stays in the browser.
- The history of a domain says when a protocol check got better or worse, with
  what it found before and after, so a fix can be seen to have worked. Runs with
  a failed DNS lookup are not compared.
- **Two-factor authentication for accounts that sign in with a password.** Turn
  it on under `Account`, in the menu at the top right, with any authenticator
  app. Ten recovery codes cover a lost phone, and `disable-2fa` in the recovery
  CLI covers lost codes. Sign-ins through an identity provider are not affected.
- **Reports by source, result, receiver, host and country.** The reports page
  adds up the messages of the same window and filters by each of them, with the
  share that passed DMARC.
- Each row of the reports list draws the DMARC pass rate of the last reports the
  same receiver sent about that domain.
- **Alert on a new source.** A new kind of alert rule fires once for each
  address that starts sending mail as a domain and reaches a minimum volume
  (`new_source.detected` webhook). Your own servers, sources marked legitimate
  or a forwarder, and domains without older reports are left out. Existing
  webhook endpoints get the event only after it is ticked in Settings.
- **Alert rule history.** Settings lists the last 100 firings of each rule with
  the domains or addresses it fired for, and
  `GET /api/v1/admin/alert-rules/{id}/firings` returns them (migration `0052`).
- **Check a sender against SPF.** The "Authentication flow" tab of Diagnostics
  shows the SPF result a receiver would reach for one address, why, and each
  term it read.
- **The public site looks up reverse DNS.** `/reverse-dns` shows the names of a
  mail server's address and whether one of them resolves back to it.
- **The public DKIM lookup explains the key**: its size and whether it is
  usable, short, revoked, duplicated or malformed. It used to say only that a
  record was there, and said nothing about a revoked one.
- **Name your own servers.** Settings take a name for the IP addresses and
  ranges you send from. The source lists, the source page and the exports show
  it, and enforcement readiness counts their failing mail as legitimate
  (`/api/v1/admin/own-senders`, migration `0050`).
- **Data retention settings.** Settings can limit how long reports, the
  processed mail log, the audit log and the job log are kept, from 90 days up.
  Older data is deleted every night. Everything is kept by default, except the
  job log, which stays at 90 days. The database file does not shrink; SQLite
  reuses the freed space.
- **Mail that could not be read is kept.** The attachments of such a message, up
  to 2 MB per message and 100 MB in total, are stored in the database, so they
  outlive the mailbox. Each new version reads them again at its first poll. The
  Ingestion page lists the messages for administrators, with a **Try again**
  button (`POST /api/v1/admin/unreadable-mail/retry`, migration `0051`). The
  retention setting for reports covers them too.
- **Webhook delivery history.** Settings lists the last 50 deliveries of each
  endpoint with their event, status, error and attempts, and
  `GET /api/v1/admin/webhooks/{id}/deliveries` returns them. Payloads are not
  stored.
- **`reports.reporter_stopped` webhook.** It fires once when a regular receiver
  goes quiet on a domain that others still report on. Existing endpoints get it
  only after it is ticked in Settings.
- **The path to enforcement names the next change**: which senders to fix, the
  policy to publish next, or that test mode has to end. It estimates how many
  messages of the last 30 days each `pct` step would affect.
- **CSV and JSON export** of the reports list, the sending sources list, and a
  domain's TLS and failure reports. The export covers every row the filters
  match, not only the page on screen; `GET /api/v1/reports/export`,
  `GET /api/v1/domains/{id}/tls-reports` and
  `GET /api/v1/domains/{id}/failure-reports` serve it to scripts.
- **Ingest run duration and comparison.** The run history and the last run show
  how long a run took, and the ingest totals show their change against the
  previous 30 days. `GET /api/v1/ingest/health` gains `runs.lastDurationMs` and
  `GET /api/v1/admin/job-runs` gains `durationMs`.
- `GET /api/v1/reports` and `/api/v1/reports/export` accept `search`, `sort`
  (`reportId`, `orgName`, `beginDate`) and `dir` (`asc`, `desc`).

### Changed

- With more than 2,000 sending sources in the window, their page sends the 2,000
  busiest and searches the others on the server. The export still has them all.
- **The date range follows you between pages.** Links, tabs, the sidebar and the
  jump box open the next page with the range of the current one, and a report
  leads back to the list with its domain filter. The date filter offers 90 days,
  and the sources of a domain 48 hours and a year.
- **The diagnostics page reuses a domain's DNS run for 5 minutes**, with the
  time it ran, instead of repeating it on every visit and date change. **Run
  diagnostics** and **Check now** look every record up again, and the DKIM
  lookups no longer wait for one another.
- **Source verdicts count everywhere.** A source marked forwarder or
  unauthorized no longer appears as a new failing source or in the top failing
  sources, and the enforcement check reads each source the way it was marked. A
  sender marked legitimate comes back to the queue only if it starts failing
  after that.
- "Coverage by receiver" allows a receiver twice its usual gap between reports,
  and at least three days, before calling it silent. One that reports every four
  days is no longer flagged after three.
- `GET /api/v1/stats/top-ips` and the source data of the API no longer carry
  `emailsSentCount`, which was always zero; `totalMessages` is the count.
- `GET /api/v1/stats/trend?period=week` labels weeks by ISO week (`2026-01`), so
  the week that contains 1 January is one point. Some week numbers differ from
  before.
- A poll logs one line for all mail processed before instead of several per
  message, and marks known mail as read only once, so the job log grows far more
  slowly.
- Failure reports about a domain without aggregate reports yet wait in the
  mailbox for up to two days instead of being filed as processed.
- An IPv6 address is one source however a receiver writes it. The first start
  joins the addresses already stored under several spellings, with their
  reviews.
- The report analysis is kept while the app runs, so opening the same report
  again does not call the provider. **Re-analyze** asks for a new one.
- The installer refuses mailbox and ingestion fields it would not store.
  Mailboxes are added under **Settings**.

### Fixed

- Kubernetes gives the app 15 minutes to start, so a long migration is not
  interrupted by the liveness probe.
- The database of a source install that runs `node .next/standalone/server.js`
  is kept in `data/`, not in the build folder, where the next build deleted it.
  The build also puts the static files next to that server, and Settings can now
  offer the update from the dashboard for it.
- Screen readers get a name for the icon links of the domains table, the home
  link and the source filters, and the facts of a report, a source and the
  ingest page read as lists. The raw XML of a report scrolls with the keyboard.
- Reports with more than about 4,000 new source addresses are stored. They
  failed as a whole. The same goes for a day of Microsoft SNDS data about more
  than 2,000 addresses.
- The sending sources page opens in about half the time when there are tens of
  thousands of them.
- Checking the "new source" alert rules takes a fraction of a second on a large
  database. With a million records it stopped the instance for over a minute.
- Exporting a long reports list no longer stops the instance from answering
  anyone else until it is done, and takes a fraction of the time.
- Failure reports: the sender's domain and the authentication results are no
  longer read from display names, comments or quoted text in the message
  headers.
- The `reports.stopped` and `reports.reporter_stopped` webhooks are no longer
  lost when the instance was off on the day a silence started: the next daily
  check announces it, up to a week late and once per silence. The first check
  after the upgrade can repeat one from the last week.
- Country flags are served by the instance. Each one was an image from a public
  CDN, so they were missing without internet access and the CDN could tell which
  countries were looked at.
- The API reference at `/docs` loads a file the viewer's package publishes. The
  one before was made by the CDN itself, and would have been refused once it
  changed.
- **Switching an alert rule on or off keeps the rest of the rule.** It reset the
  window to 7 days, the minimum to 100 messages and the domain to all domains.
  Check the rules you have paused or resumed before this version. Changing a
  webhook through the API without `enabled` no longer re-enables a paused one.
- **A mailbox that has processed mail can be removed.** Saving the settings
  failed with a foreign key error. Its message records go with it; the reports
  stay. A settings change that is refused no longer keeps part of its values.
- **Report mail that cannot be read is downloaded once**, not on every poll. The
  run shows an error for it and the message stays in its mailbox; the next
  version, or a full rescan, tries it again (migration `0047`). It also made the
  next poll download the other reports of its run again.
- The Outlook.com panel shows a complaint rate of "< 0.1%" as such, not as a
  measured 0.10%.
- A source's address stays on one line in its page header; a long hostname is
  shortened instead.
- **A DNS failure is no longer read as a missing record.** SERVFAIL and refused
  queries now count as "no answer", like timeouts. DNS history keeps the last
  known value instead of announcing a removal, the domain page says that lookups
  failed and does not store the run, and a stored score is replaced by an
  incomplete run only after seven days.
- **Diagnostics follow the current DMARC standard, RFC 9989.** A record with
  `t`, `np`, `psd` or an unknown tag is no longer called invalid. `t=y` is shown
  as test mode and scored one policy level lower. `p` is no longer read from
  inside `sp` or `np` when one of them comes first. The scores of affected
  domains change on their next check; see
  [DMARC tag compatibility](docs/dmarc-compatibility.md).
- **A subdomain covered by its parent's DMARC record** shows that policy and
  where it comes from, instead of "No DMARC record". The finding, the score, the
  setup guides and the AI analysis use it too.
- **Damaged DMARC records are judged the way receivers do.** A misspelt policy
  counts as `p=none` when the record has a report address, a bad `adkim`, `aspf`
  or `pct` is a note instead of an error, and several DMARC records at one name
  are reported as such.
- **A wildcard TXT record** no longer makes DMARC, BIMI, MTA-STS and TLS-RPT
  look published but invalid.
- `p=reject; t=y` is no longer shown as finished on the path to enforcement.
- The record generator no longer offers a TLS-RPT record without a report
  address or an MTA-STS policy without MX hosts, and the setup guides name the
  domain's own hosts instead of placeholders.
- The DMARC record generator keeps the `np`, `psd` and `t` tags of the published
  record.
- Users: an account with "All domains" can be created and edited again, and
  changing a restricted account to "All domains" lifts the restriction.
- Users: allowed domains match in any letter case, so `Example.com` no longer
  leaves an account with no data.
- An ingest run that stopped on an unexpected error is recorded as failed, with
  its reason, instead of as a success.
- The overview no longer shows the time until recovery as the duration of a
  crashed ingest run.
- A change too small for one decimal reads `+<0.1%` or `-<0.1%` instead of
  `0.0%`.
- A custom date range on the reports page, its export and the reports and stats
  API includes the whole of its last day. A `to` with an explicit time is used
  as given.
- A custom date range no longer moves back a day in browsers west of UTC.
- The diagnostics page and its AI insights count the same whole UTC days as the
  overview.
- The change against the previous window on the reports page compares the same
  number of whole days.
- A report shows Pass and 100.0% only when every message passes, and Fail and
  0.0% only when none does.
- Searching and sorting the reports list cover every matching report, not only
  the loaded page, and the export follows the search.
- The home page no longer says "Failure rate worsened" when the rate did not
  change.
- The event timeline of a source lists the events of the same reports its totals
  count.
- The domain History tab and the timeline API cover whole UTC days, without part
  of an extra one.
- Mail polling starts within a minute of saving the first mailbox, and follows a
  changed interval, without a restart.
- Polling intervals above 59 minutes, or that do not divide an hour, are kept. A
  run starts one interval after the last one started, manual runs included.
- Mails without a Message-ID are no longer mistaken for one another when they
  share a UID across folders or after the server renumbers them.
- With all folders selected, container folders such as Gmail's `[Gmail]` are
  skipped, and a folder that cannot be opened no longer stops the others from
  being read.
- A run in which mail could not be downloaded, listed or searched is recorded as
  failed and sends the `ingest.failed` alert.
- A mail with several reports is no longer filed as processed while one of them
  is unread. It is retried when an attachment did not arrive, and stays in place
  on the unreadable list when one is corrupt or too large.
- A run whose process stopped midway is recorded as failed and no longer counts
  as the last successful run.
- Stopping a run shows as canceling until it has ended, and a new run cannot
  start beside it.
- A run started after a stopped one continues where that one ended instead of
  downloading its messages again.
- SPF: a record that authorizes every sender is flagged, and macros, `redirect`,
  `exists`, lookup counts and permanent errors are judged the way receivers do.
- MTA-STS, TLS-RPT and records inherited by subdomains are read the way senders
  do.
- The SPF generator keeps its count and its advice right for the record it
  shows.
- A diagnostics page is no longer marked as not saved when only an unrelated
  lookup failed, and the domain index says "Not checked" when a check got no
  complete answer.
- The record generators start again from the record found by the latest check.
- Reports whose attachment has an unusual content type, or with several SPF
  elements in a record, are read. A zip that holds several reports is refused
  instead of read in part.
- Escaped characters in the XML of a report, such as `&amp;`, are decoded.
- Alert rules for a compliance drop are paused per domain, checked afresh after
  an edit, and warn when they look back further than reports are kept.
- A webhook whose endpoint redirects in a way that drops the event is recorded
  as failed.
- An acknowledged issue comes back when it happens again.
- Report lists tell a failed request and an empty filter from having no reports.
- AI answers that were cut off are reported instead of shown as complete,
  provider failures are named, and models that reason get room for their answer.
- The daily ingest activity shows every one of its days, also those without a
  run, and compares whole days.
- Verdicts, issue history and processed messages always show the latest answer.
  The operator review lists every domain of a source, and accounts that cannot
  record verdicts see them read-only.
- Settings: typed values, test results and the outcome of a save stay with the
  form they belong to, Enter runs the action of its field, a section says when
  it could not load, and copying works over plain HTTP.
- The model picker works with the keyboard and with screen readers.
- Buttons that send a webhook test or snooze an issue are off until the request
  ends.
- Unknown webhook ids are answered with 404, and malformed ids and dates
  with 400.
- Signing in with SSO on the public host returns to it, client credentials with
  special characters are encoded, and an unreachable identity provider is
  reported as such.
- The in-app update runs one at a time, says when it ended, works on a checkout
  pinned to a release tag, and puts the previous packages back when the build
  fails. The version shown is the one running.
- A GeoIP database is used as soon as it is downloaded, and a missing one no
  longer clears the known countries.
- The IPs page says when the last SNDS sync failed, and disconnecting SNDS
  clears the list of flagged ranges.
- A migration that was interrupted can be run again, and `INGESTION_*` variables
  no longer replace saved settings once an account exists.

## [0.6.0] - 2026-12-17

Upgrading from 0.5.0 applies one migration (`0046`) on start; no configuration
change is required. Instances that accept reports by mail or over HTTPS, or that
have users restricted to some domains, should upgrade.

### Security

- **Report archives are checked before they are inflated.** The limits on the
  number of files and the total size of a ZIP now apply before any entry is
  read. A crafted attachment could exhaust the memory of the process.
- **TLS reports are bounded.** A report may hold up to 1 MB of JSON and 1000
  policies and failure details together, on `POST /api/v1/tlsrpt`, on upload and
  by mail.
- **Rate limits count the real caller**: the signed-in user, the validated API
  key or the client address. An arbitrary `x-api-key` or `Authorization` header
  no longer starts a fresh count.
- **Uploads follow the domain allow-list.** A user restricted to some domains
  gets a `403` for a DMARC or TLS report about any other domain.
- **AI diagnostics insights follow the domain allow-list**, and always use the
  stored name of the requested domain.
- Every spelling of a private IPv6 address is treated as private by the outbound
  request filter.
- Next.js 16.5.1, and a patched vite for the build (GHSA-p4f5-76q4-ffq7).

### Added

- **Forward-confirmed reverse DNS.** A source page stores whether the address's
  hostname resolves back to it and lists the changes over time (migration
  `0046`).
- **SPF evaluation.** `POST /api/v1/domains/{id}/dns/spf-evaluation` returns the
  SPF result a receiver would reach for one sender, with each term tried and the
  lookups spent.
- **Read-only routes for agents and scripts**: `GET /api/v1/sources`,
  `GET /api/v1/ingest/health` and `GET /api/v1/domains/{id}/enforcement`. See
  `docs/agent-access.md`.
- **AI gateway.** With `AI_GATEWAY_URL` and `AI_GATEWAY_KEY` set, AI calls go
  through your gateway and no provider key is needed in Settings. See
  `docs/ai-gateway-lane.md`.
- **Reports.** The KPI tiles compare the selected window with the previous one.
- **Public website mode.** A DKIM lookup page for one selector, and a scan
  history kept in the browser with comparison and export.

### Changed

- The dashboard, sources and domains pages show the same DMARC compliance rate.
- The development-only `LLM_BACKEND=max-oauth` switch is gone; the AI gateway
  replaces it.

### Fixed

- A DNS check that times out keeps the last stored result instead of replacing
  it.
- The webhook test ping goes only to the endpoint it was sent for, and answers
  `404` when that endpoint cannot receive it.
- Sparklines of rates use a fitted scale, so their changes are visible.

## [0.5.0] - 2026-11-01

Upgrading from 0.4.x applies six migrations (`0040` to `0045`) on start; no
configuration change is required.

### Security

- **Next.js 16.4.3.** Next.js 16.0.0 through 16.4.0, including the 16.3.6 that
  0.4.0 shipped, is affected by two unauthenticated remote code execution
  advisories (GHSA-2464-fhr4-w9xw, GHSA-673q-mjm6-r5xr) and a Server Actions
  denial of service (GHSA-p3m5-59mp-jv5r). Instances on 0.4.x should upgrade.
- Issue, source review and network routes are scoped to the domains the caller
  may see.
- The SPF planner only resolves public names and is rate limited, and three gaps
  in the planner, the timeline and the rate limit found in review are closed.
- Patched releases of transitive dependencies flagged by the audit, among them
  handlebars, undici, vite, sharp, body-parser, qs and fast-uri.

### Added

- **A redesigned console.** Grouped navigation, a phone drawer, a command
  palette, a light and dark theme switch (light by default), and one rule for
  badges, buttons, headers and KPI tiles across every page.
- **Triage overview.** The home screen becomes an issue queue with acknowledge
  and snooze, KPI sparklines, recent changes and ingestion status, plus an
  Issues page with each issue's action history (migration `0042`).
- **Domain decision page.** A health timeline that joins daily results with what
  changed, DNS history, receiver coverage, a History tab, and a sources export
  from the actions menu.
- **DNS change history.** A daily snapshot of each domain's records fires a
  `dns.record_changed` webhook when one changes (migration `0041`).
- **Source pages.** Sending sources are classified by cause, an operator can
  review a source and mark it as a legitimate sender (migration `0043`), and the
  page shows live network context (ASN, PTR, FCrDNS) with DNS and raw record
  tabs.
- **Alert rules.** Daily rules on DMARC pass rate, managed in Settings next to
  the webhooks, and quieter unauthorized-source alerts (migration `0044`).
- **Record builders and SPF planner.** Copy-ready DMARC, SPF, TLS-RPT and
  MTA-STS records, and a lookup count for a planned SPF record before it is
  published.
- **Findings-first diagnostics.** Each domain's diagnostics lead with what to
  fix, with a findings filter and a record generator tab.
- **Ingestion health.** Separate checks for the scheduler, the mailboxes,
  processing and freshness, and mailbox setup offered when none is configured.
- **Upload.** A drop zone and a result list linking to each stored report.
- **Reports.** A pass or warning icon on each listed report, a KPI strip for the
  selected window, and a warning when a report passes DMARC on SPF or DKIM
  alone.
- **Retention.** Expired sessions and old poll events are pruned daily.
- **Optional public website mode.** `PUBLIC_SITE_ONLY=true` serves only a
  landing page and a free DMARC, SPF, DKIM and MX checker with shareable
  reports, without the database or mail jobs; `PUBLIC_SITE_HOST` routes one
  hostname of an existing instance to it. See `docs/public-website.md`.

### Changed

- **The diagnostics index opens at once and fills in as it checks.** Each
  domain's last DNS run is now stored (migration `0045_domain_diagnostics`), so
  `/diagnostics` lists every domain straight from the database. Rows that were
  never checked, or were checked more than a day ago, are checked again from the
  browser a batch at a time through the new
  `POST /api/v1/diagnostics/overview/refresh`, with a progress line, and each
  row updates as its batch returns. A daily job keeps every domain's run fresh,
  and opening a domain stores its live run too. The phone list shows 50 domains
  at a time.
- **Every page shows a spinner while it loads.** Opening a domain, an IP
  address, a report, or the domains, sources, reports and ingest pages now shows
  a loading panel at once instead of waiting with nothing on screen, and the
  placeholders inside pages show a spinner instead of a faint grey box.
- DMARC compliance counts a message as compliant when SPF or DKIM is aligned,
  and the report page leads with the DMARC result.
- "Last N days" counts whole UTC days everywhere, and dates and numbers follow
  one format across the console.
- Dependencies are on their latest releases, the container image builds on a
  current `node:26-alpine`, and the pinned pnpm is 12.17.0.

### Fixed

- **SNDS sync no longer stops at a day Microsoft answers with an error.** The
  remaining days are still fetched, and the failed ones are shown in Settings
  and retried on the next sync.
- DKIM checks tell an invalid key from a weak one, and a negative wildcard no
  longer raises a false key alert.
- Report records without a usable source IP are skipped instead of failing the
  whole report, and an IMAP report message is finalized only after its reports
  ingest.
- The date-filtered reports list pages correctly and resets to the first page
  when the dates change.
- IP hostname enrichment timestamps are stored as Unix seconds (migration
  `0040`).
- The standalone output ships the GeoIP updater script and no longer traces the
  project root.
- A source build on a machine with downloaded GeoIP data no longer copies that
  data into `.next/standalone`.
- Migration `0002_job_runs` has a journal timestamp in order, which silences a
  `drizzle-kit check` warning.

## [0.4.0] - 2026-09-30

### Added

- **HTTPS delivery of TLS reports.** `POST /api/v1/tlsrpt` accepts
  `application/tlsrpt+json` and `application/tlsrpt+gzip` bodies (RFC 8460
  section 5.2) for a `rua=https://` TLS-RPT record. It is unauthenticated, as
  the RFC requires, so it keeps only reports about domains the instance already
  monitors and limits each client address to 60 reports an hour. Behind
  ModSecurity with the OWASP CRS, rule 920420 refuses these content types, so
  exclude it for that path.

- **CSV export of a domain's sources.**
  `GET /api/v1/domains/{id}/sources?format=csv` and a Download CSV link on the
  domain page return one row per source IP with messages, hostname, country and
  named sender. Cells that would start a spreadsheet formula are prefixed with
  `'`.

- **Report coverage gaps.** The domains list gains a Last report column that
  flags a domain silent for more than three days, and a daily check fires a
  `reports.stopped` webhook once, on the day a domain that used to get reports
  crosses that threshold.

- **Enforcement readiness.** The domain page simulates `p=quarantine` or
  `p=reject` over the last 30 days: how many messages would have been stopped,
  split into legitimate senders whose mail would be lost (sources that mostly
  pass, or known services), forwarding and mailing lists, and unknown senders. A
  verdict says whether there is enough data, which senders to fix first, or that
  the domain is ready to enforce, with the top failing sources listed.

- **Named senders.** A domain's sources table gains a Sender column naming the
  service behind each IP (for example SendGrid, Amazon SES, Mailchimp, Google
  Workspace) and its kind (mailbox provider, email service, marketing, CRM,
  support tool, security gateway, hosting, mailing list), matched on reverse DNS
  first and DKIM signing domain second. The catalog is a JSON file of 56
  services, open to additions.

- **Webhook delivery retries** (#27). Network errors, timeouts, HTTP 429 and 5xx
  are retried three times with exponential backoff (1, 4 and 16 seconds); other
  4xx responses and URLs the SSRF guard rejects are not retried. The endpoint
  row gains `lastAttempts` (migration 0039). The test ping still makes a single
  attempt, since its caller waits for the answer.

- **DMARC failure reports (RUF).** Messages structured as
  `multipart/report; report-type=feedback-report` (RFC 6591 ARF) are now
  ingested even when their subject is the failed message's own, and listed on
  the domain page: arrival, source IP, failure type, header and envelope From
  domains, DKIM domain and selector, List-Id and reporter. Addresses are reduced
  to their domain and no subject or body is stored; a domain keeps at most 500
  reports a day. A `failure_report.received` webhook fires for each new one. SPF
  and DKIM results come from the feedback part or, where OpenDMARC leaves them,
  from the Authentication-Results header the reporting host added to the failed
  message.

- **SMTP TLS reports (TLS-RPT, RFC 8460).** Reports that senders such as Google
  and Microsoft mail to the `rua=` address of a `_smtp._tls` record are now
  picked up by IMAP polling and by manual upload (`.json` or `.json.gz`),
  detected by content rather than filename. The domain page gains a TLS section
  with successful and failed inbound sessions per reporter and policy type
  (`sts`, `tlsa`, `no-policy-found`) and the failures grouped by result type and
  receiving MX. A new `tls.failure_detected` webhook fires for every policy
  domain with failed sessions in a newly stored report.

- **Microsoft SNDS integration.** Settings has a Microsoft SNDS section that
  connects a Microsoft account through the SNDS REST API (PKCE sign-in with a
  pasted `http://localhost` redirect, refresh token stored encrypted). A daily
  job and a **Sync now** button backfill the last 30 days and the IP status
  list; SNDS's 404 is treated as "no data", not an error. The IP pages show the
  latest verdict, recipients, complaint rate and trap hits per IP, and a
  `snds.reputation_alert` webhook fires for non-green IPs, complaint rates above
  0.3% and trap hits. See `docs/SNDS.md`.

- **`/api/v1/health` reports whether ingestion is still running.** A new
  `ingest` field reads `stale` once no ingest run has started for two intervals
  plus ten minutes, so an uptime monitor can catch a dead scheduler that still
  serves pages. The status code is unchanged, so probes are not affected.
- **Failed ingest runs keep their error text.** `job_runs` gains an
  `error_summary` column holding the first errors of a run, shown when you hover
  the error count in the run history. Before, the cause lived only in the
  process log and was gone after a restart.
- **Custom project names** can be set in Settings. The configured name appears
  in the dashboard sidebar and authenticated page titles. Contributed by
  @QIU-Guanzong (#34).

### Changed

- **The app calls itself "Vexa Insight"** in page titles, the sign-in page, the
  web manifest and the container image label, matching the repository name. An
  instance still on the old default name, "Vexa Mail Insight", is renamed by
  migration 0036; a name set in Settings is kept.
- **Breaking for webhook receivers:** the envelope's `source` field is now
  `vexa-insight` (was `vexa-mail-insight`), and requests carry the user agent
  `vexa-insight-webhook/1`. Update any receiver that filters on either value.
- **Domain scores rescored.** SPF, DKIM and DMARC now carry the full 100 points
  (the DMARC policy graded, with penalties for a partial `pct` and a missing
  `rua`), and MTA-STS, TLS-RPT and BIMI add at most 10 on top, capped. Before,
  every domain with the three basics on `p=none` scored 55%. The badge shows a
  per-check breakdown.
- **IP pages are searchable.** Related domains and the event timeline gained
  server-side search, filters and sorting.
- **The raw XML viewer is a numbered, highlighted `<pre>`** instead of the
  Monaco editor, which drew a stray input box over the document; the editor
  dependency is gone.
- **`/ingest` opens on Job Runs** when no run is live, lists the latest emails
  across runs, and charts daily ingestion volume, errors and failed runs.
- **`check:ci` also runs knip and dependency-cruiser**, so unused code and
  import cycles fail the build.

### Fixed

- **RFC 9990 `pass` disposition.** Messages with disposition `pass` dropped out
  of the IP disposition breakdown and counted as failed in diagnostics; both now
  treat `pass` like `none`.
- **Paged IP listings no longer repeat or skip rows.** They ordered on a
  non-unique key; every `ORDER BY` now ends on the row id.
- **Install check behind a TLS proxy.** A server bound to `0.0.0.0` fetched
  `https://0.0.0.0:<port>` for its install check, failed, and redirected every
  route to `/install`. The bind address is now treated as loopback.
- **Self-update log read race.** The log is opened once and measured with
  `fstat`, so a log replaced between two calls cannot be misread.

### Security

- **Domain allow-list now applies to `GET /api/v1/domains/{id}/sources`.** The
  route skipped the per-user domain check its sibling routes get from
  `getDomainSummary`, so a user restricted to some domains could read another
  domain's source IPs, hostnames and message counts by id. It now answers 404.

- **Rate limits can no longer be dodged with a forged `X-Forwarded-For`.** The
  login, upload, poll-trigger and AI rate limits keyed on the first
  `X-Forwarded-For` entry, which the client writes whenever a proxy appends to
  the header rather than overwriting it, so every login attempt could claim a
  fresh address. The client address is now taken from the right, one entry per
  trusted proxy; set `VEXA_TRUSTED_PROXY_HOPS` when more than one proxy appends.
  Audit rows record the same address.

## [0.3.3] - 2026-09-17

### Fixed

- **The seeded demo no longer contradicts itself.** The demo seeder picked each
  message's disposition uniformly at random, independent of the alignment it had
  just generated, so roughly a third of fully aligned mail came out quarantined
  or rejected. A sending source showed `REJECT` beside `SPF: PASS` and
  `DKIM: PASS`, and its disposition split disagreed with the compliance figure
  on the dashboard. DMARC passes on one aligned identifier, so only a message
  that aligns on neither can be acted on, and the seeder now works that way.
  Covered by a test that fails on the previous behaviour.
- **The demo estate has healthy senders in it.** Every source drew from one
  global distribution, which put the sources page at eight sources and zero
  healthy: a screen that reads as a broken product rather than a populated one.
  Each source now carries its own sending behaviour and a volume that matches
  its role, so a fresh seed shows well-configured senders holding most of the
  traffic, a newsletter tool with no DKIM, a forwarder that breaks SPF and keeps
  DKIM, and one unauthorized source, which is the only one the policy acts on.
  Addresses stay inside the RFC 5737 documentation ranges.
- **The sending-source page stopped promising what it already ships.** Its
  summary card still read "Detailed event timeline is planned for a future
  release", directly above the Event Timeline card that ships it.

## [0.3.2] - 2026-09-16

### Fixed

- **The documented first run works as written.** Quick start creates a container
  named `vexa`, but both demo-seed commands exec'd into `vexa-demo`, so
  following the README top to bottom returned `No such container: vexa-demo`.
  The seeder also printed `Next steps: pnpm dev` regardless of how it was
  reached, which a reader who arrived through `docker exec` has no checkout to
  run. The message now depends on where the seeder ran.
- **Type-check passes against the current `imapflow` types.** Two IMAP call
  sites stopped matching after the 2026-09-12 dependency bump under
  `exactOptionalPropertyTypes`: `fetchOne` can resolve to `undefined`, and
  `downloadMany` declares its parts' `content` and `meta` as optional. Both
  normalized; behavior is unchanged.

### Changed

- Shared config packages moved to the `syntopica` scope, with the lockfile
  regenerated to match.
- Dependencies updated (2026-09-12).

## [0.3.1] - 2026-09-11

### Fixed

- **The published Helm chart is signed again.** The chart job authenticated to
  GHCR with `helm registry login`, which writes Helm's own registry config;
  cosign reads `~/.docker/config.json` and so had no credentials, and signing
  the chart it had just pushed failed with `UNAUTHORIZED`. The 0.3.0 chart is
  published but unsigned, so `cosign verify` on it fails: use 0.3.1. The job now
  logs in with `docker/login-action`, which both tools read.

  No application code changed between 0.3.0 and 0.3.1.

## [0.3.0] - 2026-09-11

A security release. Two changes break existing deployments, both deliberately:
`SECRET_KEY` must now be in the environment, and every admin API token changes.
Read the two "Breaking" items before upgrading.

### Breaking

- **`SECRET_KEY` is read from the environment and nowhere else.** It used to be
  resolved from `app_settings.secret_key` in preference to the environment,
  which left the key that decrypts your mailbox passwords inside the very file
  it protects: a copied `vexa.db` was enough to recover them. There is no
  database fallback any more, nothing writes that column, and the installer
  refuses to run without the variable set. On first boot after the upgrade the
  stored copy is cleared and the database file is rewritten with `VACUUM`, which
  is what actually drops the freed bytes.

  If you rotated your key through the old settings page, that rotated value is
  the only one your stored credentials will open: set `SECRET_KEY` to it before
  upgrading. If you did not, the value you already have in your environment is
  the right one and there is nothing to do. Either way, any backup taken before
  this upgrade still contains the key, so treat it as exposed and rotate. See
  [ADR 0010](docs/adr/0010-secret-key-is-environment-only.md).

- **The admin API token is derived from `SECRET_KEY` rather than being it.**
  Cron jobs and scripts that sent `SECRET_KEY` as `X-API-Key` will get a 401.
  Read the new 64-character token from `Settings > API Key` and update them. The
  derivation is HKDF-SHA256 under its own info label, so the token every
  automation client holds is no longer the key that decrypts the mailbox
  credentials, and neither can be recovered from the other.

### Added

- **`recovery.ts rotate-key <new-key>`** re-encrypts every stored secret onto a
  new key. Rotation left the settings page with the change above, because a
  running instance cannot rewrite its own environment: run this with the
  instance stopped, then set `SECRET_KEY` to the new value.
- **The container image now carries the recovery CLI and the demo seeder**
  (`dist/recovery.cjs`, `dist/seed-demo.cjs`), so account recovery and the
  synthetic demo data no longer need a source checkout.
- **A boot diagnostic for a missing key.** An installed instance starting
  without `SECRET_KEY` logs an error naming the consequence instead of failing
  later, silently, inside ingestion.

### Fixed

- **The demo seeder no longer deletes genuine reports.** `--force` matched
  `report_id LIKE 'demo-%'`, and a report id is written by the reporting
  organisation, so a real aggregate report whose id began `demo-` was deleted
  along with its events and its domain's rollup rows. Migration `0033` adds
  `raw_reports.is_demo`, set at insert time, and the wipe selects on that.
- **The install state no longer depends on where the key is stored.**
  `isInstalled()` read `secret_key !== 'CHANGE_ME'`, which is what made the key
  impossible to move out of the database. Migration `0032` adds
  `app_settings.installed_at` and backfills it from the old rule.
- **A failed scheduler start says why.** The boot path swallowed the error; on
  an installed instance it now names `SECRET_KEY` as the likely cause.

### Changed

- **The README no longer claims what the code did not do.** The at-rest
  guarantee, the install-time promises and the recovery and backup procedures
  were corrected against the actual behaviour, and the bug-report template now
  refuses raw DMARC reports, credentials and monitored domains.
- **`docs/TROUBLESHOOTING.md` stopped recommending two unsafe commands**: a
  `DELETE FROM app_settings` that destroyed the instance configuration, and a
  live-file backup that ignored the WAL.

## [0.2.2] - 2026-09-10

### Changed

- **The repository is now `VexaMail/vexa-insight`.** The slug matches the
  product name minus the `Mail` the organization already supplies, and drops
  `dashboard`, which named only one of the surfaces: the app also ingests over
  IMAP and serves a REST API, Prometheus metrics and webhooks. GitHub redirects
  the old URL, so existing clones and remotes keep working.
- **The container moved to `ghcr.io/vexamail/vexa-insight`.** Container
  registries do not redirect, so pulls of
  `ghcr.io/vexamail/vexa-insight-dashboard` stop working: change the image in
  your compose file, Helm values or systemd unit and pull again. The Helm chart
  directory is now `deploy/helm/vexa-insight` and the chart is named
  `vexa-insight`.
- **The update checker's default repository follows the new slug**
  (`src/constants/updates/defaultRepoSlug.ts`). An instance still carrying the
  old default keeps working through GitHub's API redirect; set
  `VEXA_UPDATE_REPO` if you pin it explicitly.

## [0.2.1] - 2026-09-09

### Fixed

- **`pnpm run db:migrate` works again.** The script now runs
  `scripts/migrate.ts`, a `tsx` entrypoint around the same `runMigrations()` the
  app calls at boot, instead of `drizzle-kit migrate`, which exited 1 without a
  message on every `DATABASE_URL` shape. `drizzle-kit` stays for `db:generate`.

### Changed

- **Diagnostics detail sections start collapsed.** The score and the protocol
  overview stay on screen; DNS, DMARC, SPF, SPF lookup tree, DKIM, BIMI, MTA-STS
  and TLS-RPT each expand from a "Show details" toggle or by clicking their row
  in the overview, which also scrolls to the section. The PDF export still
  prints every section.
- **Fonts are self-hosted.** Inter and Space Grotesk load from `app/fonts/`
  through `next/font/local`, so a source build no longer needs network access to
  Google Fonts.

### Tooling

- **Dependency audit gates CI.** `pnpm run audit:check` runs `baseline-audit` at
  moderate severity and above; the job no longer carries `continue-on-error`.
  Advisories that cannot be fixed yet are waived in `.baseline-advisories.json`
  with a reason and an expiry date, and an expired waiver fails the run.
- **oxlint pre-filter and commitlint hook.** `pnpm run lint:fast` (oxlint,
  correctness rules) runs first in `check:ci` and on staged files at pre-commit;
  a `commit-msg` hook enforces Conventional Commits through commitlint.
- **`@busirocket/tsconfig` 0.3.0.** Adds `noImplicitReturns`,
  `noFallthroughCasesInSwitch`, `allowUnreachableCode: false`,
  `verbatimModuleSyntax`, `noPropertyAccessFromIndexSignature` and
  `erasableSyntaxOnly`; `process.env` keys are declared in
  `src/processEnv.d.ts`.
- **Function-size and complexity gates enforced.** `@busirocket/quality-config`
  0.11.0 wires `max-lines`, `max-lines-per-function`, `max-params`,
  `complexity`, `sonarjs/cognitive-complexity` and `no-duplicate-string`; the
  384 findings the ledger opened with are gone through file splits, not
  suppressions, and `eslint-suppressions.json` is kept empty so any new one
  shows in review.
- **Release provenance attestation is conditional on a public repository**, so a
  private fork's release does not fail on the attestation step.

## [0.2.0] - 2026-09-09

### Added

- **Outbound webhooks.** New `webhook_endpoints` table and CRUD API at
  `/api/v1/admin/webhooks` (`POST /api/v1/admin/webhooks/{id}` for a test ping).
  Payloads are signed with HMAC-SHA256 via the `X-Vexa-Signature` header when
  the endpoint has a `secret`. Supported events: `ingest.failed` (fired when an
  ingest run records errors), `unauthorized_source.detected` (fired when an
  ingested report contains events with both SPF and DKIM unaligned),
  `update.available` (fired when the daily check sees a newer upstream release),
  `test.ping`, plus `auth.fail_rate_spike` reserved for a future anomaly
  detector.
- **Prometheus metrics** at `GET /api/v1/metrics` — `vexa_dmarc_reports_total`,
  `vexa_dmarc_events_total`, `vexa_dmarc_events_by_spf_auth{result}`,
  `vexa_dmarc_events_by_disposition{disposition}`, `vexa_ingest_*`,
  `vexa_domains_total`, `vexa_ip_addresses_total`. Text exposition format, no
  extra runtime dependency.
- **OpenAPI 3.1 spec** at `GET /api/v1/openapi.json` plus a public interactive
  viewer at `/docs` (Scalar via CDN).
- **Demo seed script.** `pnpm run seed:demo` populates the database with
  realistic-looking DMARC data (7 days × 3 domains × ~15 source IPs) so the
  dashboard is not empty before a real mailbox is connected. Refuses to run with
  `NODE_ENV=production` unless `VEXA_FORCE_SEED_DEMO=1`. Only touches rows
  tagged with the `demo-` report-id prefix.
- **Structured logger** (`utils/log`). JSON output when `NODE_ENV=production` or
  `VEXA_LOG_FORMAT=json`; human-readable otherwise. Used by the self-update
  audit path.
- **Self-update audit log** at `data/self-update.audit.log` — JSON lines with
  `{ timestamp, actor, actorType, ip, ref, userAgent }` for every invocation of
  `POST /api/v1/admin/apply-update`.
- **Docker `HEALTHCHECK`** in the published image, pointing at `/api/v1/health`.
- **OSS hygiene:** `.github/dependabot.yml` (npm + docker + actions, grouped by
  library family) and `.github/FUNDING.yml` placeholder.
- **Update check system.** The dashboard now polls the GitHub Releases API once
  per day (server-side, cached in a new `update_state` SQLite table) and shows
  the latest stable release in the sidebar and on the Settings page.
  Notification only — never auto-applied. See
  [docs/UPDATING.md](docs/UPDATING.md).
- New admin API: `GET /api/v1/admin/update-check` (admin-authenticated) and
  `POST /api/v1/admin/update-check` (admin-authenticated force refresh). The
  cached state was previously returned by an unauthenticated GET; that behavior
  changed in this release — see Security below.
- Environment knobs: `VEXA_UPDATE_CHECK_ENABLED` (default on, set to
  `false`/`0`/`off` to disable for airgapped deploys) and
  `VEXA_UPDATE_REPO=owner/repo` (override the upstream repository, useful for
  forks).
- Release automation: tag-driven `.github/workflows/release.yml` that publishes
  a GitHub Release with auto-generated notes whenever a `v*` tag is pushed.
- **Multi-arch container image** published to GitHub Container Registry on every
  release tag (`linux/amd64`, `linux/arm64`):
  `ghcr.io/vexamail/vexa-insight:{latest,vX.Y.Z,X.Y,X}`.
- **Hands-off auto-updates via Watchtower.** New `docker-compose.watchtower.yml`
  override layers a Watchtower container that polls the registry every 6 hours
  and recreates the `web` service when a new image lands — preserving your
  SQLite volume and running migrations automatically. Opt-in via
  `docker compose -f docker-compose.yml -f docker-compose.watchtower.yml up -d`.
- The Settings → Updates card now offers three upgrade paths (Watchtower
  auto-update, manual Docker pull, source rebuild) with copy-to-clipboard
  commands for each.
- **WordPress-style in-app self-update for source installs.** When the dashboard
  runs under **systemd** (detected via `INVOCATION_ID`) or **PM2** (detected via
  `pm_id` / `PM2_HOME`), the Settings → Updates panel exposes an **"Apply update
  now"** button that:
  - backs up `data/vexa.db` to `data/vexa.db.pre-update.<timestamp>`,
  - snapshots `.next/` to `.next.pre-update` before any change,
  - runs `git pull` (or checks out a whitelisted `vX.Y.Z` tag),
  - runs `pnpm install --frozen-lockfile && pnpm run build`,
  - **rolls back** git HEAD and `.next/` if any step fails — the supervisor
    signal is only sent on full success,
  - sends `SIGTERM` to the Node process so the supervisor restarts the new
    build. Live log streamed to the UI from `data/self-update.log`. New
    endpoint: `GET/POST /api/v1/admin/apply-update`. New script:
    `scripts/self-update.sh`. New env opt-in: `VEXA_HAS_SUPERVISOR=true` for
    non-systemd/non-PM2 supervisors. New deploy examples: `deploy/vexa.service`
    (systemd unit) and `deploy/ecosystem.config.cjs` (PM2).

### Changed

- **`docker-compose.yml` binds to loopback** (`127.0.0.1:3000`) as the README
  already claimed, passes `VEXA_ALLOW_REMOTE_INSTALL` and `VEXA_ALLOWED_ORIGINS`
  through to the container, and drops the `VEXA_BUILD_FROM_SOURCE` switch that
  never did anything.
- **The nginx example overwrites `X-Forwarded-For`** with `$remote_addr` instead
  of appending, so a client cannot pick its own login rate-limit key.
- **`next` 16.2.11 -> 16.3.4**, plus `nodemailer`, `browserslist` and `js-yaml`
  overrides, clearing every high and critical `pnpm audit` finding.

- **Ingestion always uses a bounded window.** `ingestion_days_back` no longer
  accepts `0` ("no limit"): every scheduled run now searches from `today - days`
  instead of walking the whole mailbox each time. Migration
  `0030_ingestion_days_back_floor` moves existing `0` settings to the 30-day
  default, `rowToConfig` floors whatever the row holds so a restored or
  hand-edited database cannot reintroduce the unbounded scan, and
  `INGESTION_DAYS_BACK` is validated the same way when it seeds a fresh install.
  The unbounded pass is still available on demand: **Full rescan** on the ingest
  page (confirmation dialog explaining the cost), backed by
  `POST /api/v1/admin/trigger-poll` with `{"fullRescan": true}`. Messages
  already ingested stay deduplicated by Message-ID.
- `GET /api/v1/admin/update-check` and `GET /api/v1/admin/apply-update` now
  require authentication (session cookie or admin API key). Previously they were
  public.
- Default for `SECRET_KEY` in `docker-compose.yml` is now literally `CHANGE_ME`
  instead of `change-me-min-32-chars`. The previous default was harmless
  (rejected by the install flow because of the length check) but misleading.
  With this change `isInstalled()` detects the placeholder via the canonical
  sentinel.
- README quickstart now binds the published image to `127.0.0.1:3000` by default
  and documents the new install-token flow, the `VEXA_ALLOW_REMOTE_INSTALL` env
  var, and `VEXA_ALLOWED_ORIGINS`.
- **The import graph is acyclic.** All 77 cycles ran through a slice `index.ts`:
  either a module importing its own barrel to reach a sibling, or two slices
  each reaching the other through one. Sibling imports now name the sibling and
  cycle-closing imports name the concrete module, so dependency-cruiser's
  `no-circular` runs without the `viaNot` narrowing that used to exempt them.
  `components/ui/KpiCard` no longer imports from the `diagnostics` feature
  slice: the metric style maps moved to `constants/metrics/`, and the status
  union they key on is a single `MetricStatus` in `types/metrics/` rather than
  three copies.

### Removed

- **60 unreachable modules**, together with nine dependencies nothing imported
  (`@radix-ui/react-collapsible`, `-label`, `-progress`, `-separator`,
  `-switch`, `-toggle`, `-toggle-group`, `mailparser` and `ts-morph`). Each
  deleted module was reachable only from a slice `index.ts` whose own re-export
  no consumer went through. Four were duplicate definitions of a type that also
  lives elsewhere; one of those, `components/domains/DomainRow.ts`, declared a
  `DomainRow` that collided by name with an unrelated `DomainRow` in
  `types/reports/`. No public API changed: nothing outside the barrels
  referenced any of them.

### Fixed

- **The first-run install token printed at boot is the one the installer
  checks.** The token lived in a module-scope object, and Next.js bundles
  `instrumentation.ts` and each route separately, so the production server
  printed one token and compared against another: every documented Docker first
  run ended in `Invalid install token`. The store now lives on `globalThis`,
  with a test that reloads the module and still finds the token.
- **Ingestion works without a GeoIP database.** `geoip-lite` opens its `.dat`
  files at import time, and a fresh checkout or container has none, so the first
  report to arrive threw `ENOENT` and no events were ever written. Country
  lookups now answer `null` until a database is downloaded from Settings, and
  the fallback is not cached so the download takes effect without a restart.
- **A failed ingest can be retried.** The raw report row was inserted before the
  normalized events, outside the transaction, so any failure in between left a
  raw row that made every retry return `duplicate_report_id` with no events
  behind it. The raw insert now happens inside the same transaction as the
  events and rollups, with `onConflictDoNothing` on `report_id` for the
  concurrent case.
- **`pnpm run seed:demo` works on a database that has never been migrated.** The
  README suggests seeding before the first `pnpm dev`; the script now runs the
  app migrations first instead of failing on `no such table: raw_reports`.
- **Demo seed data uses documentation IP ranges** (RFC 5737) instead of eight
  real public addresses.
- **`drizzle.config.ts` resolves `DATABASE_URL` the same way the app does**, so
  an absolute `file:///...` URL no longer points drizzle-kit at a path relative
  to the checkout.
- **Branded `404` and error pages** replace the default Next.js fallbacks.
- **CI no longer pins a pnpm version** that disagrees with `packageManager`;
  every run on `main` had been failing at setup.
- **`pnpm install` no longer fails outside a git checkout.** The `prepare`
  script ran `lefthook install` unconditionally, which exits 128 with
  `fatal: not a git repository` anywhere the repository was copied rather than
  cloned — the rsync-based deploy, a Docker build, any CI step without `.git`.
  It now installs the hooks when there is a repository and says why it skipped
  when there is not.
- **First-party packages are exempt from the minimum release age.** Every
  release of `@busirocket/quality-config` blocked every deploy for a full day:
  `pnpm install --frozen-lockfile` rejects lockfile entries younger than the
  policy window. That window exists so a compromised third-party release can be
  caught and unpublished before it reaches a build, which buys nothing against a
  registry account we publish from ourselves. `minimumReleaseAgeExclude` now
  names the scope; third-party packages stay subject to the policy.
- **The systemd unit no longer reports every restart as a crash.** Next.js runs
  its graceful shutdown on `SIGTERM` and then exits `143` deliberately, so Node
  reports a signal termination rather than a normal exit. `deploy/vexa.service`
  did not declare that as success, so every `systemctl stop`, every restart and
  every dashboard-triggered update left the unit in
  `Failed with result 'exit-code'` — misleading in `systemctl status` and a
  false alarm for anything monitoring unit state. Added `SuccessExitStatus=143`.
- **"Move to trash after process" now moves the message to the trash.** The
  handler called ImapFlow's `messageDelete()`, which issues `EXPUNGE`, so the
  message was destroyed rather than moved and the trash folder stayed empty. It
  now issues `messageMove()` to the mailbox flagged `\Trash`, resolved from the
  server's mailbox list. A server with no such mailbox leaves the message in
  place and logs the failure instead of falling back to the destructive path.
  **Operators who enabled this setting were losing the processed mail; after
  this release it accumulates in the trash instead, so the trash may need
  emptying.**
- **`job_runs` now records a real duration.** The completion update rewrote
  `run_at` with the finish time alongside `completed_at`, so every row read back
  as a zero-length run and the ingest history showed the wrong start time. The
  update no longer touches `run_at`.
- **A repository with no releases is no longer reported as a failed update
  check.** GitHub answers 404 for `releases/latest` until the first release is
  tagged; that 404 was persisted as `last_error` and surfaced in the UI, and
  logged as `[update-check] failed` on every scheduled run. It is now a normal
  outcome that records the check and clears any stale error.
- **Published Docker image now boots.** The Dockerfile CMD referenced
  `scripts/run-migrations.cjs` which never existed. Migrations are already
  executed by `instrumentation.ts:register()` before traffic is accepted, so the
  CMD now simply runs `node server.js`.
- **Docker build succeeds on pnpm 11.** Surfaced two pre-existing failures once
  the missing CMD script was removed:
  `ERR_PNPM_ABORTED_REMOVE_MODULES_DIR_NO_TTY` (fixed by `ENV CI=true` in the
  Dockerfile) and `ERR_PNPM_IGNORED_BUILDS` for native deps (fixed by writing
  the proper `allowBuilds: { … : true }` block in `pnpm-workspace.yaml` — the
  previous file contained a placeholder with literal
  `"set this to true or false"` values that left install scripts ignored for
  `better-sqlite3`, `esbuild`, `sharp`, and `unrs-resolver`).
- Removed the dead `config.ts` at the repo root. The live `matcher` has always
  lived in `proxy.ts`.

### Tooling

- `pnpm smoke` (`scripts/smoke.sh`) builds the Docker image and asserts the
  launch-blocker invariants end-to-end: `/api/v1/health` serves,
  `/api/v1/reports` and `/api/v1/ai/report-insights` reject unauthenticated
  callers, and `/api/install` rejects no-token, non-loopback, or
  already-installed POSTs.
- `pnpm test:coverage` runs the suite with v8 coverage; text/lcov/html reports
  under `coverage/`. No thresholds enforced — informational only.

### Security

- **Protected pages validate the session, not just the cookie.** The proxy only
  checked that a `session` cookie existed, and no page under the app shell
  looked the session up, so a forged `Cookie: session=anything` rendered every
  page. On `/settings` and `/ingest` that included the shared admin API key in
  the server-rendered props. The app layout now resolves the session server-side
  and redirects to `/login` when it is missing or expired; `/settings` is
  admin-only and `/ingest` only hands the key to admins. Rotate the key on any
  instance that was reachable before this fix.
- **Raw report XML honours domain restrictions.**
  `GET /api/v1/processed-messages/content` returned the XML for any message id,
  and the processed-messages listing showed every message, regardless of the
  caller's domain allow-list. Both are scoped through the report's normalized
  events now.
- **Outbound fetches no longer follow redirects blindly.** `safeFetch` validated
  the first URL and then let `fetch` follow a 30x anywhere, including loopback
  and private ranges, from MTA-STS policy lookups and webhook deliveries.
  Redirects are followed manually, each hop re-validated, capped at three, and a
  blocked hop fails with `REDIRECT_BLOCKED`.
- **IMAP protocol traces no longer reach the logs by default.** ImapFlow's
  debug/info output (subjects, envelopes, addresses, Message-IDs of every
  scanned message) was written to stdout on every run and ended up in
  journald/container logs. Only warnings and errors are logged now; set
  `VEXA_IMAP_DEBUG=true` to restore the full trace while diagnosing.
- **Default-deny auth on `/api/v1/**`.** Every route handler is now wrapped by
  `withApiAuth`(delegates to`requireAdminAccess`— session
  OR`x-api-key`/`Authorization: Bearer`). Explicit public allowlist:
  `/api/v1/health`, `/api/v1/openapi.json`. A structural test
  (`test/apiAuthSmoke.test.ts`) fails the build if any new route is added
  without auth.
- **AI endpoints rate-limited.** `POST /api/v1/ai/report-insights` and
  `/api/v1/ai/diagnostics-insights` enforce 10/min/IP on top of auth so an
  authenticated-but-runaway client cannot drain the operator's LLM provider
  credits.
- **Install endpoint hardened.** One-time install token printed to server logs
  on first boot, required as `x-install-token` header or `installToken` body
  field. Loopback-only by default; set `VEXA_ALLOW_REMOTE_INSTALL=1` to allow
  remote install. Closes the bootstrap-race window where any reachable network
  caller could register the first admin user before the operator opened the UI.
- **IMAP credentials encrypted at rest.** AES-256-GCM with a key derived from
  `SECRET_KEY` via HKDF (SHA-256, salt `vexa-imap-pwd-v1`). Random IV per
  ciphertext, GCM auth tag, `v1:` blob prefix. Legacy plaintext rows are
  migrated automatically on first boot after upgrade.
- **SSRF-safe outbound dispatch.** New `services/security/safeFetch` resolves
  DNS and blocks loopback / link-local / private (RFC 1918) / CGNAT
  (100.64.0.0/10) / metadata (169.254.169.254) / multicast IPv4 + the IPv6
  equivalents. Wired into `deliverWebhook` and `resolveMtaSts`. Webhook URL
  schema also tightened to `http(s)` only.
- **CSRF same-origin guard.** Mutating routes wrapped by `withApiAuth` reject
  cross-origin or missing-origin requests (Sec-Fetch-Site / Origin check) before
  the auth gate runs. API-key (`x-api-key` / `Authorization: Bearer`) callers
  are exempt — CSRF only matters for cookie-bearing sessions.
- **Server actions** honor `VEXA_ALLOWED_ORIGINS` via
  `experimental.serverActions.allowedOrigins` for deployments behind a reverse
  proxy with a different public hostname.
- **DMARC parser hardened against XXE / zip-bomb / zip-slip.** `gunzipSync` now
  caps decompressed output at `MAX_UNCOMPRESSED_SIZE` (100 MB); `XMLParser` runs
  with `processEntities: false` and `parseDmarcXml` rejects any input containing
  `<!DOCTYPE` or `<!ENTITY` before parsing; `processZipEntry` rejects entries
  with parent traversal, absolute paths, control characters, or normalized names
  that differ from the raw name.
- **Scrypt cost upgraded** to `N=131072, r=8, p=1` (maxmem 256 MB). New hashes
  use a self-describing `scrypt$N$r$p$salt$hex` format; legacy `salt:hash`
  records continue to verify with their historical `N=16384` so existing logins
  do not break.
- **`.mcp.json` now gitignored** to prevent accidental commit of MCP server
  tokens. Ships `.mcp.example.json` as a neutral placeholder.
- **Timing-safe API key comparison.** `requireAdminAuth` now hashes both the
  presented token and the configured `SECRET_KEY` with SHA-256 and compares the
  digests via `crypto.timingSafeEqual`, eliminating the byte-by-byte timing leak
  in the previous strict `!==` comparison.
- **`SECRET_KEY` placeholder rejected.** Admin API auth returns
  `503 SECRET_KEY_NOT_CONFIGURED` when the configured value is `CHANGE_ME` or
  shorter than 32 characters, regardless of what the caller sends.
- **Admin GET endpoints gated.** New `requireAdminAccess` accepts either a valid
  admin session cookie or a valid admin API key, and protects the GET sides of
  `apply-update`, `update-check`, the new `metrics` endpoint, and the webhooks
  API. Prevents recon of current version, target version, and update log.
- **Login rate-limit.** `actions/login.ts` enforces 5 failed attempts per IP per
  60s window (re-uses the existing `utils/rateLimit` store).
- **HTTP security headers.** `next.config.ts` now emits
  `Content-Security-Policy`, `X-Frame-Options: DENY`,
  `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`
  (camera/microphone/geolocation/payment denied), and disables `X-Powered-By`.
- **Audit log for self-update.** Every `POST /api/v1/admin/apply-update` now
  appends a JSON line to `data/self-update.audit.log` with the invoker, source
  IP, target ref, and User-Agent.
- **Webhook payload signing.** Outbound webhooks attach an HMAC-SHA256 signature
  in the `X-Vexa-Signature` header when the endpoint has a configured `secret`.

## [0.1.0] - 2026-04-26

Recorded as the baseline of the codebase; no `v0.1.0` tag was ever pushed.

### Added

- Initial public open-source release of Vexa Mail Insight.
- IMAP ingestion of DMARC aggregate reports (RUA) with `.zip` and `.gz` support.
- Idempotent processing keyed on `report_id`.
- Three-layer data model: `RawReport`, `NormalizedEvent`, optional
  `AggregatedMetric`.
- Drizzle ORM with SQLite default; PostgreSQL/MySQL via `DATABASE_URL`.
- Dashboard with KPI cards, authentication trends, SPF/DKIM breakdown,
  disposition metrics, top sending IPs, and ingestion health.
- Domains and Reports drill-down views.
- Settings UI for project name, API key, IMAP accounts, and ingestion tuning.
- First-run web installer at `/install` with superadmin creation.
- CLI recovery script (`scripts/recovery.ts`) for password reset and admin
  creation.
- In-process scheduler (node-cron) plus external trigger via
  `POST /api/v1/admin/trigger-poll`.
- Docker and `docker-compose` support.

### Security

- Apache 2.0 license with explicit patent grant.
- `/api/v1/admin/*` protected by `SECRET_KEY` (HTTP header `X-API-Key` or
  `Authorization: Bearer`).
- `/install` permanently locked after the first user exists.

[Unreleased]: https://github.com/VexaMail/vexa-insight/compare/v0.6.0...HEAD
[0.6.0]: https://github.com/VexaMail/vexa-insight/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/VexaMail/vexa-insight/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/VexaMail/vexa-insight/compare/v0.3.3...v0.4.0
[0.3.3]: https://github.com/VexaMail/vexa-insight/releases/tag/v0.3.3
[0.3.2]: https://github.com/VexaMail/vexa-insight/releases/tag/v0.3.2
[0.3.1]: https://github.com/VexaMail/vexa-insight/releases/tag/v0.3.1
[0.3.0]: https://github.com/VexaMail/vexa-insight/releases/tag/v0.3.0
[0.2.2]: https://github.com/VexaMail/vexa-insight/releases/tag/v0.2.2
[0.2.1]: https://github.com/VexaMail/vexa-insight/releases/tag/v0.2.1
[0.2.0]: https://github.com/VexaMail/vexa-insight/releases/tag/v0.2.0
