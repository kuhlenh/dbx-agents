"use client";

import { WorkspaceShell } from "@/components/workspace-shell";
import { useAIGateway } from "@/lib/ai-gateway-context";
import { cn } from "@/lib/utils";
import {
  Shield,
  CheckCircle2,
  Circle,
  Plus,
  Pencil,
  Trash2,
  X,
  DollarSign,
  AlertTriangle,
  ShieldCheck,
  ChevronDown,
  BarChart3,
  ArrowLeft,
  TrendingDown,
  Users,
  Activity,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

// Mock spend data for endpoints
const spendData: Record<string, number> = {
  "databricks-claude-opus-4-6": 0,
  "databricks-claude-opus-4-5": 1243.87,
  "databricks-claude-sonnet-4-6": 0,
  "databricks-gemini-2-6-pro": 0,
  "databricks-gpt-5-2": 89.42,
  "claude-code": 0,
  "external-claude-opus-4-5": 0,
};

// Mock guardrails data (kept for backward compat but overridden by endpoint.guardrails where available)
const guardrailsData: Record<string, string | null> = {
  "databricks-claude-opus-4-6": null,
  "databricks-claude-opus-4-5": "PII filter, Content safety",
  "databricks-claude-sonnet-4-6": null,
  "databricks-gemini-2-6-pro": null,
  "databricks-gpt-5-2": "Content safety",
  "claude-code": "PII filter",
  "external-claude-opus-4-5": null,
};

// All endpoints combined
interface GovernanceEndpoint {
  name: string;
  catalog: string;
  spend: number;
  guardrails: string | null;
  rateLimited: boolean;
  usageTables: boolean;
}

interface GovernanceMCPServer {
  name: string;
  catalog: string;
  guardrails: string | null;
  rateLimited: boolean;
  usageLogs: boolean;
  totalToolCalls: number;
}

const principals = [
  { id: "sp-cursor", name: "sp-cursor-agent", type: "Service Principal" },
  { id: "sp-codex", name: "sp-codex-agent", type: "Service Principal" },
  { id: "user-kstumpf", name: "kevin.stumpf@acme.com", type: "User" },
  { id: "user-jsmith", name: "jane.smith@acme.com", type: "User" },
  { id: "team-ml", name: "ml-platform-team", type: "Team" },
  { id: "team-data", name: "data-engineering", type: "Team" },
  { id: "role-admin", name: "workspace-admin", type: "Role" },
  { id: "role-developer", name: "developer", type: "Role" },
];

interface Budget {
  id: string;
  name: string;
  endpoints: string[];
  amount: number;
  duration: "daily" | "weekly" | "monthly";
  principalScope: string[];
}

const initialBudgets: Budget[] = [
  {
    id: "b1",
    name: "ML Team Monthly Cap",
    endpoints: ["databricks-claude-opus-4-5", "databricks-gpt-5-2"],
    amount: 5000,
    duration: "monthly",
    principalScope: ["ml-platform-team"],
  },
  {
    id: "b2",
    name: "Cursor Agent Daily Limit",
    endpoints: ["claude-code"],
    amount: 200,
    duration: "daily",
    principalScope: ["sp-cursor-agent"],
  },
];

function formatCurrency(n: number): string {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function BudgetDialog({
  open,
  onClose,
  onSave,
  allEndpoints,
  budget,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (budget: Budget) => void;
  allEndpoints: string[];
  budget?: Budget;
}) {
  const [name, setName] = useState(budget?.name || "");
  const [selectedEndpoints, setSelectedEndpoints] = useState<string[]>(budget?.endpoints || []);
  const [amount, setAmount] = useState(budget?.amount?.toString() || "");
  const [duration, setDuration] = useState<"daily" | "weekly" | "monthly">(budget?.duration || "monthly");
  const [selectedPrincipals, setSelectedPrincipals] = useState<string[]>(budget?.principalScope || []);

  if (!open) return null;

  function handleSave() {
    onSave({
      id: budget?.id || `b${Date.now()}`,
      name,
      endpoints: selectedEndpoints,
      amount: parseFloat(amount) || 0,
      duration,
      principalScope: selectedPrincipals,
    });
    onClose();
  }

  function toggleEndpoint(ep: string) {
    setSelectedEndpoints((prev) =>
      prev.includes(ep) ? prev.filter((e) => e !== ep) : [...prev, ep]
    );
  }

  function togglePrincipal(p: string) {
    setSelectedPrincipals((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-background border border-border rounded-xl shadow-xl w-[560px] max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-lg font-semibold">{budget ? "Edit Budget" : "Create Budget"}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-accent rounded-md">
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>

        <div className="px-6 py-4 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium mb-1.5">Budget name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., ML Team Monthly Cap"
              className="w-full h-9 px-3 text-sm bg-background border border-border rounded-md outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
            />
          </div>

          {/* Endpoints */}
          <div>
            <label className="block text-sm font-medium mb-1.5">AI Gateway endpoints</label>
            <div className="border border-border rounded-md max-h-36 overflow-y-auto">
              {allEndpoints.map((ep) => (
                <label
                  key={ep}
                  className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent/50 cursor-pointer border-b border-border last:border-b-0"
                >
                  <input
                    type="checkbox"
                    checked={selectedEndpoints.includes(ep)}
                    onChange={() => toggleEndpoint(ep)}
                    className="h-3.5 w-3.5 rounded border-border"
                  />
                  <span className="truncate">{ep}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Amount & Duration */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1.5">$ Amount</label>
              <div className="relative">
                <DollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="5000"
                  className="w-full h-9 pl-8 pr-3 text-sm bg-background border border-border rounded-md outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
                />
              </div>
            </div>
            <div className="w-[160px]">
              <label className="block text-sm font-medium mb-1.5">Duration</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value as "daily" | "weekly" | "monthly")}
                className="w-full h-9 px-3 text-sm bg-background border border-border rounded-md outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>

          {/* Principal Scope */}
          <div>
            <label className="block text-sm font-medium mb-1.5">Principal scope</label>
            <div className="border border-border rounded-md max-h-40 overflow-y-auto">
              {principals.map((p) => (
                <label
                  key={p.id}
                  className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent/50 cursor-pointer border-b border-border last:border-b-0"
                >
                  <input
                    type="checkbox"
                    checked={selectedPrincipals.includes(p.name)}
                    onChange={() => togglePrincipal(p.name)}
                    className="h-3.5 w-3.5 rounded border-border"
                  />
                  <span className="truncate flex-1">{p.name}</span>
                  <span className="text-[11px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                    {p.type}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-border">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm border border-border rounded-md hover:bg-accent transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name || selectedEndpoints.length === 0 || !amount}
            className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {budget ? "Save Changes" : "Create Budget"}
          </button>
        </div>
      </div>
    </div>
  );
}

// --- Usage Dashboard data ---
const dailyDates = ["Feb 04", "Feb 05", "Feb 06", "Feb 07", "Feb 08", "Feb 09", "Feb 10"];

const dailyRequests = [2100, 1800, 1500, 800, 200, 1650, 1000];
const dailyTokens = [180, 210, 190, 80, 20, 280, 150]; // in millions
const dailyUsers = [14, 15, 13, 8, 5, 14, 12];

const topEndpoints = [
  { name: "databricks-claude-opus-4-5", tokens: 661977278, requests: 718 },
  { name: "databricks-claude-sonnet-4-6", tokens: 16704307, requests: 40 },
  { name: "databricks-claude-opus-4-6", tokens: 2358153, requests: 12 },
  { name: "databricks-gpt-5-2", tokens: 92029, requests: 3 },
  { name: "databricks-gemini-2-6-pro", tokens: 46368, requests: 7 },
  { name: "claude-code", tokens: 37953, requests: 3 },
  { name: "external-claude-opus-4-5", tokens: 12841, requests: 2 },
];

const topModels = [
  { name: "claude opus 4.5", tokens: 661915736, requests: 7180 },
  { name: "claude sonnet 4.5", tokens: 16704728, requests: 410 },
  { name: "claude opus 4.6", tokens: 2358153, requests: 127 },
  { name: "claude opus 4.1", tokens: 1213504, requests: 32 },
  { name: "claude haiku 4.5", tokens: 324419, requests: 51 },
  { name: "gpt-5.2", tokens: 147117, requests: 166 },
  { name: "gpt oss 120b", tokens: 37853, requests: 30 },
  { name: "gpt-5 mini", tokens: 28410, requests: 1016 },
];

const topUsers = [
  { name: "nicolas.pelaez@acme.com", tokens: 524046028, requests: 52 },
  { name: "frank.munz@acme.com", tokens: 123859646, requests: 18 },
  { name: "viktoria.semaan@acme.com", tokens: 21816516, requests: 3 },
  { name: "joe.russell@acme.com", tokens: 8566346, requests: 8 },
  { name: "arvind.kumar@acme.com", tokens: 1429781, requests: 4 },
  { name: "keerthana.l@acme.com", tokens: 864734, requests: 2 },
  { name: "kevin.stumpf@acme.com", tokens: 808633, requests: 12 },
  { name: "chen.wang@acme.com", tokens: 547606, requests: 7 },
];

function formatTokens(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return n.toString();
}

/** Mini SVG line chart */
function MiniLineChart({
  data,
  dates,
  color = "#3b82f6",
  yLabel,
  yFormat,
}: {
  data: number[];
  dates: string[];
  color?: string;
  yLabel: string;
  yFormat?: (v: number) => string;
}) {
  const max = Math.max(...data);
  const min = 0;
  const w = 280;
  const h = 120;
  const padX = 0;
  const padY = 10;

  const points = data.map((v, i) => {
    const x = padX + (i / (data.length - 1)) * (w - padX * 2);
    const y = padY + (1 - (v - min) / (max - min || 1)) * (h - padY * 2);
    return { x, y, v };
  });

  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  // Y-axis ticks
  const yTicks = [0, Math.round(max / 2), max];
  const fmt = yFormat || ((v: number) => v.toLocaleString());

  return (
    <div>
      <div className="text-xs font-medium mb-2">{yLabel}</div>
      <div className="relative">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height: 120 }}>
          {/* Grid lines */}
          {yTicks.map((tick) => {
            const y = padY + (1 - tick / (max || 1)) * (h - padY * 2);
            return (
              <line
                key={tick}
                x1={0}
                y1={y}
                x2={w}
                y2={y}
                stroke="#e5e7eb"
                strokeWidth={0.5}
              />
            );
          })}
          {/* Line */}
          <path d={pathD} fill="none" stroke={color} strokeWidth={2} />
          {/* Dots */}
          {points.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={3} fill={color} />
          ))}
        </svg>
        {/* Y labels */}
        <div className="absolute top-0 left-0 h-full flex flex-col justify-between text-[9px] text-muted-foreground" style={{ paddingTop: padY, paddingBottom: padY }}>
          {[...yTicks].reverse().map((t) => (
            <span key={t}>{fmt(t)}</span>
          ))}
        </div>
      </div>
      {/* X labels */}
      <div className="flex justify-between text-[9px] text-muted-foreground mt-1">
        {dates.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="text-[9px] text-muted-foreground text-center mt-1">Event Time</div>
    </div>
  );
}

function UsageDashboard({ onBack }: { onBack: () => void }) {
  const [dashTab, setDashTab] = useState<"overview" | "performance" | "usage" | "coding-agents">("overview");
  const totalRequests = dailyRequests.reduce((a, b) => a + b, 0);
  const totalTokensSum = dailyTokens.reduce((a, b) => a + b, 0);
  const totalUniqueUsers = 39;

  return (
    <div>
      {/* Dashboard Header */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={onBack}
          className="p-1.5 hover:bg-accent rounded-md transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-muted-foreground" />
        </button>
        <h2 className="text-lg font-semibold">AI Gateway Usage Dashboard</h2>
        <span className="text-xs text-muted-foreground">Time Range: Last 7 days</span>
      </div>

      {/* Dashboard tabs */}
      <div className="flex border-b border-border mb-6">
        {(
          [
            { key: "overview", label: "Overview" },
            { key: "performance", label: "Performance" },
            { key: "usage", label: "Usage" },
            { key: "coding-agents", label: "Coding Agents" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setDashTab(tab.key)}
            className={cn(
              "px-3 py-2 text-sm font-medium border-b-2 transition-colors",
              dashTab === tab.key
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {dashTab === "overview" && (
        <>
          {/* Filters */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Model</span>
              <select className="h-8 px-3 text-sm bg-background border border-border rounded-md outline-none">
                <option>All</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">User</span>
              <select className="h-8 px-3 text-sm bg-background border border-border rounded-md outline-none">
                <option>All</option>
              </select>
            </div>
          </div>

          {/* Summary stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="border border-border rounded-lg p-4 text-center">
              <div className="text-xs text-muted-foreground mb-1">Total Requests</div>
              <div className="text-3xl font-bold tabular-nums">{totalRequests.toLocaleString()}</div>
            </div>
            <div className="border border-border rounded-lg p-4 text-center">
              <div className="text-xs text-muted-foreground mb-1">Total Tokens Used</div>
              <div className="text-3xl font-bold tabular-nums">{totalTokensSum.toFixed(2)}M</div>
            </div>
            <div className="border border-border rounded-lg p-4 text-center">
              <div className="text-xs text-muted-foreground mb-1">Total Unique Users</div>
              <div className="text-3xl font-bold tabular-nums">{totalUniqueUsers}</div>
            </div>
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="border border-border rounded-lg p-4">
              <MiniLineChart
                data={dailyRequests}
                dates={dailyDates}
                color="#3b82f6"
                yLabel="Daily Requests"
              />
            </div>
            <div className="border border-border rounded-lg p-4">
              <MiniLineChart
                data={dailyTokens}
                dates={dailyDates}
                color="#8b5cf6"
                yLabel="Daily Token Usage"
                yFormat={(v) => `${v}M`}
              />
            </div>
            <div className="border border-border rounded-lg p-4">
              <MiniLineChart
                data={dailyUsers}
                dates={dailyDates}
                color="#10b981"
                yLabel="Daily Unique Users"
              />
            </div>
          </div>

          {/* Top tables row */}
          <div className="grid grid-cols-3 gap-4">
            {/* Top Endpoints */}
            <div>
              <h3 className="text-sm font-semibold mb-3">Top Endpoints</h3>
              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border">
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Endpoint</th>
                      <th className="text-right px-3 py-2 font-medium text-muted-foreground">Total Tokens</th>
                      <th className="text-right px-3 py-2 font-medium text-muted-foreground">Requests</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topEndpoints.map((ep) => (
                      <tr key={ep.name} className="border-b border-border last:border-b-0 hover:bg-muted/30">
                        <td className="px-3 py-2 truncate max-w-[160px]">{ep.name}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{ep.tokens.toLocaleString()}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{ep.requests}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Top Models */}
            <div>
              <h3 className="text-sm font-semibold mb-3">Top Models</h3>
              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border">
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">Model</th>
                      <th className="text-right px-3 py-2 font-medium text-muted-foreground">Total Tokens</th>
                      <th className="text-right px-3 py-2 font-medium text-muted-foreground">Requests</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topModels.map((m) => (
                      <tr key={m.name} className="border-b border-border last:border-b-0 hover:bg-muted/30">
                        <td className="px-3 py-2 truncate max-w-[160px]">{m.name}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{m.tokens.toLocaleString()}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{m.requests}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Top Users */}
            <div>
              <h3 className="text-sm font-semibold mb-3">Top Users</h3>
              <div className="border border-border rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border">
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground">User</th>
                      <th className="text-right px-3 py-2 font-medium text-muted-foreground">Total Tokens</th>
                      <th className="text-right px-3 py-2 font-medium text-muted-foreground">Requests</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topUsers.map((u) => (
                      <tr key={u.name} className="border-b border-border last:border-b-0 hover:bg-muted/30">
                        <td className="px-3 py-2 truncate max-w-[180px]">{u.name}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{u.tokens.toLocaleString()}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{u.requests}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}

      {dashTab !== "overview" && (
        <div className="flex items-center justify-center h-48 text-muted-foreground">
          <p className="text-sm">{dashTab === "performance" ? "Performance" : dashTab === "usage" ? "Usage" : "Coding Agents"} tab coming soon.</p>
        </div>
      )}
    </div>
  );
}

export default function GovernanceHubPage() {
  const { llmEndpoints, mcpConnections } = useAIGateway();
  const [activeTab, setActiveTab] = useState<"ai-governance" | "data-governance" | "compliance">("ai-governance");
  const [budgets, setBudgets] = useState<Budget[]>(initialBudgets);
  const [budgetDialogOpen, setBudgetDialogOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | undefined>(undefined);
  const [guardrailsEnforced, setGuardrailsEnforced] = useState(false);
  const [showUsageDashboard, setShowUsageDashboard] = useState(false);

  // Build governance data from context
  const allGovEndpoints: GovernanceEndpoint[] = llmEndpoints.map((ep) => ({
    name: ep.name,
    catalog: `${ep.catalog}.${ep.schema}`,
    spend: spendData[ep.name] || 0,
    guardrails: ep.guardrails.length > 0 ? ep.guardrails.join(", ") : null,
    rateLimited: ep.hasRateLimits,
    usageTables: ep.hasUsageLogs,
  }));

  const allGovMCPServers: GovernanceMCPServer[] = mcpConnections.map((conn) => ({
    name: conn.name,
    catalog: `${conn.catalog}.${conn.schema}`,
    guardrails: conn.guardrails.length > 0 ? conn.guardrails.join(", ") : null,
    rateLimited: conn.hasRateLimits,
    usageLogs: conn.hasUsageLogs,
    totalToolCalls: (conn.tools || []).reduce((sum, t) => sum + t.totalCalls, 0),
  }));

  // Include both LLM endpoint names and MCP connection names for budgets
  const allEndpointNames = [
    ...allGovEndpoints.map((e) => e.name),
    ...allGovMCPServers.map((s) => s.name),
  ];

  // Collect items lacking guardrails for the guardrails policy section
  const endpointsWithoutGuardrails = allGovEndpoints.filter((e) => !e.guardrails);
  const mcpServersWithoutGuardrails = allGovMCPServers.filter((s) => !s.guardrails);
  const totalWithoutGuardrails = endpointsWithoutGuardrails.length + mcpServersWithoutGuardrails.length;

  function handleSaveBudget(budget: Budget) {
    setBudgets((prev) => {
      const idx = prev.findIndex((b) => b.id === budget.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = budget;
        return updated;
      }
      return [...prev, budget];
    });
    setEditingBudget(undefined);
  }

  function handleDeleteBudget(id: string) {
    setBudgets((prev) => prev.filter((b) => b.id !== id));
  }

  return (
    <WorkspaceShell>
      <div className="h-full overflow-y-auto">
        <div className="p-6">
          {/* Page Header */}
          <div className="flex items-center gap-3 mb-1">
            <Shield className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-semibold">Governance Hub</h1>
            <span className="text-[10px] px-1.5 py-0.5 bg-emerald-100 text-emerald-700 rounded font-bold uppercase">
              New
            </span>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            Centralized governance for AI endpoints, budgets, and compliance policies.
          </p>

          {/* Tabs */}
          <div className="flex border-b border-border mb-6">
            {(
              [
                { key: "ai-governance", label: "AI Governance" },
                { key: "data-governance", label: "Data Governance" },
                { key: "compliance", label: "Compliance" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "px-4 py-2.5 text-sm font-medium border-b-2 transition-colors",
                  activeTab === tab.key
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "ai-governance" ? (
            showUsageDashboard ? (
              <UsageDashboard onBack={() => setShowUsageDashboard(false)} />
            ) : (
            <div className="space-y-8">
              {/* Analyze Usage button */}
              <div className="flex justify-end">
                <button
                  onClick={() => setShowUsageDashboard(true)}
                  className="flex items-center gap-2 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                >
                  <BarChart3 className="h-4 w-4" />
                  Analyze Usage
                </button>
              </div>

              {/* Section 1: LLM Endpoints */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-semibold">LLM Endpoints</h2>
                    <p className="text-sm text-muted-foreground">
                      Overview of all LLM endpoints and their governance status.
                    </p>
                  </div>
                </div>

                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/50 border-b border-border">
                        <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                          Name
                        </th>
                        <th className="text-right px-4 py-2.5 font-medium text-muted-foreground text-xs">
                          $ Spent (L30d)
                        </th>
                        <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                          Guardrails
                        </th>
                        <th className="text-center px-4 py-2.5 font-medium text-muted-foreground text-xs">
                          Rate Limited
                        </th>
                        <th className="text-center px-4 py-2.5 font-medium text-muted-foreground text-xs">
                          Usage Tables
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {allGovEndpoints.map((ep) => (
                        <tr
                          key={`${ep.catalog}.${ep.name}`}
                          className="border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors"
                        >
                          <td className="px-4 py-2.5">
                            <Link
                              href={`/catalog?gateway=${encodeURIComponent(ep.name)}`}
                              className="text-primary hover:underline text-[13px]"
                            >
                              {ep.catalog}.{ep.name}
                            </Link>
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums text-[13px]">
                            {formatCurrency(ep.spend)}
                          </td>
                          <td className="px-4 py-2.5 text-[13px]">
                            {ep.guardrails ? (
                              <span className="text-foreground">{ep.guardrails}</span>
                            ) : (
                              <span className="text-muted-foreground italic flex items-center gap-1">
                                {guardrailsEnforced && (
                                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                                )}
                                None configured
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            {ep.rateLimited ? (
                              <CheckCircle2 className="h-4 w-4 text-green-500 inline-block" />
                            ) : (
                              <Circle className="h-4 w-4 text-muted-foreground/40 inline-block" />
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            {ep.usageTables ? (
                              <CheckCircle2 className="h-4 w-4 text-green-500 inline-block" />
                            ) : (
                              <Circle className="h-4 w-4 text-muted-foreground/40 inline-block" />
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Section 1b: MCP Services */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-semibold">MCP Services</h2>
                    <p className="text-sm text-muted-foreground">
                      Overview of all MCP service connections and their governance status.
                    </p>
                  </div>
                </div>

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
                          Guardrails
                        </th>
                        <th className="text-center px-4 py-2.5 font-medium text-muted-foreground text-xs">
                          Rate Limited
                        </th>
                        <th className="text-center px-4 py-2.5 font-medium text-muted-foreground text-xs">
                          Usage Logs
                        </th>
                        <th className="text-right px-4 py-2.5 font-medium text-muted-foreground text-xs">
                          Total Tool Calls
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {allGovMCPServers.map((srv) => (
                        <tr
                          key={`${srv.catalog}.${srv.name}`}
                          className="border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors"
                        >
                          <td className="px-4 py-2.5">
                            <Link
                              href={`/catalog?connection=${encodeURIComponent(srv.name)}`}
                              className="text-primary hover:underline text-[13px]"
                            >
                              {srv.name}
                            </Link>
                          </td>
                          <td className="px-4 py-2.5 text-[13px] text-muted-foreground">
                            {srv.catalog}
                          </td>
                          <td className="px-4 py-2.5 text-[13px]">
                            {srv.guardrails ? (
                              <span className="text-foreground">{srv.guardrails}</span>
                            ) : (
                              <span className="text-muted-foreground italic flex items-center gap-1">
                                {guardrailsEnforced && (
                                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                                )}
                                None configured
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            {srv.rateLimited ? (
                              <CheckCircle2 className="h-4 w-4 text-green-500 inline-block" />
                            ) : (
                              <Circle className="h-4 w-4 text-muted-foreground/40 inline-block" />
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            {srv.usageLogs ? (
                              <CheckCircle2 className="h-4 w-4 text-green-500 inline-block" />
                            ) : (
                              <Circle className="h-4 w-4 text-muted-foreground/40 inline-block" />
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums text-[13px]">
                            {srv.totalToolCalls.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Section 2: Budgets */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-muted-foreground" />
                      Budgets
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Set spending limits on AI Gateway endpoints by principal scope and duration.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setEditingBudget(undefined);
                      setBudgetDialogOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                    Create Budget
                  </button>
                </div>

                {budgets.length === 0 ? (
                  <div className="border border-dashed border-border rounded-lg p-8 text-center">
                    <DollarSign className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No budgets configured yet.</p>
                    <button
                      onClick={() => {
                        setEditingBudget(undefined);
                        setBudgetDialogOpen(true);
                      }}
                      className="mt-3 text-sm text-primary hover:underline"
                    >
                      Create your first budget
                    </button>
                  </div>
                ) : (
                  <div className="border border-border rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-muted/50 border-b border-border">
                          <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                            Budget Name
                          </th>
                          <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                            Endpoints
                          </th>
                          <th className="text-right px-4 py-2.5 font-medium text-muted-foreground text-xs">
                            Limit
                          </th>
                          <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                            Duration
                          </th>
                          <th className="text-left px-4 py-2.5 font-medium text-muted-foreground text-xs">
                            Principal Scope
                          </th>
                          <th className="text-right px-4 py-2.5 font-medium text-muted-foreground text-xs">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {budgets.map((budget) => (
                          <tr
                            key={budget.id}
                            className="border-b border-border last:border-b-0 hover:bg-muted/30 transition-colors"
                          >
                            <td className="px-4 py-2.5 font-medium text-[13px]">
                              {budget.name}
                            </td>
                            <td className="px-4 py-2.5 text-[13px]">
                              <div className="flex flex-wrap gap-1">
                                {budget.endpoints.map((ep) => (
                                  <span
                                    key={ep}
                                    className="inline-block text-[11px] px-1.5 py-0.5 bg-muted rounded text-muted-foreground"
                                  >
                                    {ep}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums font-medium text-[13px]">
                              {formatCurrency(budget.amount)}
                            </td>
                            <td className="px-4 py-2.5 text-[13px] capitalize">
                              {budget.duration}
                            </td>
                            <td className="px-4 py-2.5 text-[13px]">
                              <div className="flex flex-wrap gap-1">
                                {budget.principalScope.map((p) => (
                                  <span
                                    key={p}
                                    className="inline-block text-[11px] px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded"
                                  >
                                    {p}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => {
                                    setEditingBudget(budget);
                                    setBudgetDialogOpen(true);
                                  }}
                                  className="p-1.5 hover:bg-accent rounded-md transition-colors"
                                  title="Edit"
                                >
                                  <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                                </button>
                                <button
                                  onClick={() => handleDeleteBudget(budget.id)}
                                  className="p-1.5 hover:bg-red-50 rounded-md transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="h-3.5 w-3.5 text-red-500" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Section 3: Guardrails Enforcement */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                      <ShieldCheck className="h-5 w-5 text-muted-foreground" />
                      Guardrails Policy
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Enforce guardrails requirements across AI Gateway endpoints and MCP services.
                    </p>
                  </div>
                </div>

                <div className="border border-border rounded-lg p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-sm font-semibold">Require guardrails on new AI Gateway endpoints and MCP services</h3>
                        <button
                          role="switch"
                          aria-checked={guardrailsEnforced}
                          onClick={() => setGuardrailsEnforced(!guardrailsEnforced)}
                          className={cn(
                            "relative inline-flex h-5 w-9 items-center rounded-full transition-colors",
                            guardrailsEnforced ? "bg-primary" : "bg-muted-foreground/30"
                          )}
                        >
                          <span
                            className={cn(
                              "inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform",
                              guardrailsEnforced ? "translate-x-[18px]" : "translate-x-[3px]"
                            )}
                          />
                        </button>
                      </div>
                      <p className="text-sm text-muted-foreground mb-4">
                        When enabled, all newly created AI Gateway endpoints and MCP services must have at least one guardrail configured
                        before they can be activated. Existing items without guardrails will show a warning.
                      </p>

                      {guardrailsEnforced && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                          <div className="flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                            <div>
                              <p className="text-sm font-medium text-amber-800">
                                Policy active
                              </p>
                              <p className="text-xs text-amber-700 mt-1">
                                {totalWithoutGuardrails} existing item(s) do not have
                                guardrails configured. These will be flagged in the tables above.
                              </p>

                              {endpointsWithoutGuardrails.length > 0 && (
                                <div className="mt-2">
                                  <p className="text-[11px] font-medium text-amber-800 mb-1">LLM Endpoints:</p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {endpointsWithoutGuardrails.map((e) => (
                                      <span
                                        key={e.name}
                                        className="inline-block text-[11px] px-2 py-0.5 bg-amber-100 text-amber-800 rounded"
                                      >
                                        {e.name}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {mcpServersWithoutGuardrails.length > 0 && (
                                <div className="mt-2">
                                  <p className="text-[11px] font-medium text-amber-800 mb-1">MCP Services:</p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {mcpServersWithoutGuardrails.map((s) => (
                                      <span
                                        key={s.name}
                                        className="inline-block text-[11px] px-2 py-0.5 bg-amber-100 text-amber-800 rounded"
                                      >
                                        {s.name}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {!guardrailsEnforced && (
                        <div className="bg-muted/50 border border-border rounded-lg p-4">
                          <p className="text-sm text-muted-foreground">
                            Guardrails enforcement is currently <strong>off</strong>. Endpoints and MCP services can be created without
                            guardrails. Enable this policy to require guardrails on all new items.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            </div>
            )
          ) : (
            <div className="flex items-center justify-center h-64 text-muted-foreground">
              <p className="text-sm">
                {activeTab === "data-governance" ? "Data Governance" : "Compliance"} coming soon.
              </p>
            </div>
          )}
        </div>
      </div>

      <BudgetDialog
        open={budgetDialogOpen}
        onClose={() => {
          setBudgetDialogOpen(false);
          setEditingBudget(undefined);
        }}
        onSave={handleSaveBudget}
        allEndpoints={allEndpointNames}
        budget={editingBudget}
      />
    </WorkspaceShell>
  );
}
