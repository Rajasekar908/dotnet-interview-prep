"use client";

import React from "react";
import { motion } from "framer-motion";
import { Globe, Factory, Zap } from "lucide-react";
import { LanguageMode } from "@/types/interview";
import {
  DESIGN_PATTERN_CODE,
  DESIGN_PATTERN_STEPS,
} from "@/data/visualizerSteps";
import { VisualizerPlayer } from "./VisualizerPlayer";

interface DesignPatternVisualizerProps {
  languageMode: LanguageMode;
}

export function DesignPatternVisualizer({
  languageMode,
}: DesignPatternVisualizerProps) {
  return (
    <VisualizerPlayer
      title="Strategy + Factory Pattern (.NET 8 Keyed Services)"
      steps={DESIGN_PATTERN_STEPS}
      code={DESIGN_PATTERN_CODE}
      codeTitle="PaymentEndpoints.cs"
      languageMode={languageMode}
    >
      {(currentStep) => {
        const active = currentStep.activeNodeId;

        return (
          <div className="flex flex-col gap-3">
            <motion.div
              animate={{ scale: active === "client" ? 1.02 : 1 }}
              className={`rounded-xl border p-3 ${
                active === "client"
                  ? "border-violet-500 bg-violet-500/15"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold">
                <Globe className="w-4 h-4 text-violet-500" />
                <span>1. Client Request: POST /pay/upi</span>
              </div>
            </motion.div>

            <motion.div
              animate={{ scale: active === "factory" ? 1.02 : 1 }}
              className={`rounded-xl border p-3 ${
                active === "factory"
                  ? "border-sky-500 bg-sky-500/15"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold mb-1">
                <Factory className="w-4 h-4 text-sky-500" />
                <span>2. Factory: GetRequiredKeyedService(&quot;upi&quot;)</span>
              </div>
              <div className="flex gap-2 font-mono text-[11px]">
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 font-bold">
                  &quot;upi&quot; &rarr; UpiPayment &check;
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-400">
                  &quot;card&quot; &rarr; CardPayment
                </span>
              </div>
            </motion.div>

            <motion.div
              animate={{ scale: active === "strategy" ? 1.02 : 1 }}
              className={`rounded-xl border p-3 ${
                active === "strategy"
                  ? "border-emerald-500 bg-emerald-500/15"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Zap className="w-4 h-4 text-emerald-500" />
                  <span>3. Strategy Executed: UpiPayment.PayAsync(500)</span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 font-bold">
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
