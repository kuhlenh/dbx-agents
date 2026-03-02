"use client";

import { createContext, useContext, useState, useCallback, useMemo } from "react";
import { llmEndpoints as initialLLMEndpoints, type LLMEndpoint } from "./llm-endpoints";
import { connections as initialConnections, type Connection } from "./models";

interface AIGatewayContextValue {
  llmEndpoints: LLMEndpoint[];
  addLLMEndpoint: (ep: LLMEndpoint) => void;
  getLLMEndpoint: (name: string) => LLMEndpoint | undefined;
  connections: Connection[];
  mcpConnections: Connection[];
  providerConnections: Connection[];
}

const AIGatewayContext = createContext<AIGatewayContextValue | null>(null);

export function AIGatewayProvider({ children }: { children: React.ReactNode }) {
  const [llmEndpoints, setLLMEndpoints] = useState<LLMEndpoint[]>(initialLLMEndpoints);
  const [allConnections] = useState<Connection[]>(initialConnections);

  const addLLMEndpoint = useCallback((ep: LLMEndpoint) => {
    setLLMEndpoints((prev) => [ep, ...prev]);
  }, []);

  const getLLMEndpoint = useCallback(
    (name: string) => llmEndpoints.find((ep) => ep.name === name),
    [llmEndpoints]
  );

  const mcpConnections = useMemo(
    () => allConnections.filter((c) => c.type === "mcp_endpoint"),
    [allConnections]
  );

  const providerConnections = useMemo(
    () => allConnections.filter((c) => c.type === "http"),
    [allConnections]
  );

  return (
    <AIGatewayContext.Provider
      value={{
        llmEndpoints,
        addLLMEndpoint,
        getLLMEndpoint,
        connections: allConnections,
        mcpConnections,
        providerConnections,
      }}
    >
      {children}
    </AIGatewayContext.Provider>
  );
}

export function useAIGateway() {
  const ctx = useContext(AIGatewayContext);
  if (!ctx) throw new Error("useAIGateway must be used within AIGatewayProvider");
  return ctx;
}
