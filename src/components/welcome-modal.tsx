"use client";

import { useState, useEffect } from "react";
import { X, BookOpen, Code2, ToggleRight, Bot } from "lucide-react";

const journeys = [
  {
    icon: <BookOpen className="h-4 w-4" />,
    color: "text-blue-600 bg-blue-50",
    audience: "Admin",
    title: "Discover LLM endpoints & MCP services in UC",
    description:
      "Browse all AI Gateway endpoints and MCP services registered under system.ai and acme.ai in the Unity Catalog. Understand what's available across the workspace before granting access.",
  },
  {
    icon: <Code2 className="h-4 w-4" />,
    color: "text-violet-600 bg-violet-50",
    audience: "Developer",
    title: "Discover LLM endpoints & MCP services from the workspace",
    description:
      "See which LLM endpoints and MCP services have been made accessible to you. Pick the right model or toolset without needing to know the underlying infrastructure.",
  },
  {
    icon: <ToggleRight className="h-4 w-4" />,
    color: "text-amber-600 bg-amber-50",
    audience: "Admin",
    title: "Apply grant or deny policies to MCP tools",
    description:
      "For each MCP service registered in UC, selectively enable or disable individual tools. Prevent agents from calling tools that aren't appropriate for your environment.",
  },
  {
    icon: <Bot className="h-4 w-4" />,
    color: "text-green-600 bg-green-50",
    audience: "Developer",
    title: "Build an agent with a subset of tools",
    description:
      "When creating a Databricks App, choose exactly which MCP services and tools the agent is allowed to use. The platform generates an mcp.json the agent loads at startup.",
  },
];

const audienceColors: Record<string, string> = {
  "Admin": "bg-blue-100 text-blue-700",
  "Developer": "bg-violet-100 text-violet-700",
  "Admin + Developer": "bg-slate-100 text-slate-600",
};

export function WelcomeModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), 300);
    return () => clearTimeout(timer);
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div className="relative bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-border max-w-xl w-full mx-4 overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-4">
          <button
            onClick={() => setOpen(false)}
            className="absolute top-4 right-4 p-1 text-muted-foreground hover:text-foreground rounded-md hover:bg-accent transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
          <h2 className="text-lg font-semibold">UC-native AI Gateway &amp; MCP</h2>
          <p className="text-sm text-muted-foreground mt-1">
            An interactive prototype exploring what a Unity Catalog-first experience for AI Gateway and MCP services could look like. Walk through the key scenarios below.
          </p>
        </div>

        {/* Journeys */}
        <div className="px-6 pb-2 space-y-2">
          {journeys.map((j, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-3 rounded-lg border border-border bg-muted/20 hover:bg-muted/40 transition-colors"
            >
              <div className={`mt-0.5 shrink-0 p-1.5 rounded-md ${j.color}`}>
                {j.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-sm font-medium">{j.title}</p>
                  <span className={`shrink-0 text-[10px] px-1.5 py-0.5 rounded font-medium ${audienceColors[j.audience]}`}>
                    {j.audience}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{j.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 flex justify-end">
          <button
            onClick={() => setOpen(false)}
            className="px-5 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            Get started
          </button>
        </div>
      </div>
    </div>
  );
}
