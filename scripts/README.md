# OpenAPI spec generator

Generates `public/openapi.json`, the OpenAPI 3.0 document served by the docs site and rendered by
the Interactive API Explorer, from a hand-authored data file.

## Source of truth

[`openapi-source-data.ts`](./openapi-source-data.ts) is the single source of truth. It lists every
public, non-admin operation of the Orchestrator API, following the maintainer-verified facts in the
docs issues (#1751 auth and wallet, #1752 KYC/bank accounts/payouts/withdrawals/balance, #1753
orders/escrow/resolution/disputes, #1754 conventions, config, health and events). Platform admin,
monitoring, analytics and inbound provider webhook routes are left out on purpose.

Response bodies only name fields those facts confirm (resource IDs and status values). Everything
else stays open (`additionalProperties: true`) instead of being guessed. Don't hand-edit
`public/openapi.json`: it is overwritten the next time someone regenerates.

## Usage

```bash
npm run generate:openapi   # writes public/openapi.json
npm run validate:openapi   # --check mode: fails if the committed file is stale or structurally broken
```

`generate-openapi.ts` turns each entry into a full OpenAPI operation:

- **Security:** two bearer schemes, `apiKeyToken` (the one-hour `ohk_tok_...` token minted from an
  API key, with `read`/`write`/`support` scopes) and `userSession` (the 7-day user session JWT).
  Public operations have an empty `security` list.
- **Idempotency:** entries with `idempotencyKey: true` get a required `Idempotency-Key` header
  parameter.
- **IDs:** path parameters with an `idPrefix` get the `^<prefix>[A-Za-z0-9]{32}$` pattern and an
  example ID, and `components.schemas` has one schema per ID prefix (`OrderId`, `UserId`, ...).
- **Envelopes:** success responses use `SuccessEnvelope` (`{ data, meta? }`) unless an entry
  declares its own schema. Every operation declares the `ApiError` envelope
  (`{ error: { code, message, details? } }`) as its `default` response, plus `401` when it needs a
  credential and `403` when it needs an API-key scope.
- **Success status:** an entry uses `2XX` where the exact success code is not confirmed.

`--check` does two things, both required for the `OpenAPI Spec Staleness Check` CI job to pass:

1. Regenerates the spec and diffs it against the committed `public/openapi.json` (CRLF-normalized,
   so a Windows checkout doesn't report a false failure).
2. A structural health check: every path has at least one operation, and every operation has an
   `operationId`, at least one response and the error envelope.

Generation also fails on a duplicate operation or `operationId`.

## Adding or changing an endpoint

1. Edit the matching entry in `openapi-source-data.ts`. Only add endpoints and fields that are
   confirmed for the public API.
2. Run `npm run generate:openapi` and commit the regenerated `public/openapi.json` with it.
3. `npm run validate:openapi` should pass locally before you push. It's exactly what CI runs.

## Verifying the output is valid OpenAPI

This repo doesn't depend on an OpenAPI linter. `--check` only validates staleness and the
structural invariants above. Before a change that touches many endpoints at once, run a one-off
check with a real linter, for example:

```bash
npx --yes @redocly/cli@latest lint public/openapi.json
```
