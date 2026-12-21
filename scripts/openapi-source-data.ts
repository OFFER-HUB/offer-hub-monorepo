// ─────────────────────────────────────────────────────────────────────────────
// API Schema: the public OFFER-HUB Orchestrator API
// ─────────────────────────────────────────────────────────────────────────────
//
// This file lists every public, non-admin operation of the Orchestrator API. It
// is the only source for public/openapi.json (npm run generate:openapi); see
// scripts/README.md.
//
// Operations, credentials, scopes, idempotency, ID formats and envelopes follow
// the maintainer-verified facts in the docs issues: #1751 (auth and wallet),
// #1752 (KYC, bank accounts, payouts, withdrawals, balance), #1753 (orders,
// escrow, resolution, disputes) and #1754 (conventions, config, health, events).
// Platform admin, monitoring, analytics and inbound provider webhook routes are
// not part of the public API and are left out on purpose.
//
// Response bodies only name fields those facts confirm (resource IDs and status
// values). Everything else is left open instead of guessed: add a field here
// once it is confirmed, then regenerate.

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

// ─── ID formats ──────────────────────────────────────────────────────────────
// Every resource ID is a prefix followed by 32 random alphanumeric characters
// (not a UUID).

export const ID_PREFIXES = {
  usr_: "User",
  ord_: "Order",
  esc_: "Escrow",
  dsp_: "Dispute",
  wd_: "Withdrawal",
  evt_: "Event",
  aud_: "Audit log entry",
  wal_: "Wallet",
  ba_: "Bank account",
  pay_: "Payout",
  kyc_: "KYC record",
  mkt_: "Marketplace",
  key_: "API key",
  topup_: "Top-up",
} as const;

export type IdPrefix = keyof typeof ID_PREFIXES;

export const ID_RANDOM_LENGTH = 32;

export function idPattern(prefix: IdPrefix): string {
  return `^${prefix}[A-Za-z0-9]{${ID_RANDOM_LENGTH}}$`;
}

// Example IDs used in the spec. Each is a prefix plus 32 random characters.
export const EXAMPLE_IDS: Record<IdPrefix, string> = {
  usr_: "usr_mRjWDFbRsGDuIPMBfoVVDiFcFE8Yp5M6",
  ord_: "ord_zvNHEJmrmSZMjAJsoTrTPyZKOzRMnfpS",
  esc_: "esc_6YrdONkmmjATYUf641whxH9ciH7lV4h9",
  dsp_: "dsp_lcILvLZb2icWtH9fTCaGCI4Om8H7qFCr",
  wd_: "wd_NgNk529Y5yur7y7PORxdFQiUINs3E2fj",
  evt_: "evt_zUQZ8DdhnxOdWaw23DSJqMhspx6Xii8V",
  aud_: "aud_51tCpnp2gqlsFuPbQfesMhdlhEKelnic",
  wal_: "wal_qTCwP6gC8SErHoGXQ55IKriRGPs8Pr1j",
  ba_: "ba_NvvcSRAKGjAOSP2q43veuLkrVthiOnWn",
  pay_: "pay_kkhRkOxD4RtmPodFhmfRiU86hkfaZMCF",
  kyc_: "kyc_MIUmJuWbKT7we5lQvZLdGavKvg3qnTe8",
  mkt_: "mkt_YEjoQInA4avLmzZ3VjwhRUC1Zpg97YxH",
  key_: "key_gjYgoPehqTVUjwR8ugcs51Km0DRB5JDA",
  topup_: "topup_K3kpD30D541GnVIWDn9THacCHSXWKBRx",
};

// ─── Status values ───────────────────────────────────────────────────────────

export const ORDER_STATUSES = [
  "ORDER_CREATED",
  "FUNDS_RESERVED",
  "ESCROW_CREATING",
  "ESCROW_FUNDING",
  "ESCROW_FUNDED",
  "IN_PROGRESS",
  "DELIVERED",
  "RELEASE_REQUESTED",
  "RELEASED",
  "REFUND_REQUESTED",
  "REFUNDED",
  "DISPUTED",
  "CLOSED",
];

export const DISPUTE_STATUSES = ["OPEN", "UNDER_REVIEW", "RESOLVED"];

export const PAYOUT_STATUSES = [
  "PENDING",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
  "REFUNDED",
  "ON_HOLD",
  "AWAITING_SIGNATURE",
];

export const WITHDRAWAL_STATUSES = [
  "WITHDRAWAL_CREATED",
  "WITHDRAWAL_COMMITTED",
  "WITHDRAWAL_PENDING",
  "WITHDRAWAL_PENDING_USER_ACTION",
  "WITHDRAWAL_COMPLETED",
  "WITHDRAWAL_FAILED",
  "WITHDRAWAL_CANCELED",
];

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Parameter {
  name: string;
  type: "string" | "number" | "select";
  required: boolean;
  description: string;
  placeholder?: string;
  options?: string[]; // for select type
  idPrefix?: IdPrefix; // resource ID: emitted with the prefix + 32 characters pattern
}

// A minimal JSON Schema subset: enough to describe the confirmed parts of each
// response and to emit OpenAPI component schemas without a JSON Schema library.
export interface SchemaProperty {
  type?: "string" | "number" | "boolean" | "object" | "array"; // omitted = any JSON value
  description?: string;
  format?: string;
  pattern?: string;
  enum?: string[];
  nullable?: boolean;
  default?: unknown;
  example?: unknown;
  items?: SchemaProperty;
  properties?: Record<string, SchemaProperty>;
  required?: string[];
}

export interface JsonSchema {
  name: string; // registered under components.schemas with this name
  type: "object" | "string" | "array";
  description?: string;
  required?: string[];
  properties?: Record<string, SchemaProperty>;
  items?: SchemaProperty;
}

export interface RequestBody {
  contentType: string;
  description: string;
  example: string; // JSON string
  schema?: JsonSchema;
}

export interface MockResponse {
  status: number | "2XX"; // "2XX" where the exact success code is not confirmed
  label: string;
  body: string; // JSON string, or raw text for non-JSON content types (SSE)
  contentType?: string; // defaults to application/json
  schema?: JsonSchema;
}

export type SecurityScheme = "apiKeyToken" | "userSession" | "none";
export type ApiKeyScope = "read" | "write" | "support";

export interface SecurityRequirement {
  scheme: SecurityScheme;
  scopes?: ApiKeyScope[];
}

export interface ApiEndpoint {
  method: HttpMethod;
  path: string;
  title: string;
  description: string;
  security: SecurityRequirement[];
  idempotencyKey?: boolean; // the Idempotency-Key header is required
  pathParams?: Parameter[];
  queryParams?: Parameter[];
  requestBody?: RequestBody;
  responses: MockResponse[];
}

export interface EndpointCategory {
  name: string;
  description: string;
  endpoints: ApiEndpoint[];
}

// ─── Builders ────────────────────────────────────────────────────────────────

const PUBLIC: SecurityRequirement[] = [{ scheme: "none" }];
const SESSION: SecurityRequirement[] = [{ scheme: "userSession" }];

function apiKey(...scopes: ApiKeyScope[]): SecurityRequirement[] {
  return [{ scheme: "apiKeyToken", ...(scopes.length > 0 ? { scopes } : {}) }];
}

function idParam(name: string, prefix: IdPrefix): Parameter {
  return {
    name,
    type: "string",
    required: true,
    description: `${ID_PREFIXES[prefix]} ID: ${prefix} followed by ${ID_RANDOM_LENGTH} random characters.`,
    placeholder: EXAMPLE_IDS[prefix],
    idPrefix: prefix,
  };
}

function textParam(name: string, description: string): Parameter {
  return { name, type: "string", required: true, description };
}

const ORDER_ID = idParam("id", "ord_");
const ORDER_ID_ALT = idParam("orderId", "ord_");

function jsonBody(description: string): RequestBody {
  return { contentType: "application/json", description, example: "{}" };
}

function envelope(data: unknown, meta = true): string {
  return JSON.stringify(meta ? { data, meta: {} } : { data }, null, 2);
}

// A success response whose `data` fields are not confirmed: the body is the
// shared success envelope with `data` left open.
function ok(status: number | "2XX" = 200, label = "Success"): MockResponse {
  return { status, label, body: "" };
}

function idProperty(prefix: IdPrefix): SchemaProperty {
  return {
    type: "string",
    pattern: idPattern(prefix),
    example: EXAMPLE_IDS[prefix],
    description: `${ID_PREFIXES[prefix]} ID (${prefix} + ${ID_RANDOM_LENGTH} characters).`,
  };
}

// A success response for one resource, naming only its ID and status.
function resource(
  status: number | "2XX",
  name: string,
  prefix: IdPrefix,
  statuses: string[],
  exampleStatus: string,
): MockResponse {
  return {
    status,
    label: "Success",
    body: envelope({ id: EXAMPLE_IDS[prefix], status: exampleStatus }),
    schema: {
      name,
      type: "object",
      required: ["data"],
      properties: {
        data: {
          type: "object",
          description:
            "Only the ID and status are listed; the resource carries more fields.",
          properties: {
            id: idProperty(prefix),
            status: { type: "string", enum: statuses },
          },
        },
        meta: { type: "object" },
      },
    },
  };
}

const SIGNED_TX_NOTE =
  "The server never signs for a user: sign the transaction from the matching prepare call in the user's wallet, then send it here.";

const PREPARE_NOTE =
  "Returns an unsigned transaction (XDR) for the user to sign client-side in their own wallet.";

// ─── Endpoints ───────────────────────────────────────────────────────────────

export const API_SCHEMA: EndpointCategory[] = [
  {
    name: "Auth: API keys",
    description:
      "API keys (ohk_live_...) stay in your marketplace backend and are exchanged for one-hour tokens (ohk_tok_...).",
    endpoints: [
      {
        method: "POST",
        path: "/api/v1/auth/api-keys",
        title: "Create API key",
        description:
          "Creates an API key with the read, write and/or support scopes. The key value is returned only once, at creation.",
        security: apiKey("support"),
        requestBody: jsonBody("The key's name and scopes."),
        responses: [ok(201, "Created")],
      },
      {
        method: "GET",
        path: "/api/v1/auth/api-keys",
        title: "List API keys",
        description:
          "Lists API keys. Key values are never returned after creation.",
        security: apiKey("support"),
        responses: [ok(200)],
      },
      {
        method: "POST",
        path: "/api/v1/auth/api-keys/{id}/token",
        title: "Exchange an API key for a token",
        description:
          "Exchanges the API key for a token (ohk_tok_...) valid for one hour. Use the token, never the key, on business endpoints. The SDK caches the token and mints a new one when it expires.",
        security: apiKey("write"),
        pathParams: [idParam("id", "key_")],
        responses: [ok(201, "Created")],
      },
      {
        method: "GET",
        path: "/api/v1/auth/me",
        title: "Current API-key context",
        description: "Returns the API-key context behind the credential sent.",
        security: apiKey(),
        responses: [ok(200)],
      },
    ],
  },
  {
    name: "Auth: user sessions",
    description:
      "Sign-in for marketplace users. Wallet sign-in and email/password sign-in return the same session JWT, valid for 7 days.",
    endpoints: [
      {
        method: "POST",
        path: "/api/v1/auth/wallet/challenge",
        title: "Request a wallet challenge",
        description:
          "Returns a message for the user to sign in their Stellar wallet (Freighter/Varial, Lobstr or xBull through Stellar Wallets Kit).",
        security: PUBLIC,
        requestBody: jsonBody("Identifies the wallet that will sign the challenge."),
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/auth/wallet/verify",
        title: "Verify a signed challenge",
        description:
          "Verifies the challenge signed in the user's wallet and returns the user session JWT (valid 7 days).",
        security: PUBLIC,
        requestBody: jsonBody("The signed challenge."),
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/auth/register",
        title: "Register with email and password",
        description: "Creates a user account with email and password.",
        security: PUBLIC,
        requestBody: jsonBody("The new account's details."),
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/auth/login",
        title: "Sign in with email and password",
        description: "Returns the user session JWT (valid 7 days).",
        security: PUBLIC,
        requestBody: jsonBody("The user's credentials."),
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/auth/forgot-password",
        title: "Start a password reset",
        description: "Starts the password reset flow for an email/password account.",
        security: PUBLIC,
        requestBody: jsonBody("Identifies the account."),
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/auth/reset-password",
        title: "Reset the password",
        description: "Completes the password reset flow.",
        security: PUBLIC,
        requestBody: jsonBody("The reset details and the new password."),
        responses: [ok("2XX")],
      },
      {
        method: "GET",
        path: "/api/v1/auth/verify-email",
        title: "Verify an email address",
        description: "Confirms the user's email address from the verification link.",
        security: PUBLIC,
        responses: [ok(200)],
      },
      {
        method: "POST",
        path: "/api/v1/auth/send-verification",
        title: "Send a verification email",
        description: "Sends a new email verification message to the signed-in user.",
        security: SESSION,
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/auth/change-password",
        title: "Change the password",
        description: "Changes the signed-in user's password.",
        security: SESSION,
        requestBody: jsonBody("The current and new password."),
        responses: [ok("2XX")],
      },
      {
        method: "GET",
        path: "/api/v1/auth/sessions",
        title: "List sessions",
        description: "Lists the signed-in user's sessions.",
        security: SESSION,
        responses: [ok(200)],
      },
      {
        method: "DELETE",
        path: "/api/v1/auth/sessions/{id}",
        title: "End a session",
        description: "Ends one of the signed-in user's sessions.",
        security: SESSION,
        pathParams: [textParam("id", "Session ID from GET /api/v1/auth/sessions.")],
        responses: [ok("2XX")],
      },
      {
        method: "DELETE",
        path: "/api/v1/auth/sessions",
        title: "End all sessions",
        description: "Ends the signed-in user's sessions.",
        security: SESSION,
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/auth/oauth/callback",
        title: "OAuth callback",
        description: "Completes an OAuth sign-in.",
        security: PUBLIC,
        requestBody: jsonBody("The OAuth provider's result."),
        responses: [ok("2XX")],
      },
      {
        method: "GET",
        path: "/api/v1/auth/oauth/check-email",
        title: "Check an email for OAuth",
        description: "Checks an email address before an OAuth sign-in.",
        security: PUBLIC,
        responses: [ok(200)],
      },
      {
        method: "POST",
        path: "/api/v1/auth/oauth/link",
        title: "Link an OAuth account",
        description: "Links an OAuth account to the signed-in user.",
        security: SESSION,
        requestBody: jsonBody("The OAuth account to link."),
        responses: [ok("2XX")],
      },
      {
        method: "DELETE",
        path: "/api/v1/auth/oauth/link/{provider}",
        title: "Unlink an OAuth account",
        description: "Removes a linked OAuth account from the signed-in user.",
        security: SESSION,
        pathParams: [textParam("provider", "The OAuth provider to unlink.")],
        responses: [ok("2XX")],
      },
      {
        method: "GET",
        path: "/api/v1/auth/oauth/linked-accounts",
        title: "List linked OAuth accounts",
        description: "Lists the OAuth accounts linked to the signed-in user.",
        security: SESSION,
        responses: [ok(200)],
      },
    ],
  },
  {
    name: "Users",
    description: "Marketplace users, created from your backend with an API-key token.",
    endpoints: [
      {
        method: "POST",
        path: "/api/v1/users",
        title: "Create a marketplace user",
        description:
          "Creates a marketplace user. User types are BUYER, SELLER and BOTH.",
        security: apiKey("write"),
        requestBody: jsonBody("The user to create."),
        responses: [ok(201, "Created")],
      },
    ],
  },
  {
    name: "Wallet",
    description:
      "The signed-in user's own Stellar wallets, connected through Stellar Wallets Kit (Freighter/Varial, Lobstr, xBull). The server never signs for a user.",
    endpoints: [
      {
        method: "GET",
        path: "/api/v1/wallet",
        title: "Get the wallet",
        description: "Returns the signed-in user's wallet.",
        security: SESSION,
        responses: [ok(200)],
      },
      {
        method: "GET",
        path: "/api/v1/wallet/readiness",
        title: "Wallet readiness",
        description: "Returns whether the signed-in user's wallet is ready to use.",
        security: SESSION,
        responses: [ok(200)],
      },
      {
        method: "GET",
        path: "/api/v1/wallet/wallets",
        title: "List wallets",
        description: "Lists the signed-in user's wallets.",
        security: SESSION,
        responses: [ok(200)],
      },
      {
        method: "GET",
        path: "/api/v1/wallet/dashboard",
        title: "Wallet dashboard",
        description: "Returns the signed-in user's wallet dashboard.",
        security: SESSION,
        responses: [ok(200)],
      },
      {
        method: "GET",
        path: "/api/v1/wallet/transactions",
        title: "Wallet transactions",
        description: "Lists the signed-in user's wallet transactions.",
        security: SESSION,
        responses: [ok(200)],
      },
      {
        method: "POST",
        path: "/api/v1/wallet/connect",
        title: "Connect a wallet",
        description: "Connects one of the user's own Stellar wallets.",
        security: SESSION,
        requestBody: jsonBody("The wallet to connect."),
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/wallet/disconnect",
        title: "Disconnect a wallet",
        description: "Disconnects a wallet from the signed-in user.",
        security: SESSION,
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/wallet/reconnect",
        title: "Reconnect a wallet",
        description: "Reconnects a wallet for the signed-in user.",
        security: SESSION,
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/wallet/set-primary",
        title: "Set the primary wallet",
        description: "Sets which of the user's wallets is primary.",
        security: SESSION,
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/wallet/claim",
        title: "Claim your wallet (testnet sandbox only)",
        description:
          "Testnet sandbox only. Claims an invisible sandbox wallet within its 90-day window. Mainnet uses user-owned wallets only.",
        security: SESSION,
        responses: [ok("2XX")],
      },
    ],
  },
  {
    name: "Orders",
    description:
      "Orders and their milestones. Cancelling an order moves it to CLOSED.",
    endpoints: [
      {
        method: "POST",
        path: "/api/v1/orders",
        title: "Create an order",
        description: "Creates an order in ORDER_CREATED. Requires an Idempotency-Key header.",
        security: SESSION,
        idempotencyKey: true,
        requestBody: jsonBody("The order to create."),
        responses: [resource(201, "OrderCreated", "ord_", ORDER_STATUSES, "ORDER_CREATED")],
      },
      {
        method: "GET",
        path: "/api/v1/orders",
        title: "List orders",
        description: "Lists orders.",
        security: SESSION,
        responses: [ok(200)],
      },
      {
        method: "GET",
        path: "/api/v1/orders/my-purchases",
        title: "List my purchases",
        description: "Lists the orders the signed-in user bought.",
        security: SESSION,
        responses: [ok(200)],
      },
      {
        method: "GET",
        path: "/api/v1/orders/{id}",
        title: "Get an order",
        description: "Returns one order.",
        security: SESSION,
        pathParams: [ORDER_ID],
        responses: [resource(200, "Order", "ord_", ORDER_STATUSES, "IN_PROGRESS")],
      },
      {
        method: "POST",
        path: "/api/v1/orders/{id}/reserve",
        title: "Reserve order funds",
        description: "Reserves funds for the order (ORDER_CREATED to FUNDS_RESERVED).",
        security: SESSION,
        pathParams: [ORDER_ID],
        responses: [ok(201)],
      },
      {
        method: "POST",
        path: "/api/v1/orders/{id}/cancel",
        title: "Cancel an order",
        description:
          "Allowed only while the order is ORDER_CREATED or FUNDS_RESERVED. Moves the order to CLOSED and releases any reserved funds. Any other state returns an invalid-state error.",
        security: SESSION,
        pathParams: [ORDER_ID],
        responses: [ok(201)],
      },
      {
        method: "GET",
        path: "/api/v1/orders/{id}/milestones",
        title: "List milestones",
        description: "Lists the order's milestones.",
        security: SESSION,
        pathParams: [ORDER_ID],
        responses: [ok(200)],
      },
      {
        method: "POST",
        path: "/api/v1/orders/{id}/milestones/{ref}/complete",
        title: "Complete a milestone",
        description: "Marks one of the order's milestones complete.",
        security: SESSION,
        pathParams: [ORDER_ID, textParam("ref", "The milestone's reference.")],
        responses: [ok(201)],
      },
      {
        method: "POST",
        path: "/api/v1/orders/{id}/complete",
        title: "Complete an order",
        description: "Marks the order's work complete.",
        security: SESSION,
        pathParams: [ORDER_ID],
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/orders/{id}/attachments",
        title: "Add an attachment",
        description: "Adds an attachment to the order.",
        security: SESSION,
        pathParams: [ORDER_ID],
        responses: [ok("2XX")],
      },
      {
        method: "DELETE",
        path: "/api/v1/orders/{id}/attachments/{attachmentId}",
        title: "Remove an attachment",
        description: "Removes an attachment from the order.",
        security: SESSION,
        pathParams: [ORDER_ID, textParam("attachmentId", "The attachment's ID.")],
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/orders/{id}/notes",
        title: "Add a note",
        description: "Adds a note to the order.",
        security: SESSION,
        pathParams: [ORDER_ID],
        requestBody: jsonBody("The note."),
        responses: [ok("2XX")],
      },
    ],
  },
  {
    name: "Escrow",
    description:
      "Trustless Work Soroban escrows in USDC. The API prepares unsigned transactions; the user signs them client-side and submits.",
    endpoints: [
      {
        method: "POST",
        path: "/api/v1/orders/{id}/escrow/prepare",
        title: "Prepare escrow creation",
        description: `Prepares the order's escrow. ${PREPARE_NOTE}`,
        security: SESSION,
        pathParams: [ORDER_ID],
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/orders/{id}/escrow/fund/prepare",
        title: "Prepare escrow funding",
        description: `Prepares funding of the order's escrow in USDC. ${PREPARE_NOTE}`,
        security: SESSION,
        pathParams: [ORDER_ID],
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/orders/{id}/escrow/submit",
        title: "Submit a signed escrow transaction",
        description: `Submits the user-signed escrow transaction. Requires an Idempotency-Key header. ${SIGNED_TX_NOTE}`,
        security: SESSION,
        idempotencyKey: true,
        pathParams: [ORDER_ID],
        requestBody: jsonBody("The user-signed transaction."),
        responses: [ok("2XX")],
      },
    ],
  },
  {
    name: "Resolution",
    description:
      "Release, refund and dispute for an order's escrow. Each is prepared as an unsigned transaction and signed client-side.",
    endpoints: [
      {
        method: "POST",
        path: "/api/v1/orders/{orderId}/resolution/release/prepare",
        title: "Prepare a release",
        description: `Prepares the release of the escrow to the seller. ${PREPARE_NOTE}`,
        security: SESSION,
        pathParams: [ORDER_ID_ALT],
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/orders/{orderId}/resolution/refund/prepare",
        title: "Prepare a refund",
        description: `Prepares a refund of the escrow to the buyer. ${PREPARE_NOTE}`,
        security: SESSION,
        pathParams: [ORDER_ID_ALT],
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/orders/{orderId}/resolution/dispute/prepare",
        title: "Prepare a dispute",
        description: `Prepares a dispute on the escrow. ${PREPARE_NOTE}`,
        security: SESSION,
        pathParams: [ORDER_ID_ALT],
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/orders/{orderId}/resolution/dispute",
        title: "Open a dispute",
        description:
          "Opens a dispute on the order. The buyer or the seller can open it; reasons are NOT_DELIVERED, QUALITY_ISSUE and OTHER.",
        security: SESSION,
        pathParams: [ORDER_ID_ALT],
        requestBody: jsonBody("The dispute details."),
        responses: [ok(201, "Created")],
      },
    ],
  },
  {
    name: "Disputes",
    description:
      "Disputes for the signed-in participant. Statuses go OPEN, UNDER_REVIEW, RESOLVED; outcomes are decided by platform review: FULL_RELEASE, FULL_REFUND or SPLIT.",
    endpoints: [
      {
        method: "GET",
        path: "/api/v1/disputes",
        title: "List disputes",
        description: "Lists the signed-in user's disputes.",
        security: SESSION,
        responses: [ok(200)],
      },
      {
        method: "GET",
        path: "/api/v1/disputes/{id}",
        title: "Get a dispute",
        description: "Returns one dispute.",
        security: SESSION,
        pathParams: [idParam("id", "dsp_")],
        responses: [resource(200, "Dispute", "dsp_", DISPUTE_STATUSES, "OPEN")],
      },
      {
        method: "POST",
        path: "/api/v1/disputes/{id}/cancel",
        title: "Cancel a dispute",
        description: "Cancels the dispute.",
        security: SESSION,
        pathParams: [idParam("id", "dsp_")],
        responses: [ok("2XX")],
      },
    ],
  },
  {
    name: "KYC",
    description:
      "The signed-in user's BlindPay receiver (KYC) and terms-of-service consent, needed before bank payouts.",
    endpoints: [
      {
        method: "GET",
        path: "/api/v1/users/me/kyc",
        title: "Get KYC",
        description: "Returns the signed-in user's KYC/receiver information.",
        security: SESSION,
        responses: [ok(200)],
      },
      {
        method: "POST",
        path: "/api/v1/users/me/kyc",
        title: "Create or update KYC",
        description: "Creates or updates the signed-in user's KYC/receiver information.",
        security: SESSION,
        requestBody: jsonBody("The user's KYC/receiver information."),
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/users/me/kyc/tos-url",
        title: "Get the terms-of-service URL",
        description: "Returns a terms-of-service URL for the signed-in user.",
        security: SESSION,
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/users/me/kyc/tos-accept",
        title: "Accept the terms of service",
        description: "Records the signed-in user's acceptance of the terms.",
        security: SESSION,
        responses: [ok("2XX")],
      },
    ],
  },
  {
    name: "Bank accounts",
    description:
      "The signed-in user's local bank accounts for BlindPay payouts. Accounts must match the corridor of the seller's country: Brazil, Mexico, Argentina or Colombia.",
    endpoints: [
      {
        method: "GET",
        path: "/api/v1/users/me/bank-accounts",
        title: "List bank accounts",
        description: "Lists the signed-in user's bank accounts.",
        security: SESSION,
        responses: [ok(200)],
      },
      {
        method: "POST",
        path: "/api/v1/users/me/bank-accounts",
        title: "Add a bank account",
        description: "Adds a bank account for the signed-in user.",
        security: SESSION,
        requestBody: jsonBody("The bank account."),
        responses: [ok("2XX")],
      },
      {
        method: "PATCH",
        path: "/api/v1/users/me/bank-accounts/{id}/default",
        title: "Set the default bank account",
        description: "Sets the account as the user's default bank account.",
        security: SESSION,
        pathParams: [idParam("id", "ba_")],
        responses: [ok("2XX")],
      },
      {
        method: "DELETE",
        path: "/api/v1/users/me/bank-accounts/{id}",
        title: "Delete a bank account",
        description: "Deletes one of the user's bank accounts.",
        security: SESSION,
        pathParams: [idParam("id", "ba_")],
        responses: [ok("2XX")],
      },
    ],
  },
  {
    name: "Payouts",
    description:
      "USDC to the seller's local bank account through BlindPay, for a released order. Exactly four corridors: Brazil, Mexico, Argentina and Colombia.",
    endpoints: [
      {
        method: "GET",
        path: "/api/v1/orders/{id}/payout",
        title: "Get an order's payout",
        description: "Returns the payout for the order, including its status.",
        security: SESSION,
        pathParams: [ORDER_ID],
        responses: [resource(200, "Payout", "pay_", PAYOUT_STATUSES, "PROCESSING")],
      },
      {
        method: "POST",
        path: "/api/v1/orders/{orderId}/payout/prepare",
        title: "Prepare a payout",
        description: `Prepares the payout for a released order. ${PREPARE_NOTE} An unsupported country or a missing bank account for the corridor returns an error.`,
        security: SESSION,
        pathParams: [ORDER_ID_ALT],
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/orders/{orderId}/payout/submit",
        title: "Submit a signed payout",
        description: `Submits the seller-signed payout transaction. Requires an Idempotency-Key header. ${SIGNED_TX_NOTE}`,
        security: SESSION,
        idempotencyKey: true,
        pathParams: [ORDER_ID_ALT],
        requestBody: jsonBody("The seller-signed transaction."),
        responses: [ok("2XX")],
      },
      {
        method: "POST",
        path: "/api/v1/orders/{orderId}/payout/retry",
        title: "Retry a payout",
        description:
          "Retries the order's payout, for example with another bank account in the same corridor. A failed payout returns the funds, so it can be retried.",
        security: SESSION,
        pathParams: [ORDER_ID_ALT],
        responses: [ok("2XX")],
      },
    ],
  },
  {
    name: "Withdrawals",
    description:
      "Withdrawal history, read with an API-key token. Separate from BlindPay order payouts.",
    endpoints: [
      {
        method: "GET",
        path: "/api/v1/withdrawals",
        title: "List withdrawals",
        description: "Lists withdrawal history.",
        security: apiKey("read"),
        responses: [ok(200)],
      },
      {
        method: "GET",
        path: "/api/v1/withdrawals/{id}",
        title: "Get a withdrawal",
        description: "Returns one withdrawal history record.",
        security: apiKey("read"),
        pathParams: [idParam("id", "wd_")],
        responses: [
          resource(200, "Withdrawal", "wd_", WITHDRAWAL_STATUSES, "WITHDRAWAL_COMPLETED"),
        ],
      },
    ],
  },
  {
    name: "Balance",
    description:
      "A user's balance, managed with an API-key token: read scope for GET, write scope for every other operation.",
    endpoints: [
      {
        method: "GET",
        path: "/api/v1/users/{userId}/balance",
        title: "Get a balance",
        description: "Returns the user's balance.",
        security: apiKey("read"),
        pathParams: [idParam("userId", "usr_")],
        responses: [ok(200)],
      },
      ...(
        [
          ["credit", "Credit available balance", "Adds to the user's available balance."],
          ["debit", "Debit available balance", "Takes from the user's available balance."],
          ["reserve", "Reserve balance", "Moves funds from available to reserved."],
          ["release", "Release reserved funds", "Releases reserved funds."],
          ["cancel-reservation", "Cancel a reservation", "Returns reserved funds to available."],
          ["deduct-reserved", "Deduct reserved funds", "Deducts reserved funds."],
        ] as const
      ).map(
        ([action, title, description]): ApiEndpoint => ({
          method: "POST",
          path: `/api/v1/users/{userId}/balance/${action}`,
          title,
          description,
          security: apiKey("write"),
          pathParams: [idParam("userId", "usr_")],
          requestBody: jsonBody("The amount and reference for the operation."),
          responses: [ok(200)],
        }),
      ),
      {
        method: "POST",
        path: "/api/v1/users/{userId}/balance/sync",
        title: "Sync a balance",
        description: "Syncs the user's balance.",
        security: apiKey("write"),
        pathParams: [idParam("userId", "usr_")],
        responses: [ok(200)],
      },
      {
        method: "GET",
        path: "/api/v1/users/{userId}/balance/verify",
        title: "Verify a balance",
        description: "Verifies the user's balance.",
        security: apiKey("read"),
        pathParams: [idParam("userId", "usr_")],
        responses: [ok(200)],
      },
      {
        method: "POST",
        path: "/api/v1/users/{userId}/balance/reconcile",
        title: "Reconcile a balance",
        description: "Reconciles the user's balance.",
        security: apiKey("write"),
        pathParams: [idParam("userId", "usr_")],
        responses: [ok("2XX")],
      },
    ],
  },
  {
    name: "Events",
    description:
      "The event feed for your marketplace, read with an API-key token over Server-Sent Events.",
    endpoints: [
      {
        method: "GET",
        path: "/api/v1/events",
        title: "Subscribe to the event feed",
        description:
          "Server-Sent Events stream (text/event-stream, not JSON) of the events of the marketplace tied to your API key. Resume after a disconnect with the standard Last-Event-ID header. A periodic ping event keeps the connection open and is not a domain event.",
        security: apiKey(),
        queryParams: [
          {
            name: "types",
            type: "string",
            required: false,
            description: "Repeatable. Exact event type(s) to include. Wildcards are not supported.",
          },
          {
            name: "resources",
            type: "string",
            required: false,
            description: "Repeatable. Exact resource type(s) to include.",
          },
          {
            name: "since",
            type: "string",
            required: false,
            description:
              "ISO 8601 timestamp. Replays buffered events after this time when no Last-Event-ID header is sent; the header takes precedence.",
          },
        ],
        responses: [
          {
            status: 200,
            label: "Event stream (text/event-stream)",
            contentType: "text/event-stream",
            body: `id: <event id>\nevent: <event type>\ndata: {"eventId":"${EXAMPLE_IDS.evt_}","eventType":"<event type>","occurredAt":"<ISO 8601 timestamp>","aggregateId":"${EXAMPLE_IDS.ord_}","aggregateType":"<resource type>","payload":{},"metadata":{}}`,
            schema: {
              name: "EventStreamMessage",
              type: "string",
              description:
                "A raw SSE message, not JSON. Each message's data line is a JSON event envelope: eventId (evt_ + 32 characters), eventType, occurredAt, aggregateId, aggregateType, payload, metadata.",
            },
          },
        ],
      },
    ],
  },
  {
    name: "Config & Health",
    description: "Public endpoints that need no credential.",
    endpoints: [
      {
        method: "GET",
        path: "/api/v1/config",
        title: "Platform configuration",
        description: "Returns the public configuration of this Orchestrator deployment.",
        security: PUBLIC,
        responses: [ok(200)],
      },
      {
        method: "GET",
        path: "/api/v1/health",
        title: "Health check",
        description: "Liveness check for this Orchestrator deployment.",
        security: PUBLIC,
        responses: [ok(200)],
      },
    ],
  },
];
