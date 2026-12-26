"use client";

import React, { useState } from "react";
import { Plus, Sparkles, X, Loader2, CheckCircle2 } from "lucide-react";
import { ALL_TOPICS } from "@/data/questions";
import { Difficulty, Question, Topic } from "@/types/interview";
import { buildFallbackQuestion } from "@/utils/questionGenerator";

interface AddQuestionModalProps {
  isOpen: boolean;
  currentCount: number;
  userRole: "admin" | "user";
  onClose: () => void;
  onAddQuestion: (question: Question) => void;
}

export function AddQuestionModal({
  isOpen,
  currentCount,
  userRole,
  onClose,
  onAddQuestion,
}: AddQuestionModalProps) {
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState<Topic>(ALL_TOPICS[0]);
  const [difficulty, setDifficulty] = useState<Difficulty>("Intermediate");
  const [videoPrompt, setVideoPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [draft, setDraft] = useState<Question | null>(null);
  const [sourceTag, setSourceTag] = useState<"ai" | "template" | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!title.trim()) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/generate-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, topic, difficulty, videoPrompt }),
      });
      if (res.ok) {
        const data = await res.json();
        setDraft(data.question);
        setSourceTag(data.source);
      } else {
        setDraft(buildFallbackQuestion({ title, topic, difficulty, videoPrompt }));
        setSourceTag("template");
      }
    } catch {
      setDraft(buildFallbackQuestion({ title, topic, difficulty, videoPrompt }));
      setSourceTag("template");
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = () => {
    if (!draft) return;
    onAddQuestion(draft);
    setTitle("");
    setVideoPrompt("");
    setDraft(null);
    setSourceTag(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-violet-500" />
              <span>Add Question to Queue ({currentCount} &rarr; {currentCount + 1})</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Auto-prepares English + Tanglish Q&amp;A, C# code, and custom Video+Audio visualizer.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Question Title / Concept *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., How does Rate Limiting Middleware work in .NET 8?"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Topic
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value as Topic)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm"
              >
                {ALL_TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Custom Video Flow / Style Prompt (Optional)
            </label>
            <textarea
              rows={2}
              value={videoPrompt}
              onChange={(e) => setVideoPrompt(e.target.value)}
              placeholder="e.g., Client Request -> FixedWindow Limiter -> Token Bucket -> 429 Too Many Requests"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Tip: Use arrows like <code className="text-violet-400">Step A -&gt; Step B -&gt; Step C</code> or describe how you want the video animation to look.
            </p>
          </div>

          <button
            type="button"
            disabled={!title.trim() || generating}
            onClick={handleGenerate}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Preparing English + Tanglish + Video...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate English, Tanglish &amp; Video Explanation</span>
              </>
            )}
          </button>

          {/* Editable Preview */}
          {draft && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Ready to Add ({draft.customVisualizer?.steps.length ?? 0} Video Steps Prepared)
                </span>
                <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-emerald-500/20">
                  {sourceTag === "ai" ? "AI Generated" : "Editable Draft"}
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  English Answer (Editable)
                </label>
                <textarea
                  rows={3}
                  value={draft.answerEn}
                  onChange={(e) => setDraft({ ...draft, answerEn: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-amber-600 dark:text-amber-400 mb-1">
                  Tanglish Answer (Editable)
                </label>
                <textarea
                  rows={3}
                  value={draft.answerTanglish}
                  onChange={(e) =>
                    setDraft({ ...draft, answerTanglish: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-violet-500 mb-1">
                  C# Code Snippet (Editable)
                </label>
                <textarea
                  rows={4}
                  value={draft.codeSnippet}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      codeSnippet: e.target.value,
                      customVisualizer: draft.customVisualizer
                        ? { ...draft.customVisualizer, code: e.target.value }
                        : undefined,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-950 text-slate-100 font-mono text-xs"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!draft}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>
              {userRole === "admin"
                ? `Add to Queue (${currentCount + 1})`
                : "Submit for Admin Approval"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
