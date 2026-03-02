"use client";

import { WorkspaceShell } from "@/components/workspace-shell";
import { useAIGateway } from "@/lib/ai-gateway-context";
import { cn } from "@/lib/utils";
import {
  ChevronRight,
  Star,
  Copy,
  ExternalLink,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Image,

  Server,
  Wrench,
  Check,
  FileCode,
  Lightbulb,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import React, { useState } from "react";

type Tab = "overview" | "authorization" | "mcp-permissions" | "browse-code" | "deployments" | "logs" | "insights" | "environment";

type CodeFile = "agent.py" | "start_server.py" | "mcp.json";

function buildMcpJson(
  mcpPermissions: McpServerPermission[],
  mcpConnections: { name: string; host: string }[]
): string {
  const enabled = mcpPermissions.filter((s) => s.enabled);
  const obj = {
    mcpServers: Object.fromEntries(
      enabled.map((s) => {
        const c = mcpConnections.find((c) => c.name === s.serverName);
        const enabledTools = s.tools.filter((t) => t.enabled).map((t) => t.toolName);
        const token = s.authMode === "user"
          ? "${env:X_FORWARDED_ACCESS_TOKEN}"
          : "${env:DATABRICKS_TOKEN}";
        return [
          s.serverName,
          {
            url: c?.host ?? "",
            headers: { Authorization: `Bearer ${token}` },
            ...(enabledTools.length < s.tools.length ? { tools: enabledTools } : {}),
          },
        ];
      })
    ),
  };
  return JSON.stringify(obj, null, 2);
}

const staticCodeFiles: Record<"agent.py" | "start_server.py", string> = {
  "agent.py": `import json
import logging
from pathlib import Path
from typing import AsyncGenerator

import mlflow
from agents import Agent, Runner, set_default_openai_api, set_default_openai_client
from databricks_openai import AsyncDatabricksOpenAI
from databricks_openai.agents import McpServer
from mlflow.genai.agent_server import get_request_headers, invoke, stream
from mlflow.types.responses import (
    ResponsesAgentRequest,
    ResponsesAgentResponse,
    ResponsesAgentStreamEvent,
)

set_default_openai_client(AsyncDatabricksOpenAI())
set_default_openai_api("chat_completions")
mlflow.openai.autolog()

logger = logging.getLogger(__name__)


def load_mcp_config() -> dict:
    """Load MCP server definitions from mcp.json placed next to this file.

    Databricks AI Gateway writes this file at deploy time based on the
    MCP Tools configured for this agent. Each server entry contains
    the fully-qualified gateway URL for that MCP server.
    """
    config_path = Path(__file__).parent / "mcp.json"
    with open(config_path) as f:
        return json.load(f)


def get_user_token() -> str | None:
    """Extract the caller's Databricks token from the forwarded header.

    When a user interacts with the app, Databricks injects their downscoped
    access token as 'x-forwarded-access-token'. Passing this to MCP servers
    that support OAuth delegation ensures requests run under the user's
    identity and UC permissions, not the agent's service principal.
    """
    return get_request_headers().get("x-forwarded-access-token")


def build_mcp_servers(user_token: str | None) -> list[McpServer]:
    """Instantiate an McpServer for each entry in mcp.json.

    For MCP servers configured with 'auth: user_token', the caller's
    forwarded token is attached as a Bearer header so the downstream
    server sees the user's identity. Servers with 'auth: service_principal'
    rely on the app's ambient Databricks credentials instead.
    """
    config = load_mcp_config()
    servers = []

    for name, entry in config["mcpServers"].items():
        headers = {}
        if entry.get("auth") == "user_token" and user_token:
            headers["Authorization"] = f"Bearer {user_token}"

        servers.append(
            McpServer(
                url=entry["url"],
                name=name,
                headers=headers,
            )
        )

    return servers


def create_agent(mcp_servers: list[McpServer]) -> Agent:
    return Agent(
        name="acme-agent",
        instructions=(
            "You are a helpful assistant with access to enterprise tools. "
            "Use the available MCP tools to answer questions accurately. "
            "Always prefer using tools over guessing."
        ),
        model="databricks-claude-sonnet-4-6",
        mcp_servers=mcp_servers,
    )


@invoke()
async def invoke_handler(request: ResponsesAgentRequest) -> ResponsesAgentResponse:
    user_token = get_user_token()
    mcp_servers = build_mcp_servers(user_token)

    async with Runner.with_mcp_servers(mcp_servers) as runner:
        agent = create_agent(mcp_servers)
        messages = [i.model_dump() for i in request.input]
        result = await runner.run(agent, messages)
        return ResponsesAgentResponse(
            output=[item.to_input_item() for item in result.new_items]
        )


@stream()
async def stream_handler(request: ResponsesAgentRequest) -> AsyncGenerator[ResponsesAgentStreamEvent, None]:
    user_token = get_user_token()
    mcp_servers = build_mcp_servers(user_token)

    async with Runner.with_mcp_servers(mcp_servers) as runner:
        agent = create_agent(mcp_servers)
        messages = [i.model_dump() for i in request.input]
        result = runner.run_streamed(agent, input=messages)

        async for event in result.stream_events():
            if event.type == "raw_response_event":
                yield event.data.model_dump()
`,

  "start_server.py": `from dotenv import load_dotenv

# Load .env before importing agent so credentials are available at import time
load_dotenv(dotenv_path=".env", override=True)

import agent.agent  # noqa: E402 — registers @invoke and @stream handlers

from mlflow.genai.agent_server import AgentServer, setup_mlflow_git_based_version_tracking

agent_server = AgentServer("ResponsesAgent", enable_chat_proxy=True)
app = agent_server.app  # expose at module level for multi-worker deployments
setup_mlflow_git_based_version_tracking()


def main():
    agent_server.run(app_import_string="agent.start_server:app")
`,

};

const deploymentLog = [
  { time: "Feb 24, 2026, 04:42:55 PM PST", message: "Stopped app successfully" },
  { time: "Feb 24, 2026, 04:42:59 PM PST", message: "Source code downloaded successfully" },
  { time: "Feb 24, 2026, 04:42:59 PM PST", message: "App spec loaded successfully" },
  { time: "Feb 24, 2026, 04:43:03 PM PST", message: "Packages installed successfully" },
  { time: "Feb 24, 2026, 04:43:03 PM PST", message: "App built successfully" },
  { time: "Feb 24, 2026, 04:43:05 PM PST", message: "App started successfully" },
];

const appResources = [
  { key: "experiment", type: "MLflow experiment", details: "2383057602114663", detailsLink: true, permissions: "Can edit" },
];

const apiScopes = [
  { scope: "iam.current-user:read (default)", details: "App's default scope which allows reading the authenticated user's basic information in the IAM system." },
  { scope: "iam.access-control:read (default)", details: "App's default scope which allows reading access control settings and permissions in the IAM system." },
];

const codeExamples = {
  main: `# cfg with auth for Service Principal
sp_cfg = sdk.config.Config()

# request handler
async def query(user, request: gr.Request):
  # user's email
  email = request.headers.get("X-Forwarded-Email")

  # queries the database (or cache) to fetch user session using the SP
  user_session = get_user_session(sp_cfg, email)

  # user's access token
  user_token = request.headers.get("X-Forwarded-Access-Token")

  # queries the SQL Warehouse on behalf of the end-user
  result = query_warehouse(user_token)

  # save stats in user session
  save_user_session(sp_cfg, email)

  return result`,
  dashFlask: `user_token = flask.request.headers.get('X-Forwarded-Access-Token')`,
  gradio: `user_token = request.headers.get('X-Forwarded-Access-Token') # where 'request' is a parameter of your callback`,
  shiny: `user_token = session.http_conn.headers.get('X-Forwarded-Access-Token', None) # where 'session' is a parameter of your server function`,
  streamlit: `user_token = st.context.headers.get('X-Forwarded-Access-Token')`,
};

interface McpToolPermission {
  toolName: string;
  enabled: boolean;
}

interface McpServerPermission {
  serverName: string;
  enabled: boolean;
  authMode: "user" | "service_principal";
  tools: McpToolPermission[];
  expanded: boolean;
}

function CodeBlock({ code, id }: { code: string; id: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative">
      <div className="bg-muted/60 border border-border rounded-md overflow-hidden">
        <div className="flex items-center justify-between px-3 py-1.5 border-b border-border bg-muted/80">
          <span className="text-xs text-muted-foreground font-medium">Example</span>
          <button
            onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
            className="p-1 hover:bg-accent rounded transition-colors"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5 text-muted-foreground" />}
          </button>
        </div>
        <pre className="p-3 text-xs font-mono text-foreground overflow-x-auto whitespace-pre-wrap">{code}</pre>
      </div>
    </div>
  );
}

export default function AgentDetailPage() {
  const params = useParams();
  const agentName = decodeURIComponent(params.agent as string);
  const { mcpConnections } = useAIGateway();
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [activeCodeFile, setActiveCodeFile] = useState<CodeFile>("agent.py");
  const [codeCopied, setCodeCopied] = useState(false);
  const [howToGuideOpen, setHowToGuideOpen] = useState(true);
  const [copiedSp, setCopiedSp] = useState(false);
  const [copiedClientId, setCopiedClientId] = useState(false);

  const servicePrincipal = `app-22axid ${agentName}`;
  const oauthClientId = "c692dd7c-b4c2-42d2-bf77-3f4a01a9dc0";
  const appUrl = `https://${agentName}-6051.apps.databricks.com`;
  const sourcePath = `/Workspace/Users/zeyi.f@databricks.com/databricks_apps/${agentName}`;

  // MCP Tools state — initialize from mcpConnections
  const [mcpPermissions, setMcpPermissions] = useState<McpServerPermission[]>(() =>
    mcpConnections.map((conn) => ({
      serverName: conn.name,
      enabled: conn.name === "databricks-genie" || conn.name === "glean-search",
      authMode: "user" as "user" | "service_principal",
      tools: (conn.tools ?? []).map((t) => ({ toolName: t.name, enabled: t.enabled })),
      expanded: false,
    }))
  );

  // Single source of truth — derived from mcpPermissions, shared by both the preview and Browse Code tab
  const mcpJsonStr = buildMcpJson(mcpPermissions, mcpConnections);
  const codeFiles: Record<CodeFile, string> = { ...staticCodeFiles, "mcp.json": mcpJsonStr };

  function toggleServerExpanded(serverName: string) {
    setMcpPermissions((prev) =>
      prev.map((s) => s.serverName === serverName ? { ...s, expanded: !s.expanded } : s)
    );
  }

  function toggleServerEnabled(serverName: string) {
    setMcpPermissions((prev) =>
      prev.map((s) => s.serverName === serverName ? { ...s, enabled: !s.enabled } : s)
    );
  }

  function setServerAuthMode(serverName: string, mode: "user" | "service_principal") {
    setMcpPermissions((prev) =>
      prev.map((s) => s.serverName === serverName ? { ...s, authMode: mode } : s)
    );
  }

  function toggleToolEnabled(serverName: string, toolName: string) {
    setMcpPermissions((prev) =>
      prev.map((s) =>
        s.serverName === serverName
          ? { ...s, tools: s.tools.map((t) => t.toolName === toolName ? { ...t, enabled: !t.enabled } : t) }
          : s
      )
    );
  }

  const tabs: { id: Tab; label: string; badge?: string; icon?: React.ReactNode }[] = [
    { id: "overview", label: "Overview" },
    { id: "authorization", label: "Authorization" },
    { id: "mcp-permissions", label: "MCP Tools", icon: <Lightbulb className="h-3.5 w-3.5" /> },
    { id: "browse-code", label: "Browse Code", icon: <Lightbulb className="h-3.5 w-3.5" /> },
    { id: "deployments", label: "Deployments" },
    { id: "logs", label: "Logs" },
    { id: "insights", label: "Insights", badge: "Beta" },
    { id: "environment", label: "Environment" },
  ];

  return (
    <WorkspaceShell>
      <div className="p-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-3">
          <Link href="#" className="hover:text-foreground transition-colors">Compute</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/agents" className="hover:text-foreground transition-colors">Apps</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground">{agentName}</span>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 bg-muted rounded flex items-center justify-center">
              <span className="text-[10px] font-bold text-muted-foreground">A</span>
            </div>
            <h1 className="text-lg font-semibold">{agentName}</h1>
            <button className="p-1 hover:bg-accent rounded transition-colors">
              <Star className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 text-xs border border-border rounded-md hover:bg-accent transition-colors">
              Send feedback
            </button>
            <button className="p-1.5 border border-border rounded-md hover:bg-accent transition-colors text-muted-foreground">
              <span className="text-sm leading-none">···</span>
            </button>
            <button className="px-3 py-1.5 text-xs border border-border rounded-md hover:bg-accent transition-colors">
              Edit
            </button>
            <button className="px-3 py-1.5 text-xs border border-border rounded-md hover:bg-accent transition-colors">
              Permissions
            </button>
            <button className="px-3 py-1.5 text-xs bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
              Deploy
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-3 py-2 text-sm font-medium border-b-2 transition-colors inline-flex items-center gap-1.5",
                activeTab === tab.id
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.icon && <span className="text-amber-500">{tab.icon}</span>}
              {tab.label}
              {tab.badge && (
                <span className="text-[10px] px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-medium">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="flex gap-6">
            {/* Main content */}
            <div className="flex-1 min-w-0">
              {/* App preview */}
              <div className="border border-border rounded-lg bg-muted/20 flex items-center justify-center h-40 mb-6">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Image className="h-8 w-8 opacity-30" />
                  <Link href={appUrl} target="_blank" className="text-xs text-primary hover:underline inline-flex items-center gap-1">
                    Preview <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>

              {/* Deployment section */}
              <div className="mb-6">
                <h2 className="text-sm font-semibold mb-2">Deployment</h2>
                <div className="text-xs text-muted-foreground mb-3 font-mono truncate">
                  Source: {sourcePath}_2026_02_26-00_40/agent_app.py
                </div>
                <div className="flex items-center gap-2 text-xs text-green-700 mb-3">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Last deploy completed 2 hours ago</span>
                </div>
                <div className="space-y-1">
                  {deploymentLog.map((entry, i) => (
                    <div key={i} className="flex items-start gap-3 text-xs">
                      <span className="text-muted-foreground tabular-nums shrink-0">{entry.time}</span>
                      <span className="flex items-center gap-1.5 text-green-700">
                        <CheckCircle2 className="h-3 w-3 shrink-0" />
                        {entry.message}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* App resources */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-sm font-semibold">App resources</h2>
                  <button className="px-2.5 py-1 text-xs border border-border rounded-md hover:bg-accent transition-colors">
                    Edit
                  </button>
                </div>
                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/50 border-b border-border">
                        <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs">Key</th>
                        <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs">Type</th>
                        <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs">Details</th>
                        <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs">Permissions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appResources.map((r) => (
                        <tr key={r.key} className="border-b border-border last:border-b-0">
                          <td className="px-4 py-2.5 text-[13px]">{r.key}</td>
                          <td className="px-4 py-2.5 text-muted-foreground text-[13px]">{r.type}</td>
                          <td className="px-4 py-2.5 text-[13px]">
                            {r.detailsLink ? (
                              <Link href="#" className="text-primary hover:underline inline-flex items-center gap-1">
                                {r.details} <ExternalLink className="h-3 w-3" />
                              </Link>
                            ) : r.details}
                          </td>
                          <td className="px-4 py-2.5 text-muted-foreground text-[13px]">{r.permissions}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right sidebar */}
            <div className="w-64 shrink-0 space-y-4">
              {/* App status */}
              <div className="border border-border rounded-lg p-4 space-y-3">
                <div>
                  <div className="text-xs font-medium text-muted-foreground mb-1.5">App status</div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500 shrink-0" />
                    <span className="text-sm font-medium text-green-700">Running</span>
                  </div>
                  <Link href={appUrl} target="_blank" className="text-xs text-primary hover:underline inline-flex items-center gap-1 mt-1 truncate max-w-full">
                    {appUrl.replace("https://", "").slice(0, 32)}...
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </Link>
                </div>
                <div>
                  <div className="text-xs font-medium text-muted-foreground mb-1">Compute status</div>
                  <span className="text-xs text-foreground">Active</span>
                </div>
              </div>

              {/* Source */}
              <div className="border border-border rounded-lg p-4">
                <div className="text-xs font-medium text-muted-foreground mb-1.5">Source</div>
                <p className="text-xs text-foreground font-mono break-all">{sourcePath}</p>
              </div>
            </div>
          </div>
        )}

        {/* Authorization Tab */}
        {activeTab === "authorization" && (
          <div className="flex gap-6">
            {/* Main content */}
            <div className="flex-1 min-w-0 space-y-6">
              {/* App authorization */}
              <div>
                <h2 className="text-sm font-semibold mb-3">App authorization</h2>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-muted-foreground">Service principal</span>
                  <span className="text-xs font-mono font-medium">{servicePrincipal}</span>
                  <button
                    onClick={() => { navigator.clipboard.writeText(servicePrincipal); setCopiedSp(true); setTimeout(() => setCopiedSp(false), 2000); }}
                    className="p-0.5 hover:bg-accent rounded transition-colors"
                  >
                    {copiedSp ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5 text-muted-foreground" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl">
                  Use this service principal to execute actions on behalf of the app. The service principal&apos;s client ID and secret are available in your app as environment variables{" "}
                  <code className="px-1 py-0.5 bg-muted rounded text-[11px] font-mono">DATABRICKS_CLIENT_ID</code>{" "}
                  and{" "}
                  <code className="px-1 py-0.5 bg-muted rounded text-[11px] font-mono">DATABRICKS_CLIENT_SECRET</code>.
                </p>
              </div>

              {/* Divider */}
              <div className="border-t border-border" />

              {/* User authorization */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <h2 className="text-sm font-semibold">User authorization</h2>
                  <span className="text-[10px] px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-medium">Preview</span>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-muted-foreground">OAuth2 App Client ID</span>
                  <span className="text-xs font-mono">{oauthClientId}</span>
                  <button
                    onClick={() => { navigator.clipboard.writeText(oauthClientId); setCopiedClientId(true); setTimeout(() => setCopiedClientId(false), 2000); }}
                    className="p-0.5 hover:bg-accent rounded transition-colors"
                  >
                    {copiedClientId ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5 text-muted-foreground" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl mb-4">
                  Developers must request additional scopes for expanded access. The user&apos;s API downscoped access token is included in the request header as{" "}
                  <code className="px-1 py-0.5 bg-muted rounded text-[11px] font-mono">x-forwarded-access-token</code>.{" "}
                  <Link href="#" className="text-primary hover:underline inline-flex items-center gap-0.5">
                    Learn more <ExternalLink className="h-3 w-3" />
                  </Link>
                </p>

                {/* API Scopes table */}
                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/50 border-b border-border">
                        <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs">API Scopes</th>
                        <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs">Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {apiScopes.map((scope) => (
                        <tr key={scope.scope} className="border-b border-border last:border-b-0">
                          <td className="px-4 py-2.5 text-[13px] font-mono whitespace-nowrap">{scope.scope}</td>
                          <td className="px-4 py-2.5 text-muted-foreground text-[13px]">{scope.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* How to guide */}
              <div className="border border-border rounded-lg overflow-hidden">
                <button
                  onClick={() => setHowToGuideOpen(!howToGuideOpen)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <span className="text-sm font-medium">How to guide</span>
                  {howToGuideOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                </button>
                {howToGuideOpen && (
                  <div className="p-4 space-y-4">
                    <div>
                      <h3 className="text-sm font-semibold mb-1">Using the app and user authorization</h3>
                      <p className="text-xs text-muted-foreground mb-3">
                        Example usage to access Databricks resources with a service principal and user credentials:
                      </p>
                      <CodeBlock code={codeExamples.main} id="main" />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold mb-2">Getting HTTP headers</h3>
                      <p className="text-xs text-muted-foreground mb-3">Different frameworks have different ways to get HTTP headers.</p>

                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Dash and Flask:</p>
                          <CodeBlock code={codeExamples.dashFlask} id="flask" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Gradio:</p>
                          <CodeBlock code={codeExamples.gradio} id="gradio" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Shiny:</p>
                          <CodeBlock code={codeExamples.shiny} id="shiny" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Streamlit:</p>
                          <CodeBlock code={codeExamples.streamlit} id="streamlit" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right sidebar — Best practices */}
            <div className="w-64 shrink-0">
              <div className="border border-border rounded-lg p-4">
                <h3 className="text-xs font-semibold mb-2">Best practices</h3>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                  Use on behalf of service principal to ensure the app can access datasources regardless of the user&apos;s permissions. For example, use on behalf of the service principal to store application state.
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Use on behalf of the user to ensure the user only sees data or manages resources they have access to. For example, use on behalf of user to respect fine-grained permissions in Unity Catalog.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* MCP Tools Tab */}
        {activeTab === "mcp-permissions" && (
          <div className="flex gap-6">
            {/* Main content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-semibold">MCP Tools</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Configure which MCP services and tools this agent can access. For OAuth-authenticated services, set whether requests are made on behalf of the user or the agent&apos;s service principal.
                  </p>
                </div>
                <button className="px-3 py-1.5 text-xs bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
                  Save changes
                </button>
              </div>

              <div className="space-y-2">
                {mcpPermissions.map((serverPerm) => {
                  const conn = mcpConnections.find((c) => c.name === serverPerm.serverName);
                  if (!conn) return null;
                  const isDatabricks = conn.catalog === "system";
                  const enabledToolCount = serverPerm.tools.filter((t) => t.enabled).length;

                  return (
                    <div
                      key={serverPerm.serverName}
                      className={cn(
                        "border rounded-lg overflow-hidden transition-colors",
                        serverPerm.enabled ? "border-border" : "border-border/50 opacity-60"
                      )}
                    >
                      {/* Server header */}
                      <div className="flex items-center gap-3 px-4 py-3 bg-muted/20">
                        {/* Enable toggle */}
                        <button
                          onClick={() => toggleServerEnabled(serverPerm.serverName)}
                          className={cn(
                            "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus:outline-none",
                            serverPerm.enabled ? "bg-primary" : "bg-muted-foreground/30"
                          )}
                        >
                          <span
                            className={cn(
                              "inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform",
                              serverPerm.enabled ? "translate-x-4" : "translate-x-0.5"
                            )}
                          />
                        </button>

                        {/* Server icon + name */}
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <div className={cn(
                            "h-6 w-6 rounded flex items-center justify-center shrink-0",
                            isDatabricks ? "bg-orange-100" : "bg-blue-50"
                          )}>
                            <Server className={cn("h-3.5 w-3.5", isDatabricks ? "text-orange-600" : "text-blue-600")} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium truncate">{serverPerm.serverName}</span>
                              <span className={cn(
                                "text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0",
                                isDatabricks ? "bg-orange-100 text-orange-700" : "bg-blue-50 text-blue-700"
                              )}>
                                {isDatabricks ? "Databricks Managed" : "External"}
                              </span>
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              {enabledToolCount} of {serverPerm.tools.length} tools enabled
                            </div>
                          </div>
                        </div>

                        {/* Expand/collapse */}
                        {serverPerm.tools.length > 0 && (
                          <button
                            onClick={() => toggleServerExpanded(serverPerm.serverName)}
                            className="p-1 hover:bg-accent rounded transition-colors shrink-0"
                          >
                            {serverPerm.expanded
                              ? <ChevronUp className="h-4 w-4 text-muted-foreground" />
                              : <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            }
                          </button>
                        )}
                      </div>

                      {/* Tools list */}
                      {serverPerm.expanded && serverPerm.tools.length > 0 && (
                        <div className="border-t border-border">
                          <div className="px-4 py-1.5 bg-muted/10 border-b border-border">
                            <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Tools</span>
                          </div>
                          {serverPerm.tools.map((toolPerm) => {
                            const toolInfo = conn.tools?.find((t) => t.name === toolPerm.toolName);
                            return (
                              <div key={toolPerm.toolName} className="flex items-center gap-3 px-4 py-2.5 border-b border-border/50 last:border-b-0 hover:bg-muted/20 transition-colors">
                                <button
                                  onClick={() => toggleToolEnabled(serverPerm.serverName, toolPerm.toolName)}
                                  disabled={!serverPerm.enabled}
                                  className={cn(
                                    "relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors focus:outline-none",
                                    !serverPerm.enabled ? "opacity-40 cursor-not-allowed" : "",
                                    toolPerm.enabled ? "bg-primary" : "bg-muted-foreground/30"
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "inline-block h-3 w-3 transform rounded-full bg-white shadow transition-transform",
                                      toolPerm.enabled ? "translate-x-3.5" : "translate-x-0.5"
                                    )}
                                  />
                                </button>
                                <Wrench className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-mono font-medium">{toolPerm.toolName}</div>
                                  {toolInfo && (
                                    <div className="text-[11px] text-muted-foreground truncate">{toolInfo.description}</div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Generated mcp.json preview */}
              <div className="mt-6 border border-border rounded-lg overflow-hidden">
                <div className="flex items-start justify-between px-4 py-3 border-b border-border bg-muted/30">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <FileCode className="h-3.5 w-3.5 text-amber-500" />
                      <span className="text-xs font-semibold font-mono">mcp.json</span>
                      <span className="text-[10px] px-1.5 py-0.5 bg-green-100 text-green-700 rounded font-medium">Auto-generated</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed max-w-lg">
                      This file is generated from the permissions above and written to the root of the agent&apos;s source directory at deploy time. Your agent code can load it at startup to discover which MCP services and tools are available.
                    </p>
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(mcpJsonStr)}
                    className="ml-4 p-1.5 hover:bg-accent rounded transition-colors shrink-0 mt-0.5"
                    title="Copy to clipboard"
                  >
                    <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                </div>
                {mcpPermissions.every((s) => !s.enabled) ? (
                  <div className="px-4 py-8 text-center text-xs text-muted-foreground">
                    No MCP services enabled — enable at least one service above to see the generated config.
                  </div>
                ) : (
                  <pre className="p-4 text-xs font-mono leading-relaxed text-foreground overflow-x-auto bg-muted/10 whitespace-pre">{mcpJsonStr}</pre>
                )}
              </div>
            </div>

            {/* Right sidebar */}
            <div className="w-64 shrink-0 space-y-4">
              <div className="border border-border rounded-lg p-4">
                <h3 className="text-xs font-semibold mb-2">About MCP Tools</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  MCP tool access is enforced at the AI Gateway layer using Unity Catalog privilege grants.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Browse Code Tab */}
        {activeTab === "browse-code" && (
          <div className="flex gap-0 border border-border rounded-lg overflow-hidden h-[600px]">
            {/* File tree */}
            <div className="w-48 shrink-0 bg-muted/30 border-r border-border flex flex-col">
              <div className="px-3 py-2 border-b border-border">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Files</span>
              </div>
              <div className="flex-1 py-1">
                {(Object.keys(codeFiles) as CodeFile[]).map((filename) => {
                  const isJson = filename.endsWith(".json");
                  return (
                    <button
                      key={filename}
                      onClick={() => { setActiveCodeFile(filename); setCodeCopied(false); }}
                      className={cn(
                        "w-full flex items-center gap-2 px-3 py-1.5 text-xs text-left transition-colors",
                        activeCodeFile === filename
                          ? "bg-background text-foreground font-medium"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      )}
                    >
                      <FileCode className={cn("h-3.5 w-3.5 shrink-0", isJson ? "text-amber-500" : "text-blue-500")} />
                      {filename}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Code viewer */}
            <div className="flex-1 flex flex-col min-w-0 bg-background">
              {/* Toolbar */}
              <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/20">
                <span className="text-xs font-mono text-muted-foreground">{activeCodeFile}</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(codeFiles[activeCodeFile]);
                    setCodeCopied(true);
                    setTimeout(() => setCodeCopied(false), 2000);
                  }}
                  className="flex items-center gap-1.5 px-2 py-1 text-xs border border-border rounded-md hover:bg-accent transition-colors"
                >
                  {codeCopied
                    ? <><Check className="h-3 w-3 text-green-600" /> Copied</>
                    : <><Copy className="h-3 w-3" /> Copy</>
                  }
                </button>
              </div>

              {/* Code content */}
              <div className="flex-1 overflow-auto">
                <pre className="p-4 text-xs font-mono leading-relaxed text-foreground whitespace-pre min-w-0">
                  <code>{codeFiles[activeCodeFile]}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Stub tabs */}
        {(activeTab === "deployments" || activeTab === "logs" || activeTab === "insights" || activeTab === "environment") && (
          <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
            {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} — coming soon
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
