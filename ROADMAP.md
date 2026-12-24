# OFFER-HUB Orchestrator Roadmap

This roadmap lists shipped capabilities and items that are still in progress.

## Shipped

- [x] Self-hosted, per-marketplace Orchestrator that teams clone as a starter shell to build their own marketplace.
- [x] Non-custodial Trustless Work Soroban escrows in USDC on Stellar.
- [x] Mainnet deployment, with a public testnet sandbox.
- [x] Client-side signing with Stellar Wallets Kit (Freighter/Varial, Lobstr, xBull). The server never signs for a user.
- [x] Hybrid authentication: API keys (`ohk_live_...`, scopes `read`, `write`, `support`), 1-hour `ohk_tok_...` tokens, and 7-day user session JWTs from email/password or wallet sign-in.
- [x] Order lifecycle and statuses, including `DELIVERED`, `RELEASE_REQUESTED`, `REFUND_REQUESTED`, and `DISPUTED`.
- [x] Disputes with reasons `NOT_DELIVERED`, `QUALITY_ISSUE`, and `OTHER`; statuses `OPEN` → `UNDER_REVIEW` → `RESOLVED`; outcomes `FULL_RELEASE`, `FULL_REFUND`, and `SPLIT`.
- [x] BlindPay off-ramp bank payouts for released orders in Brazil (`BR`), Mexico (`MX`), Argentina (`AR`), and Colombia (`CO`).
- [x] Idempotency keys on `POST /orders`, `POST /orders/:id/escrow/submit`, and `POST /orders/:orderId/payout/submit`.
- [x] Webhooks, events, audit logs, and BullMQ background jobs.
- [x] `@offerhub/sdk` 3.0.0 with resources `auth`, `users`, `balance`, `withdrawals`, `orders`, `escrow`, `resolution`, `disputes`, `wallet`, `payouts`, `bankAccounts`, and `kyc`.
- [x] `@offerhub/cli` 1.0.0 for API key and configuration management.
- [x] Documentation for getting started, installation, configuration, self-hosting, SDK, and API reference.

## In progress — coming soon

- Additional BlindPay payout corridors — coming soon.
- Additional marketplace templates and guides — coming soon.
- Expanded sandbox tooling — coming soon.

> Items marked "coming soon" do not have a date. This roadmap lists only capabilities that are shipped or in progress.

## Documentation

- [Getting Started](content/docs/getting-started.mdx)
- [Architecture](content/docs/guide/architecture.mdx)
- [Self-Hosting](content/docs/guide/self-hosting.mdx)
- [API Reference](content/docs/api-reference/overview.mdx)
- [SDK Quick Start](content/docs/sdk/quick-start.mdx)
