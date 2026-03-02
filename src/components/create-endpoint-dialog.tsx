"use client";

import { useState } from "react";
import {
  Search,
  X,
  Check,
  Zap,
  ExternalLink,
  Cable,
  ChevronRight,
  ArrowLeft,
  AlertCircle,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { LLMEndpoint, Route } from "@/lib/llm-endpoints";
import { connections, databricksModels, type Connection, type Model } from "@/lib/models";

export { databricksModels };

function RatingIcons({
  count,
  max,
  icon,
}: {
  count: number;
  max: number;
  icon: "zap" | "dollar" | "star";
}) {
  if (count === 0) return <span className="text-xs text-muted-foreground">—</span>;

  return (
    <div className="flex items-center gap-0">
      {Array.from({ length: max }, (_, i) => {
        const active = i < count;
        if (icon === "zap") {
          return (
            <Zap
              key={i}
              className={cn(
                "h-3.5 w-3.5",
                active ? "text-foreground fill-foreground" : "text-muted-foreground/30"
              )}
            />
          );
        }
        if (icon === "dollar") {
          return (
            <span
              key={i}
              className={cn(
                "text-xs font-medium",
                active ? "text-foreground" : "text-muted-foreground/30"
              )}
            >
              $
            </span>
          );
        }
        // star
        return (
          <span
            key={i}
            className={cn(
              "text-sm leading-none",
              active ? "text-foreground" : "text-muted-foreground/30"
            )}
          >
            ★
          </span>
        );
      })}
    </div>
  );
}

interface CreateEndpointDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (endpoint: LLMEndpoint) => void;
}

const catalogs = [
  { name: "acme", schemas: ["ai", "sales"] },
  { name: "system", schemas: ["__internal_logging", "access", "ai"] },
  { name: "ai_gateway_e2e_test", schemas: ["default"] },
  { name: "main", schemas: ["default", "kevin_stumpf_test"] },
];



export function CreateEndpointDialog({
  open,
  onClose,
  onCreate,
}: CreateEndpointDialogProps) {
  const [endpointName, setEndpointName] = useState("");
  const [selectedCatalog, setSelectedCatalog] = useState("acme");
  const [selectedSchema, setSelectedSchema] = useState("ai");
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [modelSearch, setModelSearch] = useState("");
  const [modelTab, setModelTab] = useState<"paypertoken" | "provisioned" | "external">("paypertoken");

  // External model flow state
  const [selectedProvider, setSelectedProvider] = useState<Connection | null>(null);
  const [selectedExternalModel, setSelectedExternalModel] = useState<string | null>(null);

  // Provisioned throughput state
  const [provisionedThroughput, setProvisionedThroughput] = useState<string>("");

  // Error state
  const [createError, setCreateError] = useState<string | null>(null);

  const availableSchemas = catalogs.find((c) => c.name === selectedCatalog)?.schemas || [];

  // FM Providers are HTTP connections used as external model backends
  const fmProviders = connections.filter((c) => c.type === "http");

  if (!open) return null;

  const filteredModels = databricksModels.filter(
    (m) =>
      m.displayName.toLowerCase().includes(modelSearch.toLowerCase()) ||
      m.systemName.toLowerCase().includes(modelSearch.toLowerCase())
  );

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  });

  // Determine whether the current model selection tab has a valid pick
  const isExternalMode = modelTab === "external";
  const isProvisionedMode = modelTab === "provisioned";
  const hasValidTabSelection = isExternalMode
    ? selectedProvider !== null && selectedExternalModel !== null
    : isProvisionedMode
    ? selectedModel !== null && provisionedThroughput.trim() !== "" && Number(provisionedThroughput) > 0
    : selectedModel !== null;

  const canCreate = endpointName.trim() !== "" && hasValidTabSelection;

  function handleCreate() {
    if (!canCreate) return;

    // Permission check - only acme.ai is allowed
    if (!(selectedCatalog === "acme" && selectedSchema === "ai")) {
      setCreateError(
        `PERMISSION_DENIED: User 'kevin.stumpf@databricks.com' does not have CREATE_ENDPOINT permission on schema '${selectedCatalog}.${selectedSchema}'. ` +
        `Contact your account admin to grant access via: GRANT CREATE_ENDPOINT ON SCHEMA ${selectedCatalog}.${selectedSchema} TO \`kevin.stumpf@databricks.com\``
      );
      return;
    }

    // Policy check - kimi-k2.5 is blocked by governance rule
    if (selectedModel === "system.ai.kimi-k2.5") {
      setCreateError(
        `DENIED_BY_RULE: Serving model 'system.ai.kimi-k2.5' is blocked by governance rule 'block_kimi_k2_5_serving'. ` +
        `Rule denies SERVE on MODEL system.ai.kimi-k2-5 for 'account users'. Contact your account admin to remove this rule via: SET RULE block_kimi_k2_5_serving DROP`
      );
      return;
    }
    setCreateError(null);

    let route: Route;
    if (isExternalMode && selectedProvider && selectedExternalModel) {
      route = { type: "external_model", model: `acme.ai.${selectedProvider.name}`, connection: selectedProvider.name, externalModelId: selectedExternalModel };
    } else if (isProvisionedMode && selectedModel) {
      route = { type: "provisioned", model: selectedModel, provisionedConfig: { modelUnits: Number(provisionedThroughput), regions: ["us-east-1"] } };
    } else {
      route = { type: "foundation_model", model: selectedModel! };
    }

    const newEndpoint: LLMEndpoint = {
      name: endpointName.trim(),
      catalog: selectedCatalog,
      schema: selectedSchema,
      routes: [route],
      routingStrategy: "single",
      guardrails: [],
      hasRateLimits: false,
      hasUsageLogs: true,
      hasInferenceTable: false,
      permissionModel: "invoker",
      totalTokens: 0,
      createdBy: "Kevin Stumpf",
      lastModified: dateStr,
      dateCreated: dateStr,
    };

    onCreate(newEndpoint);
    handleClose();
  }

  function resetState() {
    setEndpointName("");
    setSelectedCatalog("acme");
    setSelectedSchema("ai");
    setSelectedModel(null);
    setModelSearch("");
    setModelTab("paypertoken");
    setSelectedProvider(null);
    setSelectedExternalModel(null);
        setProvisionedThroughput("");
    setCreateError(null);
  }

  function handleClose() {
    resetState();
    onClose();
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50"
        onClick={handleClose}
      />

      {/* Dialog */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="bg-background rounded-xl shadow-xl border border-border w-full max-w-[640px] max-h-[85vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 pt-6 pb-4">
            <h2 className="text-lg font-semibold">Create AI Gateway Endpoint</h2>
            <button
              onClick={handleClose}
              className="p-1 hover:bg-accent rounded-md transition-colors"
            >
              <X className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 pb-4">
            {/* Catalog & Schema */}
            <div className="mb-5">
              <label className="text-sm font-semibold block mb-1">
                Catalog &amp; Schema
              </label>
              <p className="text-xs text-muted-foreground mb-2">
                Select the catalog and schema where this endpoint will be registered.
              </p>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-[11px] text-muted-foreground block mb-1">Catalog</label>
                  <select
                    value={selectedCatalog}
                    onChange={(e) => {
                      setSelectedCatalog(e.target.value);
                      const schemas = catalogs.find((c) => c.name === e.target.value)?.schemas || [];
                      setSelectedSchema(schemas[0] || "");
                      setCreateError(null);
                    }}
                    className="w-full h-9 px-3 text-sm bg-background border border-border rounded-md outline-none focus:ring-1 focus:ring-ring"
                  >
                    {catalogs.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex-1">
                  <label className="text-[11px] text-muted-foreground block mb-1">Schema</label>
                  <select
                    value={selectedSchema}
                    onChange={(e) => { setSelectedSchema(e.target.value); setCreateError(null); }}
                    className="w-full h-9 px-3 text-sm bg-background border border-border rounded-md outline-none focus:ring-1 focus:ring-ring"
                  >
                    {availableSchemas.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Endpoint name */}
            <div className="mb-5">
              <label className="text-sm font-semibold block mb-1">
                Configure endpoint name
              </label>
              <p className="text-xs text-muted-foreground mb-2">
                Endpoint name cannot be changed after creation.
              </p>
              <input
                type="text"
                value={endpointName}
                onChange={(e) => setEndpointName(e.target.value)}
                className="w-full h-9 px-3 text-sm bg-background border border-border rounded-md outline-none focus:ring-1 focus:ring-ring"
              />
              <div className="mt-1.5 text-[11px] text-muted-foreground">
                Full path: <code className="bg-muted px-1 py-0.5 rounded font-mono">{selectedCatalog}.{selectedSchema}.{endpointName}</code>
              </div>
            </div>

            {/* Select model */}
            <div>
              <label className="text-sm font-semibold block mb-3">
                Select model
              </label>

              {/* Tabs row */}
              <div className="flex items-center gap-2 mb-3">
                {(modelTab === "paypertoken" || modelTab === "provisioned") && (
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search by name"
                      value={modelSearch}
                      onChange={(e) => setModelSearch(e.target.value)}
                      className="w-full h-8 pl-8 pr-3 text-sm bg-background border border-border rounded-md outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring"
                    />
                  </div>
                )}
                {modelTab === "external" && !selectedProvider && <div className="flex-1" />}
                <div className="flex border border-border rounded-md overflow-hidden shrink-0">
                  <button
                    onClick={() => {
                      setModelTab("paypertoken");
                      setSelectedProvider(null);
                      setSelectedExternalModel(null);
                                            setProvisionedThroughput("");
                    }}
                    className={cn(
                      "px-3 py-1.5 text-xs font-medium transition-colors",
                      modelTab === "paypertoken"
                        ? "bg-foreground text-background"
                        : "bg-background text-foreground hover:bg-accent"
                    )}
                  >
                    Pay per token
                  </button>
                  <button
                    onClick={() => {
                      setModelTab("provisioned");
                      setSelectedModel(null);
                      setModelSearch("");
                      setSelectedProvider(null);
                      setSelectedExternalModel(null);
                                            setProvisionedThroughput("");
                    }}
                    className={cn(
                      "px-3 py-1.5 text-xs font-medium transition-colors border-l border-border",
                      modelTab === "provisioned"
                        ? "bg-foreground text-background"
                        : "bg-background text-foreground hover:bg-accent"
                    )}
                  >
                    Provisioned
                  </button>
                  <button
                    onClick={() => {
                      setModelTab("external");
                      setSelectedModel(null);
                      setModelSearch("");
                      setProvisionedThroughput("");
                    }}
                    className={cn(
                      "px-3 py-1.5 text-xs font-medium transition-colors border-l border-border",
                      modelTab === "external"
                        ? "bg-foreground text-background"
                        : "bg-background text-foreground hover:bg-accent"
                    )}
                  >
                    External
                  </button>
                </div>
              </div>

              {modelTab === "paypertoken" || modelTab === "provisioned" ? (
                <>
                  {/* Model table */}
                  <div className="border border-border rounded-lg overflow-hidden max-h-[320px] overflow-y-auto">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-background z-10">
                        <tr className="border-b border-border">
                          <th className="text-left px-4 py-2 font-medium text-muted-foreground text-xs w-[55%]">
                            Name
                          </th>
                          <th className="text-left px-3 py-2 font-medium text-muted-foreground text-xs">
                            Speed
                          </th>
                          <th className="text-left px-3 py-2 font-medium text-muted-foreground text-xs">
                            Cost
                          </th>
                          <th className="text-left px-3 py-2 font-medium text-muted-foreground text-xs">
                            Quality
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {(modelTab === "provisioned"
                          ? filteredModels.filter((m) => m.provisionedServing)
                          : modelTab === "paypertoken"
                          ? filteredModels.filter((m) => m.payPerTokenServing)
                          : filteredModels
                        ).map((model) => {
                          const isSelected = selectedModel === model.systemName;
                          return (
                            <tr
                              key={model.systemName}
                              onClick={() => setSelectedModel(model.systemName)}
                              className={cn(
                                "border-b border-border last:border-b-0 cursor-pointer transition-colors",
                                isSelected
                                  ? "bg-muted/50"
                                  : "hover:bg-muted/30"
                              )}
                            >
                              <td className="px-4 py-2.5">
                                <div className="flex items-center gap-2">
                                  {isSelected ? (
                                    <Check className="h-4 w-4 text-primary shrink-0" />
                                  ) : (
                                    <span className="w-4 shrink-0" />
                                  )}
                                  <div>
                                    <div className="text-sm font-medium">
                                      {model.displayName}
                                    </div>
                                    <div className="text-[11px] text-muted-foreground">
                                      {model.systemName}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-3 py-2.5">
                                <RatingIcons count={model.speed} max={4} icon="zap" />
                              </td>
                              <td className="px-3 py-2.5">
                                <RatingIcons count={model.cost} max={4} icon="dollar" />
                              </td>
                              <td className="px-3 py-2.5">
                                <RatingIcons count={model.quality} max={4} icon="star" />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Provisioned config: throughput */}
                  {modelTab === "provisioned" && selectedModel && (
                    <div className="mt-3 space-y-4">
                      <div>
                        <label className="text-sm font-semibold block mb-1">
                          Throughput Capacity (model units)
                        </label>
                        <p className="text-xs text-muted-foreground mb-2">
                          Specify the provisioned throughput capacity for this endpoint.
                        </p>
                        <input
                          type="number"
                          min="1"
                          value={provisionedThroughput}
                          onChange={(e) => setProvisionedThroughput(e.target.value)}
                          placeholder="e.g. 10"
                          className="w-full h-9 px-3 text-sm bg-background border border-border rounded-md outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
                        />
                      </div>
                    </div>
                  )}

                  {/* External link */}
                  {modelTab === "paypertoken" && (
                    <div className="mt-3 text-xs text-muted-foreground">
                      Can&apos;t find the model you&apos;re looking for?{" "}
                      <button
                        onClick={() => setModelTab("external")}
                        className="text-primary hover:underline inline-flex items-center gap-0.5"
                      >
                        Configure an external model endpoint
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </div>
                  )}

                </>
              ) : (
                /* External tab */
                <div className="border border-border rounded-lg overflow-hidden">
                  {!selectedProvider ? (
                    /* Step 1: Select a Foundation Model Provider */
                    <div>
                      <div className="px-4 py-3 bg-muted/30 border-b border-border">
                        <div className="text-xs font-medium text-muted-foreground">
                          Step 1: Select a Foundation Model Provider
                        </div>
                      </div>
                      <div className="max-h-[320px] overflow-y-auto">
                        {fmProviders.length === 0 ? (
                          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                            No Foundation Model Providers configured.
                          </div>
                        ) : (
                          fmProviders.map((provider) => (
                            <button
                              key={provider.name}
                              onClick={() => {
                                setSelectedProvider(provider);
                                setSelectedExternalModel(null);
                                                              }}
                              className="flex items-center gap-3 w-full px-4 py-3 hover:bg-muted/30 transition-colors border-b border-border last:border-b-0 text-left"
                            >
                              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 shrink-0">
                                <Cable className="h-4 w-4 text-blue-500" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium">{provider.name}</div>
                                <div className="text-[11px] text-muted-foreground truncate">
                                  {provider.host}
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
                                <ChevronRight className="h-3.5 w-3.5" />
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  ) : (
                    /* Step 2: Enter external model ID */
                    <div>
                      <div className="px-4 py-3 bg-muted/30 border-b border-border">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedProvider(null);
                              setSelectedExternalModel(null);
                                                          }}
                            className="p-0.5 hover:bg-accent rounded transition-colors"
                          >
                            <ArrowLeft className="h-3.5 w-3.5 text-muted-foreground" />
                          </button>
                          <div className="flex items-center gap-1.5 text-xs">
                            <Cable className="h-3.5 w-3.5 text-blue-500" />
                            <span className="font-medium">{selectedProvider.name}</span>
                            <span className="text-muted-foreground">·</span>
                            <span className="text-muted-foreground">Step 2: Enter model ID</span>
                          </div>
                        </div>
                      </div>
                      <div className="px-4 py-5">
                        <label className="block text-xs font-medium mb-1.5">External model ID</label>
                        <input
                          type="text"
                          value={selectedExternalModel ?? ""}
                          onChange={(e) => setSelectedExternalModel(e.target.value || null)}
                          placeholder={`e.g. ${selectedProvider.name.includes("azure") ? "gpt-4o" : "claude-opus-4-5"}`}
                          className="w-full h-8 px-3 text-sm bg-background border border-border rounded-md outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-ring font-mono"
                        />
                        <p className="text-[11px] text-muted-foreground mt-1.5">
                          The model identifier as expected by <code className="bg-muted px-1 rounded">{selectedProvider.host}{selectedProvider.basePath}</code>
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>

          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-border">
            <div />

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleClose}
                className="px-4 py-2 text-sm border border-border rounded-md hover:bg-accent transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!canCreate}
                className={cn(
                  "px-4 py-2 text-sm rounded-md transition-colors font-medium",
                  canCreate
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "bg-muted text-muted-foreground cursor-not-allowed"
                )}
              >
                Create
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Error modal overlay */}
      {createError && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setCreateError(null)} />
          <div className="relative bg-white dark:bg-gray-900 rounded-lg shadow-xl border border-red-200 dark:border-red-800 max-w-md w-full mx-4 p-0 overflow-hidden">
            <div className="bg-red-50 dark:bg-red-950/50 px-5 py-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-red-800 dark:text-red-300">Permission Denied</h3>
                <p className="text-sm text-red-700 dark:text-red-400 mt-1 leading-relaxed">{createError}</p>
              </div>
            </div>
            <div className="px-5 py-3 flex justify-end border-t border-red-100 dark:border-red-900/50">
              <button
                onClick={() => setCreateError(null)}
                className="px-4 py-1.5 text-sm font-medium bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
