"use client";

import { WorkspaceShell } from "@/components/workspace-shell";
import {
  ChevronRight,
  ChevronDown,
  Database,
  Table2,
  Box,
  Search,
  Star,
  Clock,
  Sparkles,
  Plus,
  Share2,
  Link2,
  Settings,
  Folder,
  Cog,
  CheckCircle2,
  ExternalLink,
  Pencil,
  MoreHorizontal,
  Trash2,
  Cable,
  KeyRound,
  ShieldCheck,
  Copy,
  Lock,
  MessageSquare,
  Terminal,
  Circle,
  Zap,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useAIGateway } from "@/lib/ai-gateway-context";

import {
  getEndpointUrl,
  getCurlSnippet,
  getPythonSnippet,
  getSqlSnippet,
  getRouteSummary,
} from "@/lib/llm-endpoints";
import type { LLMEndpoint } from "@/lib/llm-endpoints";
import { databricksModels, type Connection } from "@/lib/models";

// Models inside system.ai from the screenshot
const systemAiModels = [
  "bge_base_en_v1_5",
  "bge_large_en_v1_5",
  "bge_m3",
  "bge_small_en_v1_5",
  "chronos-t5-large",
  "claude-3-7-sonnet",
  "claude-haiku-4-5",
  "claude-opus-4-1",
  "claude-opus-4-5",
  "claude-opus-4-6",
  "claude-sonnet-4",
  "claude-sonnet-4-5",
  "claude-sonnet-4-6",
  "gemini-2-5-flash",
  "gemini-2-5-pro",
  "gemini-2-6-pro",
  "gemini-3-flash",
  "gemini-3-pro",
  "gpt-5",
  "gpt-5-1",
  "gpt-5-1-codex-max",
  "gpt-5-1-codex-mini",
  "gpt-5-2",
  "gpt-5-mini",
  "gpt-5-nano",
  "dbrx_base",
  "dbrx_instruct",
  "deepseek-llama-r1-70b",
  "finetuned-llama-4",
  "gemma-3-12b-it",
  "gpt-oss-120b",
  "gpt-oss-20b",
  "kimi-k2.5",
];

// Other top-level catalog items
const otherCatalogs = [
  "ai_gateway_e2e_test",
  "ai-builder",
  "ai-gateway-load-test",
  "algo",
  "ani",
  "ayushi",
  "bay",
  "cmk-bugbash",
  "databricks_ai_bridge_integration_tests",
  "de_test",
  "fmapi_e2e_test",
  "fmapi_perf",
  "jiuyangzhao",
  "jioseph",
  "kdas",
  "kenneth_choi",
  "kie",
  "main",
  "mattding",
  "mattding-genie",
  "measuring",
  "mono",
  "orn",
  "oscarmod",
  "private_repo",
  "qimin",
  "rag",
  "retail_prod",
  "shaytan_diss",
  "test",
];

// Suggested items
const suggestedItems = [
  { name: "suresh", subtitle: "rag", type: "Schema" as const, reason: "You viewed - 3 hours ago" },
  { name: "e2e_metrics_test_oai_responses_8b805be1_payload", subtitle: "ai_gateway_e2e_test.default", type: "Table" as const, reason: "You viewed - 3 days ago" },
  { name: "e2e_metrics_test_oai_responses_84e89d4c_payload", subtitle: "ai_gateway_e2e_test.default", type: "Table" as const, reason: "You viewed - 3 days ago" },
  { name: "databricks-claude-opus-4-5_payload", subtitle: "ai_gateway_e2e_test.default", type: "Table" as const, reason: "You viewed - 6 days ago" },
  { name: "databricks-claude-sonnet-4-5_payload", subtitle: "main.kevin_stumpf_test", type: "Table" as const, reason: "You viewed - 6 days ago" },
  { name: "meta-llama_v3_1_70b_instruct", subtitle: "system.ai", type: "Model" as const, reason: "You viewed - 3 days ago" },
  { name: "meta-llama_llama-3_3-70b-instruct", subtitle: "sw/models", type: "Model" as const, reason: "You viewed - 3 days ago" },
  { name: "e2e_inference_table_test_7b0d5728_payload", subtitle: "ai_gateway_e2e_test.default", type: "Table" as const, reason: "You viewed - 19 days ago" },
  { name: "claude-opus-4-5", subtitle: "system.ai", type: "Model" as const, reason: "You viewed - 15 days ago" },
  { name: "gpt-oss-120b", subtitle: "system.ai", type: "Model" as const, reason: "You viewed - 18 days ago" },
  { name: "claude-sonnet-4-5", subtitle: "system.ai", type: "Model" as const, reason: "You viewed - 16 days ago" },
  { name: "claude-opus-4-1", subtitle: "system.ai", type: "Model" as const, reason: "You viewed - 20 days ago" },
];

// Derive model provider from name for description text
function getModelProvider(name: string): { provider: string; detailPage: string } {
  if (name.includes("claude") || name.includes("sonnet") || name.includes("haiku") || name.includes("opus")) {
    return { provider: "Anthropic", detailPage: "the Anthropic model detail page" };
  }
  if (name.includes("gemini") || name.includes("gemma")) {
    return { provider: "Google", detailPage: "the Google model detail page" };
  }
  if (name.includes("gpt") || name.includes("gpt-oss")) {
    return { provider: "OpenAI", detailPage: "the OpenAI model detail page" };
  }
  if (name.includes("llama") || name.includes("deepseek")) {
    return { provider: "Meta", detailPage: "the Meta model detail page" };
  }
  if (name.includes("dbrx")) {
    return { provider: "Databricks", detailPage: "the Databricks model detail page" };
  }
  return { provider: "the provider", detailPage: "the model detail page" };
}

function TypeIcon({ type }: { type: "Schema" | "Table" | "Model" }) {
  switch (type) {
    case "Schema":
      return <Database className="h-4 w-4 text-muted-foreground" />;
    case "Table":
      return <Table2 className="h-4 w-4 text-muted-foreground" />;
    case "Model":
      return <Box className="h-4 w-4 text-muted-foreground" />;
  }
}

function CatalogIcon() {
  return <Database className="h-3.5 w-3.5 text-muted-foreground shrink-0" />;
}

function SchemaIcon() {
  return <Database className="h-3.5 w-3.5 text-muted-foreground shrink-0" />;
}

function ModelIcon() {
  return <Cog className="h-3.5 w-3.5 text-muted-foreground shrink-0" />;
}

/** Generic expandable tree node */
function TreeNode({
  label,
  icon,
  depth,
  defaultExpanded = false,
  badge,
  selected,
  onSelect,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  depth: number;
  defaultExpanded?: boolean;
  badge?: React.ReactNode;
  selected?: boolean;
  onSelect?: () => void;
  children?: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const hasChildren = !!children;

  // Auto-expand when defaultExpanded changes to true (e.g. deep-link navigation)
  useEffect(() => {
    if (defaultExpanded) setExpanded(true);
  }, [defaultExpanded]);

  return (
    <>
      <button
        onClick={() => {
          if (hasChildren) setExpanded(!expanded);
          if (onSelect) onSelect();
        }}
        className={cn(
          "flex items-center gap-1.5 w-full py-1 text-[13px] rounded-sm transition-colors text-left",
          selected
            ? "bg-primary/10 text-primary font-medium"
            : "hover:bg-accent/50"
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        {hasChildren ? (
          expanded ? (
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          )
        ) : (
          <span className="w-3.5 shrink-0" />
        )}
        {icon}
        <span className="truncate">{label}</span>
        {badge}
      </button>
      {expanded && children}
    </>
  );
}

/** Clickable leaf node for models */
function TreeModelLeaf({
  label,
  depth,
  selected,
  onClick,
}: {
  label: string;
  depth: number;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 w-full py-1 text-[13px] rounded-sm transition-colors text-left",
        selected
          ? "bg-primary/10 text-primary font-medium"
          : "hover:bg-accent/50"
      )}
      style={{ paddingLeft: `${depth * 16 + 8 + 20}px` }}
    >
      <ModelIcon />
      <span className="truncate">{label}</span>
    </button>
  );
}

/** Clickable leaf node for connections (external_model_provider) */
function TreeConnectionLeaf({
  label,
  depth,
  selected,
  onClick,
}: {
  label: string;
  depth: number;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 w-full py-1 text-[13px] rounded-sm transition-colors text-left",
        selected
          ? "bg-primary/10 text-primary font-medium"
          : "hover:bg-accent/50"
      )}
      style={{ paddingLeft: `${depth * 16 + 8 + 20}px` }}
    >
      <Cable className="h-3.5 w-3.5 text-blue-500 shrink-0" />
      <span className="truncate">{label}</span>
    </button>
  );
}

/** Clickable leaf node for ai-gateway endpoints */
function TreeGatewayLeaf({
  label,
  depth,
  selected,
  onClick,
}: {
  label: string;
  depth: number;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 w-full py-1 text-[13px] rounded-sm transition-colors text-left",
        selected
          ? "bg-primary/10 text-primary font-medium"
          : "hover:bg-accent/50"
      )}
      style={{ paddingLeft: `${depth * 16 + 8 + 20}px` }}
    >
      <Zap className="h-3.5 w-3.5 text-amber-500 shrink-0" />
      <span className="truncate">{label}</span>
    </button>
  );
}

/** MCP connection tree node: expandable with child tool leaves */
function TreeMCPConnectionNode({
  connection,
  depth,
  selected,
  onSelectConnection,
}: {
  connection: Connection;
  depth: number;
  selected: boolean;
  onSelectConnection: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const tools = connection.tools || [];

  return (
    <>
      <button
        onClick={() => {
          setExpanded(!expanded);
          onSelectConnection();
        }}
        className={cn(
          "flex items-center gap-1.5 w-full py-1 text-[13px] rounded-sm transition-colors text-left",
          selected
            ? "bg-primary/10 text-primary font-medium"
            : "hover:bg-accent/50"
        )}
        style={{ paddingLeft: `${depth * 16 + 8 + 20}px` }}
      >
        {tools.length > 0 ? (
          expanded ? (
            <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />
          ) : (
            <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
          )
        ) : (
          <span className="w-3 shrink-0" />
        )}
        <Wrench className="h-3.5 w-3.5 text-violet-500 shrink-0" />
        <span className="truncate">{connection.name}</span>
      </button>
      {expanded && tools.map((tool) => (
        <button
          key={tool.name}
          onClick={onSelectConnection}
          className="flex items-center gap-1.5 w-full py-1 text-[13px] rounded-sm transition-colors text-left hover:bg-accent/50"
          style={{ paddingLeft: `${(depth + 1) * 16 + 8 + 20}px` }}
        >
          <Circle className="h-2.5 w-2.5 text-muted-foreground shrink-0" />
          <span className="truncate text-muted-foreground">{tool.name}</span>
        </button>
      ))}
    </>
  );
}

/** Connection detail view shown in the right panel -- handles both external_model_provider and mcp_endpoint */
function ConnectionDetailView({ connectionName }: { connectionName: string }) {
  const { connections } = useAIGateway();
  const connection = connections.find((c) => c.name === connectionName);
  const [detailTab, setDetailTab] = useState<"overview" | "access-policies">("overview");
  const [policyPrincipal, setPolicyPrincipal] = useState("user@company.com");
  const [toolPattern, setToolPattern] = useState("*");
  const [policyName, setPolicyName] = useState("allow_tool_access");
  const [policyType, setPolicyType] = useState<"GRANT" | "DENY">("GRANT");
  const [policies, setPolicies] = useState([
    { type: "GRANT" as const, rule: "default_allow_all_users", principal: "account users", condition: "FOR TOOLS", setBy: "system", isDefault: true },
    { type: "GRANT" as const, rule: "allow_all_tools", principal: "ai-eng@company.com", condition: "FOR TOOLS", setBy: "kevin.stumpf@company.com", isDefault: false },
    { type: "GRANT" as const, rule: "allow_search_tools", principal: "agent-mcp-prototype", condition: "FOR TOOLS WHEN tool_name LIKE 'search_%'", setBy: "kevin.stumpf@company.com", isDefault: false },
    { type: "DENY" as const, rule: "deny_get_tools_external", principal: "external-partners-group", condition: "FOR TOOLS WHEN tool_name LIKE 'get_%'", setBy: "admin@company.com", isDefault: false },
  ]);

  if (!connection) return null;

  const isMCP = connection.type === "mcp_endpoint";

  const toolCondition =
    toolPattern === "*"
      ? "FOR TOOLS"
      : toolPattern.includes("*")
      ? `FOR TOOLS\nWHEN tool_name LIKE '${toolPattern.replace(/\*/g, "%")}'`
      : `FOR TOOLS\nWHEN tool_name = '${toolPattern}'`;

  const policySql = `CREATE POLICY ${policyName}
ON MCP_SERVICE ${connection.catalog}.${connection.schema}.\`${connection.name}\`
${policyType} EXECUTE
TO \`${policyPrincipal}\`
${toolCondition};`;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-6 pt-4 pb-0 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {isMCP ? (
              <Wrench className="h-5 w-5 text-violet-500" />
            ) : (
              <Cable className="h-5 w-5 text-blue-500" />
            )}
            <h1 className="text-lg font-semibold">{connection.name}</h1>
            <span className={cn(
              "px-1.5 py-0.5 text-[10px] font-semibold uppercase rounded",
              isMCP
                ? "bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300"
                : "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
            )}>
              {isMCP ? "MCP Service" : "Connection"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-1.5 hover:bg-accent rounded">
              <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
            </button>
            <button className="flex items-center gap-1.5 px-3 h-8 text-sm border border-border rounded-md hover:bg-accent transition-colors">
              <Share2 className="h-3.5 w-3.5" />
              Share
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-0">
          <button
            onClick={() => setDetailTab("overview")}
            className={cn(
              "px-4 py-2 text-sm font-medium border-b-2 transition-colors",
              detailTab === "overview" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            Overview
          </button>
          {isMCP && (
            <button
              onClick={() => setDetailTab("access-policies")}
              className={cn(
                "px-4 py-2 text-sm font-medium border-b-2 transition-colors",
                detailTab === "access-policies" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              Tool access policies
            </button>
          )}
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto">

        {/* Tool access policies tab */}
        {detailTab === "access-policies" && isMCP && (
          <div className="p-6 space-y-6">
            <div>
              <h2 className="text-sm font-semibold mb-1">Tool access policies</h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Define named policies to grant or deny principals access to tools on this MCP service. Policies are evaluated at query time — deny takes precedence over grant. Supports tool name patterns as conditions.
                Use <code className="px-1 py-0.5 bg-muted rounded text-[11px] font-mono">*</code> to match all tools, or a pattern like <code className="px-1 py-0.5 bg-muted rounded text-[11px] font-mono">get_*</code> to match a subset. Policies are managed with <code className="px-1 py-0.5 bg-muted rounded text-[11px] font-mono">CREATE POLICY</code> / <code className="px-1 py-0.5 bg-muted rounded text-[11px] font-mono">DROP POLICY</code>.
              </p>
            </div>

            {/* Policy builder */}
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="px-4 py-3 bg-muted/30 border-b border-border flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">New policy</span>
                {/* GRANT / DENY toggle */}
                <div className="flex items-center rounded-md border border-border overflow-hidden text-xs font-semibold">
                  <button
                    onClick={() => { setPolicyType("GRANT"); setPolicyName((n) => n.startsWith("deny_") ? n.replace("deny_", "allow_") : n); }}
                    className={cn(
                      "px-3 py-1 transition-colors",
                      policyType === "GRANT"
                        ? "bg-emerald-600 text-white"
                        : "bg-background text-muted-foreground hover:bg-muted"
                    )}
                  >
                    GRANT
                  </button>
                  <button
                    onClick={() => { setPolicyType("DENY"); setPolicyName((n) => n.startsWith("allow_") ? n.replace("allow_", "deny_") : n); }}
                    className={cn(
                      "px-3 py-1 transition-colors",
                      policyType === "DENY"
                        ? "bg-red-600 text-white"
                        : "bg-background text-muted-foreground hover:bg-muted"
                    )}
                  >
                    DENY
                  </button>
                </div>
              </div>
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1.5">Policy name</label>
                    <input
                      type="text"
                      value={policyName}
                      onChange={(e) => setPolicyName(e.target.value)}
                      placeholder="e.g. allow_tool_access"
                      className="w-full h-8 px-3 text-sm bg-background border border-border rounded-md outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">Principal</label>
                    <input
                      type="text"
                      value={policyPrincipal}
                      onChange={(e) => setPolicyPrincipal(e.target.value)}
                      placeholder="user@company.com or group-name"
                      className="w-full h-8 px-3 text-sm bg-background border border-border rounded-md outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring font-mono text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">
                    Tool name pattern
                    <span className="ml-1.5 text-[10px] font-normal text-muted-foreground">supports * wildcard — use * for all tools</span>
                  </label>
                  <input
                    type="text"
                    value={toolPattern}
                    onChange={(e) => setToolPattern(e.target.value)}
                    placeholder="e.g. get_* or search_* or *"
                    className="w-full h-8 px-3 text-sm bg-background border border-border rounded-md outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring font-mono text-xs"
                  />
                </div>

                {/* Matching tools preview */}
                {connection.tools && connection.tools.length > 0 && (
                  <div>
                    <div className="text-[11px] text-muted-foreground mb-1.5">
                      Matching tools:{" "}
                      {(() => {
                        const pattern = toolPattern.replace(/\*/g, ".*").replace(/\?/g, ".");
                        const re = new RegExp(`^${pattern}$`);
                        const matches = connection.tools!.filter((t) => re.test(t.name));
                        return matches.length === 0
                          ? <span className="text-muted-foreground/60 italic">none</span>
                          : matches.map((t) => (
                              <code key={t.name} className="mr-1.5 px-1.5 py-0.5 bg-muted rounded text-[11px] font-mono">{t.name}</code>
                            ));
                      })()}
                    </div>
                  </div>
                )}

                {/* Generated SQL */}
                <div>
                  <div className="text-[11px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">Generated SQL</div>
                  <div className="relative bg-muted/40 border border-border rounded-md">
                    <pre className="p-3 text-xs font-mono text-foreground whitespace-pre overflow-x-auto">{policySql}</pre>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      setPolicies((prev) => [...prev, {
                        type: policyType,
                        rule: policyName,
                        principal: policyPrincipal,
                        condition: toolCondition.replace(/\n/g, " "),
                        setBy: "kevin.stumpf@company.com",
                        isDefault: false,
                      }]);
                    }}
                    className={cn(
                      "px-4 py-1.5 text-xs rounded-md transition-colors font-medium text-white",
                      policyType === "DENY" ? "bg-red-600 hover:bg-red-700" : "bg-emerald-600 hover:bg-emerald-700"
                    )}
                  >
                    {policyType === "DENY" ? "Apply deny policy" : "Apply grant policy"}
                  </button>
                </div>
              </div>
            </div>

            {/* Existing policies */}
            <div>
              <h3 className="text-xs font-semibold mb-3">Policies</h3>
              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border">
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground">Type</th>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground">Policy name</th>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground">Principal</th>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground">Condition</th>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground">Created by</th>
                    </tr>
                  </thead>
                  <tbody>
                    {policies.map((row, i) => (
                      <tr key={i} className="border-b border-border last:border-b-0 hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-2.5">
                          <span className={cn(
                            "px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase",
                            row.type === "GRANT"
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400"
                              : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400"
                          )}>
                            {row.type}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 font-mono text-primary">
                          {row.rule}
                          {row.isDefault && (
                            <span className="ml-1.5 text-[10px] text-muted-foreground font-sans">(default)</span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 font-mono">{row.principal}</td>
                        <td className="px-4 py-2.5">
                          <code className="px-1.5 py-0.5 bg-muted rounded font-mono">{row.condition}</code>
                        </td>
                        <td className="px-4 py-2.5 text-muted-foreground">{row.setBy}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Overview tab */}
        {detailTab === "overview" && (
        <div className="flex">
          {/* Main content */}
          <div className="flex-1 p-6">
            {/* Connection Type */}
            <div className="mb-6">
              <h2 className="text-sm font-semibold mb-3">Connection details</h2>
              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <tbody>
                    {!isMCP && (
                      <tr className="border-b border-border">
                        <td className="px-4 py-3 text-muted-foreground font-medium bg-muted/30 w-[200px]">Connection type</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Cable className="h-4 w-4 text-blue-500" />
                            <span className="font-medium">HTTP Connection</span>
                          </div>
                        </td>
                      </tr>
                    )}
                    {isMCP && (
                      <tr className="border-b border-border">
                        <td className="px-4 py-3 text-muted-foreground font-medium bg-muted/30 w-[200px]">Type</td>
                        <td className="px-4 py-3">
                          {connection.managed ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                              Databricks Managed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                              External
                            </span>
                          )}
                        </td>
                      </tr>
                    )}
                    {!isMCP && connection.port && (
                      <tr className="border-b border-border">
                        <td className="px-4 py-3 text-muted-foreground font-medium bg-muted/30 w-[200px]">Port</td>
                        <td className="px-4 py-3 font-mono text-sm">{connection.port}</td>
                      </tr>
                    )}
                    {!isMCP && connection.basePath && (
                      <tr className="border-b border-border">
                        <td className="px-4 py-3 text-muted-foreground font-medium bg-muted/30 w-[200px]">Base path</td>
                        <td className="px-4 py-3">
                          <code className="text-xs bg-muted px-2 py-1 rounded font-mono">{connection.basePath}</code>
                        </td>
                      </tr>
                    )}
                    <tr className="border-b border-border">
                      <td className="px-4 py-3 text-muted-foreground font-medium bg-muted/30">Server URL</td>
                      <td className="px-4 py-3">
                        <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                          {isMCP && !connection.managed
                            ? `https://acme.ai-gateway.cloud.databricks.com/mcp/${connection.catalog}/${connection.schema}/${connection.name}`
                            : connection.host}
                        </code>
                      </td>
                    </tr>
                    {isMCP && !connection.managed && (
                      <tr className="border-b border-border">
                        <td className="px-4 py-3 text-muted-foreground font-medium bg-muted/30">External URL</td>
                        <td className="px-4 py-3">
                          <code className="text-xs bg-muted px-2 py-1 rounded font-mono">{connection.host}</code>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Authentication — hidden for Databricks-managed MCP servers */}
            {!(isMCP && connection.managed) && <div className="mb-6">
              <h2 className="text-sm font-semibold mb-3">Authentication</h2>
              <div className="border border-border rounded-lg p-4 bg-muted/10">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/40">
                    <ShieldCheck className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">
                      {connection.authMethod === "oauth2" ? "OAuth 2.0" :
                       connection.authMethod === "bearer_token" ? "Bearer Token" :
                       connection.authMethod === "mtls" ? "Mutual TLS" : "None"}
                    </div>
                    <div className="text-xs text-muted-foreground">Authentication credentials are configured</div>
                  </div>
                </div>
                {connection.authMethod === "oauth2" && connection.oauthConfig && (
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center gap-2 bg-background border border-border rounded-md px-3 py-2">
                      <span className="text-xs text-muted-foreground w-20 shrink-0">Client ID</span>
                      <code className="text-xs font-mono">{connection.oauthConfig.clientId}</code>
                    </div>
                    <div className="flex items-center gap-2 bg-background border border-border rounded-md px-3 py-2">
                      <span className="text-xs text-muted-foreground w-20 shrink-0">Token URL</span>
                      <code className="text-xs font-mono truncate">{connection.oauthConfig.tokenUrl}</code>
                    </div>
                    <div className="flex items-center gap-2 bg-background border border-border rounded-md px-3 py-2">
                      <span className="text-xs text-muted-foreground w-20 shrink-0">Scopes</span>
                      <div className="flex flex-wrap gap-1">
                        {connection.oauthConfig.scopes.map((scope) => (
                          <span key={scope} className="text-[10px] bg-muted px-1.5 py-0.5 rounded font-mono">{scope}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {connection.authMethod === "bearer_token" && (
                  <div className="flex items-center gap-2 bg-background border border-border rounded-md px-3 py-2.5">
                    <KeyRound className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="flex-1">
                      <span className="text-sm font-mono tracking-wider">••••••••••••••••••••••••</span>
                    </div>
                    <span className="text-xs text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Specified
                    </span>
                  </div>
                )}
                <p className="text-[11px] text-muted-foreground mt-2">
                  {isMCP
                    ? `Credentials are securely stored and used to authenticate requests to the ${connection.name} MCP service.`
                    : `The bearer token is securely stored and used to authenticate HTTP requests to ${connection.host}.`}
                </p>
              </div>
            </div>}

            {/* Tools table (mcp_endpoint only) */}
            {isMCP && connection.tools && connection.tools.length > 0 && (
              <div className="mb-6">
                <h2 className="text-sm font-semibold mb-3">Tools ({connection.tools.length})</h2>
                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Name</th>
                        <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Description</th>
                        <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Type</th>
                        <th className="text-right px-4 py-2.5 font-medium text-muted-foreground text-xs">Total Calls</th>
                      </tr>
                    </thead>
                    <tbody>
                      {connection.tools.map((tool) => (
                        <tr key={tool.name} className="border-b border-border last:border-b-0 hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-2.5 font-medium">
                            <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">{tool.name}</code>
                          </td>
                          <td className="px-4 py-2.5 text-muted-foreground">{tool.description}</td>
                          <td className="px-4 py-2.5">
                            <span className="text-[11px] px-2 py-0.5 bg-muted rounded-full text-muted-foreground">{tool.type}</span>
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">{tool.totalCalls.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}


            {/* Comment / description */}
            {connection.comment && (
              <div className="mb-6">
                <h2 className="text-sm font-semibold mb-3">Description</h2>
                <p className="text-sm text-muted-foreground">{connection.comment}</p>
              </div>
            )}
          </div>

          {/* Right sidebar */}
          <div className="w-[260px] border-l border-border p-5 shrink-0 bg-muted/10">
            <h3 className="text-sm font-semibold mb-3">About this connection</h3>
            <div className="space-y-3 text-xs">
              <div>
                <div className="text-muted-foreground mb-0.5">Catalog</div>
                <div className="font-medium">{connection.catalog}</div>
              </div>
              <div>
                <div className="text-muted-foreground mb-0.5">Schema</div>
                <div className="font-medium">{connection.schema}</div>
              </div>
              <div>
                <div className="text-muted-foreground mb-0.5">Type</div>
                <div className="font-medium">{connection.type === "mcp_endpoint" ? "MCP Service" : "HTTP Connection"}</div>
              </div>
              <div>
                <div className="text-muted-foreground mb-0.5">Created at</div>
                <div className="font-medium">{new Date(connection.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</div>
              </div>
              <div>
                <div className="text-muted-foreground mb-0.5">Created by</div>
                <div className="font-medium flex items-center gap-1">
                  {connection.createdBy}
                  <ExternalLink className="h-3 w-3 text-muted-foreground" />
                </div>
              </div>
            </div>

            {isMCP && (
              <div className="border-t border-border pt-4 mt-4 space-y-3">
                {/* Usage logs */}
                <div className="flex items-start gap-2">
                  {connection.hasUsageLogs ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  )}
                  <div className="flex-1">
                    <div className="text-xs font-medium">Usage tracking</div>
                    {connection.hasUsageLogs && (
                      <a href="#" className="text-[11px] text-primary hover:underline">
                        system.ai_gateway.usage
                      </a>
                    )}
                  </div>
                </div>

                {/* Inference table */}
                <div className="flex items-center gap-2">
                  {connection.hasInferenceTable ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                  )}
                  <div className="flex-1">
                    <div className="text-xs font-medium">Inference table</div>
                  </div>
                  {!connection.hasInferenceTable && (
                    <button className="text-[11px] px-2 py-0.5 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors shrink-0">
                      Set up
                    </button>
                  )}
                </div>

                {/* Rate limits */}
                <div className="flex items-center gap-2">
                  {connection.hasRateLimits ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                  )}
                  <div className="flex-1">
                    <div className="text-xs font-medium">Rate limits</div>
                  </div>
                  {!connection.hasRateLimits && (
                    <button className="text-[11px] px-2 py-0.5 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors shrink-0">
                      Set up
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="border-t border-border pt-4 mt-4">
              <h3 className="text-sm font-semibold mb-2">Tags</h3>
              <button className="text-xs text-primary hover:underline">Add tags</button>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}

/** AI Gateway endpoint detail view -- works for ALL endpoints (system.ai and acme.ai) */
function AIGatewayDetailView({ endpointName, onNavigate }: { endpointName: string; onNavigate?: (selection: Selection) => void }) {
  const { getLLMEndpoint } = useAIGateway();
  const endpoint = getLLMEndpoint(endpointName);
  const [activeTab, setActiveTab] = useState<"overview" | "metrics" | "permissions">("overview");
  const [codeTab, setCodeTab] = useState<"curl" | "python" | "sql">("curl");
  const [codeOpen, setCodeOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const [permModel, setPermModel] = useState<"invoker" | "definer">(endpoint?.permissionModel ?? "invoker");

  if (!endpoint) {
    return (
      <div className="p-6 text-muted-foreground">
        <p className="text-sm">AI Gateway endpoint not found: {endpointName}</p>
      </div>
    );
  }

  const endpointUrl = getEndpointUrl(endpoint.name);

  function getCodeSnippet(): string {
    switch (codeTab) {
      case "curl":
        return getCurlSnippet(endpoint!.name);
      case "python":
        return getPythonSnippet(endpoint!.name);
      case "sql":
        return getSqlSnippet(endpoint!.name);
    }
  }

  function handleCopyUrl() {
    navigator.clipboard.writeText(endpointUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  /** Navigate to the correct detail view for a route's model reference */
  function handleRouteModelClick(modelRef: string) {
    if (!onNavigate) return;
    // If the model reference points to an external model provider connection (e.g. acme.ai.anthropic-provider)
    const parts = modelRef.split(".");
    if (parts.length === 3 && parts[0] !== "system") {
      // It is a connection reference
      onNavigate({ kind: "connection", name: parts[2] });
    } else if (parts.length === 3 && parts[0] === "system") {
      // system.ai.<model-name>
      onNavigate({ kind: "model", name: parts[2] });
    } else {
      onNavigate({ kind: "model", name: modelRef });
    }
  }

  const isSingleRoute = endpoint.routes.length === 1;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-6 pt-4 pb-0">
        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
          <span>{endpoint.catalog}</span>
          <ChevronRight className="h-3 w-3" />
          <span>{endpoint.schema}</span>
          <ChevronRight className="h-3 w-3" />
        </div>
        <h1 className="text-xl font-semibold mb-3">{endpoint.name}</h1>

        {/* Tabs */}
        <div className="flex border-b border-border -mx-6 px-6">
          <button
            onClick={() => setActiveTab("overview")}
            className={cn(
              "px-3 py-2 text-sm font-medium border-b-2 transition-colors",
              activeTab === "overview"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("metrics")}
            className={cn(
              "px-3 py-2 text-sm font-medium border-b-2 transition-colors",
              activeTab === "metrics"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            Metrics
          </button>
          <button
            onClick={() => setActiveTab("permissions")}
            className={cn(
              "px-3 py-2 text-sm font-medium border-b-2 transition-colors",
              activeTab === "permissions"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            Permissions
          </button>
        </div>
      </div>

      {/* Content */}
      {activeTab === "overview" ? (
        <div className="flex-1 flex overflow-hidden">
          {/* Main content */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {/* Service Details */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-foreground mb-3">Service Details</h3>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs text-muted-foreground">Service Type</span>
                <span className="text-xs font-medium text-foreground">AI Gateway Endpoint</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border border-border">
              <span className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 px-2 py-1 rounded-full">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                Active
              </span>
              <code className="flex-1 text-xs text-muted-foreground truncate font-mono">
                {endpointUrl}
              </code>
              <button
                onClick={handleCopyUrl}
                className="p-1 hover:bg-accent rounded-md transition-colors"
                title="Copy URL"
              >
                <Copy className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
              </div>
            </div>

            {/* Routes section */}
            <div className="mb-6">
              <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                {isSingleRoute ? "Model" : `Routes (${endpoint.routingStrategy})`}
              </h3>
              <div className="border border-border rounded-lg py-6 px-4">
                <div className="flex flex-col items-center">
                  {endpoint.routes.map((route, idx) => {
                    const routeLabel = route.externalModelId
                      ? `${route.model} (${route.externalModelId})`
                      : route.model;
                    const typeBadge =
                      route.type === "foundation_model"
                        ? route.provisionedConfig
                          ? `${route.provisionedConfig.modelUnits} model units`
                          : "Pay-per-token"
                        : route.type === "external_model"
                        ? route.externalModelId || "External"
                        : route.provisionedConfig?.regions[0]
                        ? `Provisioned · ${route.provisionedConfig.regions[0]}`
                        : "Provisioned";

                    return (
                      <div key={idx} className="w-full flex flex-col items-center">
                        {/* Connector line + strategy label between cards */}
                        {idx > 0 && (
                          <div className="flex flex-col items-center my-1">
                            <div className="w-px h-4 bg-border" />
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground py-1">
                              {endpoint.routingStrategy === "fallback" && (
                                <>
                                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M16 3h5v5" />
                                    <path d="M8 3H3v5" />
                                    <path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3" />
                                    <path d="m15 9 6-6" />
                                  </svg>
                                  Fallback
                                </>
                              )}
                              {endpoint.routingStrategy === "weighted" && (
                                <span className="text-[11px] font-medium text-muted-foreground">
                                  {route.weight !== undefined ? `${route.weight}%` : ""}
                                </span>
                              )}
                              {endpoint.routingStrategy === "conditional" && (
                                <span className="text-[11px] font-medium text-muted-foreground">Condition</span>
                              )}
                            </div>
                            <div className="w-px h-4 bg-border" />
                          </div>
                        )}

                        {/* Route card */}
                        <div className="flex items-center gap-2 border border-border rounded-lg px-4 py-3 bg-background">
                          <Cog className="h-4 w-4 text-muted-foreground shrink-0" />
                          <button
                            onClick={() => handleRouteModelClick(route.model)}
                            className="text-primary hover:underline text-sm font-medium"
                          >
                            {route.model}
                          </button>
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                            {typeBadge}
                          </span>
                          {endpoint.routingStrategy === "weighted" && route.weight !== undefined && idx === 0 && (
                            <span className="text-xs text-muted-foreground">
                              {route.weight}%
                            </span>
                          )}
                          {route.provisionedConfig && (
                            <span className="text-xs text-muted-foreground">
                              ({route.provisionedConfig.modelUnits} model units)
                            </span>
                          )}
                          <button className="p-1 hover:bg-accent rounded ml-1">
                            <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                          </button>
                          {idx > 0 && (
                            <button className="p-1 hover:bg-accent rounded">
                              <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Add fallback button for multi-route endpoints */}
                  {endpoint.routes.length > 1 && (
                    <div className="flex flex-col items-center mt-1">
                      <div className="w-px h-6 bg-border" />
                      <button className="px-4 py-1.5 text-sm border border-border rounded-md hover:bg-accent transition-colors mt-1">
                        Add fallback
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Guardrails section */}
            {endpoint.guardrails.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-medium mb-3 text-muted-foreground">Guardrails</h3>
                <div className="flex flex-wrap gap-2">
                  {endpoint.guardrails.map((g) => (
                    <span key={g} className="text-xs bg-amber-50 text-amber-700 dark:bg-amber-900 dark:text-amber-300 px-3 py-1.5 rounded-full font-medium border border-amber-200 dark:border-amber-800">
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Starter code section */}
            <div className="border border-border rounded-lg">
              <button
                onClick={() => setCodeOpen(!codeOpen)}
                className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-muted/30 transition-colors"
              >
                <Terminal className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm font-medium">View starter code</span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-muted-foreground ml-auto transition-transform",
                    codeOpen ? "" : "-rotate-90"
                  )}
                />
              </button>

              {codeOpen && (
                <div className="border-t border-border">
                  {/* Language tabs */}
                  <div className="flex border-b border-border px-4">
                    {(["curl", "python", "sql"] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setCodeTab(tab)}
                        className={cn(
                          "px-3 py-2 text-xs font-medium border-b-2 transition-colors",
                          codeTab === tab
                            ? "border-primary text-foreground"
                            : "border-transparent text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {tab === "curl" ? "cURL" : tab === "python" ? "Python" : "SQL"}
                      </button>
                    ))}
                  </div>

                  {/* Code block */}
                  <div className="bg-[#1e1e1e] text-[#d4d4d4] p-4 font-mono text-xs leading-relaxed overflow-x-auto">
                    <pre className="whitespace-pre-wrap">{getCodeSnippet()}</pre>
                  </div>

                  {/* Bottom buttons */}
                  <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-border">
                    <button className="px-3 py-1.5 text-xs border border-border rounded-md hover:bg-accent transition-colors">
                      Generate Access Token
                    </button>
                    <button className="px-3 py-1.5 text-xs border border-border rounded-md hover:bg-accent transition-colors">
                      Try in Browser
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right sidebar - Gateway Endpoint Details */}
          <div className="w-[280px] border-l border-border shrink-0 overflow-y-auto p-5">
            <h3 className="text-sm font-semibold mb-4">Gateway Endpoint Details</h3>

            <div className="space-y-4">
              <div>
                <div className="text-xs text-muted-foreground mb-0.5">Created by</div>
                <div className="text-sm">{endpoint.createdBy}</div>
              </div>

              <div>
                <div className="text-xs text-muted-foreground mb-0.5">Date created</div>
                <div className="text-sm">{endpoint.dateCreated}</div>
              </div>

              <div className="border-t border-border" />

              <div className="flex items-start gap-2">
                {endpoint.hasUsageLogs ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                )}
                <div className="flex-1">
                  <div className="text-sm">Usage tracking</div>
                  {endpoint.hasUsageLogs && (
                    <a href="#" className="text-xs text-primary hover:underline">
                      {endpoint.catalog}.ai_gateway.usage
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {endpoint.hasInferenceTable ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                )}
                <div className="flex-1">
                  <span className="text-sm">Inference table</span>
                </div>
                {!endpoint.hasInferenceTable && (
                  <button className="text-xs px-2 py-1 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors">
                    Set up
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {endpoint.hasRateLimits ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                )}
                <div className="flex-1">
                  <span className="text-sm">Rate limits</span>
                </div>
                {!endpoint.hasRateLimits && (
                  <button className="text-xs px-2 py-1 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors">
                    Set up
                  </button>
                )}
              </div>

              {/* Guardrails indicators */}
              {endpoint.guardrails.length > 0 && (
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <div className="text-sm">Guardrails</div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {endpoint.guardrails.map((g) => (
                        <span key={g} className="text-[10px] bg-amber-50 text-amber-700 dark:bg-amber-900 dark:text-amber-300 px-1.5 py-0.5 rounded-full font-medium">{g}</span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="border-t border-border" />

              <a
                href="#"
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                View legacy endpoint
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      ) : activeTab === "permissions" ? (
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <h2 className="text-sm font-semibold mb-1">Permissioning Model</h2>
          <p className="text-xs text-muted-foreground mb-4">
            Choose how permissions are evaluated when this endpoint is invoked.
          </p>

          <div className="space-y-3">
            {/* Invoker's Rights */}
            <button
              onClick={() => setPermModel("invoker")}
              className={cn(
                "w-full text-left border rounded-lg p-4 transition-colors",
                permModel === "invoker"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-muted-foreground/40"
              )}
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  "h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0",
                  permModel === "invoker" ? "border-primary" : "border-muted-foreground/40"
                )}>
                  {permModel === "invoker" && <div className="h-2 w-2 rounded-full bg-primary" />}
                </div>
                <div>
                  <div className="text-sm font-medium">Invoker&apos;s Rights</div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Invoker requires <code className="bg-muted px-1 py-0.5 rounded text-[11px] font-mono">EXECUTE</code> permissions to all underlying resources (models, connections, etc.).
                  </p>
                </div>
              </div>
            </button>

            {/* Definer's Rights */}
            <button
              onClick={() => setPermModel("definer")}
              className={cn(
                "w-full text-left border rounded-lg p-4 transition-colors",
                permModel === "definer"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-muted-foreground/40"
              )}
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  "h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0",
                  permModel === "definer" ? "border-primary" : "border-muted-foreground/40"
                )}>
                  {permModel === "definer" && <div className="h-2 w-2 rounded-full bg-primary" />}
                </div>
                <div>
                  <div className="text-sm font-medium">Definer&apos;s Rights</div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Invoker requires <code className="bg-muted px-1 py-0.5 rounded text-[11px] font-mono">EXECUTE</code> permission only to the gateway endpoint itself. The creator of the endpoint requires access to all underlying resources.
                  </p>
                </div>
              </div>
            </button>
          </div>

          <div className="mt-5 p-3 bg-muted/30 border border-border rounded-lg">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-medium">Current:</span>
              <span className="px-2 py-0.5 bg-primary/10 text-primary rounded-full font-medium">
                {permModel === "invoker" ? "Invoker's Rights" : "Definer's Rights"}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-muted-foreground">
          <p className="text-sm">Metrics dashboard coming soon</p>
        </div>
      )}
    </div>
  );
}

/** Schema detail view shown in the right panel */
function SchemaDetailView({ catalog, schema }: { catalog: string; schema: string }) {
  const fullName = `${catalog}.${schema}`;
  const tags: string[] = catalog === "acme" && schema === "ai" ? ["endpoint_repository"] : [];

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-6 pt-5 pb-3 border-b border-border">
        <div className="flex items-center gap-2 mb-1">
          <SchemaIcon />
          <h1 className="text-xl font-semibold">{schema}</h1>
        </div>
        <p className="text-xs text-muted-foreground">{fullName}</p>

        {/* Tabs */}
        <div className="flex border-b border-border -mx-6 px-6 mt-3">
          <button className="px-3 py-2 text-sm font-medium border-b-2 border-primary text-foreground">
            Overview
          </button>
          <button className="px-3 py-2 text-sm font-medium border-b-2 border-transparent text-muted-foreground hover:text-foreground">
            Details
          </button>
          <button className="px-3 py-2 text-sm font-medium border-b-2 border-transparent text-muted-foreground hover:text-foreground">
            Permissions
          </button>
          <button className="px-3 py-2 text-sm font-medium border-b-2 border-transparent text-muted-foreground hover:text-foreground">
            Policies
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Main content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="mb-4">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Description</h3>
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-1.5 px-2.5 py-1 text-xs border border-dashed border-border rounded-md text-muted-foreground hover:bg-accent/50 transition-colors">
                <Sparkles className="h-3 w-3" />
                AI generate
              </button>
              <button className="px-2.5 py-1 text-xs border border-dashed border-border rounded-md text-muted-foreground hover:bg-accent/50 transition-colors">
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="w-[260px] border-l border-border shrink-0 overflow-y-auto p-5">
          <h3 className="text-sm font-semibold mb-4">About this schema</h3>

          <div className="space-y-4">
            <div>
              <span className="text-xs text-muted-foreground">Owner</span>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-sm">System user</span>
                <button className="text-muted-foreground hover:text-foreground">
                  <Pencil className="h-3 w-3" />
                </button>
              </div>
            </div>

            <div>
              <span className="text-xs text-muted-foreground font-semibold">Tags</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 rounded-md border border-blue-200 dark:border-blue-800"
                  >
                    {tag}
                  </span>
                ))}
                <button className="px-2 py-0.5 text-xs border border-dashed border-border rounded-md text-muted-foreground hover:bg-accent/50 transition-colors">
                  Add tags
                </button>
              </div>
            </div>

            <div>
              <span className="text-xs text-muted-foreground font-semibold">Policies</span>
              <div className="mt-1.5">
                <button className="px-2 py-0.5 text-xs border border-dashed border-border rounded-md text-muted-foreground hover:bg-accent/50 transition-colors">
                  New policy
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Model detail view shown in the right panel */
function ModelDetailView({ modelName }: { modelName: string }) {
  const [activeTab, setActiveTab] = useState<"overview" | "details" | "permissions">("overview");
  const { provider, detailPage } = getModelProvider(modelName);
  const versionCount = 14;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-6 pt-4 pb-0 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Cog className="h-5 w-5 text-muted-foreground" />
            <h1 className="text-lg font-semibold">{modelName}</h1>
            <button className="p-1 hover:bg-accent rounded">
              <Star className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-1.5 hover:bg-accent rounded">
              <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
            </button>
            <button className="flex items-center gap-1.5 px-3 h-8 text-sm border border-border rounded-md hover:bg-accent transition-colors">
              <Share2 className="h-3.5 w-3.5" />
              Share
            </button>
            <button className="px-3 h-8 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
              Serve this model
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-0">
          {(["overview", "details", "permissions"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-3 py-2 text-sm font-medium border-b-2 transition-colors capitalize",
                activeTab === tab
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab === "overview" ? "Overview" : tab === "details" ? "Details" : "Permissions"}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {activeTab === "overview" ? (
        <div className="flex-1 flex overflow-hidden">
          {/* Main content */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            {/* Description */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Description
                </h2>
                <Pencil className="h-3 w-3 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{modelName}</h3>
              <p className="text-sm text-foreground mb-2">
                The <code className="text-xs bg-muted px-1 py-0.5 rounded font-mono">{modelName}</code> model
                is a model released by {provider}.
              </p>
              <p className="text-sm text-foreground mb-3">
                For details about the{" "}
                <code className="text-xs bg-muted px-1 py-0.5 rounded font-mono">{modelName}</code> model,
                please visit{" "}
                <a href="#" className="text-primary hover:underline">
                  {detailPage}
                </a>
                .
              </p>

              <h3 className="text-lg font-semibold mb-1">Usage</h3>
              <p className="text-sm text-foreground mb-1">
                Databricks recommends that you primarily work with this model via the Foundation Model API (
                <a href="#" className="text-primary hover:underline">AWS</a>
                {"|"}
                <a href="#" className="text-primary hover:underline">Azure</a>
                {"|"}
                <a href="#" className="text-primary hover:underline">GCP</a>
                ).
              </p>
              <button className="text-sm text-primary hover:underline">Show less</button>
            </div>

            {/* Versions */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3">Versions</h3>
              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border">
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs w-10">
                        Status
                      </th>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs">
                        Version
                      </th>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs">
                        Tags
                      </th>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs">
                        Aliases
                      </th>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs">
                        Deployment job s...
                      </th>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs">
                        Active endpoints
                      </th>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs">
                        Comment
                      </th>
                      <th className="w-8 px-2 py-2">
                        <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: versionCount }, (_, i) => versionCount - i).map(
                      (version) => (
                        <tr
                          key={version}
                          className="border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors"
                        >
                          <td className="px-4 py-2.5">
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          </td>
                          <td className="px-4 py-2.5">
                            <a href="#" className="text-primary hover:underline text-[13px]">
                              Version {version}
                            </a>
                          </td>
                          <td className="px-4 py-2.5" />
                          <td className="px-4 py-2.5" />
                          <td className="px-4 py-2.5" />
                          <td className="px-4 py-2.5" />
                          <td className="px-4 py-2.5 text-[13px]">
                            <span className="text-muted-foreground">Refer to the </span>
                            <a href="#" className="text-primary hover:underline">
                              {provider} page...
                            </a>
                          </td>
                          <td className="px-2 py-2.5" />
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Activity log */}
            <div>
              <h3 className="text-lg font-semibold mb-1">Activity log</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Activity logs capture updates from deployment jobs.{" "}
                <a href="#" className="text-primary hover:underline inline-flex items-center gap-0.5">
                  Learn more <ExternalLink className="h-3 w-3" />
                </a>
              </p>
              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border">
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs">
                        Time
                      </th>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs">
                        Version
                      </th>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs">
                        Log
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 py-6 text-center text-sm text-muted-foreground"
                      >
                        No activity logs yet
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="w-[260px] border-l border-border shrink-0 overflow-y-auto p-5">
            {/* About this model */}
            <h3 className="text-sm font-semibold mb-3">About this model</h3>
            <div className="mb-5">
              <div className="text-xs text-muted-foreground mb-0.5">Owner</div>
              <div className="text-sm flex items-center gap-1.5">
                System user
                <ExternalLink className="h-3 w-3 text-muted-foreground" />
              </div>
            </div>

            <div className="border-t border-border pt-4 mb-5">
              <h3 className="text-sm font-semibold mb-2">Deployment job</h3>
              <p className="text-xs text-muted-foreground mb-3">
                To manage the model lifecycle, link a deployment job. A deployment job can
                automatically trigger steps such as evaluation, approval, and deployment each
                time a new model version is created.{" "}
                <a href="#" className="text-primary hover:underline inline-flex items-center gap-0.5">
                  Learn more <ExternalLink className="h-3 w-3" />
                </a>
              </p>
              <button className="w-full px-3 py-1.5 text-xs border border-border rounded-md hover:bg-accent transition-colors">
                Connect deployment job
              </button>
            </div>

            <div className="border-t border-border pt-4 mb-4">
              <h3 className="text-sm font-semibold mb-3">Pay-Per-Token Serving <span className="ml-1.5 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">New</span></h3>
              {(() => {
                const modelData = databricksModels.find((m) => m.systemName === `system.ai.${modelName}`);
                const isSupported = modelData?.payPerTokenServing ?? false;
                return (
                  <div className="flex items-center gap-2">
                    {isSupported ? (
                      <span className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 dark:bg-green-900/40 dark:text-green-300 px-2.5 py-1 rounded-full">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Supported
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
                        <Circle className="h-3.5 w-3.5" />
                        Unsupported
                      </span>
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="border-t border-border pt-4 mb-4">
              <h3 className="text-sm font-semibold mb-3">Provisioned Serving <span className="ml-1.5 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">New</span></h3>
              {(() => {
                const modelData = databricksModels.find((m) => m.systemName === `system.ai.${modelName}`);
                const isSupported = modelData?.provisionedServing ?? false;
                return (
                  <div className="flex items-center gap-2">
                    {isSupported ? (
                      <span className="flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 dark:bg-green-900/40 dark:text-green-300 px-2.5 py-1 rounded-full">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Supported
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
                        <Circle className="h-3.5 w-3.5" />
                        Unsupported
                      </span>
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="border-t border-border pt-4">
              <h3 className="text-sm font-semibold mb-2">Tags</h3>
              <button className="text-xs text-primary hover:underline">Add tags</button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-muted-foreground">
          <p className="text-sm">{activeTab === "details" ? "Details" : "Permissions"} tab coming soon</p>
        </div>
      )}
    </div>
  );
}

/** Catalog landing view (suggested items) */
function CatalogLandingView() {
  const [activeTab, setActiveTab] = useState<"suggested" | "favorites" | "recents">("suggested");

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Catalog</h1>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 h-8 text-sm border border-border rounded-md hover:bg-accent transition-colors">
            <ChevronDown className="h-3 w-3" />
            Govern
          </button>
          <button className="flex items-center gap-1.5 px-3 h-8 text-sm border border-border rounded-md hover:bg-accent transition-colors">
            <Link2 className="h-3.5 w-3.5" />
            Connect
          </button>
          <button className="flex items-center gap-1.5 px-3 h-8 text-sm border border-border rounded-md hover:bg-accent transition-colors">
            <Share2 className="h-3.5 w-3.5" />
            Share
          </button>
          <button className="flex items-center gap-1.5 px-3 h-8 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
            Create
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 mb-4">
        {(["suggested", "favorites", "recents"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-full transition-colors capitalize",
              activeTab === tab
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-accent"
            )}
          >
            {tab === "suggested" ? <Sparkles className="h-3.5 w-3.5" /> :
             tab === "favorites" ? <Star className="h-3.5 w-3.5" /> :
             <Clock className="h-3.5 w-3.5" />}
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-end mb-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Filter"
            className="w-48 h-8 pl-8 pr-3 text-sm bg-background border border-border rounded-md outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
          />
        </div>
      </div>

      <div className="border border-border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50 border-b border-border">
              <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Name</th>
              <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Reason for suggestion</th>
              <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">Type</th>
            </tr>
          </thead>
          <tbody>
            {suggestedItems.map((item, i) => (
              <tr
                key={`${item.name}-${i}`}
                className="border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors"
              >
                <td className="px-4 py-2.5">
                  <div>
                    <a href="#" className="text-primary hover:underline text-[13px]">{item.name}</a>
                    <div className="text-[11px] text-muted-foreground">{item.subtitle}</div>
                  </div>
                </td>
                <td className="px-4 py-2.5 text-muted-foreground text-[13px]">{item.reason}</td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
                    <TypeIcon type={item.type} />
                    {item.type}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

type Selection =
  | { kind: "none" }
  | { kind: "schema"; catalog: string; schema: string }
  | { kind: "model"; name: string }
  | { kind: "connection"; name: string }
  | { kind: "mcp-connection"; name: string }
  | { kind: "gateway"; name: string };

export default function CatalogPage() {
  return (
    <Suspense>
      <CatalogPageInner />
    </Suspense>
  );
}

function CatalogPageInner() {
  const searchParams = useSearchParams();
  const [selection, setSelection] = useState<Selection>({ kind: "none" });
  const { llmEndpoints, getLLMEndpoint, connections, mcpConnections, providerConnections } = useAIGateway();

  // Handle deep-links via query params
  useEffect(() => {
    const gatewayParam = searchParams.get("gateway");
    if (gatewayParam) {
      const ep = llmEndpoints.find((e) => e.name === gatewayParam);
      if (ep) {
        setSelection({ kind: "gateway", name: gatewayParam });
        return;
      }
    }
    const connectionParam = searchParams.get("connection");
    if (connectionParam) {
      const conn = connections.find((c) => c.name === connectionParam);
      if (conn) {
        if (conn.type === "mcp_endpoint") {
          setSelection({ kind: "mcp-connection", name: connectionParam });
        } else {
          setSelection({ kind: "connection", name: connectionParam });
        }
        return;
      }
    }
    const modelParam = searchParams.get("model");
    if (modelParam && systemAiModels.includes(modelParam)) {
      setSelection({ kind: "model", name: modelParam });
    }
  }, [searchParams, llmEndpoints, connections]);

  // Helper: filter connections by catalog.schema
  function getConnectionsForSchema(catalog: string, schema: string) {
    return connections.filter((c) => c.catalog === catalog && c.schema === schema);
  }

  // Helper: filter llm endpoints by catalog.schema
  function getEndpointsForSchema(catalog: string, schema: string) {
    return llmEndpoints.filter((ep) => ep.catalog === catalog && ep.schema === schema);
  }

  // Connections and endpoints for system.ai
  const systemAiConnections = getConnectionsForSchema("system", "ai");
  const systemAiProviderConnections = systemAiConnections.filter((c) => c.type === "http");
  const systemAiMCPConnections = systemAiConnections.filter((c) => c.type === "mcp_endpoint");
  const systemAiEndpoints = getEndpointsForSchema("system", "ai");

  // Connections and endpoints for acme.ai
  const acmeAiConnections = getConnectionsForSchema("acme", "ai");
  const acmeAiProviderConnections = acmeAiConnections.filter((c) => c.type === "http");
  const acmeAiMCPConnections = acmeAiConnections.filter((c) => c.type === "mcp_endpoint");
  const acmeAiEndpoints = getEndpointsForSchema("acme", "ai");

  // Determine if selection is in acme.ai tree
  const isSelectionInAcmeAi =
    (selection.kind === "gateway" && acmeAiEndpoints.some((e) => e.name === selection.name)) ||
    (selection.kind === "connection" && acmeAiProviderConnections.some((c) => c.name === selection.name)) ||
    (selection.kind === "mcp-connection" && acmeAiMCPConnections.some((c) => c.name === selection.name)) ||
    (selection.kind === "schema" && selection.catalog === "acme" && selection.schema === "ai");

  // Determine if selection is in system.ai tree
  const isSelectionInSystemAi =
    (selection.kind === "gateway" && systemAiEndpoints.some((e) => e.name === selection.name)) ||
    (selection.kind === "connection" && systemAiProviderConnections.some((c) => c.name === selection.name)) ||
    (selection.kind === "mcp-connection" && systemAiMCPConnections.some((c) => c.name === selection.name)) ||
    (selection.kind === "schema" && selection.catalog === "system" && selection.schema === "ai") ||
    selection.kind === "model";

  return (
    <WorkspaceShell>
      <div className="flex h-full">
        {/* Left panel - Catalog Tree Browser */}
        <div className="w-[340px] border-r border-border flex flex-col shrink-0 bg-background">
          {/* Catalog header */}
          <div className="p-3 border-b border-border">
            <div className="flex items-center gap-2 mb-2">
              <Settings className="h-4 w-4 text-muted-foreground" />
              <div className="flex items-center gap-1 text-xs">
                <span className="px-1.5 py-0.5 bg-muted rounded text-muted-foreground">
                  serverless-sql
                </span>
                <span className="text-muted-foreground">&gt;</span>
                <span className="px-1.5 py-0.5 bg-muted rounded text-muted-foreground">
                  Serverless
                </span>
                <span className="text-muted-foreground">&gt;</span>
                <span className="px-1.5 py-0.5 bg-muted rounded text-muted-foreground">
                  XL
                </span>
              </div>
            </div>
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Type to search..."
                className="w-full h-7 pl-7 pr-3 text-xs bg-background border border-border rounded-md outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
              />
            </div>
          </div>

          {/* For you / All tabs */}
          <div className="flex border-b border-border">
            <button
              onClick={() => setSelection({ kind: "none" })}
              className="flex-1 px-3 py-2 text-xs font-medium text-primary border-b-2 border-primary"
            >
              For you
            </button>
            <button className="flex-1 px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground">
              All
            </button>
          </div>

          {/* Tree */}
          <div className="flex-1 overflow-y-auto py-1">
            <div className="px-2 py-1.5">
              <button className="flex items-center gap-1.5 text-[13px] font-medium w-full">
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                My organization
              </button>
            </div>

            {/* acme catalog */}
            <TreeNode
              label="acme"
              icon={<CatalogIcon />}
              depth={1}
              defaultExpanded={isSelectionInAcmeAi}
            >
              <TreeNode
                label="ai"
                icon={<SchemaIcon />}
                depth={2}
                defaultExpanded={isSelectionInAcmeAi}
                selected={selection.kind === "schema" && selection.catalog === "acme" && selection.schema === "ai"}
                onSelect={() => setSelection({ kind: "schema", catalog: "acme", schema: "ai" })}
              >
                {/* Connections folder under acme.ai (external_model_provider only) */}
                {acmeAiProviderConnections.length > 0 && (
                  <TreeNode
                    label={`Connections (${acmeAiProviderConnections.length})`}
                    icon={<Cable className="h-3.5 w-3.5 text-blue-500 shrink-0" />}
                    depth={3}
                    defaultExpanded={selection.kind === "connection" && acmeAiProviderConnections.some((c) => c.name === selection.name)}
                    badge={<span className="ml-1.5 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">New</span>}
                  >
                    {acmeAiProviderConnections.map((conn) => (
                      <TreeConnectionLeaf
                        key={conn.name}
                        label={conn.name}
                        depth={4}
                        selected={selection.kind === "connection" && selection.name === conn.name}
                        onClick={() => setSelection({ kind: "connection", name: conn.name })}
                      />
                    ))}
                  </TreeNode>
                )}
                {/* MCP Servers folder under acme.ai */}
                {acmeAiMCPConnections.length > 0 && (
                  <TreeNode
                    label={`MCP Services (${acmeAiMCPConnections.length})`}
                    icon={<Wrench className="h-3.5 w-3.5 text-violet-500 shrink-0" />}
                    depth={3}
                    defaultExpanded={selection.kind === "mcp-connection" && acmeAiMCPConnections.some((c) => c.name === selection.name)}
                    badge={<span className="ml-1.5 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">New</span>}
                  >
                    {acmeAiMCPConnections.map((conn) => (
                      <TreeMCPConnectionNode
                        key={conn.name}
                        connection={conn}
                        depth={4}
                        selected={selection.kind === "mcp-connection" && selection.name === conn.name}
                        onSelectConnection={() => setSelection({ kind: "mcp-connection", name: conn.name })}
                      />
                    ))}
                  </TreeNode>
                )}
                {/* LLM Endpoints folder under acme.ai */}
                <TreeNode
                  label={`LLM Endpoints (${acmeAiEndpoints.length})`}
                  icon={<Zap className="h-3.5 w-3.5 text-amber-500 shrink-0" />}
                  depth={3}
                  defaultExpanded={selection.kind === "gateway" && acmeAiEndpoints.some((e) => e.name === selection.name)}
                  badge={<span className="ml-1.5 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">New</span>}
                >
                  {acmeAiEndpoints.map((ep) => (
                    <TreeGatewayLeaf
                      key={ep.name}
                      label={ep.name}
                      depth={4}
                      selected={selection.kind === "gateway" && selection.name === ep.name}
                      onClick={() => setSelection({ kind: "gateway", name: ep.name })}
                    />
                  ))}
                </TreeNode>
              </TreeNode>
              <TreeNode
                label="sales"
                icon={<SchemaIcon />}
                depth={2}
                selected={selection.kind === "schema" && selection.catalog === "acme" && selection.schema === "sales"}
                onSelect={() => setSelection({ kind: "schema", catalog: "acme", schema: "sales" })}
              >
                <div />
              </TreeNode>
            </TreeNode>

            {/* system catalog */}
            <TreeNode label="system" icon={<CatalogIcon />} depth={1} defaultExpanded={true}>
              <TreeNode
                label="__internal_logging"
                icon={<SchemaIcon />}
                depth={2}
                selected={selection.kind === "schema" && selection.catalog === "system" && selection.schema === "__internal_logging"}
                onSelect={() => setSelection({ kind: "schema", catalog: "system", schema: "__internal_logging" })}
              >
                <div />
              </TreeNode>
              <TreeNode
                label="access"
                icon={<SchemaIcon />}
                depth={2}
                selected={selection.kind === "schema" && selection.catalog === "system" && selection.schema === "access"}
                onSelect={() => setSelection({ kind: "schema", catalog: "system", schema: "access" })}
              >
                <div />
              </TreeNode>
              <TreeNode
                label="ai"
                icon={<SchemaIcon />}
                depth={2}
                defaultExpanded={true}
                selected={selection.kind === "schema" && selection.catalog === "system" && selection.schema === "ai"}
                onSelect={() => setSelection({ kind: "schema", catalog: "system", schema: "ai" })}
              >
                <TreeNode
                  label="Functions (1)"
                  icon={<Folder className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
                  depth={3}
                >
                  <div />
                </TreeNode>
                {(() => {
                  const visibleModels = systemAiModels;
                  if (visibleModels.length === 0) return null;
                  return (
                    <TreeNode
                      label={`Models (${visibleModels.length})`}
                      icon={<Folder className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
                      depth={3}
                      defaultExpanded={selection.kind === "model"}
                      badge={<span className="ml-1.5 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">New</span>}
                    >
                      {visibleModels.map((model) => (
                        <TreeModelLeaf
                          key={model}
                          label={model}
                          depth={4}
                          selected={selection.kind === "model" && selection.name === model}
                          onClick={() => setSelection({ kind: "model", name: model })}
                        />
                      ))}
                    </TreeNode>
                  );
                })()}
                {/* Connections folder under system.ai (external_model_provider only) */}
                {systemAiProviderConnections.length > 0 && (
                  <TreeNode
                    label={`Connections (${systemAiProviderConnections.length})`}
                    icon={<Cable className="h-3.5 w-3.5 text-blue-500 shrink-0" />}
                    depth={3}
                    defaultExpanded={selection.kind === "connection" && systemAiProviderConnections.some((c) => c.name === selection.name)}
                    badge={<span className="ml-1.5 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">New</span>}
                  >
                    {systemAiProviderConnections.map((conn) => (
                      <TreeConnectionLeaf
                        key={conn.name}
                        label={conn.name}
                        depth={4}
                        selected={selection.kind === "connection" && selection.name === conn.name}
                        onClick={() => setSelection({ kind: "connection", name: conn.name })}
                      />
                    ))}
                  </TreeNode>
                )}
                {/* MCP Servers folder under system.ai */}
                {systemAiMCPConnections.length > 0 && (
                  <TreeNode
                    label={`MCP Services (${systemAiMCPConnections.length})`}
                    icon={<Wrench className="h-3.5 w-3.5 text-violet-500 shrink-0" />}
                    depth={3}
                    defaultExpanded={selection.kind === "mcp-connection" && systemAiMCPConnections.some((c) => c.name === selection.name)}
                    badge={<span className="ml-1.5 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">New</span>}
                  >
                    {systemAiMCPConnections.map((conn) => (
                      <TreeMCPConnectionNode
                        key={conn.name}
                        connection={conn}
                        depth={4}
                        selected={selection.kind === "mcp-connection" && selection.name === conn.name}
                        onSelectConnection={() => setSelection({ kind: "mcp-connection", name: conn.name })}
                      />
                    ))}
                  </TreeNode>
                )}
                {/* LLM Endpoints folder under system.ai */}
                <TreeNode
                  label={`LLM Endpoints (${systemAiEndpoints.length})`}
                  icon={<Zap className="h-3.5 w-3.5 text-amber-500 shrink-0" />}
                  depth={3}
                  defaultExpanded={true}
                  badge={<span className="ml-1.5 px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">New</span>}
                >
                  {systemAiEndpoints.map((ep) => (
                    <TreeGatewayLeaf
                      key={ep.name}
                      label={ep.name}
                      depth={4}
                      selected={selection.kind === "gateway" && selection.name === ep.name}
                      onClick={() => setSelection({ kind: "gateway", name: ep.name })}
                    />
                  ))}
                </TreeNode>
              </TreeNode>
            </TreeNode>

            {/* Other catalogs */}
            {otherCatalogs.map((catalog) => (
              <TreeNode
                key={catalog}
                label={catalog}
                icon={<Folder className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
                depth={1}
              >
                <div />
              </TreeNode>
            ))}
          </div>
        </div>

        {/* Right panel */}
        <div className="flex-1 overflow-hidden">
          {selection.kind === "schema" ? (
            <SchemaDetailView catalog={selection.catalog} schema={selection.schema} />
          ) : selection.kind === "model" ? (
            <ModelDetailView modelName={selection.name} />
          ) : selection.kind === "connection" ? (
            <ConnectionDetailView connectionName={selection.name} />
          ) : selection.kind === "mcp-connection" ? (
            <ConnectionDetailView connectionName={selection.name} />
          ) : selection.kind === "gateway" ? (
            <AIGatewayDetailView endpointName={selection.name} onNavigate={(sel) => setSelection(sel)} />
          ) : (
            <div className="h-full overflow-y-auto">
              <CatalogLandingView />
            </div>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
