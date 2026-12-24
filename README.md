# OFFER-HUB Orchestrator

**OFFER-HUB Orchestrator** is a self-hosted, **non-custodial escrow and payments orchestrator on Stellar**. It is built for teams that run the Orchestrator to add escrow payments to their own marketplace.

The public [OFFER-HUB Orchestrator repository](https://github.com/OFFER-HUB/OFFER-HUB) is the **starter shell**: the base a team clones to build its own marketplace on top of the Orchestrator. It is not the full, current product source.

## Current capabilities

- **Non-custodial escrow on Stellar** — live on mainnet, with a public testnet sandbox.
- **Trustless Work escrows in USDC** — Soroban escrow contracts hold buyer funds until settlement.
- **Client-side signing** — users sign unsigned transactions in Stellar Wallets Kit (Freighter/Varial, Lobstr, xBull). The server never signs for a user.
- **Hybrid authentication** — API keys (`ohk_live_...`, scopes `read`, `write`, `support`) for the marketplace backend, exchanged for a 1-hour `ohk_tok_...` token when needed. Users sign in with email/password or a wallet and receive the same 7-day session JWT.
- **BlindPay off-ramp** — bank payouts for released orders in exactly 4 corridors: Brazil (`BR`), Mexico (`MX`), Argentina (`AR`), Colombia (`CO`).
- **Orders and disputes** — full order lifecycle with `FULL_RELEASE`, `FULL_REFUND`, and `SPLIT` outcomes.
- **Operations** — idempotency keys, webhooks, events, audit logs, and background jobs.

> **Invisible wallets** and **Claim your wallet** (90 days) are available in the testnet sandbox only.

## Packages

| Package | Published version | Use |
| --- | --- | --- |
| [`@offerhub/sdk`](https://www.npmjs.com/package/@offerhub/sdk) | 3.0.0 | TypeScript client with two credential kinds (`sdk.asUser(token)` for user sessions) and resources `auth`, `users`, `balance`, `withdrawals`, `orders`, `escrow`, `resolution`, `disputes`, `wallet`, `payouts`, `bankAccounts`, `kyc` |
| [`@offerhub/cli`](https://www.npmjs.com/package/@offerhub/cli) | 1.0.0 | Manage API keys and configuration from the terminal |

## Tech stack

- **API**: NestJS with PostgreSQL and Redis
- **Jobs**: BullMQ
- **Chain**: Stellar RPC, Trustless Work Soroban escrows in USDC
- **Off-ramp**: BlindPay (Brazil, Mexico, Argentina, Colombia)
- **Docs site**: Next.js

## Local setup

```bash
git clone https://github.com/OFFER-HUB/OFFER-HUB.git
cd OFFER-HUB
npm install
docker compose up -d
cp .env.example .env
npm run prisma:generate && npm run prisma:migrate
npm run dev
```

Set placeholder values in `.env` and replace them with your own credentials:

```env
NODE_ENV=development
PORT=4000
DATABASE_URL=your-postgres-connection-string
DIRECT_URL=your-direct-postgres-connection-string
REDIS_URL=your-redis-connection-string
OFFERHUB_MASTER_KEY=your-master-key
OFFERHUB_JWT_SECRET=your-jwt-secret
TRUSTLESS_API_KEY=your-trustless-api-key
TRUSTLESS_WEBHOOK_SECRET=your-trustless-webhook-secret
STELLAR_NETWORK=testnet
STELLAR_USDC_ASSET_CODE=USDC
STELLAR_USDC_ISSUER=your-usdc-issuer
```

Select the Stellar network with `STELLAR_NETWORK` (`testnet` or `mainnet`). The Orchestrator uses Stellar RPC for chain reads.

### Bootstrap API keys

1. Set `OFFERHUB_MASTER_KEY=your-master-key`.
2. Use the master key once to create the first API key with the `support` scope:

```bash
curl -X POST "http://localhost:4000/api/v1/auth/api-keys" \
  -H "Authorization: Bearer your-master-key" \
  -H "Content-Type: application/json" \
  -d '{"name": "Bootstrap support key", "scopes": ["support"]}'
```

3. Use the support-scoped key to create `read` and `write` keys for your marketplace backend:

```bash
curl -X POST "http://localhost:4000/api/v1/auth/api-keys" \
  -H "Authorization: Bearer ohk_live_your_support_key" \
  -H "Content-Type: application/json" \
  -d '{"name": "Marketplace backend", "scopes": ["read", "write"]}'
```

## API quick reference

- IDs use a prefix plus 32 random characters, not UUIDs.
- Success responses use `{ data, meta? }`.
- Errors use `{ error: { code, message, details? } }`.
- `Idempotency-Key` is supported on `POST /orders`, `POST /orders/:id/escrow/submit`, and `POST /orders/:orderId/payout/submit`.

## Repository structure

```
offer-hub-monorepo/
├── src/              # Next.js marketing site and docs website
├── backend/          # Standalone Express backend (own package.json)
├── mcp/              # MCP server exposing docs to assistants (own package.json)
├── content/docs/     # Public docs content (MDX)
├── docs/             # Internal engineering documentation
├── config/           # Shared app-level config
├── scripts/          # Build and codegen scripts
└── supabase/         # Supabase schema and config
```

## Documentation

- [Getting Started](content/docs/getting-started.mdx)
- [Installation](content/docs/installation.mdx)
- [Configuration](content/docs/configuration.mdx)
- [Self-Hosting](content/docs/guide/self-hosting.mdx)
- [Quick Start](content/docs/guide/quick-start.mdx)
- [Build Your First Marketplace](content/docs/guide/build-your-first-marketplace.mdx)
- [SDK Quick Start](content/docs/sdk/quick-start.mdx)
- [API Reference](content/docs/api-reference/overview.mdx)
- [Troubleshooting](content/docs/guide/troubleshooting.mdx)

The public docs site serves `/llms.txt` and `/llms-full.txt`, generated from `content/docs/`.

## Tests

```bash
npm run test
npm run lint
npm run build
```

## Contributing

1. Fork the repository.
2. Create a branch for your change.
3. Use conventional commit messages.
4. Open a pull request with a clear description and verification steps.

## License

MIT
