"use client";

import { WorkspaceShell } from "@/components/workspace-shell";
import {
  getEndpointUrl,
  getCurlSnippet,
  getPythonSnippet,
  getSqlSnippet,
} from "@/lib/llm-endpoints";
import { useAIGateway } from "@/lib/ai-gateway-context";
import { cn } from "@/lib/utils";
import type { Route } from "@/lib/llm-endpoints";
import {
  ChevronRight,
  Copy,
  ExternalLink,
  MessageSquare,
  CheckCircle2,
  Circle,
  Terminal,
  ChevronDown,
  Zap,
  Cable,
  Globe,
  Shield,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

type CodeTab = "curl" | "python" | "sql";

function routeTypeBadge(type: Route["type"]): string {
  switch (type) {
    case "foundation_model":
      return "Foundation Model";
    case "provisioned":
      return "Provisioned";
    case "external_model":
      return "External";
  }
}

function routeTypeIcon(type: Route["type"]) {
  switch (type) {
    case "foundation_model":
      return <Zap className="h-3.5 w-3.5 text-amber-500 shrink-0" />;
    case "provisioned":
      return <Globe className="h-3.5 w-3.5 text-blue-500 shrink-0" />;
    case "external_model":
      return <Cable className="h-3.5 w-3.5 text-purple-500 shrink-0" />;
  }
}

function routingStrategyLabel(strategy: string, routes: Route[]): string {
  switch (strategy) {
    case "fallback":
      return "Routing: Fallback";
    case "weighted": {
      const weights = routes.map((r) => r.weight ?? 0);
      return `Routing: Weighted ${weights.join("/")}`;
    }
    case "conditional":
      return "Routing: Conditional";
    default:
      return "";
  }
}

export default function EndpointDetailPage() {
  const params = useParams();
  const endpointName = decodeURIComponent(params.endpoint as string);
  const { getLLMEndpoint } = useAIGateway();
  const endpoint = getLLMEndpoint(endpointName);
  const [activeTab, setActiveTab] = useState<"overview" | "metrics" | "permissions">("overview");
  const [codeTab, setCodeTab] = useState<CodeTab>("curl");
  const [codeOpen, setCodeOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const [permModel, setPermModel] = useState<"invoker" | "definer">(
    endpoint?.permissionModel ?? "invoker"
  );

  if (!endpoint) {
    return (
      <WorkspaceShell>
        <div className="p-6">
          <p className="text-muted-foreground">Endpoint not found: {endpointName}</p>
          <Link href="/ai-gateway" className="text-primary hover:underline mt-2 inline-block">
            Back to AI Gateway
          </Link>
        </div>
      </WorkspaceShell>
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

  const isSingleRoute = endpoint.routes.length === 1;

  return (
    <WorkspaceShell>
      <div className="h-full flex flex-col">
        {/* Breadcrumb + Title */}
        <div className="px-6 pt-4 pb-0">
          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
            <Link href="/ai-gateway" className="text-primary hover:underline">
              AI Gateway
            </Link>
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
                  className="p-1.5 hover:bg-accent rounded-md transition-colors"
                  title="Copy URL"
                >
                  <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
                <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-border rounded-md hover:bg-accent transition-colors">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Chat in playground
                </button>
                </div>
              </div>

              {/* Routes section */}
              <div className="mb-6">
                <h3 className="text-sm font-medium mb-3 text-muted-foreground">
                  {isSingleRoute ? "Model" : "Routes"}
                </h3>

                {isSingleRoute ? (
                  /* Single route display */
                  <div className="flex items-center justify-center py-6 border border-border rounded-lg">
                    <div className="flex items-center gap-2">
                      {routeTypeIcon(endpoint.routes[0].type)}
                      <a
                        href={`/catalog?model=${encodeURIComponent(endpoint.routes[0].model.split(".").pop() || "")}`}
                        className="text-primary hover:underline text-sm"
                      >
                        {endpoint.routes[0].model}
                      </a>
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                        {routeTypeBadge(endpoint.routes[0].type)}
                      </span>
                    </div>
                  </div>
                ) : (
                  /* Multi-route display */
                  <div className="border border-border rounded-lg">
                    {/* Routing strategy header */}
                    <div className="px-4 py-2.5 border-b border-border bg-muted/30">
                      <span className="text-xs font-medium text-foreground">
                        {routingStrategyLabel(endpoint.routingStrategy, endpoint.routes)}
                      </span>
                    </div>

                    {/* Route list */}
                    <div className="divide-y divide-border">
                      {endpoint.routes.map((route, index) => (
                        <div key={index} className="flex items-center gap-3 px-4 py-3">
                          {/* Priority number */}
                          <span className="flex items-center justify-center h-5 w-5 rounded-full bg-muted text-[11px] font-medium text-muted-foreground shrink-0">
                            {index + 1}
                          </span>

                          {/* Type icon */}
                          {routeTypeIcon(route.type)}

                          {/* Model name */}
                          <a
                            href={`/catalog?model=${encodeURIComponent(route.model.split(".").pop() || "")}`}
                            className="text-primary hover:underline text-sm"
                          >
                            {route.model}
                          </a>

                          {/* Type badge */}
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                            {routeTypeBadge(route.type)}
                          </span>

                          {/* Weight (if weighted strategy) */}
                          {endpoint.routingStrategy === "weighted" && route.weight != null && (
                            <span className="text-xs font-medium text-foreground ml-auto">
                              {route.weight}%
                            </span>
                          )}

                          {/* Connection name (if external) */}
                          {route.type === "external_model" && route.connection && (
                            <span className="flex items-center gap-1 text-xs text-muted-foreground ml-auto">
                              <Cable className="h-3 w-3" />
                              {route.connection}
                            </span>
                          )}

                          {/* Model units (if provisioned) */}
                          {route.type === "provisioned" && route.provisionedConfig && (
                            <span className="text-xs text-muted-foreground ml-auto">
                              ({route.provisionedConfig.modelUnits} model units)
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Guardrails section */}
              <div className="mb-6">
                <h3 className="text-sm font-medium mb-3 text-muted-foreground">Guardrails</h3>
                <div className="border border-border rounded-lg px-4 py-3">
                  {endpoint.guardrails.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {endpoint.guardrails.map((g) => (
                        <span
                          key={g}
                          className="flex items-center gap-1.5 text-xs font-medium bg-green-50 text-green-700 px-2.5 py-1 rounded-full"
                        >
                          <Shield className="h-3 w-3" />
                          {g}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">None configured</span>
                      <button className="text-xs px-2.5 py-1 bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors">
                        Set up
                      </button>
                    </div>
                  )}
                </div>
              </div>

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
                {/* Created by */}
                <div>
                  <div className="text-xs text-muted-foreground mb-0.5">Created by</div>
                  <div className="text-sm">{endpoint.createdBy}</div>
                </div>

                {/* Date created */}
                <div>
                  <div className="text-xs text-muted-foreground mb-0.5">Date created</div>
                  <div className="text-sm">{endpoint.dateCreated}</div>
                </div>

                <div className="border-t border-border" />

                {/* Guardrails */}
                <div className="flex items-start gap-2">
                  {endpoint.guardrails.length > 0 ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  )}
                  <div className="flex-1">
                    <div className="text-sm">Guardrails</div>
                    {endpoint.guardrails.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {endpoint.guardrails.map((g) => (
                          <span key={g} className="text-[11px] bg-muted px-1.5 py-0.5 rounded font-medium">
                            {g}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Usage logs */}
                <div className="flex items-start gap-2">
                  {endpoint.hasUsageLogs ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  )}
                  <div className="flex-1">
                    <div className="text-sm">Usage logs</div>
                    {endpoint.hasUsageLogs && (
                      <a href="#" className="text-xs text-primary hover:underline">
                        system.ai_gateway.usage
                      </a>
                    )}
                  </div>
                </div>

                {/* Inference table */}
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

                {/* Rate limits */}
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

                <div className="border-t border-border" />

                {/* View legacy endpoint */}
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
          /* Metrics tab placeholder */
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <p className="text-sm">Metrics dashboard coming soon</p>
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
