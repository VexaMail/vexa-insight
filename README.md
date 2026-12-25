<div align="center">

# Vexa Insight

### Open-source email observability on your own infrastructure.

Investigate who sends email using your domains, review authentication failures
and track changes across sending sources. Vexa Insight combines DMARC report
analysis, DNS diagnostics, source review and alerts in one self-hosted app.
Start with a [free DMARC & SPF check](https://insight.vexamail.com/), then use
report evidence to understand your actual mail traffic.

[![CI](https://img.shields.io/github/actions/workflow/status/VexaMail/vexa-insight/ci.yml?branch=main&label=CI)](https://github.com/VexaMail/vexa-insight/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/VexaMail/vexa-insight?include_prereleases&sort=semver)](https://github.com/VexaMail/vexa-insight/releases)
[![Docker Pulls](https://img.shields.io/badge/ghcr.io-vexamail%2Fvexa--insight-2496ED?logo=docker)](https://github.com/VexaMail/vexa-insight/pkgs/container/vexa-insight)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://www.apache.org/licenses/LICENSE-2.0)
[![Stars](https://img.shields.io/github/stars/VexaMail/vexa-insight?style=social)](https://github.com/VexaMail/vexa-insight/stargazers)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

</div>

<p align="center">
  <img src="docs/screenshots/dashboard-overview.png" alt="Vexa Insight overview with action-required issues, authentication totals and change tracking, using synthetic demonstration data" width="100%" />
</p>

Screenshots show the current interface with synthetic demonstration domains, IPs
and reports.

**Vexa Insight** turns raw DMARC aggregate reports (RUA XML, zipped or gzipped)
into answers: which servers send mail using your domains, whether their SPF and
DKIM results align with DMARC, which of them you do not recognise, and whether
it is safe to tighten your policy. It polls the mailbox your `rua=` address
points at over IMAP, or takes files you upload, and keeps everything in SQLite
on your own server. The self-hosted app does not upload reports to the public
checker. Its outbound integrations are listed under
[What still leaves your server](#what-still-leaves-your-server).

<p align="center">
  <a href="docs/screenshots/domains.png"><img src="docs/screenshots/domains.png" alt="Domains workspace with report coverage and authentication results, using synthetic data" width="32%" /></a>
  <a href="docs/screenshots/ips.png"><img src="docs/screenshots/ips.png" alt="Sending sources workspace with classifications and authentication evidence, using synthetic data" width="32%" /></a>
  <a href="docs/screenshots/diagnostics.png"><img src="docs/screenshots/diagnostics.png" alt="Diagnostics workspace for reviewing domain configuration and findings, using synthetic data" width="32%" /></a>
</p>

---

## Free DMARC & SPF checker

[Check your domain at insight.vexamail.com](https://insight.vexamail.com/). The
public tool checks SPF include/redirect dependencies, discovers direct or
inherited DMARC policies, reads MX records and accepts an optional DKIM
selector. It needs no account or mailbox access. Reports use shareable domain
URLs and explain the SPF/DMARC configuration score, uncertainty and next steps.

The public checker does not send mail, monitor blocklists, verify message
signatures or measure inbox placement. A published DNS record and a successfully
authenticated message are different evidence. The self-hosted app adds
historical reports and sending-source investigations. See
[public checker behavior and deployment](docs/public-website.md).

## Quick start

```bash
docker run -d --name vexa \
  -p 127.0.0.1:3000:3000 \
  -v vexa-data:/app/data \
  -e SECRET_KEY=$(openssl rand -hex 32) \
  ghcr.io/vexamail/vexa-insight:latest

# Grab the one-time install token from the container logs:
docker logs vexa 2>&1 | grep -A1 'install token'
```

Then open <http://127.0.0.1:3000>, paste the install token into the web
installer, create the administrator, and connect your DMARC mailbox under
**Settings**.

**No DMARC mailbox yet?** Bring up a throwaway container and fill it with
synthetic data — no mailbox, no credentials, no real domains:

```bash
docker exec -e VEXA_FORCE_SEED_DEMO=1 vexa node dist/seed-demo.cjs
```

Still worth using on an instance you intend to throw away. The seeder marks its
own rows and `--force` deletes only those, but the synthetic reports otherwise
sit in the same tables as real ones and skew every total on the dashboard.

### Start receiving reports

DMARC reports only arrive once your domain asks for them. Publish (or edit) the
`_dmarc` TXT record so its `rua=` tag points at a mailbox Vexa Insight can read
over IMAP:

```dns
_dmarc.example.com.  TXT  "v=DMARC1; p=none; rua=mailto:dmarc-reports@example.com"
```

`p=none` only monitors, so nothing you send is affected while you look at the
data. Receivers usually send one report per domain per day, so expect the first
ones within 24 to 48 hours. If the report mailbox is on a different domain from
the one being reported on, that domain must also publish an
[external destination record](https://www.rfc-editor.org/rfc/rfc7489#section-7.1)
(`example.com._report._dmarc.reports.example.net TXT "v=DMARC1"`). Already have
a pile of report files? Drop them on the **Upload** page (`.xml`, `.gz`,
`.zip`), one report per file.

**Exposing beyond localhost?** Finish the installation first: the one-time token
is what guards the installer. Then put a reverse proxy with TLS in front of the
loopback port — see [`docs/DEPLOY-BEHIND-PROXY.md`](docs/DEPLOY-BEHIND-PROXY.md)
and the env-var table below.

Prefer Compose? [`docker-compose.yml`](docker-compose.yml) bundles persistence,
the loopback bind, and an opt-in Watchtower auto-update layer.

---

## Project status

Vexa Insight is maintained as a self-hosted application with a public DNS
checker. The app supports aggregate DMARC reports, failure reports (RUF), SMTP
TLS reports (TLS-RPT), DNS diagnostics, source review, alert rules, local
accounts and OIDC sign-in. It is used on the maintainer's hosting
infrastructure; broader deployment feedback is welcome.

Blocklist monitoring, a real-message test inbox, controlled end-to-end delivery
tests and inbox-placement testing are planned. They are not part of the public
checker or the shipped app. The scoped backlog is in [`.tadu/`](.tadu/), one
file per task.

The full write-up, including what it cost to build and one release that shipped
a signature nobody could verify, is at
<https://cristiandeluxe.dev/work/vexa-insight/>.

---

## Why self-host?

The dashboard, report database and access controls run on infrastructure you
operate. You manage backups, retention, updates and access to the reports.
SQLite and the application UI ship together, so an Elasticsearch or Grafana
installation is not required.

The Apache 2.0 source is available for inspection and modification. Self-hosting
still requires infrastructure and operational work, and optional network
integrations have their own requirements.

### What still leaves your server

Self-hosted does not mean airgapped. Reports, the database and the dashboard
never leave the host, but these features reach the network, and every one of
them is either opt-in or can be turned off:

| Feature                   | Destination                                                      | Default              | What is sent                                                                                                                                                                          |
| ------------------------- | ---------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| IMAP ingestion            | Your mailbox provider                                            | On once configured   | IMAP credentials and fetch commands                                                                                                                                                   |
| DNS diagnostics           | Your host's resolver                                             | On                   | Domain names you monitor                                                                                                                                                              |
| Reverse DNS on source IPs | Your host's resolver                                             | On                   | IPs that appear in your reports                                                                                                                                                       |
| Mail server test          | Port 25 of the MX servers of your domains                        | Off until you run it | An SMTP greeting and a TLS handshake; no sender, recipient or message                                                                                                                 |
| MTA-STS policy fetch      | `https://mta-sts.<your-domain>/`                                 | On                   | Nothing beyond the request itself                                                                                                                                                     |
| Update check              | `api.github.com`                                                 | On                   | Nothing beyond the request itself; `VEXA_UPDATE_CHECK_ENABLED=false` disables it                                                                                                      |
| AI analysis               | Anthropic, OpenAI, Google or OpenRouter, whichever you configure | Off                  | Aggregated DMARC findings and DNS records. For a report: the reporting organization, the related domains and up to 50,000 characters of its XML, with IP and email addresses redacted |
| GeoIP database update     | MaxMind                                                          | Off                  | Your MaxMind license key                                                                                                                                                              |
| Outbound webhooks         | The endpoints you add in Settings                                | Off                  | The event envelope                                                                                                                                                                    |

For a fully offline deployment, leave AI and GeoIP unconfigured, set
`VEXA_UPDATE_CHECK_ENABLED=false`, and point ingestion at a local mailbox.

### Compared with parsedmarc

[parsedmarc](https://github.com/domainaware/parsedmarc) is the established
open-source DMARC report parser, and a good choice if you already run
Elasticsearch, OpenSearch or Splunk: it parses reports and ships them there for
Kibana or Grafana dashboards, and it also parses failure (RUF) and SMTP TLS
(TLS-RPT) reports. Vexa Insight is the option for when you want the dashboard
without that stack: one container with its own UI, users and SQLite storage,
plus live DNS diagnostics of your SPF, DKIM, DMARC, MTA-STS and BIMI records. It
parses aggregate, failure (RUF) and TLS-RPT reports.

---

## Who is this for?

- **Security teams.** Detect phishing and spoofing campaigns abusing your domain
  — see the source IP, the reporting org, and the SPF/DKIM failure pattern.
- **Email infrastructure / deliverability.** Trend authentication pass rates
  over time, spot misconfigured ESPs, validate alignment after DNS changes.
- **MSPs and agencies** (roadmap: multi-tenant). Operate one Vexa instance to
  monitor DMARC for multiple customer domains.
- **Compliance / GRC.** Demonstrate continuous monitoring of email
  authentication policy enforcement without sending logs to an external
  processor.

---

## Features

**Reports and ingestion**

- Pulls DMARC aggregate reports (RUA) from one or more IMAP mailboxes on a
  schedule, or from files you upload; `.xml`, `.zip` and `.gz`, with zip-bomb
  protection.
- Pulls SMTP TLS reports (TLS-RPT, RFC 8460) from the same mailboxes, gzip or
  plain JSON, or takes them over HTTPS at `POST /api/v1/tlsrpt` for a
  `rua=https://` record, and shows successful and failed inbound TLS sessions
  per reporter on each domain page, with failures grouped by cause and receiving
  MX. Behind ModSecurity with the OWASP CRS, rule 920420 refuses the
  `application/tlsrpt+json` and `+gzip` content types, so exclude it for that
  path.
- Pulls DMARC failure reports (RUF, RFC 6591 ARF), recognised by their MIME
  structure since they often keep the failed message's subject. Only identifiers
  are kept (source IP, header and envelope From domains, DKIM domain and
  selector, List-Id, Message-ID); no subject, body or full address is stored,
  and each domain is capped at 500 reports a day.
- Idempotent: each report is stored once, keyed on its receiver, `report_id`,
  domain and period, however often the mail is fetched.
- Keeps the original XML for audit next to the normalized rows the dashboard
  queries, with a built-in viewer.
- Moves processed mail to Trash or marks it read, if you want the mailbox kept
  clean.

**Dashboard and investigations**

- Overview with actionable issues, changes since the previous period and
  authentication trends.
- Sending-source classifications for authenticated, unaligned, forwarded,
  unknown and failing traffic, with per-domain review decisions.
- Domain timelines combining reports and DNS changes, and an SPF lookup/planning
  workspace.

- DMARC, SPF and DKIM pass rates and alignment over any date range, per domain
  and overall.
- Every sending source by IP, with reverse DNS hostname, country and the reports
  that listed it, so an unknown sender stands out.
- Sources named after the service behind them (Google Workspace, Microsoft 365,
  Amazon SES, SendGrid, Mailchimp, Brevo, Klaviyo and about fifty more) from
  their reverse DNS or DKIM signing domain, using a catalog in
  `src/constants/senders/senderCatalog.json` that takes one entry per service.
  Name your own servers by IP address or range in the settings
  (`/api/v1/admin/own-senders`), and every report shows that name.
- Enforcement readiness per domain: a simulation of what `p=quarantine` or
  `p=reject` would have stopped over the last 30 days, split into legitimate
  mail that would be lost, forwarded or mailing-list mail, and unknown senders,
  with a verdict (not enough data, fix these senders first, or ready) and the
  sources behind it.
- Policy dispositions (`none`, `quarantine`, `reject`) and volume by reporting
  organisation (Google, Microsoft, Yahoo and others).
- Ingestion health: last poll, per-run results and errors, and a health endpoint
  that flags a stalled scheduler. Report mail that cannot be read is listed and
  its attachments are kept, so a later version can still read them.
- Report coverage: the domains list shows when each domain last got a report and
  flags one that has been silent for more than three days, and a
  `reports.stopped` webhook fires the day it goes silent, so a broken `rua=`
  record or a lost mailbox rule does not go unnoticed. When a single regular
  receiver goes quiet for more than twice its usual gap while others keep
  reporting, `reports.reporter_stopped` names it.

**Domain diagnostics**

- Live DNS checks of SPF (lookup count, macros, the full include tree), DKIM key
  strength, the DMARC record, MTA-STS, TLS-RPT and BIMI, with a security score
  per domain.
- DNS change history: SPF, DMARC, MX, MTA-STS, TLS-RPT, BIMI and the DKIM
  selectors that answer are looked up daily, and every change is stored with its
  old and new value; a `dns.record_changed` webhook fires for each one.
- Optional AI analysis of those findings through Anthropic, OpenAI, Google or
  OpenRouter, with your own API key. Off by default.

**Reputation and alerts**

- Microsoft SNDS integration: daily IP reputation, complaint rates and trap hits
  for your sending IPs, next to the DMARC data. See
  [`docs/SNDS.md`](docs/SNDS.md).
- Outbound webhooks for unauthorized senders, authentication fail-rate spikes,
  failed ingestion, SNDS reputation alerts, DNS record changes and available
  updates, optionally HMAC-signed. A source marked legitimate or a forwarder for
  a domain is left out of the unauthorized-sender alert.
- Alert rules, checked daily: a domain's DMARC pass rate falling by a number of
  points against the previous window, or staying under a floor, fires
  `auth.fail_rate_spike`, and a new address sending mail as a domain fires
  `new_source.detected`; each rule sets its window, minimum volume and domain
  (`/api/v1/admin/alert-rules`). The last 100 firings of each rule are kept
  under History.
- Prometheus metrics at `/api/v1/metrics` and an OpenAPI 3.1 spec at
  `/api/v1/openapi.json`.

**Operations**

- First-run web installer, with a one-time token and permanent lockout after the
  first admin exists.
- Recovery CLI for password resets and admin creation without SMTP.
- Update check against GitHub releases, Watchtower auto-updates for Docker, or
  one-click "Apply update now" under systemd or PM2.
- Multi-arch image (`linux/amd64`, `linux/arm64`), signed Helm chart, Apache 2.0
  licence with an explicit patent grant.

---

## Architecture overview

**Application layers**

- **Next.js App Router:** UI (dashboard, domains, reports, settings, upload) and
  API routes under `/api/v1/`.
- **Background job runner:** in-Node scheduler (node-cron) for IMAP fetch and
  ingest; optional external trigger via `POST /api/v1/admin/trigger-poll` with
  API key.
- **DMARC ingestion pipeline:** fetch attachments from IMAP → parse XML
  (including from `.zip`/`.gz`) → normalize → persist with idempotency.
- **Database:** Drizzle ORM on SQLite (`better-sqlite3`).

**Data model**

- **RawReport:** original XML payload + metadata. Auditable, debuggable.
- **NormalizedEvent:** per-record structured data (domain, source IP, SPF/DKIM
  result + alignment, disposition, count, report window). Used for queries and
  dashboards.
- **EventRollupDaily:** stored daily summaries used by aggregate queries; raw
  events remain available for detailed investigations.

---

## Tech stack

Next.js 16 · React 19 · TypeScript · Drizzle ORM · SQLite (default) · Tailwind
CSS 4 · Zod · node-cron · Docker. Tests with Vitest. CI with GitHub Actions.
Multi-arch image (`linux/amd64`, `linux/arm64`) published to GHCR on every
release.

---

## Installation Guide

**Requirements:** Node.js 22+, pnpm (recommended) for source installs. Docker
24+ for the image flow.

### Source install (SQLite default, no .env required)

```bash
git clone https://github.com/VexaMail/vexa-insight.git
cd vexa-insight
pnpm install
pnpm run seed:demo      # optional — populate sample data for first impression
pnpm dev                # open http://localhost:3000
```

The first time you load the app it redirects to `/install` for superadmin
creation. Once a user exists, the installer locks itself permanently.

### Docker install

```bash
docker compose up -d              # pulls the image + persists data + healthcheck
# or, fully hands-off auto-update:
docker compose -f docker-compose.yml -f docker-compose.watchtower.yml up -d
```

### Kubernetes (Helm)

The chart is published to GitHub Container Registry as an OCI artifact on every
release, signed with cosign, and its `appVersion` is checked against
`package.json` in CI so a default install cannot pull a tag that was never
published.

```bash
helm install vexa-insight oci://ghcr.io/vexamail/charts/vexa-insight \
  --version 0.6.0
```

Verify the signature before installing:

```bash
cosign verify ghcr.io/vexamail/charts/vexa-insight:0.6.0 \
  --certificate-identity-regexp '^https://github.com/VexaMail/vexa-insight/' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

The chart source is in [`deploy/helm/vexa-insight`](deploy/helm/vexa-insight);
`values.yaml` documents the ingress, persistence and resource settings.

### Environment variables

| Variable                     | Required     | Description                                                                                                                                                                                                                                          |
| ---------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`               | No           | SQLite file path, default `file:./data/vexa.db`.                                                                                                                                                                                                     |
| `SECRET_KEY`                 | **Required** | Min 32 characters. Encrypts stored mailbox credentials, and the admin API token is derived from it. Read from the environment only; the installer refuses to run without it. Keep it: losing it loses the stored credentials.                        |
| `INGESTION_INTERVAL_MINUTES` | No           | Scheduler interval (default `60`). Seeded into settings on first boot only; afterwards the stored value wins, so change it in Settings.                                                                                                              |
| `INGESTION_DAYS_BACK`        | No           | Days of mailbox history each run fetches (default `30`, minimum `1`). Seeded like `INGESTION_INTERVAL_MINUTES`. A full-mailbox pass is a one-off action from the ingest page.                                                                        |
| `ENVIRONMENT`                | No           | Environment label, `development` / `staging` / `production`. Seeded like `INGESTION_INTERVAL_MINUTES`.                                                                                                                                               |
| `VEXA_IMAP_ALLOW_CLEARTEXT`  | No           | Default `false`. Mailboxes on a port other than 993 must offer STARTTLS. Set to `true` only for a server without TLS on a trusted network.                                                                                                           |
| `VEXA_IMAP_DEBUG`            | No           | Default `false`. Set to `true` to log the IMAP protocol trace (contains subjects and addresses).                                                                                                                                                     |
| `VEXA_UPDATE_CHECK_ENABLED`  | No           | Default `true`. Set to `false`/`0`/`off` for airgapped deploys.                                                                                                                                                                                      |
| `VEXA_UPDATE_REPO`           | No           | Override upstream repo (`owner/repo`) when running a fork.                                                                                                                                                                                           |
| `VEXA_ALLOW_REMOTE_INSTALL`  | No           | Default `0`. Set to `1` to install on a server whose `HOSTNAME` is one specific non-loopback address. Not needed in the official image. The install token guards the installer.                                                                      |
| `VEXA_ALLOWED_ORIGINS`       | No           | Comma-separated origins (e.g. `https://dmarc.example.com`) allowed to invoke Next.js Server Actions. Required when the public hostname differs from the upstream origin.                                                                             |
| `VEXA_TRUSTED_PROXY_HOPS`    | No           | Default `1`. How many reverse proxies in front of the app append to `X-Forwarded-For`; the client address for rate limits and audit logs is read that many entries from the right. See [`docs/DEPLOY-BEHIND-PROXY.md`](docs/DEPLOY-BEHIND-PROXY.md). |

---

## Installation & Recovery

### First-time install (Bootstrap)

When you start with an empty database, you are redirected to `/install`. You
must provide an admin email and password. Once at least one user exists,
`/install` is permanently locked.

### Password recovery

OSS deployments may not have SMTP configured, so recovery is performed via CLI
on the server. Run it from the install directory, where `DATABASE_URL` points at
the database you want to repair:

In a container the same CLI is bundled at `dist/recovery.cjs`, so use
`docker exec -it vexa node dist/recovery.cjs <command>` in place of the
`npx tsx scripts/recovery.ts` prefix below.

```bash
# create new admin
npx tsx scripts/recovery.ts create-admin newadmin@example.com MySecurePassword123!

# reset existing password
npx tsx scripts/recovery.ts reset-password existingadmin@example.com NewPwd456!

# promote user to admin
npx tsx scripts/recovery.ts promote-user someuser@example.com

# remove two-factor authentication from an account that lost its phone and codes
npx tsx scripts/recovery.ts disable-2fa someuser@example.com

# write a consistent copy of the database beside it, also while the app runs
npx tsx scripts/recovery.ts backup

# hard reset (deletes all users; unlocks /install) — destructive
npx tsx scripts/recovery.ts hard-reset --confirm
```

### Seed demo data (optional)

```bash
# source checkout
pnpm run seed:demo            # idempotent — skips if already seeded
pnpm run seed:demo --force    # wipe demo data and reseed

# container (demo instances only, see the warning below)
docker exec -e VEXA_FORCE_SEED_DEMO=1 vexa node dist/seed-demo.cjs
```

Refuses to run with `NODE_ENV=production` unless `VEXA_FORCE_SEED_DEMO=1` is
set, which is why the container form has to pass it.

> **Prefer an instance you can throw away.** `--force` deletes only rows the
> seeder wrote, which it marks at insert time, so it will not touch a real
> report. The synthetic ones still land in the same tables and count towards
> every total the dashboard shows.

---

## Background Jobs

**IMAP polling.** When IMAP settings are configured (via env or Settings UI),
the in-Node scheduler fetches new DMARC reports. A run starts when
`INGESTION_INTERVAL_MINUTES` (default 60) have passed since the last one
started, manual runs included. Mailboxes and intervals saved in Settings apply
within a minute, without a restart.

**Triggering ingestion**

- _Internal:_ the scheduler runs automatically.
- _External cron / script:_
  ```bash
  curl -X POST -H "X-API-Key: YOUR_API_KEY" https://your-host/api/v1/admin/trigger-poll
  ```
  Or `Authorization: Bearer YOUR_API_KEY`. The key is the 64-character token
  shown on the settings page, not `SECRET_KEY` itself: it is derived from
  `SECRET_KEY`, so it changes when you rotate the key and cannot be turned back
  into it. Do not expose admin endpoints publicly.
- _Manual:_ the Settings → Updates panel exposes UI controls for installs that
  have a supervisor.

---

## Updating

The dashboard checks GitHub once per day for new stable releases and shows an
"Update available" indicator. Three upgrade paths:

1. **Hands-off auto-update with Watchtower** (recommended for Docker):
   ```bash
   docker compose -f docker-compose.yml -f docker-compose.watchtower.yml up -d
   ```
2. **Manual Docker upgrade:** `docker compose pull && docker compose up -d`.
3. **Source upgrade:** `git pull && pnpm install && pnpm build && pnpm start`.
4. **WordPress-style "Apply update now"** when running under systemd or PM2 —
   backs up the SQLite database, pulls the new tag, builds, and lets the
   supervisor restart the process. Logged in `data/self-update.log`, audited in
   `data/self-update.audit.log`. Examples in
   [`deploy/vexa.service`](deploy/vexa.service) and
   [`deploy/ecosystem.config.cjs`](deploy/ecosystem.config.cjs).

The check itself is notification-only — Vexa never modifies your filesystem on
its own. Full details: [docs/UPDATING.md](docs/UPDATING.md).

Migrations run on boot, but existing installs must run a one-time rollup
backfill after upgrading to the release that introduced the `event_rollup_daily`
table (`pnpm run backfill:rollup` from source, or
`docker compose exec web node dist/backfill-rollup.cjs` in Docker) — until then
the dashboard totals lag your data. See
[One-time post-upgrade steps](docs/UPDATING.md#one-time-post-upgrade-steps).

---

## Roadmap

Vexa Insight can grow beyond DMARC into sender reputation, transport health and
real-message diagnostics. Planned work includes:

- Blocklist monitoring for configured mail-server IPs and observed sending
  sources, with history and alerts.
- A test inbox for real-message SPF, DKIM and DMARC evidence, followed by
  controlled send/receive checks.
- SMTP/TLS health, sender reverse-DNS validation and an evidence-based sender
  health overview.
- Public checker improvements: recursive SPF evaluation, parent-domain DMARC
  inheritance, known DKIM selectors and report comparisons.
- An email header analyzer and useful standalone tools, with inbox-placement
  testing treated as a separate future service.

Each item, its reference and first implementation step is tracked in
[`.tadu/`](.tadu/), one file per task. The
[competitive review](docs/checker-competitive-review.md) explains the observed
tool flows and search strategy. OIDC sign-in, domain-scoped permissions,
RUF/TLS-RPT ingestion, webhooks and metrics already exist; the roadmap
distinguishes these shipped features from future work.

---

## Integrations

The following endpoints are stable and meant for automation:

- `POST /api/v1/admin/trigger-poll` — kick off an ingestion run.
- `GET /api/v1/admin/update-check` / `POST /api/v1/admin/update-check` — read or
  refresh upstream release info.
- `GET /api/v1/admin/apply-update` / `POST /api/v1/admin/apply-update` — read or
  trigger the self-update flow (source installs with supervisor).
- `GET /api/v1/domains/{id}/sources` — a domain's source IPs with counts,
  hostname, country and named sender; `?format=csv` returns them as CSV.
- `GET /api/v1/sources`, `GET /api/v1/reports/export`,
  `GET /api/v1/domains/{id}/tls-reports` and
  `GET /api/v1/domains/{id}/failure-reports` — complete lists of sending
  sources, aggregate reports, TLS reports and DMARC failure reports, as JSON or
  with `?format=csv` as CSV. The first two take `days`, `from` and `to`; sources
  also take `cause`, and reports `org` and `domain`.
- `GET /api/v1/ips/{ip}/network` — live forward-confirmed reverse DNS and the
  announcing ASN of a source address, looked up over public DNS (the IP-to-ASN
  zones at `asn.cymru.com`) when asked; nothing is stored.
- `GET /api/v1/domains/{id}/dns/history` — stored changes of a domain's tracked
  DNS records, newest first; `POST /api/v1/domains/{id}/dns/check` looks them up
  now and stores what changed.
- `GET /api/v1/domains/{id}/timeline?days=` — daily messages and DMARC-aligned
  messages next to DNS changes, protocol checks that got better or worse, new
  sources, source verdicts and issue actions.
- `POST /api/v1/domains/{id}/dns/spf-plan` — counts the DNS lookups of a
  candidate SPF record (`{"record": "v=spf1 ..."}`) against the published one
  and the limit of ten, resolving its includes; nothing is stored.
- `POST /api/v1/domains/{id}/dns/spf-evaluation` — the SPF result a receiver
  would reach for one sender (`{"ip": "…", "sender": "…", "helo": "…"}`, the
  last two optional), with each term tried and the lookups it spent; nothing is
  stored.
- `POST /api/v1/domains/{id}/mail-servers/check` — connects to the domain's MX
  servers on port 25 and stores whether they answer, offer STARTTLS and hold a
  valid certificate. No message is sent.
- `POST /api/v1/reports/upload` — stores one DMARC aggregate or TLS report file,
  sent as the `file` part of a multipart form: a way in for scripts without a
  mailbox.
- `GET /api/v1/metrics` — Prometheus-format metrics over every domain; an
  account limited to some domains gets `403`.
- `GET /api/v1/health` — `200` if DB reachable, `503` otherwise (used by Docker
  `HEALTHCHECK`). The body's `ingest` field is `stale` when scheduled ingestion
  runs have stopped arriving, so an uptime monitor can alert on it.
- `GET /api/v1/openapi.json` — machine-readable spec of public endpoints.

Outbound webhooks are configured in Settings, for the events
`unauthorized_source.detected`, `auth.fail_rate_spike`, `new_source.detected`,
`ingest.failed`, `snds.reputation_alert`, `tls.failure_detected`,
`failure_report.received`, `reports.stopped`, `reports.reporter_stopped`,
`dns.record_changed` and `update.available`. Each endpoint receives a generic
JSON envelope (`event`, `timestamp`, `source`, `data`) by `POST`, optionally
signed with an HMAC-SHA256 `x-vexa-signature` header when the endpoint has a
secret. Each request has a 5s timeout; network errors, timeouts, HTTP 429 and
5xx are retried up to three times after 1, 4 and 16 seconds, while other 4xx
responses and URLs rejected by the SSRF guard are not. A 307 or 308 redirect is
followed; a 301, 302 or 303 is recorded as `REDIRECT_DROPS_BODY`, because
following it would drop the event, so enter the final URL. The event, status,
error and attempt count of the last 50 deliveries are stored per endpoint,
without the payload, and shown under History in Settings and by
`GET /api/v1/admin/webhooks/<id>/deliveries`. Slack and Microsoft Teams expect
their own payload shapes, so they need a small receiver or relay in front of
this envelope, and native adapters are Phase 2 on the roadmap.

---

## FAQ

**What is a DMARC aggregate report?** An XML file that a receiving mail server
(Gmail, Outlook, Yahoo and so on) sends to the address in your DMARC record's
`rua=` tag, usually once a day. It lists every IP that sent mail using your
domain in that period, how many messages, and whether each passed SPF, DKIM and
DMARC alignment. It provides receiver-reported evidence of mail sent using your
domain, including sources outside your infrastructure.

**Is it safe to move from `p=none` to `p=quarantine`?** When every legitimate
source you see here passes DMARC, through aligned SPF or aligned DKIM, and what
still fails is either unknown or a forwarder you accept losing. The Sending
Sources page is built to answer that question per domain.

**Why do mailing-list posts show up as failures?** Lists and forwarders often
rewrite the message, which breaks DKIM, and send it from their own servers,
which breaks SPF alignment. A report counts every delivered copy, so one post to
a large list can appear as thousands of failed messages. Those are not spoofing.

**Does it work without Docker?** Yes: see
[Source install](#source-install-sqlite-default-no-env-required). It needs
Node.js 22 or later.

---

## Contributing

Contributions welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, code
style, and PR workflow. In short: fork, run `pnpm run check` before submitting,
keep route handlers thin and logic in services, place types under
`src/types/<area>/`, follow existing patterns (one export per file, Drizzle
migrations for schema changes).

---

## Security

- Store IMAP credentials securely; never commit `.env`.
- Do not expose `/api/v1/admin/*` publicly. Protect with the admin API token and
  run behind authentication in production.
- The admin API token is derived from `SECRET_KEY` with HKDF-SHA256 under its
  own info label, so the token every automation client holds is not the key that
  decrypts the mailbox credentials, and nothing recovers one from the other.
- Admin API auth uses timing-safe comparison and refuses to authenticate when
  `SECRET_KEY` is unset or under 32 characters.
- Treat the token as an administrator credential. User management and the audit
  log require a signed-in admin session, but the admin configuration routes
  accept the token: settings (mailbox credentials included), AI, reputation and
  GeoIP settings, starting and aborting a poll, and applying an update. On
  routes checked by permission it grants report reads/writes, settings reads and
  AI invocation.
- Login is rate-limited (5 attempts / minute / IP).
- HTTP security headers (CSP, X-Frame-Options, HSTS, Referrer-Policy,
  Permissions-Policy) enabled by default.
- SQLite is the only supported database. There is no PostgreSQL or MySQL driver
  in the application; production hardening means file permissions, backups and
  network controls around that database file.

### Where the encryption key lives

Stored IMAP passwords, the AI provider key and the MaxMind license key are
encrypted with a key derived from `SECRET_KEY`, and `SECRET_KEY` comes from the
environment. Nothing writes it to disk inside the database, there is no settings
field for it, and there is no fallback that reads it back out of `vexa.db`. A
leaked database file is therefore not enough to recover a mailbox password.

The cost is the obvious one: lose the key and the stored credentials are gone
with it. Back it up wherever you keep the rest of your secrets. Rotate it with
the instance stopped:

```bash
NEW_KEY=$(openssl rand -hex 32); echo "$NEW_KEY"
docker compose stop web
docker compose run --rm web node dist/recovery.cjs rotate-key "$NEW_KEY"
# then set SECRET_KEY to the new value and start again
docker compose up -d web
```

For the container of the quick start, the middle step is
`docker run --rm --volumes-from vexa -e SECRET_KEY="$OLD_KEY" ghcr.io/vexamail/vexa-insight:latest node dist/recovery.cjs rotate-key "$NEW_KEY"`
after `docker stop vexa`; then remove the container and create it again with the
new key.

Releases up to and including 0.2.2 seeded the environment value into
`app_settings.secret_key`, so every instance installed before 0.3.0 kept the key
next to the ciphertext. Upgrading clears that column and runs `VACUUM`, which
rewrites the file so the freed bytes go with it. **Any backup taken before the
upgrade still holds the key, and no upgrade can reach a copy someone already
has: if your instance ran 0.2.2 or earlier, rotate.** If you had rotated the key
through the old settings page, set `SECRET_KEY` to that rotated value before
upgrading; the boot log says so if you do not. See
[ADR 0010](docs/adr/0010-secret-key-is-environment-only.md).

Report security issues privately as described in [SECURITY.md](SECURITY.md).

---

## License

Licensed under the
[Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0). Commercial
use permitted. No copyleft restrictions. Includes patent grant.

---

## Vision

Vexa Insight brings email authentication, sending-source investigations and
operational evidence into one self-hosted workspace. Future reputation and
delivery diagnostics should connect to that evidence while preserving their
different meanings and limitations.
