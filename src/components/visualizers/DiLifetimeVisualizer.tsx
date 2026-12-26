"use client";

import React from "react";
import { motion } from "framer-motion";
import { Layers, RefreshCw, Lock, Trash2 } from "lucide-react";
import { LanguageMode } from "@/types/interview";
import { DI_CODE, DI_STEPS } from "@/data/visualizerSteps";
import { VisualizerPlayer } from "./VisualizerPlayer";

interface DiLifetimeVisualizerProps {
  languageMode: LanguageMode;
}

export function DiLifetimeVisualizer({
  languageMode,
}: DiLifetimeVisualizerProps) {
  return (
    <VisualizerPlayer
      title="DI Service Lifetimes: Request 1 vs Request 2"
      steps={DI_STEPS}
      code={DI_CODE}
      codeTitle="Program.cs & OrdersController.cs"
      languageMode={languageMode}
    >
      {(currentStep) => {
        const active = currentStep.activeNodeId;
        const stepIdx = currentStep.stepIndex;

        const req1Disposed = stepIdx >= 3;
        const req2Active = stepIdx >= 4;

        return (
          <div className="flex flex-col gap-3">
            {/* App-wide Singleton Banner */}
            <motion.div
              animate={{ scale: active === "container-boot" ? 1.015 : 1 }}
              className={`rounded-xl border p-3 transition-colors ${
                active === "container-boot"
                  ? "border-violet-500 bg-violet-500/10"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-violet-500" />
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    App Root Container (Singleton Lifetime)
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-md font-mono text-xs font-bold bg-violet-500/20 text-violet-600 dark:text-violet-300 border border-violet-500/30">
                  Singleton #G1 (Alive)
                </span>
              </div>
            </motion.div>

            {/* Side-by-Side HTTP Request 1 & HTTP Request 2 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* HTTP Request 1 */}
              <div
                className={`rounded-xl border p-3 transition-all ${
                  stepIdx >= 1 && stepIdx <= 3
                    ? "border-sky-500/60 bg-sky-500/5"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50"
                } ${req1Disposed ? "opacity-75" : ""}`}
              >
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    HTTP Request 1
                  </span>
                  {req1Disposed ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-500">
                      <Trash2 className="w-3 h-3" /> Scope Disposed
                    </span>
                  ) : stepIdx >= 1 ? (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500">
                      Active Scope
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400">Waiting</span>
                  )}
                </div>

                {/* Controller in Req 1 */}
                <div className="space-y-2 text-xs">
                  <div
                    className={`p-2 rounded-lg border ${
                      active === "req1-controller"
                        ? "border-sky-500 bg-sky-500/10"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      OrdersController
                    </div>
                    <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300">
                        T: {stepIdx >= 1 ? "#T1" : "—"}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                        S: {stepIdx >= 1 ? "#S1" : "—"}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-600 dark:text-violet-300">
                        G: {stepIdx >= 1 ? "#G1" : "—"}
                      </span>
                    </div>
                  </div>

                  {/* Helper Service in Req 1 */}
                  <div
                    className={`p-2 rounded-lg border ${
                      active === "req1-service"
                        ? "border-sky-500 bg-sky-500/10"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      OrderProcessor
                    </div>
                    <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300">
                        T: {stepIdx >= 2 ? "#T2 (New)" : "—"}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                        S: {stepIdx >= 2 ? "#S1 (Same)" : "—"}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-600 dark:text-violet-300">
                        G: {stepIdx >= 2 ? "#G1 (Same)" : "—"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* HTTP Request 2 */}
              <div
                className={`rounded-xl border p-3 transition-all ${
                  req2Active
                    ? "border-sky-500/60 bg-sky-500/5"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 opacity-60"
                }`}
              >
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    HTTP Request 2
                  </span>
                  {req2Active ? (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500">
                      New Scope
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400">Pending</span>
                  )}
                </div>

                <div className="space-y-2 text-xs">
                  <div
                    className={`p-2 rounded-lg border ${
                      active === "req2-all"
                        ? "border-sky-500 bg-sky-500/10"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      OrdersController
                    </div>
                    <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300">
                        T: {req2Active ? "#T3" : "—"}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                        S: {req2Active ? "#S2 (New)" : "—"}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-600 dark:text-violet-300">
                        G: {req2Active ? "#G1 (Same)" : "—"}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`p-2 rounded-lg border ${
                      active === "req2-all"
                        ? "border-sky-500 bg-sky-500/10"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      OrderProcessor
                    </div>
                    <div className="flex flex-wrap gap-1 font-mono text-[11px]">
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300">
                        T: {req2Active ? "#T4 (New)" : "—"}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                        S: {req2Active ? "#S2 (Same)" : "—"}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-600 dark:text-violet-300">
                        G: {req2Active ? "#G1 (Same)" : "—"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              <span className="inline-flex items-center gap-1">
                <RefreshCw className="w-3 h-3 text-amber-500" />
                <strong>T = Transient</strong> (New per injection)
              </span>
              <span className="inline-flex items-center gap-1">
                <Layers className="w-3 h-3 text-emerald-500" />
                <strong>S = Scoped</strong> (1 per HTTP request)
              </span>
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3 h-3 text-violet-500" />
                <strong>G = Singleton</strong> (1 per App)
              </span>
            </div>
          </div>
        );
      }}
    </VisualizerPlayer>
  );
}
