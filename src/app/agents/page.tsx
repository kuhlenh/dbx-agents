"use client";

import { WorkspaceShell } from "@/components/workspace-shell";
import {
  Search,
  ChevronDown,
  ExternalLink,
  Layers,
  BarChart3,
  Bot,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";


const agents = [
  { name: "agent-test", type: "Custom Agent", endpoint: "agent-test", lastModified: "February 24, 2026 9:34 AM" },
  { name: "agent-mcp-prototype", type: "Custom Agent", endpoint: "agent-mcp-prototype", lastModified: "February 23, 2026 11:16 PM" },
  { name: "agent-lc-ts-dev", type: "Custom Agent", endpoint: "agent-lc-ts-dev", lastModified: "February 23, 2026 10:14 PM" },
  { name: "agent-genie", type: "Custom Agent", endpoint: "agent-genie", lastModified: "February 22, 2026 4:44 AM" },
  { name: "agent-eval-app", type: "Custom Agent", endpoint: "agent-eval-app", lastModified: "February 20, 2026 10:26 PM" },
  { name: "agent-fadxfadsf", type: "Custom Agent", endpoint: "agent-fadxfadsf", lastModified: "February 20, 2026 10:26 PM" },
  { name: "agent-langgraph", type: "Custom Agent", endpoint: "agent-langgraph", lastModified: "February 20, 2026 8:57 PM" },
  { name: "agent-fasdfasf", type: "Custom Agent", endpoint: "agent-fasdfasf", lastModified: "February 20, 2026 8:56 PM" },
  { name: "agent-genie-mp", type: "Custom Agent", endpoint: "agent-genie-mp", lastModified: "February 20, 2026 7:57 PM" },
  { name: "agent-weather-2", type: "Custom Agent", endpoint: "agent-weather-2", lastModified: "February 20, 2026 7:56 PM" },
  { name: "agent-customer-support", type: "Custom Agent", endpoint: "agent-customer-su...", lastModified: "February 20, 2026 7:27 PM" },
];

export default function AgentsPage() {

  return (
    <WorkspaceShell>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-1">
          <h1 className="text-2xl font-semibold">Agents</h1>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 text-sm border border-border rounded-md hover:bg-accent transition-colors inline-flex items-center gap-1.5">
              <ExternalLink className="h-3.5 w-3.5" />
              Register Agent
            </button>
            <button className="px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors inline-flex items-center gap-1.5">
              <span className="text-lg leading-none">+</span>
              Create Agent
            </button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mb-6">
          Register, manage, and monitor your AI agents
        </p>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {/* Popular Models */}
          <div className="border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-red-50 rounded">
                <Bot className="h-4 w-4 text-red-500" />
              </div>
              <div>
                <div className="text-sm font-medium">Popular Models</div>
                <div className="text-[11px] text-muted-foreground">Requests in last 7 days</div>
              </div>
            </div>
            <div className="space-y-1.5">
              {[
                { name: "databricks-llama-4-mave...", value: "935.5K" },
                { name: "databricks-meta-llama-3.3", value: "298.1K" },
                { name: "databricks-dbrx-instruct", value: "142.3K" },
              ].map((item, i) => (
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

          {/* Suggested MCP Tools */}
          <div className="border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-gray-100 rounded">
                <Layers className="h-4 w-4 text-gray-600" />
              </div>
              <div>
                <div className="text-sm font-medium">Suggested MCP Tools</div>
                <div className="text-[11px] text-muted-foreground">Requests in last 7 days</div>
              </div>
            </div>
            <div className="space-y-1.5">
              {[
                { name: "you-com-search", value: "412.8K" },
                { name: "factset-financial", value: "187.4K" },
                { name: "glean-enterprise", value: "95.2K" },
              ].map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{item.name}</span>
                  <span className="font-medium tabular-nums">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Fastest Response */}
          <div className="border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-green-50 rounded">
                <BarChart3 className="h-4 w-4 text-green-600" />
              </div>
              <div>
                <div className="text-sm font-medium">Fastest Response</div>
                <div className="text-[11px] text-muted-foreground">Output tokens per second</div>
              </div>
            </div>
            <div className="space-y-1.5">
              {[
                { name: "DBRX 20B", value: "230.0" },
                { name: "Llama 3.3 70B", value: "151.9" },
                { name: "Llama 4 Maverick", value: "125.0" },
                { name: "Mixtral 8x7B", value: "76.4" },
              ].map((item, i) => (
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

          {/* Partner Integrations */}
          <div className="border border-border rounded-lg p-4 bg-blue-50/30">
            <div className="flex items-center gap-2 mb-3">
              <div>
                <div className="text-sm font-medium">Partner Integrations</div>
                <div className="text-[11px] text-muted-foreground">Featured MCP providers</div>
              </div>
            </div>
            <div className="space-y-2.5">
              {[
                { name: "Glean", color: "bg-green-500", description: "Enterprise AI search" },
                { name: "You.com", color: "bg-amber-500", description: "AI search infrastructure" },
              ].map((partner) => (
                <div key={partner.name} className="flex items-center gap-2.5">
                  <div className={cn("h-7 w-7 rounded-md flex items-center justify-center text-white text-xs font-bold", partner.color)}>
                    {partner.name[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-medium">{partner.name}</span>
                      <span className="text-[9px] px-1 py-0.5 bg-blue-100 text-blue-600 rounded font-medium">Featured</span>
                    </div>
                    <span className="text-[11px] text-muted-foreground">{partner.description}</span>
                  </div>
                </div>
              ))}
            </div>
            <Link href="#" className="text-xs text-primary hover:underline inline-flex items-center gap-1 mt-3">
              Explore Marketplace <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <>
            {/* Search and filter */}
            <div className="flex items-center gap-3 mb-4">
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search"
                  className="w-full h-8 pl-8 pr-3 text-sm bg-background border border-border rounded-md outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
                />
              </div>
              <button className="flex items-center gap-1.5 px-3 h-8 text-sm border border-border rounded-md hover:bg-accent transition-colors">
                Filter by Agent Type
                <ChevronDown className="h-3 w-3" />
              </button>
            </div>

            {/* Agents table */}
            <div className="border border-border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50 border-b border-border">
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                      Name
                    </th>
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                      Agent type
                    </th>
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                      Endpoint
                    </th>
                    <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                      <span className="inline-flex items-center gap-1">
                        Last modified
                        <ChevronDown className="h-3 w-3" />
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {agents.map((agent) => (
                    <tr
                      key={agent.name}
                      className="border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-4 py-2.5">
                        <Link href={`/agents/${encodeURIComponent(agent.name)}`} className="text-primary hover:underline text-[13px]">
                          {agent.name}
                        </Link>
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground text-[13px]">
                        {agent.type}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground text-[13px]">
                        {agent.endpoint}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground text-[13px]">
                        {agent.lastModified}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
      </div>
    </WorkspaceShell>
  );
}
