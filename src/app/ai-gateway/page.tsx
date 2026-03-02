"use client";

import { WorkspaceShell } from "@/components/workspace-shell";
import { CreateEndpointDialog } from "@/components/create-endpoint-dialog";
import { useAIGateway } from "@/lib/ai-gateway-context";
import type { LLMEndpoint } from "@/lib/llm-endpoints";
import type { Connection } from "@/lib/models";
import {
  Search,
  ChevronDown,
  ExternalLink,
  Plus,
  Monitor,
  Cpu,
  Zap,
  TrendingUp,
  Wrench,
  Globe,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useState, useMemo } from "react";

// Stats card data from the screenshot
const codingAgents = [
  { name: "Cursor", active: true },
  { name: "Codex", active: false },
  { name: "Gemini", active: false },
  { name: "Other Integrations", active: false },
];

const featuredModels = [
  "GPT-5.2",
  "Claude Opus 4.6",
  "Gemini 3 Pro",
  "GPT OSS 120B",
];

const fastestResponse = [
  { name: "Claude Opus 4.5", value: 93.0 },
  { name: "GPT OSS 208", value: 86.7 },
  { name: "GPT-5.1 Codex Mini", value: 70.1 },
  { name: "GPT-5.2", value: 52.6 },
];

const highestTraffic = [
  { name: "Claude Opus 4.5", value: "805.0K" },
  { name: "GPT-5.1", value: "296.2K" },
  { name: "GPT-5 Nano", value: "229.3K" },
  { name: "Claude Sonnet 4", value: "212.4K" },
];

function formatNumber(n: number): string {
  if (n === 0) return "0";
  return n.toLocaleString();
}

function formatCompactNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function AIGatewayPage() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [activeTab, setActiveTab] = useState<"llm-endpoints" | "mcp-servers">("llm-endpoints");
  const { llmEndpoints, addLLMEndpoint, mcpConnections } = useAIGateway();

  const sortedEndpoints = useMemo(
    () =>
      [...llmEndpoints].sort((a, b) =>
        `${a.catalog}.${a.schema}.${a.name}`.localeCompare(`${b.catalog}.${b.schema}.${b.name}`)
      ),
    [llmEndpoints]
  );

  const sortedMcpConnections = useMemo(
    () =>
      [...mcpConnections].sort((a, b) =>
        `${a.catalog}.${a.schema}.${a.name}`.localeCompare(`${b.catalog}.${b.schema}.${b.name}`)
      ),
    [mcpConnections]
  );

  const mostUsedTools = useMemo(() => {
    const allTools = mcpConnections.flatMap((conn) => conn.tools || []);
    return allTools
      .sort((a, b) => b.totalCalls - a.totalCalls)
      .slice(0, 4)
      .map((t) => ({ name: t.name, value: formatCompactNumber(t.totalCalls) }));
  }, [mcpConnections]);

  const uniqueProviders = useMemo(() => {
    const allTools = mcpConnections.flatMap((conn) => conn.tools || []);
    return Array.from(new Set(allTools.map((t) => t.provider)));
  }, [mcpConnections]);

  return (
    <WorkspaceShell>
      <div className="p-6">
        {/* Page Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-semibold">AI Gateway</h1>
              <span className="text-[10px] px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-medium">
                Beta
              </span>
              <button className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 ml-2">
                Send feedback
              </button>
            </div>
            <p className="text-sm text-muted-foreground">
              Govern and access LLM endpoints and tools.{" "}
              <a href="#" className="text-primary hover:underline inline-flex items-center gap-0.5">
                Learn more <ExternalLink className="h-3 w-3" />
              </a>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 text-sm border border-border rounded-md hover:bg-accent transition-colors">
              View Dashboard
            </button>
            {activeTab === "llm-endpoints" ? (
              <button
                onClick={() => setShowCreateDialog(true)}
                className="px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                Create LLM Endpoint
              </button>
            ) : (
              <button className="px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors flex items-center gap-1.5">
                <Plus className="h-4 w-4" />
                Register MCP Service
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border mb-6">
          <button
            onClick={() => setActiveTab("llm-endpoints")}
            className={cn(
              "px-4 py-2 text-sm font-medium border-b-2 transition-colors",
              activeTab === "llm-endpoints"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            LLM Gateway
          </button>
          <button
            onClick={() => setActiveTab("mcp-servers")}
            className={cn(
              "px-4 py-2 text-sm font-medium border-b-2 transition-colors",
              activeTab === "mcp-servers"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            MCP Gateway
          </button>
        </div>

        {activeTab === "llm-endpoints" ? (
        <>
        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {/* Coding Agents */}
          <div className="border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-blue-50 rounded">
                <Monitor className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="text-sm font-medium">Coding agents</div>
                <div className="text-[11px] text-muted-foreground">
                  Manage usage and access for coding agents
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              {codingAgents.map((agent) => (
                <div key={agent.name} className="flex items-center gap-2 text-xs">
                  <div
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      agent.active ? "bg-green-500" : "bg-muted-foreground/30"
                    )}
                  />
                  <span className={agent.active ? "text-foreground" : "text-muted-foreground"}>
                    {agent.name}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Featured Models */}
          <div className="border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-blue-50 rounded">
                <Cpu className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="text-sm font-medium">Featured models</div>
                <div className="text-[11px] text-muted-foreground">
                  Premier models hosted by Databricks
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              {featuredModels.map((model, i) => (
                <div key={model} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="text-[10px] text-muted-foreground/60 w-3">{i + 1}.</span>
                  <span>{model}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Fastest Response */}
          <div className="border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-blue-50 rounded">
                <Zap className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="text-sm font-medium">Fastest response</div>
                <div className="text-[11px] text-muted-foreground">
                  Output tokens per second
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              {fastestResponse.map((item, i) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground/60 w-3">
                      {i + 1}.
                    </span>
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-medium tabular-nums">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Highest Traffic */}
          <div className="border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-blue-50 rounded">
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="text-sm font-medium">Highest Traffic</div>
                <div className="text-[11px] text-muted-foreground">
                  Total input and output tokens in the last 7 days
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              {highestTraffic.map((item, i) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground/60 w-3">
                      {i + 1}.
                    </span>
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-medium tabular-nums">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name"
              className="w-full h-8 pl-8 pr-3 text-sm bg-background border border-border rounded-md outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
            />
          </div>
          <button className="flex items-center gap-1.5 px-3 h-8 text-sm border border-border rounded-md hover:bg-accent transition-colors">
            Owned by me
          </button>
          <button className="flex items-center gap-1.5 px-3 h-8 text-sm border border-border rounded-md hover:bg-accent transition-colors">
            Created by
            <ChevronDown className="h-3 w-3" />
          </button>
        </div>

        {/* Table */}
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Name
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Catalog
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Schema
                </th>
                <th className="text-right px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Total tokens (7d)
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Created by
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Last modified
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedEndpoints.map((ep) => (
                <tr
                  key={ep.name}
                  className="border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors"
                >
                  <td className="px-4 py-2.5">
                    <Link
                      href={`/catalog?gateway=${encodeURIComponent(ep.name)}`}
                      className="text-primary hover:underline text-[13px]"
                    >
                      {ep.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-[13px]">
                    {ep.catalog}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-[13px]">
                    {ep.schema}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-[13px]">
                    {formatNumber(ep.totalTokens)}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-[13px]">
                    {ep.createdBy}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-[13px]">
                    {ep.lastModified}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
        ) : (
        <>
        {/* MCP Servers Stats Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-blue-50 rounded">
                <Wrench className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="text-sm font-medium">Most used tools</div>
                <div className="text-[11px] text-muted-foreground">
                  Total calls in the last 7 days
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              {mostUsedTools.map((item, i) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground/60 w-3">{i + 1}.</span>
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-medium tabular-nums">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-blue-50 rounded">
                <Globe className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="text-sm font-medium">Providers</div>
                <div className="text-[11px] text-muted-foreground">
                  Connected tool providers
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              {uniqueProviders.map((provider) => (
                <div key={provider} className="flex items-center gap-2 text-xs">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                  <span className="text-muted-foreground">{provider}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-blue-50 rounded">
                <Shield className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="text-sm font-medium">Governance</div>
                <div className="text-[11px] text-muted-foreground">
                  Tool access and policy status
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Endpoints with usage tracking</span>
                <span className="font-medium">
                  {mcpConnections.filter((c) => c.hasUsageLogs).length} / {mcpConnections.length}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Endpoints with rate limits</span>
                <span className="font-medium">
                  {mcpConnections.filter((c) => c.hasRateLimits).length} / {mcpConnections.length}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Endpoints with guardrails</span>
                <span className="font-medium">
                  {mcpConnections.filter((c) => c.guardrails.length > 0).length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* MCP Servers Filter Bar */}
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search MCP services by name"
              className="w-full h-8 pl-8 pr-3 text-sm bg-background border border-border rounded-md outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
            />
          </div>
          <button className="flex items-center gap-1.5 px-3 h-8 text-sm border border-border rounded-md hover:bg-accent transition-colors">
            Auth
            <ChevronDown className="h-3 w-3" />
          </button>
          <button className="flex items-center gap-1.5 px-3 h-8 text-sm border border-border rounded-md hover:bg-accent transition-colors">
            Catalog
            <ChevronDown className="h-3 w-3" />
          </button>
        </div>

        {/* MCP Servers Table */}
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Name
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Catalog
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Schema
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Type
                </th>
                <th className="text-right px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Tools
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Auth
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Guardrails
                </th>
                <th className="text-right px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Total calls (7d)
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Created by
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                  Last modified
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedMcpConnections.map((conn) => (
                <tr
                  key={conn.name}
                  className="border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors"
                >
                  <td className="px-4 py-2.5">
                    <Link
                      href={`/catalog?connection=${encodeURIComponent(conn.name)}`}
                      className="text-primary hover:underline text-[13px]"
                    >
                      {conn.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-[13px]">
                    {conn.catalog}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-[13px]">
                    {conn.schema}
                  </td>
                  <td className="px-4 py-2.5">
                    {conn.managed ? (
                      <span className="inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                        Databricks Managed
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                        External
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-[13px]">
                    {conn.tools?.length || 0}
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="text-[11px] px-2 py-0.5 bg-muted rounded-full text-muted-foreground">
                      {conn.authMethod}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    {conn.guardrails.length > 0 ? (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {conn.guardrails.map((g) => (
                          <span
                            key={g}
                            className="inline-flex items-center text-[11px] px-2 py-0.5 bg-muted rounded-full text-muted-foreground"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-[13px]">&mdash;</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-[13px]">
                    {formatNumber(
                      conn.tools?.reduce((sum, t) => sum + t.totalCalls, 0) || 0
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-[13px]">
                    {conn.createdBy}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-[13px]">
                    {formatDate(conn.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
        )}
      </div>

      <CreateEndpointDialog
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onCreate={addLLMEndpoint as any}
      />
    </WorkspaceShell>
  );
}
