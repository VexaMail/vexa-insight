# Controlled delivery checks

Status: specification only. Nothing in the app sends or reads test mail yet. The
pure building blocks live in `src/utils/delivery-check/`, with tests in
`test/classifyDeliveryCheck.test.ts` and
`test/deliveryCheckIdentifiers.test.ts`.

A delivery check sends one message from a sender the operator controls to a
mailbox the operator controls, then reads that mailbox back to see whether and
where the message landed. It answers a narrow question about one path between
two owned endpoints. It doesn't measure reputation in general, and it doesn't
produce a deliverability score.

## The mailbox pair

A check runs against exactly one configured pair (`DeliveryCheckPair`):

| Field              | Meaning                                                     |
| ------------------ | ----------------------------------------------------------- |
| `senderAddress`    | The From and envelope sender, on a domain the operator owns |
| `receivingMailbox` | The owner-controlled mailbox the message goes to            |
| `ownerApprovedAt`  | When the owner approved this pair; `null` until approved    |
| `enabled`          | Switch to pause the pair without deleting it                |

Rules:

- Both addresses come from operator configuration only. No API route, form field
  or query parameter can supply a recipient. Visitors can never choose one.
- `isDeliveryCheckPairRunnable` fails closed. A pair runs only when it is
  enabled, has an approval date, and both addresses have a plain-hostname
  domain.
- The first pair is chosen by the owner. The repository holds no real addresses;
  tests use `example.com` and `example.net`.
- Public execution stays unavailable until ownership verification and rate
  limits exist.

## Message identifiers

Every run gets a run ID from `crypto.randomUUID()` (lowercase UUID). The run ID
travels in two places:

1. **Message-ID:** `<vexa-delivery-check.{runId}@{sender domain}>`, built by
   `buildDeliveryCheckMessageId`. It throws if the run ID is not a lowercase
   UUID or the sender domain is not a plain hostname, so a misconfigured value
   (CR/LF, brackets, spaces) can never add header content.
2. **`X-Vexa-Delivery-Check: {runId}`:** a fallback header for submission
   services that replace the Message-ID (Amazon SES is one). The receiver
   matches the Message-ID first and the header second. Either way it accepts
   only a value that matches the run-ID pattern.

`parseDeliveryCheckRunId` accepts only the exact Message-ID shape above (angle
brackets, a single `@`, the prefix, and a strict UUID). Anything else returns
`null`, so ordinary mail in the receiving mailbox is ignored.

A third party could forge the identifier only by knowing an unexpired run ID.
The receiver should still record the trusted receiver's Authentication-Results
for the arrived copy, never the sender-supplied headers. That way a forged
arrival can be spotted.

## Stages, timeouts and states

The stages run in order. Each budget is counted from the moment the previous
stage passed (`defaultDeliveryCheckTimeouts`):

| Stage           | Starts at          | Budget | Outcome states                                  |
| --------------- | ------------------ | ------ | ----------------------------------------------- |
| Connection      | run start          | 30 s   | `passed`, `failed`, `timedOut`, `pending`       |
| SMTP acceptance | connection         | 2 min  | `passed` (2xx), `deferred` (4xx), `failed`, ... |
| Arrival         | SMTP acceptance    | 15 min | `passed`, `timedOut`, `pending`                 |
| Placement       | arrival            | none   | `inbox`, `spam`, `otherFolder`, `unobservable`  |
| Latency         | acceptance-arrival | none   | milliseconds, clock skew clamped to 0           |

- A stage that is never attempted because an earlier one did not pass is
  `notReached`. A run that ends `deferred` or `failed` is not retried as part of
  the same run.
- A stage is `timedOut` once its budget is spent (`now - start >= budget`). A
  timeout means "not observed in time", not "rejected".
- Placement comes from the folder role the receiving mailbox exposes (IMAP
  SPECIAL-USE `\Junk`, or the inbox itself). When the mailbox does not reveal
  the folder, placement is `unobservable`. It is never assumed to be the inbox.
- Each stage is reported separately. They are never collapsed into a single
  pass/fail or score.

## Next steps

1. Owner picks and approves the first mailbox pair.
2. Persist pairs and runs (new Drizzle migration) with the observation fields of
   `DeliveryCheckObservation`.
3. A sender that submits one message per run through the configured submission
   service and records connection and SMTP reply.
4. A receiver that polls the pair's mailbox over the existing IMAP code, matches
   run IDs and records arrival time and folder role.
5. Admin-only trigger and result view, with a per-pair rate limit.
