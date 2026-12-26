import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { parseOpenApiSpec, type RawOpenApiDocument } from "../openapi";

/**
 * Guards public/openapi.json against the #1754 contract: exactly the public,
 * non-admin endpoints, two credential schemes, the required Idempotency-Key
 * header on three operations, prefixed 32-character IDs and the error envelope
 * on every operation.
 */

const raw = fs.readFileSync(path.join(process.cwd(), "public/openapi.json"), "utf8");
const spec = JSON.parse(raw);

interface Operation {
  security: Array<Record<string, string[]>>;
  parameters?: Array<{ name: string; in: string; required: boolean; schema: { pattern?: string; example?: string } }>;
  responses: Record<string, { content?: Record<string, { schema?: { $ref?: string } }> }>;
}

const operations: Array<{ key: string; op: Operation }> = Object.entries(
  spec.paths as Record<string, Record<string, Operation>>,
).flatMap(([p, methods]) =>
  Object.entries(methods).map(([method, op]) => ({ key: `${method.toUpperCase()} ${p.replace("/api/v1", "")}`, op })),
);

const PUBLIC = new Set([
  "POST /auth/wallet/challenge",
  "POST /auth/wallet/verify",
  "POST /auth/register",
  "POST /auth/login",
  "POST /auth/forgot-password",
  "POST /auth/reset-password",
  "GET /auth/verify-email",
  "POST /auth/oauth/callback",
  "GET /auth/oauth/check-email",
  "GET /config",
  "GET /health",
]);

const API_KEY = new Map<string, string[]>([
  ["POST /auth/api-keys", ["support"]],
  ["GET /auth/api-keys", ["support"]],
  ["POST /auth/api-keys/{id}/token", ["write"]],
  ["GET /auth/me", []],
  ["POST /users", ["write"]],
  ["GET /withdrawals", ["read"]],
  ["GET /withdrawals/{id}", ["read"]],
  ["GET /users/{userId}/balance", ["read"]],
  ["POST /users/{userId}/balance/credit", ["write"]],
  ["POST /users/{userId}/balance/debit", ["write"]],
  ["POST /users/{userId}/balance/reserve", ["write"]],
  ["POST /users/{userId}/balance/release", ["write"]],
  ["POST /users/{userId}/balance/cancel-reservation", ["write"]],
  ["POST /users/{userId}/balance/deduct-reserved", ["write"]],
  ["POST /users/{userId}/balance/sync", ["write"]],
  ["GET /users/{userId}/balance/verify", ["read"]],
  ["POST /users/{userId}/balance/reconcile", ["write"]],
  ["GET /events", []],
]);

const USER_SESSION = new Set([
  "POST /auth/send-verification",
  "POST /auth/change-password",
  "GET /auth/sessions",
  "DELETE /auth/sessions/{id}",
  "DELETE /auth/sessions",
  "POST /auth/oauth/link",
  "DELETE /auth/oauth/link/{provider}",
  "GET /auth/oauth/linked-accounts",
  "GET /wallet",
  "GET /wallet/readiness",
  "GET /wallet/wallets",
  "GET /wallet/dashboard",
  "GET /wallet/transactions",
  "POST /wallet/connect",
  "POST /wallet/disconnect",
  "POST /wallet/reconnect",
  "POST /wallet/set-primary",
  "POST /wallet/claim",
  "POST /orders",
  "GET /orders",
  "GET /orders/my-purchases",
  "GET /orders/{id}",
  "POST /orders/{id}/reserve",
  "POST /orders/{id}/cancel",
  "GET /orders/{id}/milestones",
  "POST /orders/{id}/milestones/{ref}/complete",
  "POST /orders/{id}/complete",
  "POST /orders/{id}/attachments",
  "DELETE /orders/{id}/attachments/{attachmentId}",
  "POST /orders/{id}/notes",
  "POST /orders/{id}/escrow/prepare",
  "POST /orders/{id}/escrow/fund/prepare",
  "POST /orders/{id}/escrow/submit",
  "POST /orders/{orderId}/resolution/release/prepare",
  "POST /orders/{orderId}/resolution/refund/prepare",
  "POST /orders/{orderId}/resolution/dispute/prepare",
  "POST /orders/{orderId}/resolution/dispute",
  "GET /disputes",
  "GET /disputes/{id}",
  "POST /disputes/{id}/cancel",
  "GET /users/me/kyc",
  "POST /users/me/kyc",
  "POST /users/me/kyc/tos-url",
  "POST /users/me/kyc/tos-accept",
  "GET /users/me/bank-accounts",
  "POST /users/me/bank-accounts",
  "PATCH /users/me/bank-accounts/{id}/default",
  "DELETE /users/me/bank-accounts/{id}",
  "GET /orders/{id}/payout",
  "POST /orders/{orderId}/payout/prepare",
  "POST /orders/{orderId}/payout/submit",
  "POST /orders/{orderId}/payout/retry",
]);

const IDEMPOTENT = [
  "POST /orders",
  "POST /orders/{id}/escrow/submit",
  "POST /orders/{orderId}/payout/submit",
];

describe("public/openapi.json contract", () => {
  it("contains exactly the public, non-admin endpoints", () => {
    const expected = [...PUBLIC, ...API_KEY.keys(), ...USER_SESSION].sort();
    expect(operations.map((o) => o.key).sort()).toEqual(expected);
  });

  it("declares the two credential schemes and uses the right one on each operation", () => {
    expect(Object.keys(spec.components.securitySchemes).sort()).toEqual(["apiKeyToken", "userSession"]);
    for (const { key, op } of operations) {
      if (PUBLIC.has(key)) {
        expect(op.security, key).toEqual([]);
      } else if (API_KEY.has(key)) {
        expect(op.security, key).toEqual([{ apiKeyToken: API_KEY.get(key) }]);
      } else {
        expect(op.security, key).toEqual([{ userSession: [] }]);
      }
    }
  });

  it("requires Idempotency-Key on exactly three operations", () => {
    const withHeader = operations
      .filter(({ op }) => op.parameters?.some((p) => p.in === "header" && p.name === "Idempotency-Key" && p.required))
      .map((o) => o.key)
      .sort();
    expect(withHeader).toEqual([...IDEMPOTENT].sort());
  });

  it("declares prefixed 32-character ID formats with matching examples", () => {
    for (const { key, op } of operations) {
      for (const param of op.parameters ?? []) {
        const { pattern, example } = param.schema;
        if (!pattern) continue;
        expect(pattern, key).toMatch(/^\^[a-z]+_\[A-Za-z0-9\]\{32\}\$$/);
        expect(example, key).toMatch(new RegExp(pattern));
      }
    }
    for (const prefix of ["usr_", "ord_", "esc_", "dsp_", "wd_", "evt_", "aud_", "wal_", "ba_", "pay_", "kyc_", "mkt_", "key_", "topup_"]) {
      const schema = Object.values(spec.components.schemas as Record<string, { pattern?: string }>).find(
        (s) => s.pattern === `^${prefix}[A-Za-z0-9]{32}$`,
      );
      expect(schema, prefix).toBeDefined();
    }
  });

  it("declares the error envelope on every operation", () => {
    for (const { key, op } of operations) {
      expect(op.responses.default?.content?.["application/json"]?.schema?.$ref, key).toBe("#/components/schemas/ApiError");
    }
  });

  it("does not mention Airtm", () => {
    expect(raw.toLowerCase()).not.toContain("airtm");
  });

  it("keeps the Idempotency-Key header for the explorer", () => {
    const createOrder = parseOpenApiSpec(spec as RawOpenApiDocument)
      .flatMap((c) => c.operations)
      .find((op) => op.method === "POST" && op.path === "/api/v1/orders");
    expect(createOrder?.parameters).toContainEqual(
      expect.objectContaining({ name: "Idempotency-Key", in: "header", required: true }),
    );
  });
});
