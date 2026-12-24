# Agent access

How an agent (or any script) answers estate questions from the JSON API instead
of rendering the dashboard or reading the SQLite file. Every route below is
read-only, returns `{ data }`, and is documented in `/api/v1/openapi.json`.

## Authentication

Send the admin token as `X-API-Key: <token>` or `Authorization: Bearer <token>`.
Today that token is the shared one derived from `SECRET_KEY` (see
[ADR 0001](adr/0001-default-deny-api-surface.md)): it carries the fixed
`API_KEY_PERMISSIONS`, which include `reports:write`, so it is not a read-only
key, and revoking it means rotating it for every client. A scoped, revocable
read-only key for agents is an open decision in the backlog (`todo/`, "Build a
machine-first access surface so agents can query the instance").

## Which route answers which question

| Question                                                          | Route                                        |
| ----------------------------------------------------------------- | -------------------------------------------- |
| Is ingestion alive? Which mailbox is failing?                     | `GET /api/v1/ingest/health`                  |
| Which domains are monitored, and their ids?                       | `GET /api/v1/domains`                        |
| How does each domain pass DMARC over a window?                    | `GET /api/v1/domains/summary?days=30`        |
| Can this domain move from `p=none` to `p=quarantine`?             | `GET /api/v1/domains/{id}/enforcement`       |
| Which sources fail, and why (forwarding, unaligned SPF, failing)? | `GET /api/v1/sources?days=7`                 |
| What does my own mail server send, and does it align?             | `GET /api/v1/sources?days=7`, filter by `ip` |
| Which IPs sent a domain's mail?                                   | `GET /api/v1/domains/{id}/sources?days=30`   |
| Which aggregate reports arrived?                                  | `GET /api/v1/reports/export?days=30`         |
| Why did TLS sessions to a domain fail, report by report?          | `GET /api/v1/domains/{id}/tls-reports`       |
| Which messages did receivers report as failing?                   | `GET /api/v1/domains/{id}/failure-reports`   |

`days` counts back from now; `from` and `to` take ISO dates instead. The source
lists and the three report lists also return CSV with `format=csv`.
`/api/v1/health` stays unauthenticated and only says whether the database
answers and whether scheduled ingestion is `ok`, `stale` or `idle`.

## Example

```bash
curl -s -H "X-API-Key: $VEXA_API_KEY" \
  "https://insight.example.com/api/v1/sources?days=7" |
  jq '.data[] | select(.cause == "failing") | {ip, hostname, totalMessages}'
```
