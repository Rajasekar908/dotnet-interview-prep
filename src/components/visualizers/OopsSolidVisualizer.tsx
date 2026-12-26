"use client";

import React from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Plug, Layers } from "lucide-react";
import { LanguageMode } from "@/types/interview";
import { OOPS_SOLID_CODE, OOPS_SOLID_STEPS } from "@/data/visualizerSteps";
import { VisualizerPlayer } from "./VisualizerPlayer";

interface OopsSolidVisualizerProps {
  languageMode: LanguageMode;
}

export function OopsSolidVisualizer({ languageMode }: OopsSolidVisualizerProps) {
  return (
    <VisualizerPlayer
      title="SOLID Principles & Runtime Polymorphism Visualizer"
      steps={OOPS_SOLID_STEPS}
      code={OOPS_SOLID_CODE}
      codeTitle="SolidCheckout.cs"
      languageMode={languageMode}
    >
      {(currentStep) => {
        const active = currentStep.activeNodeId;

        return (
          <div className="flex flex-col gap-3">
            {/* OrderService (SRP + DIP) */}
            <motion.div
              animate={{ scale: active === "srp" || active === "dip" ? 1.02 : 1 }}
              className={`rounded-xl border p-3 ${
                active === "srp" || active === "dip"
                  ? "border-violet-500 bg-violet-500/15"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-violet-500" />
                  <span className="text-xs sm:text-sm font-bold">
                    OrderService (High-Level Module)
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-violet-500/20 text-violet-600 dark:text-violet-300">
                  SRP + DIP
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Depends only on <code className="text-sky-500">IPaymentGateway</code> abstraction
              </p>
            </motion.div>

            {/* Abstraction Layer */}
            <motion.div
              animate={{ scale: active === "dip" ? 1.02 : 1 }}
              className={`rounded-xl border p-3 text-center ${
                active === "dip"
                  ? "border-sky-500 bg-sky-500/15"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70"
              }`}
            >
              <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-sky-600 dark:text-sky-300">
                <Plug className="w-4 h-4" />
                <span>&laquo;interface&raquo; IPaymentGateway (ISP)</span>
              </div>
            </motion.div>

            {/* Concrete Implementations (OCP + LSP) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <motion.div
                animate={{ scale: active === "lsp" ? 1.02 : 1 }}
                className={`rounded-xl border p-3 ${
                  active === "lsp"
                    ? "border-emerald-500 bg-emerald-500/15"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">StripeGateway</span>
                  <span className="text-[10px] font-mono text-emerald-500">LSP</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Substitutable at runtime
                </p>
              </motion.div>

              <motion.div
                animate={{ scale: active === "ocp" || active === "lsp" ? 1.02 : 1 }}
                className={`rounded-xl border p-3 ${
                  active === "ocp"
                    ? "border-amber-500 bg-amber-500/15"
                    : active === "lsp"
                    ? "border-emerald-500 bg-emerald-500/15"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-amber-500" />
                    RazorpayGateway
                  </span>
                  <span className="text-[10px] font-mono text-amber-500">OCP</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Extended without modifying OrderService
                </p>
              </motion.div>
            </div>
          </div>
        );
      }}
    </VisualizerPlayer>
  );
}
