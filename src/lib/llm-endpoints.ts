export interface Route {
  type: 'foundation_model' | 'provisioned' | 'external_model';
  model: string;
  connection?: string;
  externalModelId?: string;
  provisionedConfig?: {
    modelUnits: number;
    regions: string[];
  };
  weight?: number;
}

export interface LLMEndpoint {
  name: string;
  catalog: string;
  schema: string;
  routes: Route[];
  routingStrategy: 'single' | 'fallback' | 'weighted' | 'conditional';
  guardrails: string[];
  hasRateLimits: boolean;
  hasUsageLogs: boolean;
  hasInferenceTable: boolean;
  permissionModel: 'invoker' | 'definer';
  totalTokens: number;
  createdBy: string;
  lastModified: string;
  dateCreated: string;
}

export const WORKSPACE_ID = "acme";
export const GATEWAY_HOST = `${WORKSPACE_ID}.ai-gateway.cloud.databricks.com`;

export const llmEndpoints: LLMEndpoint[] = [
  {
    name: "databricks-claude-opus-4-6",
    catalog: "system",
    schema: "ai",
    routes: [
      { type: "foundation_model", model: "system.ai.claude-opus-4-6" },
    ],
    routingStrategy: "single",
    guardrails: [],
    hasRateLimits: false,
    hasUsageLogs: true,
    hasInferenceTable: false,
    permissionModel: "invoker",
    totalTokens: 0,
    createdBy: "System-User",
    lastModified: "Feb 5, 2026, 07:00 PM",
    dateCreated: "Feb 5, 2026, 07:00 PM EST",
  },
  {
    name: "databricks-claude-opus-4-5",
    catalog: "system",
    schema: "ai",
    routes: [
      { type: "foundation_model", model: "system.ai.claude-opus-4-5" },
      { type: "external_model", model: "acme.ai.anthropic-provider", connection: "anthropic-provider", externalModelId: "claude-opus-4-5" },
    ],
    routingStrategy: "fallback",
    guardrails: ["PII filter", "Content safety"],
    hasRateLimits: false,
    hasUsageLogs: true,
    hasInferenceTable: true,
    permissionModel: "definer",
    totalTokens: 935537,
    createdBy: "System-User",
    lastModified: "Feb 2, 2026, 05:40 PM",
    dateCreated: "Sep 3, 2025, 08:00 PM EST",
  },
  {
    name: "databricks-claude-sonnet-4-6",
    catalog: "system",
    schema: "ai",
    routes: [
      { type: "foundation_model", model: "system.ai.claude-sonnet-4-6" },
    ],
    routingStrategy: "single",
    guardrails: [],
    hasRateLimits: false,
    hasUsageLogs: true,
    hasInferenceTable: false,
    permissionModel: "invoker",
    totalTokens: 0,
    createdBy: "System-User",
    lastModified: "Nov 3, 2025, 10:55 AM",
    dateCreated: "Nov 3, 2025, 10:55 AM EST",
  },
  {
    name: "databricks-gemini-2-6-pro",
    catalog: "system",
    schema: "ai",
    routes: [
      { type: "foundation_model", model: "system.ai.gemini-2-6-pro" },
    ],
    routingStrategy: "single",
    guardrails: [],
    hasRateLimits: false,
    hasUsageLogs: true,
    hasInferenceTable: false,
    permissionModel: "invoker",
    totalTokens: 0,
    createdBy: "System-User",
    lastModified: "Oct 28, 2025, 09:00 PM",
    dateCreated: "Oct 28, 2025, 09:00 PM EST",
  },
  {
    name: "databricks-gpt-5-2",
    catalog: "system",
    schema: "ai",
    routes: [
      { type: "foundation_model", model: "system.ai.gpt-5-2" },
    ],
    routingStrategy: "single",
    guardrails: ["Content safety"],
    hasRateLimits: false,
    hasUsageLogs: true,
    hasInferenceTable: false,
    permissionModel: "invoker",
    totalTokens: 41723,
    createdBy: "System-User",
    lastModified: "Feb 8, 2026, 02:30 PM",
    dateCreated: "Feb 8, 2026, 02:30 PM EST",
  },
  {
    name: "claude-code",
    catalog: "acme",
    schema: "ai",
    routes: [
      { type: "foundation_model", model: "system.ai.claude-opus-4-5" },
    ],
    routingStrategy: "single",
    guardrails: ["PII filter"],
    hasRateLimits: false,
    hasUsageLogs: true,
    hasInferenceTable: false,
    permissionModel: "invoker",
    totalTokens: 0,
    createdBy: "Kevin Stumpf",
    lastModified: "Feb 9, 2026, 03:00 PM",
    dateCreated: "Feb 9, 2026, 03:00 PM EST",
  },
  {
    name: "external-claude-opus-4-5",
    catalog: "acme",
    schema: "ai",
    routes: [
      { type: "external_model", model: "acme.ai.anthropic-provider", connection: "anthropic-provider", externalModelId: "claude-opus-4-5" },
    ],
    routingStrategy: "single",
    guardrails: [],
    hasRateLimits: false,
    hasUsageLogs: true,
    hasInferenceTable: false,
    permissionModel: "invoker",
    totalTokens: 0,
    createdBy: "Kevin Stumpf",
    lastModified: "Feb 9, 2026, 11:30 AM",
    dateCreated: "Feb 9, 2026, 11:30 AM EST",
  },
];

export function getLLMEndpoint(name: string): LLMEndpoint | undefined {
  return llmEndpoints.find((ep) => ep.name === name);
}

export function getEndpointUrl(name: string): string {
  return `https://${GATEWAY_HOST}/mlflow/v1/chat/completions`;
}

export function getRouteModelName(endpoint: LLMEndpoint): string {
  const route = endpoint.routes[0];
  if (!route) return endpoint.name;
  return route.model;
}

export function getRouteSummary(endpoint: LLMEndpoint): string {
  if (endpoint.routes.length === 1) {
    return endpoint.routes[0].model;
  }
  return endpoint.routes.map((r) => r.model).join(", ");
}

export function getCurlSnippet(name: string): string {
  const url = getEndpointUrl(name);
  return `# To get a DATABRICKS_TOKEN, click the "Generate Access Token" button or follow https://docs.databricks.com/en/dev-tools/auth/pat.html

curl ${url} \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer $DATABRICKS_TOKEN" \\
  -d '{
    "model": "${name}",
    "max_tokens": 1024,
    "messages": [
      {"role": "user", "content": "Hello!"},
      {"role": "assistant", "content": "Hello! How can I assist you today?"},
      {"role": "user", "content": "What is Databricks?"}
    ]
  }'`;
}

export function getPythonSnippet(name: string): string {
  return `from databricks.sdk import WorkspaceClient

w = WorkspaceClient()

response = w.serving_endpoints.query(
    name="${name}",
    max_tokens=1024,
    messages=[
        {"role": "user", "content": "Hello!"},
        {"role": "assistant", "content": "Hello! How can I assist you today?"},
        {"role": "user", "content": "What is Databricks?"},
    ],
)
print(response.choices[0].message.content)`;
}

export function getSqlSnippet(name: string): string {
  return `SELECT ai_query(
  '${name}',
  'What is Databricks?'
) AS response`;
}
