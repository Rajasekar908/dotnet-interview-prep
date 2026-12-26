"use client";

import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { ConfidenceLevel, LanguageMode, Question } from "@/types/interview";
import { CodeBlock } from "./CodeBlock";

interface FlashcardModeProps {
  questions: Question[];
  languageMode: LanguageMode;
  confidenceMap: Record<string, ConfidenceLevel>;
  onSetConfidence: (id: string, level: ConfidenceLevel) => void;
}

export function FlashcardMode({
  questions,
  languageMode,
  confidenceMap,
  onSetConfidence,
}: FlashcardModeProps) {
  const [index, setIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [revealed, setRevealed] = useState(false);

  if (questions.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-8 text-center text-sm text-slate-500">
        No questions match your current filters. Clear filters to practice flashcards.
      </div>
    );
  }

  const safeIndex = Math.min(index, questions.length - 1);
  const q = questions[safeIndex];
  const currentConfidence = confidenceMap[q.id];

  const goTo = (nextIdx: number) => {
    setIndex(nextIdx);
    setShowHint(false);
    setRevealed(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Top Progress Bar */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span className="font-semibold">
          Mock Interview Card {safeIndex + 1} of {questions.length}
        </span>
        {currentConfidence && (
          <span className="px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300 font-semibold capitalize">
            Rated: {currentConfidence.replace("-", " ")}
          </span>
        )}
      </div>

      {/* Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-md p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-violet-500/15 text-violet-600 dark:text-violet-300">
            {q.difficulty}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {q.topic}
          </span>
        </div>

        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
          {q.title}
        </h3>

        <div className="space-y-2 text-sm">
          {(languageMode === "en" || languageMode === "side-by-side") && (
            <p className="text-slate-700 dark:text-slate-200">{q.questionEn}</p>
          )}
          {(languageMode === "tanglish" || languageMode === "side-by-side") && (
            <p className="text-amber-800 dark:text-amber-200">
              {q.questionTanglish}
            </p>
          )}
        </div>

        {/* Hint */}
        {showHint && !revealed && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs sm:text-sm space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-300">
              <Lightbulb className="w-4 h-4" />
              <span>Hint (Key Takeaway)</span>
            </div>
            <p className="text-slate-700 dark:text-amber-100">
              {languageMode === "tanglish"
                ? q.keyTakeawaysTanglish[0]
                : q.keyTakeawaysEn[0]}
            </p>
          </div>
        )}

        {/* Controls before reveal */}
        {!revealed ? (
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowHint((p) => !p)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-xs font-semibold text-amber-700 dark:text-amber-300 transition-colors"
            >
              <Lightbulb className="w-4 h-4" />
              <span>{showHint ? "Hide Hint" : "Reveal Hint"}</span>
            </button>
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white shadow-sm transition-colors"
            >
              <Eye className="w-4 h-4" />
              <span>Reveal Answer</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            {(languageMode === "en" || languageMode === "side-by-side") && (
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {q.answerEn}
              </p>
            )}
            {(languageMode === "tanglish" || languageMode === "side-by-side") && (
              <p className="text-sm text-amber-900 dark:text-amber-100 bg-amber-500/5 border border-amber-500/20 rounded-xl p-3 leading-relaxed">
                {q.answerTanglish}
              </p>
            )}

            <CodeBlock code={q.codeSnippet} title="Reference.cs" />

            {/* Self-rate confidence */}
            <div className="pt-2">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                <span>Rate your confidence (saves progress &amp; marks read):</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    {
                      id: "needs-review",
                      label: "Needs Review",
                      cls: "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300",
                    },
                    {
                      id: "good",
                      label: "Good",
                      cls: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
                    },
                    {
                      id: "mastered",
                      label: "Mastered",
                      cls: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                    },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => onSetConfidence(q.id, btn.id)}
                    className={`px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                      btn.cls
                    } ${
                      currentConfidence === btn.id
                        ? "ring-2 ring-violet-500"
                        : "opacity-85 hover:opacity-100"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Prev / Next Navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => goTo(Math.max(0, safeIndex - 1))}
          disabled={safeIndex === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-40 text-xs font-semibold"
        >
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>

        <button
          type="button"
          onClick={() => goTo(0)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Restart Deck
        </button>

        <button
          type="button"
          onClick={() => goTo(Math.min(questions.length - 1, safeIndex + 1))}
          disabled={safeIndex >= questions.length - 1}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-40 text-xs font-semibold"
        >
          Next <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
