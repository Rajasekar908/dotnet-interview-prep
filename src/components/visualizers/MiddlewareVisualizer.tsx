"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ShieldAlert, CheckCircle2 } from "lucide-react";
import { LanguageMode } from "@/types/interview";
import {
  MIDDLEWARE_CODE,
  MIDDLEWARE_NORMAL_STEPS,
  MIDDLEWARE_SHORT_CIRCUIT_STEPS,
} from "@/data/visualizerSteps";
import { VisualizerPlayer } from "./VisualizerPlayer";

interface MiddlewareVisualizerProps {
  languageMode: LanguageMode;
}

const PIPELINE_NODES = [
  { id: "exception", label: "Exception Handling", short: "UseExceptionHandler" },
  { id: "https", label: "HTTPS Redirection", short: "UseHttpsRedirection" },
  { id: "routing", label: "Endpoint Routing", short: "UseRouting" },
  { id: "authN", label: "Authentication", short: "UseAuthentication" },
  { id: "authZ", label: "Authorization", short: "UseAuthorization" },
  { id: "custom", label: "Custom Middleware", short: "app.Use(...)" },
  { id: "endpoint", label: "Endpoint", short: "MapControllers" },
];

export function MiddlewareVisualizer({
  languageMode,
}: MiddlewareVisualizerProps) {
  const [shortCircuit, setShortCircuit] = useState(false);

  const steps = shortCircuit
    ? MIDDLEWARE_SHORT_CIRCUIT_STEPS
    : MIDDLEWARE_NORMAL_STEPS;

  const headerToggle = (
    <button
      type="button"
      onClick={() => setShortCircuit((prev) => !prev)}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
        shortCircuit
          ? "bg-rose-500/15 border-rose-500/40 text-rose-600 dark:text-rose-300"
          : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-rose-400"
      }`}
    >
      {shortCircuit ? (
        <>
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Short-Circuit: ON (401)</span>
        </>
      ) : (
        <>
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          <span>Trigger Short-Circuit (401)</span>
        </>
      )}
    </button>
  );

  return (
    <VisualizerPlayer
      title="Middleware Pipeline Visualizer"
      steps={steps}
      code={MIDDLEWARE_CODE}
      codeTitle="Program.cs (Middleware Order)"
      languageMode={languageMode}
      headerActions={headerToggle}
    >
      {(currentStep) => {
        const activeIdx = PIPELINE_NODES.findIndex(
          (n) => n.id === currentStep.activeNodeId
        );
        const isShortCircuit = currentStep.flowDirection === "short-circuit";
        const isResponse = currentStep.flowDirection === "response";

        return (
          <div className="flex flex-col gap-3">
            {/* SVG Header Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-medium">
                Kestrel HTTP Request &rarr; Onion Pipeline &rarr; Response
              </span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-violet-500" /> Request
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" /> Response
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500" /> Short-Circuit
                </span>
              </div>
            </div>

            {/* Interactive Pipeline Nodes + Animated Packet */}
            <div className="relative flex flex-col gap-2 py-1">
              {PIPELINE_NODES.map((node, idx) => {
                const isActive = node.id === currentStep.activeNodeId;
                const isSkipped = shortCircuit && idx >= 5;

                const ringColor = isActive
                  ? isShortCircuit
                    ? "border-rose-500 bg-rose-500/15 shadow-[0_0_16px_rgba(244,63,94,0.25)]"
                    : isResponse
                    ? "border-emerald-500 bg-emerald-500/15 shadow-[0_0_16px_rgba(16,185,129,0.25)]"
                    : "border-violet-500 bg-violet-500/15 shadow-[0_0_16px_rgba(139,92,246,0.25)]"
                  : isSkipped
                  ? "border-dashed border-slate-300 dark:border-slate-800 opacity-45"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70";

                return (
                  <div key={node.id} className="relative flex items-center gap-3">
                    {/* Vertical SVG Connector */}
                    <div className="w-7 flex flex-col items-center justify-center shrink-0">
                      <svg width="24" height="32" viewBox="0 0 24 32" className="overflow-visible">
                        {idx > 0 && (
                          <line
                            x1="12"
                            y1="-10"
                            x2="12"
                            y2="12"
                            stroke={
                              isSkipped
                                ? "#475569"
                                : isShortCircuit && idx <= activeIdx
                                ? "#f43f5e"
                                : isResponse && idx <= activeIdx
                                ? "#10b981"
                                : "#8b5cf6"
                            }
                            strokeWidth="2"
                            strokeDasharray={isSkipped ? "3 3" : undefined}
                          />
                        )}
                        <circle
                          cx="12"
                          cy="16"
                          r={isActive ? 7 : 5}
                          fill={
                            isActive
                              ? isShortCircuit
                                ? "#f43f5e"
                                : isResponse
                                ? "#10b981"
                                : "#8b5cf6"
                              : "#64748b"
                          }
                        />
                      </svg>
                    </div>

                    {/* Node Card */}
                    <motion.div
                      layout
                      animate={{ scale: isActive ? 1.015 : 1 }}
                      transition={{ duration: 0.2 }}
                      className={`flex-1 flex items-center justify-between px-3 py-2 rounded-xl border transition-colors ${ringColor}`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono text-slate-400">
                            0{idx + 1}
                          </span>
                          <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {node.label}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          {node.short}
                        </span>
                      </div>

                      {isActive && (
                        <motion.span
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            isShortCircuit
                              ? "bg-rose-500 text-white"
                              : isResponse
                              ? "bg-emerald-500 text-white"
                              : "bg-violet-600 text-white"
                          }`}
                        >
                          {isShortCircuit
                            ? "401 Stop"
                            : isResponse
                            ? "← Response"
                            : "Request →"}
                        </motion.span>
                      )}

                      {!isActive && isSkipped && (
                        <span className="text-[10px] font-mono text-slate-400">
                          Skipped
                        </span>
                      )}
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }}
    </VisualizerPlayer>
  );
}
