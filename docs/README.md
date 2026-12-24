# Documentation

Start with the main [README](../README.md) for overview, installation, and
usage.

| Doc                                                             | Purpose                                                                       |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [02-architecture](02-architecture.md)                           | Application layers, UI, API, jobs, persistence, web installer and config.     |
| [05-data-model](05-data-model.md)                               | RawReport, NormalizedEvent, AggregatedMetric, app_settings, imap_accounts.    |
| [06-api-requirements](06-api-requirements.md)                   | Versioned API endpoints, admin/settings, API key, install.                    |
| [07-dashboard-requirements](07-dashboard-requirements.md)       | Dashboard pages, Install and Settings, charts, filtering, observability UX.   |
| [ai-gateway-lane](ai-gateway-lane.md)                           | Optional AI gateway lane for the offline prompt-eval harness.                 |
| [agent-access](agent-access.md)                                 | Read-only JSON routes for agents and scripts, by question, and how to auth.   |
| [real-message-test](real-message-test.md)                       | Design and trust boundary of the real-message authentication test.            |
| [dmarc-compatibility](dmarc-compatibility.md)                   | How published DMARC tags are read against RFC 9989 and older tags.            |
| [delivery-checks](delivery-checks.md)                           | Specification of the controlled end-to-end send and receive checks.           |
| [inbox-placement-assessment](inbox-placement-assessment.md)     | Seed accounts, provider access, cost and retention for placement tests.       |
| [sender-health-overview](sender-health-overview.md)             | Design of the per-sender evidence view: lanes, observation states, freshness. |
| [domain-score-rubric-proposal](domain-score-rubric-proposal.md) | Proposed own domain score rubric, pending the PowerDMARC parity decision.     |
| [adr](adr/README.md)                                            | Architecture decision records (auth, crypto, SQLite, migrations, TS7, CSP).   |
