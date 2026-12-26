"use client";

import React from "react";
import { motion } from "framer-motion";
import { Cpu, Box, ArrowRightLeft } from "lucide-react";
import { LanguageMode } from "@/types/interview";
import {
  CSHARP_MEMORY_CODE,
  CSHARP_MEMORY_STEPS,
} from "@/data/visualizerSteps";
import { VisualizerPlayer } from "./VisualizerPlayer";

interface CSharpMemoryVisualizerProps {
  languageMode: LanguageMode;
}

export function CSharpMemoryVisualizer({
  languageMode,
}: CSharpMemoryVisualizerProps) {
  return (
    <VisualizerPlayer
      title="C# Stack vs Heap & Boxing/Unboxing Visualizer"
      steps={CSHARP_MEMORY_STEPS}
      code={CSHARP_MEMORY_CODE}
      codeTitle="MemoryDemo.cs"
      languageMode={languageMode}
    >
      {(currentStep) => {
        const active = currentStep.activeNodeId;
        const stepIdx = currentStep.stepIndex;

        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Stack Column */}
            <div className="rounded-xl border border-sky-500/40 bg-sky-500/5 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-300">
                  <Cpu className="w-4 h-4" />
                  <span>THREAD STACK (Fast, LIFO)</span>
                </div>
              </div>

              <motion.div
                animate={{ scale: active === "stack-value" ? 1.02 : 1 }}
                className={`rounded-lg border p-2.5 text-xs font-mono ${
                  active === "stack-value"
                    ? "border-sky-500 bg-sky-500/15"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70"
                }`}
              >
                <div>int count = 42</div>
                <div>int copy = 42 (Independent)</div>
              </motion.div>

              {stepIdx >= 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-lg border p-2.5 text-xs font-mono ${
                    active === "boxing" || active === "unboxing"
                      ? "border-amber-500 bg-amber-500/15"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70"
                  }`}
                >
                  <div>object boxed &rarr; Ptr(0xA4)</div>
                  {stepIdx >= 2 && (
                    <div className="text-emerald-600 dark:text-emerald-400">
                      int unboxed = 42
                    </div>
                  )}
                </motion.div>
              )}

              {stepIdx >= 3 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-lg border border-violet-500 bg-violet-500/15 p-2.5 text-xs font-mono"
                >
                  <div>Order p1 &rarr; Ptr(0xF8)</div>
                  <div>Order p2 &rarr; Ptr(0xF8) (Same!)</div>
                </motion.div>
              )}
            </div>

            {/* Managed Heap Column */}
            <div className="rounded-xl border border-violet-500/40 bg-violet-500/5 p-3 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-violet-600 dark:text-violet-300">
                <Box className="w-4 h-4" />
                <span>MANAGED HEAP (GC Managed)</span>
              </div>

              {stepIdx === 0 && (
                <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 p-4 text-center text-xs text-slate-400">
                  No Heap allocation yet for Value Types!
                </div>
              )}

              {stepIdx >= 1 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: active === "boxing" ? 1.02 : 1 }}
                  className={`rounded-lg border p-2.5 text-xs font-mono ${
                    active === "boxing"
                      ? "border-rose-500 bg-rose-500/15"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-rose-500">0xA4: Boxed Int32</span>
                    <ArrowRightLeft className="w-3.5 h-3.5 text-amber-500" />
                  </div>
                  <div>Value = 42 (GC tracked)</div>
                </motion.div>
              )}

              {stepIdx >= 3 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1.02 }}
                  className="rounded-lg border border-violet-500 bg-violet-500/15 p-2.5 text-xs font-mono"
                >
                  <div className="font-bold text-violet-500">0xF8: Order Instance</div>
                  <div>Id = 99 (Shared by p1 &amp; p2)</div>
                </motion.div>
              )}
            </div>
          </div>
        );
      }}
    </VisualizerPlayer>
  );
}
