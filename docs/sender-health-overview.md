# Sender health overview - design

Status: design, not implemented. Written 2026-11-12 for the TODO item "P2 -
Sender health overview combining evidence".

## Goal

One place on a sending source's page that answers "what do we actually know
about this sender right now, and how sure are we?" It brings together evidence
Vexa already collects, keeps each kind of evidence in its own lane with its own
timestamp and caveats, and never folds them into a single deliverability grade.

A combined score is out of scope on purpose. Authentication, reputation and
transport answer different questions, come from different observers, arrive at
different times and fail in different ways. A sender can pass DMARC everywhere
and still be junked by Outlook.com, or have a clean SNDS record while forging
nobody's domain. Averaging those hides the one fact the operator needs.

## The subject: one sending address

A "sender" here is one IP address, the unit every existing table keys on
(`ip_addresses`, `source_reviews`, `snds_ip_data`, `ip_hostname_enrichments`,
DMARC rows). The overview lives on the existing source page `/ips/[ip]`, on its
`overview` tab.

The service name from `classifySender` (hostname, else DKIM domain, matched
against `SENDER_CATALOG`) is shown as a label with what it matched on. It does
not group addresses: grouping several IPs under one provider would mix
reputation evidence that receivers keep per address. A provider-level rollup is
a possible later view, not part of this design.

## Evidence lanes

Each lane lists observations. Nothing moves between lanes, and no lane's state
is derived from another lane.

### 1. Authentication - what receivers reported about our domains' mail

Observer: receivers sending DMARC aggregate reports. Scope: only mail that
claimed one of the monitored domains in From.

| Observation                                     | Existing source                                       |
| ----------------------------------------------- | ----------------------------------------------------- |
| Messages, DMARC/SPF/DKIM aligned pass rates     | `getIpDetailPageData` (date range)                    |
| Cause: dmarc-pass, forwarding, spf-unaligned... | `classifySourceCause`                                 |
| Per-domain split and operator verdict           | `getIpSources`, `listSourceReviews`                   |
| Failure samples                                 | forensic reports by source IP                         |
| Record changes that may explain a shift         | `listDnsHistory` for the domains this source sent for |

Timestamps: the report period (`begin`/`end`) of the newest report that included
this IP, and the ingest time. Uncertainty to show:

- Reports cover yesterday at best; most receivers report 24-48 h late.
- Message counts and the number of distinct reporting organizations. A rate from
  fewer than `minMessages` (the alert-rule floor, 100 by default) or from a
  single reporter is labelled "small sample".
- Aggregate reports say nothing about mail that did not claim a monitored
  domain, nor about inbox placement.

A DNS change of SPF or `dkim:<selector>` for a domain the source sends for is
listed in this lane as context, with its `observedAt`, because it is the usual
explanation for a sudden change in pass rate. It is not shown as a finding by
itself.

### 2. Reputation - what a mailbox provider thinks of the address

Observer: a mailbox provider's own filtering. Scope: that provider only.

| Observation                                     | Existing source                         |
| ----------------------------------------------- | --------------------------------------- |
| Outlook.com filter result, complaint rate, trap | `snds_ip_data` via `listSndsLatestByIp` |
| Outlook.com block/junk status for the range     | `snds_ip_status`                        |
| Public blocklists (DNSBL)                       | not implemented - "Not checked"         |

Timestamps: `reportDate` and `fetchedAt` for SNDS data; `fetchedAt` for status.
Uncertainty to show:

- SNDS covers Outlook.com only, and only addresses registered to the connected
  account. No SNDS row means "not covered" or "no Outlook.com traffic that day",
  never "good reputation".
- `snds_ip_data` alone cannot tell a quiet address from a failed sync: rows can
  be missing because a day failed to download, and old rows survive a failed
  refresh. The lane must also read the connection row (`lastSyncAt`,
  `lastSyncStatus`, `lastSyncError`), and `lastSyncError` even when the status
  is `ok`, because a partial failure is recorded that way. After a failed or
  partial sync the last observation stays visible with its own date, marked
  stale, and a missing day reads "unavailable", never "no data".
- SNDS data lags one to two days; a gap after the last `reportDate` is normal.
- If SNDS is not connected, the lane says so and links to Settings.
- Blocklists stay "Not checked" until the P1 blocklist item defines a licensed
  provider. A failed lookup must render as "unavailable", never as "listed" or
  "not listed".

### 3. Transport and identity - how the address presents itself on the network

Observer: Vexa's own DNS queries.

| Observation                          | Existing source                                    |
| ------------------------------------ | -------------------------------------------------- |
| PTR hostname and lookup status       | `ip_hostname_enrichments` (`lastSuccessAt`, error) |
| Forward-confirmed reverse DNS        | `checkForwardConfirmedRdns` (live, not stored yet) |
| Announcing ASN and organization      | `lookupAsn` (live, not stored)                     |
| SMTP banner / STARTTLS / certificate | not applicable to a sending IP today - see below   |

Timestamps: `lastLookupAt` and `lastSuccessAt` for the stored hostname; "checked
just now" for live lookups. Uncertainty to show:

- A PTR lookup error or timeout is "unavailable", not "no PTR".
- FCrDNS and ASN are live answers from the current resolver; until the PTR TODO
  item stores them, there is no history and no "changed since" marker.
- The SMTP/STARTTLS probe item targets receiving MX hosts. A sending IP may not
  accept connections at all, so the lane shows nothing for it rather than a
  failure.

## Observation contract

Every row in every lane uses the same shape, so the UI can render state,
freshness and caveat uniformly and a missing check is never mistaken for a clean
one:

```ts
type SenderObservation = {
  lane: 'authentication' | 'reputation' | 'transport'
  key: string // e.g. 'dmarc_pass_rate', 'snds_filter', 'fcrdns'
  state:
    | 'observed' // we have a value
    | 'no_data' // the observer had nothing to report for the period
    | 'unavailable' // the lookup or sync failed
    | 'not_configured' // e.g. SNDS not connected
    | 'not_checked' // the capability does not exist yet (DNSBL)
  value: string | number | null
  tone: 'ok' | 'attention' | 'neutral' // only for 'observed'
  observedAt: number | null // when the observer saw it (report period end, reportDate, lookup time)
  fetchedAt: number | null // when Vexa stored or queried it
  staleAfter: number | null // freshness horizon; past it the row shows "stale"
  sample: { messages: number; reporters: number } | null
  caveat: string | null // the one-line scope limit shown under the value
  source: string // human name of the observer, e.g. 'DMARC aggregate reports'
}
```

Each lane's header shows the count of `attention` rows and the newest
`observedAt`. There is no page-level verdict. The page header keeps the existing
operator review chips, which are the operator's judgment, not Vexa's.

Proposed freshness horizons: authentication 3 days after the last report period,
SNDS 3 days after the last `reportDate`, hostname enrichment its own
`nextLookupAt`. These reuse existing schedules rather than adding new ones.

## Timeline

The existing `timeline` tab gains entries from the other lanes, each tagged with
its lane: first seen, operator review set or cleared, DNS changes of the domains
it sends for, SNDS filter result changing colour, and (once stored) PTR or
FCrDNS changes. Entries are ordered by `observedAt`, not by when Vexa fetched
them.

Review entries need storage first: `source_reviews` keeps only the current
review (setting one overwrites the last, clearing one deletes it). Until a
history table exists the timeline shows the current review alone, with no set or
cleared events.

## Alerts

Existing alert rules are domain-scoped (`compliance_drop`, `compliance_below`),
plus the SNDS `snds.reputation_alert` webhook. The overview lists which enabled
rules cover the domains this source sends for, and whether SNDS alerts are
active. It does not add per-sender rules; that belongs to the alert-rules item
("new source over a volume").

## Implementation plan (next steps)

1. Types: `SenderObservation`, `SenderObservationState`, `SenderHealthLane`,
   `SenderHealthOverview` under `src/types/sender-health/`, one per file.
2. Pure mappers in `src/utils/sender-health/`, one per observation group
   (authentication from `IpSummaryData`, reputation from SNDS rows, transport
   from hostname enrichment and network context), each unit-tested for every
   `state`, including `unavailable` versus `no_data`.
3. Service `getSenderHealthOverview(ip, dateRange)` in
   `src/services/sender-health/`, composing the existing services in parallel
   and honouring `getAllowedDomainNames` like `getIpDetailExtras` does. No new
   table and no migration for this step.
4. UI: three lane panels on the `overview` tab, reusing `IpDetailSection` and
   `StatusPill`; move `SndsReputationCard` into the reputation lane.
5. Timeline merge (above) as a separate change.

## Not in scope

- A numeric or letter deliverability grade.
- Inbox-placement claims; only seed-mailbox tests can support those (P3 item).
- New outbound queries (blocklists, SMTP probes of sending IPs) - each needs its
  own provider-terms and safety review in its own TODO item.
