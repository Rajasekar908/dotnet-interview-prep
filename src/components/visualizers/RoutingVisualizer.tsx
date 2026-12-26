"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Globe, GitBranch, CheckCircle2, Braces, Zap } from "lucide-react";
import { LanguageMode } from "@/types/interview";
import {
  ROUTING_ATTR_CODE,
  ROUTING_ATTR_STEPS,
  ROUTING_MINIMAL_CODE,
  ROUTING_MINIMAL_STEPS,
} from "@/data/visualizerSteps";
import { VisualizerPlayer } from "./VisualizerPlayer";

interface RoutingVisualizerProps {
  languageMode: LanguageMode;
}

const CANDIDATE_ROUTES = [
  { template: "GET /api/v1/orders/{id:int}", match: false },
  { template: "POST /api/v1/products", match: false },
  { template: "GET /api/v1/products/{id:int}", match: true },
];

export function RoutingVisualizer({ languageMode }: RoutingVisualizerProps) {
  const [mode, setMode] = useState<"attribute" | "minimal">("attribute");

  const steps = mode === "attribute" ? ROUTING_ATTR_STEPS : ROUTING_MINIMAL_STEPS;
  const code = mode === "attribute" ? ROUTING_ATTR_CODE : ROUTING_MINIMAL_CODE;

  const modeToggle = (
    <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-xs">
      <button
        type="button"
        onClick={() => setMode("attribute")}
        className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
          mode === "attribute"
            ? "bg-white dark:bg-slate-700 text-violet-600 dark:text-violet-300 shadow-sm"
            : "text-slate-600 dark:text-slate-400"
        }`}
      >
        Attribute Routing
      </button>
      <button
        type="button"
        onClick={() => setMode("minimal")}
        className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
          mode === "minimal"
            ? "bg-white dark:bg-slate-700 text-violet-600 dark:text-violet-300 shadow-sm"
            : "text-slate-600 dark:text-slate-400"
        }`}
      >
        Minimal API
      </button>
    </div>
  );

  return (
    <VisualizerPlayer
      title="Endpoint Routing & Parameter Binding Visualizer"
      steps={steps}
      code={code}
      codeTitle={mode === "attribute" ? "ProductsController.cs" : "Program.cs (Minimal API)"}
      languageMode={languageMode}
      headerActions={modeToggle}
    >
      {(currentStep) => {
        const active = currentStep.activeNodeId;

        return (
          <div className="flex flex-col gap-3.5">
            {/* Step 1: Incoming URL */}
            <motion.div
              animate={{ scale: active === "incoming" ? 1.015 : 1 }}
              className={`rounded-xl border p-3 transition-colors ${
                active === "incoming"
                  ? "border-violet-500 bg-violet-500/10"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                <Globe className="w-3.5 h-3.5 text-violet-500" />
                <span>Incoming HTTP Request</span>
              </div>
              <div className="flex flex-wrap items-center gap-1 font-mono text-xs sm:text-sm">
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold">
                  GET
                </span>
                <span className="text-slate-700 dark:text-slate-200">
                  /api/v1/products/
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded font-bold transition-colors ${
                    active === "constraint-check" || active === "param-extract"
                      ? "bg-amber-500/20 text-amber-600 dark:text-amber-300 ring-1 ring-amber-500/50"
                      : "bg-slate-200/70 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  }`}
                >
                  42
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded transition-colors ${
                    active === "param-extract"
                      ? "bg-sky-500/20 text-sky-600 dark:text-sky-300 ring-1 ring-sky-500/50"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  ?includeReviews=true
                </span>
              </div>
            </motion.div>

            {/* Step 2: Route Table Matching */}
            <motion.div
              animate={{ scale: active === "route-table" ? 1.015 : 1 }}
              className={`rounded-xl border p-3 transition-colors ${
                active === "route-table"
                  ? "border-violet-500 bg-violet-500/10"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                <GitBranch className="w-3.5 h-3.5 text-violet-500" />
                <span>Route Table Templates</span>
              </div>
              <div className="flex flex-col gap-1.5 font-mono text-xs">
                {CANDIDATE_ROUTES.map((r) => (
                  <div
                    key={r.template}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border ${
                      r.match
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-slate-200 dark:border-slate-800 text-slate-400 line-through opacity-60"
                    }`}
                  >
                    <span>{r.template}</span>
                    {r.match ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-sans font-bold uppercase">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Match
                      </span>
                    ) : (
                      <span className="text-[10px] font-sans">No match</span>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Step 3 & 4: Constraint Check + Parameter Extraction */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <motion.div
                animate={{ scale: active === "constraint-check" ? 1.02 : 1 }}
                className={`rounded-xl border p-3 transition-colors ${
                  active === "constraint-check"
                    ? "border-amber-500 bg-amber-500/10"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60"
                }`}
              >
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Constraint Validation
                </div>
                <div className="font-mono text-xs text-slate-800 dark:text-slate-200">
                  {"{id:int}"} &larr; <span className="text-amber-500 font-bold">&quot;42&quot;</span>
                </div>
                <div className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                  Valid Int32 &check;
                </div>
              </motion.div>

              <motion.div
                animate={{ scale: active === "param-extract" ? 1.02 : 1 }}
                className={`rounded-xl border p-3 transition-colors ${
                  active === "param-extract"
                    ? "border-sky-500 bg-sky-500/10"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  <Braces className="w-3.5 h-3.5 text-sky-500" />
                  <span>Extracted Parameters</span>
                </div>
                <div className="font-mono text-xs space-y-0.5 text-slate-800 dark:text-slate-200">
                  <div>
                    <span className="text-sky-500">id</span> = 42{" "}
                    <span className="text-slate-400">(Route)</span>
                  </div>
                  <div>
                    <span className="text-sky-500">includeReviews</span> = true{" "}
                    <span className="text-slate-400">(Query)</span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Step 5: Selected Endpoint */}
            <motion.div
              animate={{ scale: active === "endpoint-select" ? 1.02 : 1 }}
              className={`rounded-xl border p-3 transition-colors ${
                active === "endpoint-select"
                  ? "border-emerald-500 bg-emerald-500/15"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {mode === "attribute"
                      ? "ProductsController.GetById(42, true)"
                      : "Minimal API Delegate (42, true)"}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-300">
                  200 OK
                </span>
              </div>
            </motion.div>
          </div>
        );
      }}
    </VisualizerPlayer>
  );
}
