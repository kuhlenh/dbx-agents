"use client";

import { WorkspaceShell } from "@/components/workspace-shell";
import { cn } from "@/lib/utils";
import {
  Play,
  Clock,
  ChevronDown,
  Save,
  Share2,
  CalendarClock,
  Pencil,
  Plus,
  X,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useState, useRef, useCallback, useEffect } from "react";

const DEFAULT_QUERY = `CREATE POLICY deny_endpoint_creation
  ON CATALOG acme
  DENY CREATE_ENDPOINT
  TO \`account users\`
  FOR SCHEMAS
  WHEN NOT hasTag('endpoint_repository')`;

interface QueryTab {
  id: string;
  title: string;
  query: string;
}

type RunState = "idle" | "running" | "success" | "error";

interface RunResult {
  state: RunState;
  message?: string;
  duration?: number;
  rows?: string[][];
  columns?: string[];
}

function SqlHighlight({ code }: { code: string }) {
  const keywords = [
    "SET", "RULE", "ON", "SCHEMA", "SCHEMAS", "CATALOG", "GRANT", "DENY", "POLICY", "TO", "FOR", "SERVE",
    "SELECT", "FROM", "WHERE", "INSERT", "UPDATE", "DELETE",
    "CREATE", "DROP", "ALTER", "TABLE", "INDEX", "VIEW",
    "JOIN", "LEFT", "RIGHT", "INNER", "OUTER", "FULL",
    "GROUP", "BY", "ORDER", "HAVING", "LIMIT", "OFFSET",
    "AND", "OR", "NOT", "IN", "IS", "NULL", "AS", "LIKE",
    "BETWEEN", "EXISTS", "CASE", "WHEN", "THEN", "ELSE", "END",
    "UNION", "ALL", "DISTINCT", "INTO", "VALUES", "WITH",
  ];

  const lines = code.split("\n");

  return (
    <pre className="font-mono text-[13px] leading-6">
      {lines.map((line, i) => {
        if (line.trimStart().startsWith("--")) {
          return (
            <div key={i} className="flex">
              <span className="w-10 text-right pr-4 text-muted-foreground/50 select-none shrink-0">
                {i + 1}
              </span>
              <span className="text-green-600 dark:text-green-400">{line}</span>
            </div>
          );
        }
        const tokens = line.split(/(\s+|`[^`]*`)/);
        return (
          <div key={i} className="flex">
            <span className="w-10 text-right pr-4 text-muted-foreground/50 select-none shrink-0">
              {i + 1}
            </span>
            <span>
              {tokens.map((token, j) => {
                if (token.startsWith("`") && token.endsWith("`")) {
                  return (
                    <span key={j} className="text-amber-600 dark:text-amber-400">
                      {token}
                    </span>
                  );
                }
                if (keywords.includes(token.toUpperCase())) {
                  return (
                    <span key={j} className="text-blue-600 dark:text-blue-400 font-medium">
                      {token}
                    </span>
                  );
                }
                return <span key={j}>{token}</span>;
              })}
            </span>
          </div>
        );
      })}
    </pre>
  );
}

export default function SqlEditorPage() {
  const [tabs, setTabs] = useState<QueryTab[]>([
    { id: "1", title: "Query: Deny Endpoint Creation", query: DEFAULT_QUERY },
    { id: "2", title: "Query: Block Kimi K2.5 Serving", query: `SET RULE block_kimi_k2_5_serving\n  ON MODEL system.ai.kimi-k2-5\n  DENY SERVE\n  TO \`account users\`` },
  ]);
  const [activeTabId, setActiveTabId] = useState("1");
  const [selectedCatalog, setSelectedCatalog] = useState("hive_metastore");
  const [selectedSchema, setSelectedSchema] = useState("default");
  const [runResult, setRunResult] = useState<RunResult>({ state: "idle" });
  const [isEditing, setIsEditing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  const updateActiveQuery = useCallback(
    (query: string) => {
      setTabs((prev) =>
        prev.map((t) => (t.id === activeTabId ? { ...t, query } : t))
      );
    },
    [activeTabId]
  );

  const handleRun = useCallback(() => {
    setRunResult({ state: "running" });
    // Simulate query execution
    setTimeout(() => {
      const query = activeTab.query.trim().toUpperCase();
      if (query.startsWith("SELECT")) {
        setRunResult({
          state: "success",
          message: "Query executed successfully",
          duration: 1.23,
          columns: ["id", "name", "status"],
          rows: [
            ["1", "acme.ai.claude-code", "ACTIVE"],
            ["2", "acme.ai.external-claude-opus-4-5", "ACTIVE"],
            ["3", "system.ai.claude-opus-4-6", "ACTIVE"],
          ],
        });
      } else if (query.includes("SET RULE") || query.includes("GRANT") || query.includes("CREATE")) {
        setRunResult({
          state: "success",
          message: "Statement executed successfully.",
          duration: 0.42,
        });
      } else {
        setRunResult({
          state: "error",
          message: "SYNTAX_ERROR: Unexpected token at line 1, position 0.",
          duration: 0.08,
        });
      }
    }, 800 + Math.random() * 600);
  }, [activeTab]);

  const addTab = useCallback(() => {
    const now = new Date();
    const dateStr = now.toLocaleDateString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const timeStr = now.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).toLowerCase();
    const id = String(Date.now());
    setTabs((prev) => [
      ...prev,
      { id, title: `New Query ${dateStr} ${timeStr}`, query: "" },
    ]);
    setActiveTabId(id);
    setRunResult({ state: "idle" });
  }, []);

  const closeTab = useCallback(
    (id: string) => {
      if (tabs.length <= 1) return;
      const idx = tabs.findIndex((t) => t.id === id);
      const newTabs = tabs.filter((t) => t.id !== id);
      setTabs(newTabs);
      if (activeTabId === id) {
        setActiveTabId(newTabs[Math.max(0, idx - 1)].id);
        setRunResult({ state: "idle" });
      }
    },
    [tabs, activeTabId]
  );

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current && isEditing) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
      textareaRef.current.focus();
    }
  }, [isEditing, activeTab.query]);

  return (
    <WorkspaceShell>
      <div className="h-full flex flex-col bg-background">
        {/* Tab bar */}
        <div className="flex items-center border-b border-border bg-muted/30 px-2 shrink-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTabId(tab.id);
                setRunResult({ state: "idle" });
              }}
              className={cn(
                "group flex items-center gap-1.5 px-3 py-2 text-xs border-b-2 transition-colors max-w-[240px]",
                tab.id === activeTabId
                  ? "border-primary text-foreground font-medium bg-background"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              <span className="truncate">{tab.title}</span>
              {tabs.length > 1 && (
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    closeTab(tab.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 hover:bg-accent rounded p-0.5 transition-opacity"
                >
                  <X className="h-3 w-3" />
                </span>
              )}
            </button>
          ))}
          <button
            onClick={addTab}
            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded transition-colors ml-1"
            title="New query tab"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-2 px-3 py-1.5 border-b border-border shrink-0">
          <button
            onClick={handleRun}
            disabled={runResult.state === "running" || !activeTab.query.trim()}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded transition-colors",
              runResult.state === "running"
                ? "bg-muted text-muted-foreground cursor-not-allowed"
                : "bg-green-600 text-white hover:bg-green-700"
            )}
          >
            {runResult.state === "running" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5" fill="currentColor" />
            )}
            {runResult.state === "running" ? "Running..." : "Run all (1000)"}
          </button>

          <div className="w-px h-5 bg-border" />

          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>Feb 05, 2026 (2s)</span>
          </div>

          <div className="w-px h-5 bg-border" />

          {/* Catalog selector */}
          <div className="relative">
            <button className="flex items-center gap-1 text-xs border border-border rounded px-2 py-1 hover:bg-muted/50 transition-colors">
              <span className="text-muted-foreground">📦</span>
              <span>{selectedCatalog}</span>
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            </button>
          </div>

          {/* Schema selector */}
          <div className="relative">
            <button className="flex items-center gap-1 text-xs border border-border rounded px-2 py-1 hover:bg-muted/50 transition-colors">
              <span className="text-muted-foreground">📋</span>
              <span>{selectedSchema}</span>
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            </button>
          </div>

          <div className="w-px h-5 bg-border" />

          <span className="text-xs text-muted-foreground">New SQL editor: ON</span>

          <div className="w-px h-5 bg-border" />

          <span className="text-xs text-muted-foreground">Last edit was now</span>

          <div className="flex-1" />

          {/* Right side buttons */}
          <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
            <Pencil className="h-3 w-3" />
            Edit
          </button>
          <div className="flex items-center gap-1 text-xs border border-border rounded px-2 py-1 text-muted-foreground">
            <span>⚡ serverless-sql</span>
            <span className="font-medium">XL</span>
            <ChevronDown className="h-3 w-3" />
          </div>
          <button className="flex items-center gap-1 text-xs border border-border rounded px-2 py-1 hover:bg-muted/50 transition-colors">
            <CalendarClock className="h-3 w-3" />
            Schedule
          </button>
          <button className="flex items-center gap-1 text-xs border border-border rounded px-2 py-1 hover:bg-muted/50 transition-colors">
            <Share2 className="h-3 w-3" />
            Share
          </button>
          <button className="flex items-center gap-1 text-xs bg-primary text-primary-foreground rounded px-2.5 py-1 hover:bg-primary/90 transition-colors">
            <Save className="h-3 w-3" />
            Save*
          </button>
        </div>

        {/* Editor + Results split */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Editor area */}
          <div className="flex-1 overflow-auto min-h-[200px]">
            {isEditing ? (
              <textarea
                ref={textareaRef}
                value={activeTab.query}
                onChange={(e) => updateActiveQuery(e.target.value)}
                onBlur={() => setIsEditing(false)}
                onKeyDown={(e) => {
                  // Ctrl/Cmd + Enter to run
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    e.preventDefault();
                    setIsEditing(false);
                    handleRun();
                  }
                  // Tab for indentation
                  if (e.key === "Tab") {
                    e.preventDefault();
                    const start = e.currentTarget.selectionStart;
                    const end = e.currentTarget.selectionEnd;
                    const val = activeTab.query;
                    updateActiveQuery(val.substring(0, start) + "  " + val.substring(end));
                    setTimeout(() => {
                      if (textareaRef.current) {
                        textareaRef.current.selectionStart = start + 2;
                        textareaRef.current.selectionEnd = start + 2;
                      }
                    }, 0);
                  }
                }}
                className="w-full h-full p-4 pl-14 font-mono text-[13px] leading-6 bg-background resize-none outline-none border-none"
                spellCheck={false}
              />
            ) : (
              <div
                className="p-4 cursor-text min-h-full"
                onClick={() => setIsEditing(true)}
              >
                {activeTab.query ? (
                  <SqlHighlight code={activeTab.query} />
                ) : (
                  <div className="flex items-center h-full">
                    <span className="text-muted-foreground text-sm font-mono pl-10">
                      Click to write SQL...
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Results panel */}
          {runResult.state !== "idle" && (
            <div className="border-t border-border shrink-0">
              <div className="flex items-center gap-2 px-4 py-2 bg-muted/30 border-b border-border">
                <span className="text-xs font-medium text-muted-foreground">Results</span>
                {runResult.state === "running" && (
                  <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                )}
                {runResult.state === "success" && runResult.duration && (
                  <span className="text-xs text-muted-foreground">
                    ({runResult.duration.toFixed(2)}s)
                  </span>
                )}
                {runResult.state === "error" && runResult.duration && (
                  <span className="text-xs text-muted-foreground">
                    ({runResult.duration.toFixed(2)}s)
                  </span>
                )}
              </div>

              <div className="p-4 max-h-[250px] overflow-auto">
                {runResult.state === "running" && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Executing query...
                  </div>
                )}

                {runResult.state === "success" && !runResult.columns && (
                  <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
                    <CheckCircle2 className="h-4 w-4" />
                    {runResult.message}
                  </div>
                )}

                {runResult.state === "success" && runResult.columns && runResult.rows && (
                  <div className="border border-border rounded overflow-hidden">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-muted/50 border-b border-border">
                          {runResult.columns.map((col) => (
                            <th
                              key={col}
                              className="text-left px-3 py-2 font-medium text-muted-foreground"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {runResult.rows.map((row, i) => (
                          <tr
                            key={i}
                            className="border-b border-border last:border-b-0 hover:bg-muted/30"
                          >
                            {row.map((cell, j) => (
                              <td key={j} className="px-3 py-2 font-mono">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {runResult.state === "error" && (
                  <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {runResult.message}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
