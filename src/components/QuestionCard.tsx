"use client";

import React, { useEffect, useState } from "react";
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Lightbulb,
  Volume2,
  Square,
  Trash2,
} from "lucide-react";
import { LanguageMode, Question } from "@/types/interview";
import { CodeBlock } from "./CodeBlock";
import { VisualizerHost } from "./visualizers/VisualizerHost";
import {
  getSpokenTextForMode,
  isSpeechSupported,
  speakText,
  stopSpeech,
} from "@/utils/speech";

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  globalLanguageMode: LanguageMode;
  isCompleted: boolean;
  isBookmarked: boolean;
  canDelete?: boolean;
  onToggleCompleted: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onDelete?: (id: string) => void;
}

export function QuestionCard({
  question,
  questionNumber,
  globalLanguageMode,
  isCompleted,
  isBookmarked,
  canDelete = false,
  onToggleCompleted,
  onToggleBookmark,
  onDelete,
}: QuestionCardProps) {
  const [localLang, setLocalLang] = useState<LanguageMode>(globalLanguageMode);
  const hasVisualizer = Boolean(question.visualizerId || question.customVisualizer);
  const [expanded, setExpanded] = useState(hasVisualizer);
  const [showVisualizer, setShowVisualizer] = useState(
    question.id === "q-middleware-pipeline" || question.id === "q-endpoint-routing"
  );
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    setLocalLang(globalLanguageMode);
  }, [globalLanguageMode]);

  useEffect(() => {
    return () => {
      if (isSpeaking) stopSpeech();
    };
  }, [isSpeaking]);

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    const { text, lang } = getSpokenTextForMode(
      `${question.questionEn}. ${question.answerEn}`,
      `${question.questionTanglish}. ${question.answerTanglish}`,
      localLang,
      "tanglish"
    );
    setExpanded(true);
    setIsSpeaking(true);
    speakText(text, {
      lang,
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const difficultyStyles = {
    Beginner:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    Intermediate:
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    Advanced:
      "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
  }[question.difficulty];

  return (
    <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-sm overflow-hidden transition-all">
      {/* Header */}
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${difficultyStyles}`}
            >
              {question.difficulty}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {question.topic}
            </span>
            {hasVisualizer && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30">
                <Sparkles className="w-3 h-3" /> Interactive Visualizer
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {/* Per-Question Quick-Switch */}
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px]">
              {(
                [
                  { id: "en", label: "EN" },
                  { id: "tanglish", label: "Tanglish" },
                  { id: "side-by-side", label: "Both" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLocalLang(opt.id)}
                  className={`px-2 py-0.5 rounded-md font-medium transition-colors ${
                    localLang === opt.id
                      ? "bg-white dark:bg-slate-700 text-violet-600 dark:text-violet-300 shadow-sm"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onToggleBookmark(question.id)}
              className={`p-1.5 rounded-lg border transition-colors ${
                isBookmarked
                  ? "bg-amber-500/15 border-amber-500/40 text-amber-500"
                  : "border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
              title="Bookmark question"
              aria-label="Bookmark question"
            >
              <Bookmark className="w-4 h-4" fill={isBookmarked ? "currentColor" : "none"} />
            </button>

            <button
              type="button"
              onClick={() => onToggleCompleted(question.id)}
              className={`p-1.5 rounded-lg border transition-colors ${
                isCompleted
                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-500"
                  : "border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
              title="Mark as completed"
              aria-label="Mark as completed"
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>

            {canDelete && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(question.id)}
                className="p-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-colors"
                title="Delete question (Admin)"
                aria-label="Delete question"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Title & Question Prompt */}
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 mb-2 flex items-start gap-2">
          <span className="shrink-0 px-2 py-0.5 rounded-lg bg-violet-600/15 text-violet-600 dark:text-violet-300 font-mono text-xs sm:text-sm">
            #{String(questionNumber).padStart(2, "0")}
          </span>
          <span>{question.title}</span>
        </h3>

        {localLang === "en" && (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {question.questionEn}
          </p>
        )}
        {localLang === "tanglish" && (
          <p className="text-sm text-amber-800 dark:text-amber-200">
            {question.questionTanglish}
          </p>
        )}
        {localLang === "side-by-side" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <p className="text-slate-600 dark:text-slate-300">
              {question.questionEn}
            </p>
            <p className="text-amber-800 dark:text-amber-200 md:border-l md:border-slate-200 dark:md:border-slate-800 md:pl-3">
              {question.questionTanglish}
            </p>
          </div>
        )}

        {/* Expand/Collapse Answer */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
          >
            {expanded ? (
              <>
                <ChevronUp className="w-4 h-4" />
                <span>Hide Answer</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                <span>Show Answer &amp; Code</span>
              </>
            )}
          </button>

          {hasVisualizer && (
            <button
              type="button"
              onClick={() => {
                setExpanded(true);
                setShowVisualizer((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600/10 hover:bg-violet-600/20 text-xs font-semibold text-violet-600 dark:text-violet-300 border border-violet-500/30 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{showVisualizer ? "Hide Visualizer" : "Launch Visualizer"}</span>
            </button>
          )}

          {isSpeechSupported() && (
            <button
              type="button"
              onClick={handleToggleSpeech}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                isSpeaking
                  ? "bg-rose-500/15 border-rose-500/40 text-rose-600 dark:text-rose-300"
                  : "bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
              }`}
            >
              {isSpeaking ? (
                <>
                  <Square className="w-3.5 h-3.5" />
                  <span>Stop Audio</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Listen ({localLang === "en" ? "EN" : "Tanglish"})</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Expanded Body */}
      {expanded && (
        <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-4 sm:p-5 space-y-5">
          {/* Answer Text */}
          {localLang === "en" && (
            <div className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {question.answerEn}
            </div>
          )}
          {localLang === "tanglish" && (
            <div className="text-sm text-slate-800 dark:text-amber-100 leading-relaxed bg-amber-500/5 border border-amber-500/20 rounded-xl p-3.5">
              {question.answerTanglish}
            </div>
          )}
          {localLang === "side-by-side" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-3.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 block mb-1.5">
                  English Explanation
                </span>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {question.answerEn}
                </p>
              </div>
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block mb-1.5">
                  Tanglish Explanation
                </span>
                <p className="text-sm text-slate-800 dark:text-amber-100 leading-relaxed">
                  {question.answerTanglish}
                </p>
              </div>
            </div>
          )}

          {/* Key Takeaways */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              <span>Key Interview Takeaways</span>
            </div>
            {localLang === "side-by-side" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                  {question.keyTakeawaysEn.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
                <ul className="list-disc pl-4 space-y-1 text-amber-900 dark:text-amber-200">
                  {question.keyTakeawaysTanglish.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {(localLang === "tanglish"
                  ? question.keyTakeawaysTanglish
                  : question.keyTakeawaysEn
                ).map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            )}
          </div>

          {/* Interactive Visualizer (if linked & toggled) */}
          {hasVisualizer && showVisualizer && (
            <VisualizerHost
              visualizerId={question.visualizerId}
              customVisualizer={question.customVisualizer}
              languageMode={localLang}
            />
          )}

          {/* C# Code Snippet (shown when visualizer isn't open or for non-visualizer questions) */}
          {(!hasVisualizer || !showVisualizer) && (
            <CodeBlock code={question.codeSnippet} title="Example.cs" />
          )}
        </div>
      )}
    </article>
  );
}
