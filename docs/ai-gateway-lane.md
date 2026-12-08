# AI gateway lane

An AI gateway you operate can serve both the running app and the offline prompt
harness (`pnpm run eval:ai`), so neither spends a metered provider key.

This is optional. With the variables unset, the app uses the provider key
configured in Settings, exactly as before.

## Configuration

All values come from the environment only. Nothing about the gateway is stored
in the repository.

| Variable           | Value                                                          |
| ------------------ | -------------------------------------------------------------- |
| `AI_GATEWAY_URL`   | `<gateway URL>`, the base URL without a path                   |
| `AI_GATEWAY_KEY`   | The per-app key your gateway issued for this project           |
| `AI_GATEWAY_MODEL` | Optional. Model or alias to request. Defaults to `claude-best` |

The gateway must accept the Anthropic Messages API at
`<gateway URL>/v1/messages` and list models at `<gateway URL>/v1/models`, with
the key in `x-api-key`.

## In the running app

When `AI_GATEWAY_URL` and `AI_GATEWAY_KEY` are both set, `resolveProvider()`
returns the Anthropic adapter pointed at the gateway. Settings are not read: no
provider, key or model needs to be entered, and the AI panels count as
configured. The model catalog endpoint (`/api/v1/admin/ai-models`) lists
`<gateway URL>/v1/models` with the same key. If only one variable is set the
gateway is ignored and Settings apply.

## In the harness

`pnpm run eval:ai` always uses the gateway and fails with an error when either
variable is missing; it never falls back to a provider key.

## Running the harness

```bash
pnpm run eval:ai report <reportId> [flags]
pnpm run eval:ai diagnostics <domainId> <domainName> [flags]
```

Runs a production prompt N times against real rows in the local database and
writes one artifact to `evals/results/`. No dev server, no session, no settings
row.

| Flag             | Default                           |
| ---------------- | --------------------------------- |
| `--runs <n>`     | `3`                               |
| `--model <id>`   | `claude-sonnet-5`                 |
| `--max-tokens`   | `2048` report, `3072` diagnostics |
| `--timeout <ms>` | `120000`                          |

`--model` takes any model id or alias the gateway serves.

The loop it exists for:

1. Run the harness, read the artifact.
2. Edit the prompt in `src/services/ai/prompts/reportAnalysisSystem.ts` or
   `src/services/ai/prompts/diagnosticsAnalysisSystem.ts`.
3. Run it again and diff the two artifacts.

Samples run sequentially so a sweep measures the prompt, not the gateway's rate
limit. Runs never throw: an API error, a timeout or an unparseable answer is
recorded as a failed run with its message.

Artifacts are gitignored. They embed real report contents and domain names from
your database. Never commit one.

## Where the code lives

| Path                                         | Role                               |
| -------------------------------------------- | ---------------------------------- |
| `src/services/ai/aiGateway/`                 | Reads and validates the env config |
| `src/services/ai/evals/callAiGatewayLane.ts` | One gateway call per sample        |
| `scripts/run-ai-eval.ts`                     | CLI entrypoint                     |
| `evals/results/`                             | Artifacts (gitignored)             |
