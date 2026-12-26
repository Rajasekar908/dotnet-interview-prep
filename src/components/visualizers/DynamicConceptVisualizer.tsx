"use client";

import React from "react";
import { motion } from "framer-motion";
import { CustomVisualizerConfig, LanguageMode } from "@/types/interview";
import { VisualizerPlayer } from "./VisualizerPlayer";

interface DynamicConceptVisualizerProps {
  config: CustomVisualizerConfig;
  languageMode: LanguageMode;
}

export function DynamicConceptVisualizer({
  config,
  languageMode,
}: DynamicConceptVisualizerProps) {
  return (
    <VisualizerPlayer
      title={config.title}
      steps={config.steps}
      code={config.code}
      codeTitle={config.codeTitle || "Example.cs"}
      languageMode={languageMode}
    >
      {(currentStep) => {
        const isShortCircuit = currentStep.flowDirection === "short-circuit";
        const isResponse = currentStep.flowDirection === "response";

        return (
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-medium">Interactive Execution Flow</span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-violet-500" /> Forward
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" /> Return
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500" /> Alert/Stop
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 py-1">
              {config.nodes.map((node, idx) => {
                const isActive = node.id === currentStep.activeNodeId;
                const ringColor = isActive
                  ? isShortCircuit
                    ? "border-rose-500 bg-rose-500/15 shadow-[0_0_14px_rgba(244,63,94,0.25)]"
                    : isResponse
                    ? "border-emerald-500 bg-emerald-500/15 shadow-[0_0_14px_rgba(16,185,129,0.25)]"
                    : "border-violet-500 bg-violet-500/15 shadow-[0_0_14px_rgba(139,92,246,0.25)]"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70";

                return (
                  <div key={node.id} className="relative flex items-center gap-3">
                    <div className="w-6 flex flex-col items-center justify-center shrink-0">
                      <svg width="20" height="28" viewBox="0 0 20 28" className="overflow-visible">
                        {idx > 0 && (
                          <line
                            x1="10"
                            y1="-8"
                            x2="10"
                            y2="10"
                            stroke={
                              isActive
                                ? isShortCircuit
                                  ? "#f43f5e"
                                  : isResponse
                                  ? "#10b981"
                                  : "#8b5cf6"
                                : "#64748b"
                            }
                            strokeWidth="2"
                          />
                        )}
                        <circle
                          cx="10"
                          cy="14"
                          r={isActive ? 6.5 : 4.5}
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

                    <motion.div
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
                        {node.subtitle && (
                          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            {node.subtitle}
                          </span>
                        )}
                      </div>

                      {isActive && (
                        <motion.span
                          initial={{ opacity: 0, x: -4 }}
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
                            ? "Alert"
                            : isResponse
                            ? "Done"
                            : "Active"}
                        </motion.span>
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
