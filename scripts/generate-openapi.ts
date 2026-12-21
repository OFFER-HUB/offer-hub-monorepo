import fs from 'fs';
import path from 'path';
import {
  API_SCHEMA,
  EXAMPLE_IDS,
  ID_PREFIXES,
  ID_RANDOM_LENGTH,
  idPattern,
  type ApiEndpoint,
  type EndpointCategory,
  type JsonSchema,
  type MockResponse,
  type Parameter,
  type SchemaProperty,
} from './openapi-source-data';

interface OpenApiParameter {
  name: string;
  in: 'path' | 'query' | 'header';
  required: boolean;
  description: string;
  schema: { type: string; enum?: string[]; pattern?: string; example?: string };
}

interface OpenApiMedia {
  schema: unknown;
  example?: unknown;
  examples?: Record<string, { summary: string; value: unknown }>;
}

interface OpenApiResponse {
  description: string;
  content?: Record<string, OpenApiMedia>;
}

interface OpenApiOperation {
  summary: string;
  description: string;
  operationId: string;
  tags: string[];
  security: Array<Record<string, string[]>>;
  parameters?: OpenApiParameter[];
  requestBody?: {
    required: boolean;
    description: string;
    content: Record<string, { schema: unknown; example: unknown }>;
  };
  responses: Record<string, OpenApiResponse>;
}

interface OpenApiSecurityScheme {
  type: string;
  scheme: string;
  bearerFormat: string;
  description: string;
}

interface OpenApiSpec {
  openapi: string;
  info: { title: string; version: string; description: string; license: { name: string; url: string } };
  servers: Array<{
    url: string;
    description: string;
    variables?: Record<string, { default: string; description: string }>;
  }>;
  tags: Array<{ name: string; description: string }>;
  paths: Record<string, Record<string, OpenApiOperation>>;
  components: {
    schemas: Record<string, unknown>;
    securitySchemes: Record<string, OpenApiSecurityScheme>;
  };
  security: unknown[];
}

const SECURITY_SCHEMES: Record<string, OpenApiSecurityScheme> = {
  apiKeyToken: {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'ohk_tok_',
    description:
      'API-key credential for your marketplace backend. An API key (`ohk_live_...`, scopes `read`, `write`, `support`) is never sent to business endpoints: exchange it with `POST /api/v1/auth/api-keys/{id}/token` for a token (`ohk_tok_...`) valid for one hour, and send that token. Used by users, balance, withdrawals, events, API-key management and `GET /api/v1/auth/me`.',
  },
  userSession: {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
    description:
      'User session JWT, valid for 7 days, from email/password or wallet sign-in (both return the same JWT). Used by orders, escrow, resolution, disputes, wallet, payouts, bank accounts and KYC.',
  },
};

const IDEMPOTENCY_HEADER: OpenApiParameter = {
  name: 'Idempotency-Key',
  in: 'header',
  required: true,
  description:
    'Required on this operation. Send a unique value for each new request, and reuse it only when retrying the identical request.',
  schema: { type: 'string' },
};

const ERROR_EXAMPLE = { error: { code: 'ERROR_CODE', message: 'Human-readable explanation.' } };

// The examples and schemas here list only confirmed fields, never the
// complete set. Mark every object level as open so validators (and readers)
// don't treat a documented subset as the whole resource.
function markObjectsOpen(node: unknown): void {
  if (!node || typeof node !== 'object') return;
  const obj = node as Record<string, unknown>;
  if (obj.type === 'object' && obj.additionalProperties === undefined) {
    obj.additionalProperties = true;
  }
  // `nullable: true` only permits null here if null is also in `enum`.
  if (obj.nullable === true && Array.isArray(obj.enum) && !obj.enum.includes(null)) {
    obj.enum = [...obj.enum, null];
  }
  if (obj.properties && typeof obj.properties === 'object') {
    for (const prop of Object.values(obj.properties as Record<string, unknown>)) {
      markObjectsOpen(prop);
    }
  }
  if (obj.items) {
    markObjectsOpen(obj.items);
  }
}

// Strips the registry-only `name` key, leaving a plain OpenAPI Schema Object.
function toOpenApiSchema(schema: JsonSchema | SchemaProperty): Record<string, unknown> {
  const rest: Record<string, unknown> = { ...(schema as unknown as Record<string, unknown>) };
  delete rest.name;
  markObjectsOpen(rest);
  return rest;
}

function registerSchema(schemas: Record<string, unknown>, schema: JsonSchema): string {
  schemas[schema.name] = toOpenApiSchema(schema);
  return schema.name;
}

function paramSchema(p: Parameter): OpenApiParameter['schema'] {
  if (p.type === 'select') {
    return { type: 'string', enum: p.options };
  }
  if (p.idPrefix) {
    return { type: 'string', pattern: idPattern(p.idPrefix), example: EXAMPLE_IDS[p.idPrefix] };
  }
  return { type: p.type === 'number' ? 'number' : 'string' };
}

function toParameters(params: Parameter[] | undefined, location: 'path' | 'query'): OpenApiParameter[] {
  return (params ?? []).map((p) => ({
    name: p.name,
    in: location,
    required: location === 'path' ? true : p.required,
    description: p.description,
    schema: paramSchema(p),
  }));
}

function parseJsonMaybe(value: string): unknown {
  if (value === '') return undefined;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function errorResponse(description: string): OpenApiResponse {
  return {
    description,
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ApiError' },
        example: ERROR_EXAMPLE,
      },
    },
  };
}

function successResponse(variants: MockResponse[], schemas: Record<string, unknown>): OpenApiResponse {
  // Several variants can share one status; the first schema found wins and
  // multiple bodies become named `examples`.
  const withSchema = variants.find((v) => v.schema) ?? variants[0];
  const contentType = withSchema.contentType ?? 'application/json';
  const schema = withSchema.schema
    ? { $ref: `#/components/schemas/${registerSchema(schemas, withSchema.schema)}` }
    : { $ref: '#/components/schemas/SuccessEnvelope' };
  const namedExamples: Record<string, { summary: string; value: unknown }> = {};
  variants.forEach((v, i) => {
    if (v.body !== '') {
      namedExamples[`variant${i + 1}`] = { summary: v.label, value: parseJsonMaybe(v.body) };
    }
  });
  const exampleKeys = Object.keys(namedExamples);
  const media: OpenApiMedia = { schema };
  if (exampleKeys.length === 1) {
    media.example = namedExamples[exampleKeys[0]].value;
  } else if (exampleKeys.length > 1) {
    media.examples = namedExamples;
  } else if (contentType === 'application/json') {
    media.example = { data: {}, meta: {} };
  }
  return {
    description: variants.map((v) => v.label).join(' / '),
    content: { [contentType]: media },
  };
}

function operationIdFor(endpoint: ApiEndpoint): string {
  return endpoint.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function buildOperation(
  endpoint: ApiEndpoint,
  category: EndpointCategory,
  schemas: Record<string, unknown>,
): OpenApiOperation {
  const authenticated = endpoint.security.filter((s) => s.scheme !== 'none');
  const scopes = authenticated.flatMap((s) => s.scopes ?? []);

  const operation: OpenApiOperation = {
    summary: endpoint.title,
    description: endpoint.description,
    operationId: operationIdFor(endpoint),
    tags: [category.name],
    // An empty list means the operation is public (no credential).
    security: authenticated.map((s) => ({ [s.scheme]: s.scopes ?? [] })),
    responses: {},
  };

  const parameters = [
    ...toParameters(endpoint.pathParams, 'path'),
    ...toParameters(endpoint.queryParams, 'query'),
    ...(endpoint.idempotencyKey ? [IDEMPOTENCY_HEADER] : []),
  ];
  if (parameters.length > 0) {
    operation.parameters = parameters;
  }

  if (endpoint.requestBody) {
    const schema = endpoint.requestBody.schema
      ? { $ref: `#/components/schemas/${registerSchema(schemas, endpoint.requestBody.schema)}` }
      : { type: 'object', additionalProperties: true };
    operation.requestBody = {
      required: true,
      description: endpoint.requestBody.description,
      content: {
        [endpoint.requestBody.contentType]: {
          schema,
          example: parseJsonMaybe(endpoint.requestBody.example),
        },
      },
    };
  }

  const byStatus = new Map<string, MockResponse[]>();
  for (const r of endpoint.responses) {
    const key = String(r.status);
    byStatus.set(key, [...(byStatus.get(key) ?? []), r]);
  }
  for (const [status, variants] of byStatus) {
    operation.responses[status] = successResponse(variants, schemas);
  }

  if (authenticated.length > 0) {
    operation.responses['401'] = errorResponse('The credential is missing, invalid or expired.');
  }
  if (scopes.length > 0) {
    operation.responses['403'] = errorResponse(
      `The API-key token does not carry the ${scopes.join(', ')} scope.`,
    );
  }
  operation.responses.default = errorResponse('Any other error, in the error envelope.');

  return operation;
}

// One named schema per ID prefix (UserId, OrderId, ...), so the spec states
// every ID format even where no operation takes that ID as a parameter.
function idSchemas(): Record<string, unknown> {
  const schemas: Record<string, unknown> = {};
  for (const [prefix, resource] of Object.entries(ID_PREFIXES) as Array<[keyof typeof ID_PREFIXES, string]>) {
    const pascal = resource
      .split(/[^A-Za-z]+/)
      .filter(Boolean)
      .map((word) => word[0].toUpperCase() + word.slice(1).toLowerCase())
      .join('');
    schemas[`${pascal}Id`] = {
      type: 'string',
      description: `${resource} ID: \`${prefix}\` followed by ${ID_RANDOM_LENGTH} random alphanumeric characters (not a UUID).`,
      pattern: idPattern(prefix),
      example: EXAMPLE_IDS[prefix],
    };
  }
  return schemas;
}

function generateOpenApiSpec(): OpenApiSpec {
  const schemas: Record<string, unknown> = {
    SuccessEnvelope: {
      type: 'object',
      required: ['data'],
      description:
        'Every successful JSON response. `meta` is absent on endpoints that return only `data`. The fields inside `data` are documented on each endpoint\'s reference page.',
      properties: {
        data: { description: 'The resource, list or result.' },
        meta: { type: 'object', additionalProperties: true },
      },
      additionalProperties: false,
    },
    ApiError: {
      type: 'object',
      required: ['error'],
      description: 'Every error response.',
      properties: {
        error: {
          type: 'object',
          required: ['code', 'message'],
          properties: {
            code: {
              type: 'string',
              description: 'Machine-readable error code. Branch on this field, not on message.',
            },
            message: { type: 'string', description: 'Human-readable explanation; may change.' },
            details: { type: 'object', additionalProperties: true, nullable: true },
          },
          additionalProperties: false,
        },
      },
      additionalProperties: false,
    },
    ...idSchemas(),
  };

  const paths: OpenApiSpec['paths'] = {};
  const tags: OpenApiSpec['tags'] = [];
  const operationIds = new Set<string>();

  for (const category of API_SCHEMA) {
    tags.push({ name: category.name, description: category.description });
    for (const endpoint of category.endpoints) {
      const method = endpoint.method.toLowerCase();
      paths[endpoint.path] ??= {};
      if (paths[endpoint.path][method]) {
        throw new Error(`Duplicate operation: ${endpoint.method} ${endpoint.path}`);
      }
      const operation = buildOperation(endpoint, category, schemas);
      if (operationIds.has(operation.operationId)) {
        throw new Error(`Duplicate operationId "${operation.operationId}" (${endpoint.method} ${endpoint.path})`);
      }
      operationIds.add(operation.operationId);
      paths[endpoint.path][method] = operation;
    }
  }

  return {
    openapi: '3.0.0',
    info: {
      title: 'OFFER-HUB Orchestrator API',
      version: '1.0.0',
      description:
        'Public API of the OFFER-HUB Orchestrator, for teams running it for their own marketplace. Two credentials: an API-key token (`ohk_tok_...`, one hour) for your backend, and a user session JWT (7 days) for signed-in users. Successful responses use `{ "data": ..., "meta"?: ... }`; errors use `{ "error": { "code", "message", "details"? } }`. IDs are a prefix plus 32 random characters.',
      license: { name: 'MIT', url: 'https://opensource.org/licenses/MIT' },
    },
    servers: [
      {
        url: 'https://{your-orchestrator-domain}',
        description: 'Your deployed Orchestrator: replace the placeholder with its domain',
        variables: {
          'your-orchestrator-domain': {
            default: 'api.your-domain.com',
            description: "Your deployed Orchestrator's domain",
          },
        },
      },
      { url: 'http://localhost:4000', description: 'Local development' },
    ],
    tags,
    paths,
    components: {
      schemas,
      securitySchemes: SECURITY_SCHEMES,
    },
    security: [],
  };
}

const outputPath = path.join(process.cwd(), 'public', 'openapi.json');
const generated = JSON.stringify(generateOpenApiSpec(), null, 2);

if (process.argv.includes('--check')) {
  // Staleness guard (used by `npm run validate:openapi` in CI): fail if the
  // committed spec no longer matches its source (scripts/openapi-source-data.ts).
  // Normalize CRLF so Windows checkouts don't report false drift.
  let committed: string | null = null;
  try {
    committed = fs.readFileSync(outputPath, 'utf8').replace(/\r\n/g, '\n');
  } catch {
    committed = null;
  }

  if (committed !== generated.replace(/\r\n/g, '\n')) {
    console.error(
      'OpenAPI staleness check failed: public/openapi.json is out of date. ' +
        'Run "npm run generate:openapi" and commit the regenerated file.',
    );
    process.exit(1);
  }

  const parsed = JSON.parse(generated) as OpenApiSpec;
  const operationCount = Object.values(parsed.paths).reduce((sum, ops) => sum + Object.keys(ops).length, 0);
  if (operationCount < 1 || Object.keys(parsed.paths).length < 1) {
    console.error('OpenAPI staleness check failed: generated spec has no operations.');
    process.exit(1);
  }
  for (const [p, ops] of Object.entries(parsed.paths)) {
    for (const [method, op] of Object.entries(ops)) {
      if (!op.operationId || !op.responses || Object.keys(op.responses).length === 0) {
        console.error(`OpenAPI staleness check failed: ${method.toUpperCase()} ${p} is missing operationId/responses.`);
        process.exit(1);
      }
      if (!op.responses.default) {
        console.error(`OpenAPI staleness check failed: ${method.toUpperCase()} ${p} does not declare the error envelope.`);
        process.exit(1);
      }
    }
  }

  console.log(`OpenAPI spec is up to date (${Object.keys(parsed.paths).length} paths, ${operationCount} operations).`);
} else {
  fs.writeFileSync(outputPath, generated);
  console.log(`OpenAPI spec successfully generated at ${outputPath}`);
}
