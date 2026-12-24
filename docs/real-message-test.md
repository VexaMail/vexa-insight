# Real-message authentication test

Design for the P1 backlog item: the user sends one message from their real
sending service to a per-test address, and Vexa Insight reports what the
receiving server observed. Status: the evidence reader is implemented
(`src/utils/message-test/readMessageAuthEvidence.ts`); the inbox, storage and UI
are not. The page Diagnostics > Message headers uses the same reader in the
browser, on headers the user pastes.

## What the test reports

Read from the header section of the received message only:

| Field                 | Source                                                                         |
| --------------------- | ------------------------------------------------------------------------------ |
| Source IP             | Connecting address of the topmost `Received` field the trusted receiver added. |
| Header From domain    | First `From` field, reduced to its domain; the count of `From` fields is kept. |
| SPF result and domain | Trusted `Authentication-Results`: `smtp.mailfrom`, else `smtp.helo`.           |
| DKIM signatures       | Every `DKIM-Signature`: `d=`, `s=`, `a=`, as the sender wrote them.            |
| DKIM results          | Trusted `Authentication-Results`: `header.d`, `header.s` and the verdict.      |
| Alignment             | SPF or DKIM pass for the From domain, a parent or a child of it.               |
| DMARC result          | Trusted `Authentication-Results`.                                              |
| Untrusted count       | `Authentication-Results` fields from any other host or below the trusted hop.  |

### Trust boundary

The `trustedReceiver` host name is both the receiver's authserv-id and the `by`
host of its `Received` field. Only fields from the top of the header section
down to the first `Received ... by <trustedReceiver>` line count as its
evidence; everything below arrived with the message and may be forged. When the
receiver added no such field, nothing is attributed to it. The MTA must also
strip incoming `Authentication-Results` carrying its own authserv-id (RFC 8601
section 5).

Alignment is computed without a public suffix list, so sibling subdomains of one
organisational domain (`a.example.com` and `b.example.com`) show as not aligned.
The receiver's DMARC verdict stays the authority for that case.

### No placement claim

The result is authentication evidence for one delivery to one receiver. It does
not predict inbox or spam placement at any other mailbox provider, and any
future summary score must say so in the UI and docs.

## Test address

- One address per test: `<local>+t-<token>@<test domain>` for the IMAP option,
  or `t-<token>@<test subdomain>` for a dedicated MX.
- `<token>` is 128 random bits, base32, generated server-side and stored hashed.
  It is not derived from the user, domain or time.
- A test expires 30 minutes after creation. The first message accepted for a
  token completes the test; later messages to it are rejected or discarded.

## Intake options

1. **Existing IMAP account with plus-addressing (recommended first).** The app
   already polls IMAP. A self-hosted user points the test at a mailbox they own,
   whose provider supports subaddressing, and configures the provider's
   authserv-id/`Received` host as the trusted receiver. No public inbox exists,
   so the abuse budget below only applies to the hosted case.
2. **Dedicated MX for a public landing inbox (later).** A receive-only MTA with
   SPF, DKIM and DMARC milters on a subdomain of the checker. It must reject
   unknown or expired tokens at `RCPT TO`, never generate bounces (no
   backscatter), never relay and never send replies.

## Retention and redaction

- Only the header section is read, capped at the forensic header limit
  (`FORENSIC_HEADER_SECTION_MAX_BYTES`). The body is never parsed or stored.
- Stored: the `MessageAuthEvidence` fields above, the test creation and arrival
  timestamps. Addresses are reduced to domains; subject, recipients and the raw
  message are not stored.
- The raw message is deleted from the intake mailbox once evidence is extracted,
  or when the test expires. Whether that is a delete or a move to Trash follows
  the open owner decision for ingested DMARC mail.
- Evidence rows expire after 30 days unless the user saves them.

## Consent

- App: creating a test requires a signed-in user and shows that the message
  headers will be read and the evidence kept for 30 days.
- Public landing (later): an explicit checkbox stating the same, and that the
  address accepts one message for 30 minutes.

## Limits and abuse budgets

Proposed defaults, to be confirmed by the owner before the public inbox is
built.

| Limit                    | App (self-hosted) | Public inbox (later) |
| ------------------------ | ----------------- | -------------------- |
| Message size accepted    | 1 MiB             | 256 KiB at SMTP      |
| Messages per test        | 1                 | 1                    |
| Active tests per user/IP | 5                 | 1                    |
| Tests created per hour   | 30 per user       | 5 per IP, 500 global |
| Test lifetime            | 30 minutes        | 15 minutes           |

The public inbox stays disabled until these limits, the SMTP-time rejection and
a kill switch exist.

## Remaining work

1. Storage for tests and evidence (new migration) with hashed tokens and expiry.
2. IMAP intake: search for the per-test subaddress, read headers only, call
   `readMessageAuthEvidence`, delete or trash the message.
3. App UI to create a test, show the address and countdown, and render the
   evidence with the trust boundary explained.
