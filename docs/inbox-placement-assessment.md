# Inbox-placement testing: seed accounts, permissions, cost and retention

Assessment for the P3 backlog item "Inbox-placement testing across providers",
written 2026-11-12. Nothing here is implemented. No account was created, no
message was sent and no paid service was used. Provider facts come from the
official pages linked below, read on that date; they change, so re-read them
before building.

## What a placement result can claim

A placement test sends one message to a small set of seed mailboxes and records
which folder each copy reached. The result is true only for those mailboxes,
that message and that moment. It is not a prediction for real recipients, whose
engagement history, contacts and filters differ. Every result screen must say
so, and must keep these observations separate:

1. SMTP acceptance (already the subject of the controlled send/receive item).
2. Arrival within a timeout, and the latency.
3. The folder the copy is found in: inbox, junk, another folder, or not found.
4. The receiver's own `Authentication-Results` on the arrived copy (shared with
   the real-message authentication test).

"Not found" after the timeout is its own state. It is not "spam", because the
message may have been delayed, rejected after acceptance or filtered silently.

## Seed accounts

Seeds must be mailboxes the operator owns and controls, created by hand, one per
provider. Two rules follow from the providers' terms:

- Accounts are created manually. Google lists "creating or using multiple
  accounts" to circumvent its policies as prohibited circumvention, and forbids
  automating the Gmail interface ([Gmail program policies][gmail-policy]).
  Reading a mailbox the operator owns over IMAP is ordinary client access, not
  interface automation; mass-creating seed accounts is not.
- A seed account is never used for anything else, so its own history does not
  bias results, and no third party's mail is ever read.

Mailboxes on the operator's own hosting (custom domains on their own mail
server) test only that server's filter. They are useful as a control seed but do
not measure placement at a public provider.

### Access by provider

The app's IMAP client authenticates with a username and password only
(`src/services/imap/createClient.ts`). That decides which providers work without
new code:

| Provider         | Access for a third-party client                                                                                                                                                                                                                                                        | Works with today's IMAP client                             |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Gmail (personal) | IMAP is always on since January 2025. Google prefers "Sign in with Google"; an app password is possible with 2-Step Verification but "not recommended". Up to 15 simultaneous clients ([IMAP][gmail-imap], [app passwords][gmail-app-pw]). Changing the account password revokes them. | Yes, with an app password. Fragile if Google withdraws it. |
| Outlook.com      | Basic authentication for Microsoft personal accounts was announced to end on 2024-09-16 ([Microsoft][ms-basic]). Third-party reports conflict on whether app passwords still work; recent client guidance uses OAuth2.                                                                 | No. Needs OAuth2 (XOAUTH2) and an app registration.        |
| Yahoo Mail       | App passwords for non-Yahoo apps; they stay active after a password change until deleted ([Yahoo][yahoo-app-pw]).                                                                                                                                                                      | Yes, with an app password.                                 |
| iCloud Mail      | App-specific passwords, which require two-factor authentication; up to 25 active; a password change revokes all of them ([Apple][apple-app-pw]).                                                                                                                                       | Yes, with an app-specific password.                        |
| Own hosting seed | Whatever the operator's server allows.                                                                                                                                                                                                                                                 | Yes. Control seed only.                                    |

Outlook.com is the largest gap. Supporting it means an OAuth2 flow, a registered
application whose secret is environment-only like the SNDS one
([ADR 0010](adr/0010-secret-key-is-environment-only.md)), refresh-token storage
encrypted like IMAP credentials
([ADR 0002](adr/0002-encrypted-imap-credentials-at-rest.md)), and `ImapFlow`'s
`accessToken` auth option. That is a separate piece of work and should not block
the password-based providers.

### Detecting the folder

Search each seed for the test's unique identifier (a `Message-ID` or a token in
the subject), then read the folder it was found in. Classify folders by the IMAP
special-use attribute (`\Junk`, RFC 6154), which `ImapFolderInfo.specialUse`
already carries, rather than by localized folder names. Two limits must be
shown, not hidden:

- Gmail's Primary/Promotions tabs and Outlook's Focused/Other split are not IMAP
  folders. A copy in Promotions appears as inbox over plain IMAP. Report "inbox
  (tab not observed)" unless a provider-specific extension is implemented and
  verified.
- Provider rules and the account's own filters can move a message after arrival.
  Record the time of the observation.

## Operating cost

Self-hosted with owned seeds, the cost is time, not money:

- Four or five free consumer accounts, each with 2FA and an app password, and a
  person to keep them alive (providers close or lock inactive accounts, and a
  password change revokes app passwords at Google and Apple).
- One IMAP session per seed per test, bounded by a short search window, well
  under Gmail's 15-client limit.
- Sending uses the operator's own sending service, so volume is whatever the
  operator chooses. Tests should be rate-limited per seed; a seed that receives
  a burst of near-identical mail from one sender trains its own filter and skews
  later results.

Commercial seed networks are the alternative. GlockApps lists a free tier with 2
spam-test credits and paid plans from $59 to $129 per month on annual billing
([pricing][glockapps]). They cover far more mailboxes than an operator can
maintain, but sending a customer's message to a vendor is a third-party data
flow the README's egress table would have to disclose, and it is a paid
dependency. This assessment recommends owned seeds for the self-hosted app and
treats vendor integration as out of scope.

## Retention

A placement test stores copies of a real outgoing message. Keep only what the
result needs:

- Persist per seed: provider label, folder classification, observed folder path,
  arrival timestamp, latency and the receiver's `Authentication-Results`. Do not
  persist the message body.
- Delete the test copy from each seed after observation, so the seed stays a
  clean mailbox and holds no customer content. This needs the operator's choice
  between delete and trash, the same open decision as for ingested DMARC mail.
- Expire test results with a retention window enforced by the existing scheduled
  prune (`src/services/retention/pruneTables.ts`), not by hand.
- Seed credentials are stored like IMAP credentials, encrypted at rest, and are
  never shown back after entry.

## Recommended first build

1. Owner designates seed mailboxes: Gmail, Yahoo and iCloud with app passwords,
   plus one own-hosting control seed. Outlook.com waits for OAuth2 support.
2. Reuse IMAP account storage for seeds, marked with a seed role so ingest never
   polls them for DMARC reports.
3. Build on the controlled send/receive item (P1): one test identifier, one send
   by the operator, poll seeds until a timeout, record the four observations
   above per seed, delete the copies, and show the result with its limits.

Public execution stays unavailable, as for the controlled send/receive checks:
seeds must never receive mail from arbitrary visitors.

[gmail-policy]: https://support.google.com/mail/answer/16734397
[gmail-imap]: https://support.google.com/mail/answer/7126229
[gmail-app-pw]: https://support.google.com/mail/answer/185833
[ms-basic]:
  https://support.microsoft.com/en-us/office/modern-authentication-methods-now-needed-to-continue-syncing-outlook-email-in-non-microsoft-email-apps-c5d65390-9676-4763-b41f-d7986499a90d
[yahoo-app-pw]: https://help.yahoo.com/kb/SLN15241.html
[apple-app-pw]: https://support.apple.com/en-us/102654
[glockapps]: https://www.glockapps.com/pricing/
