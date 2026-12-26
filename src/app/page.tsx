"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  LogOut,
  Moon,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Terminal,
  Trash2,
  User,
  X,
} from "lucide-react";
import { ALL_TOPICS, QUESTIONS } from "@/data/questions";
import {
  Difficulty,
  LanguageMode,
  Question,
  Topic,
  UserRole,
} from "@/types/interview";
import { useStudyProgress } from "@/hooks/useStudyProgress";
import { QuestionCard } from "@/components/QuestionCard";
import { FlashcardMode } from "@/components/FlashcardMode";
import { VisualizerHost } from "@/components/visualizers/VisualizerHost";
import { AddQuestionModal } from "@/components/AddQuestionModal";
import { LoginPage } from "@/components/LoginPage";

type AppTab = "qa" | "visualizers" | "flashcards";
type StatusFilter = "all" | "unread" | "completed" | "bookmarked";
const CUSTOM_QUESTIONS_KEY = "dotnet_custom_questions_v1";
const PENDING_QUESTIONS_KEY = "dotnet_pending_questions_v1";
const DELETED_IDS_KEY = "dotnet_deleted_question_ids_v1";
const AUTH_ROLE_KEY = "dotnet_auth_role_v1";

export default function HomePage() {
  const [authRole, setAuthRole] = useState<UserRole | null>(null);
  const [authHydrated, setAuthHydrated] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [languageMode, setLanguageMode] = useState<LanguageMode>("side-by-side");
  const [activeTab, setActiveTab] = useState<AppTab>("qa");
  const [customQuestions, setCustomQuestions] = useState<Question[]>([]);
  const [pendingQuestions, setPendingQuestions] = useState<Question[]>([]);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
    type: "question" | "pending";
  } | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<Topic | "All">("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | "All">("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const { progress, toggleCompleted, toggleBookmark, setConfidence } =
    useStudyProgress();

  // Sync dark mode class on <html>
  useEffect(() => {
    const saved = localStorage.getItem("dotnet_prep_theme");
    if (saved === "light") {
      setDarkMode(false);
    }
    try {
      const savedRole = localStorage.getItem(AUTH_ROLE_KEY) as UserRole | null;
      if (savedRole === "admin" || savedRole === "user") {
        setAuthRole(savedRole);
      }
      const rawCustom = localStorage.getItem(CUSTOM_QUESTIONS_KEY);
      if (rawCustom) {
        setCustomQuestions(JSON.parse(rawCustom) as Question[]);
      }
      const rawPending = localStorage.getItem(PENDING_QUESTIONS_KEY);
      if (rawPending) {
        setPendingQuestions(JSON.parse(rawPending) as Question[]);
      }
      const rawDeleted = localStorage.getItem(DELETED_IDS_KEY);
      if (rawDeleted) {
        setDeletedIds(JSON.parse(rawDeleted) as string[]);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setAuthHydrated(true);
    }
  }, []);

  const handleLogin = (role: UserRole) => {
    setAuthRole(role);
    try {
      localStorage.setItem(AUTH_ROLE_KEY, role);
    } catch {
      // Ignore
    }
  };

  const handleLogout = () => {
    setAuthRole(null);
    try {
      localStorage.removeItem(AUTH_ROLE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleAddQuestion = (newQ: Question) => {
    if (authRole === "admin") {
      const approvedQ: Question = {
        ...newQ,
        approvalStatus: "approved",
        submittedBy: "admin",
      };
      setCustomQuestions((prev) => {
        const updated = [...prev, approvedQ];
        try {
          localStorage.setItem(CUSTOM_QUESTIONS_KEY, JSON.stringify(updated));
        } catch {
          // Ignore
        }
        return updated;
      });
    } else {
      const pendingQ: Question = {
        ...newQ,
        approvalStatus: "pending",
        submittedBy: "user",
      };
      setPendingQuestions((prev) => {
        const updated = [...prev, pendingQ];
        try {
          localStorage.setItem(PENDING_QUESTIONS_KEY, JSON.stringify(updated));
        } catch {
          // Ignore
        }
        return updated;
      });
    }
  };

  const handleApprovePending = (id: string) => {
    if (authRole !== "admin") return;
    const target = pendingQuestions.find((q) => q.id === id);
    if (!target) return;

    const approvedQ: Question = { ...target, approvalStatus: "approved" };
    setCustomQuestions((prev) => {
      const updated = [...prev, approvedQ];
      try {
        localStorage.setItem(CUSTOM_QUESTIONS_KEY, JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });
    setPendingQuestions((prev) => {
      const updated = prev.filter((q) => q.id !== id);
      try {
        localStorage.setItem(PENDING_QUESTIONS_KEY, JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });
  };

  const handleRejectPending = (id: string) => {
    if (authRole !== "admin") return;
    setPendingQuestions((prev) => {
      const updated = prev.filter((q) => q.id !== id);
      try {
        localStorage.setItem(PENDING_QUESTIONS_KEY, JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });
  };

  const handleRestoreDeleted = () => {
    if (authRole !== "admin") return;
    setDeletedIds([]);
    try {
      localStorage.removeItem(DELETED_IDS_KEY);
    } catch {
      // Ignore
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget || authRole !== "admin") return;

    if (deleteTarget.type === "pending") {
      handleRejectPending(deleteTarget.id);
    } else {
      handleDeleteQuestion(deleteTarget.id);
    }
    setDeleteTarget(null);
  };
  const handleDeleteQuestion = (id: string) => {
    if (authRole !== "admin") return;
    if (customQuestions.some((q) => q.id === id)) {
      setCustomQuestions((prev) => {
        const updated = prev.filter((q) => q.id !== id);
        try {
          localStorage.setItem(CUSTOM_QUESTIONS_KEY, JSON.stringify(updated));
        } catch {
          // Ignore
        }
        return updated;
      });
    } else {
      setDeletedIds((prev) => {
        const updated = [...prev, id];
        try {
          localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(updated));
        } catch {
          // Ignore
        }
        return updated;
      });
    }
  };

  const allQuestions = useMemo(
    () =>
      [...QUESTIONS, ...customQuestions].filter(
        (q) => !deletedIds.includes(q.id)
      ),
    [customQuestions, deletedIds]
  );

  const questionNumberMap = useMemo(() => {
    const map: Record<string, number> = {};
    allQuestions.forEach((q, idx) => {
      map[q.id] = idx + 1;
    });
    return map;
  }, [allQuestions]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      localStorage.setItem("dotnet_prep_theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("dotnet_prep_theme", "light");
    }
  }, [darkMode]);

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return allQuestions.filter((q) => {
      if (selectedTopic !== "All" && q.topic !== selectedTopic) return false;
      if (selectedDifficulty !== "All" && q.difficulty !== selectedDifficulty)
        return false;

      const isCompleted = progress.completedIds.includes(q.id);
      const isBookmarked = progress.bookmarkedIds.includes(q.id);

      if (statusFilter === "completed" && !isCompleted) return false;
      if (statusFilter === "unread" && isCompleted) return false;
      if (statusFilter === "bookmarked" && !isBookmarked) return false;

      if (!qLower) return true;
      return (
        q.title.toLowerCase().includes(qLower) ||
        q.questionEn.toLowerCase().includes(qLower) ||
        q.questionTanglish.toLowerCase().includes(qLower) ||
        q.answerEn.toLowerCase().includes(qLower) ||
        q.answerTanglish.toLowerCase().includes(qLower) ||
        q.topic.toLowerCase().includes(qLower)
      );
    });
  }, [
    allQuestions,
    searchQuery,
    selectedTopic,
    selectedDifficulty,
    statusFilter,
    progress.completedIds,
    progress.bookmarkedIds,
  ]);

  const completionPct =
    allQuestions.length > 0
      ? Math.round((progress.completedIds.length / allQuestions.length) * 100)
      : 0;

  if (!authHydrated) {
    return null;
  }

  if (!authRole) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white">
                .NET Core Interview Prep
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                English + Tanglish &bull; Interactive Visualizers
              </p>
            </div>
          </div>

          {/* Right Controls: Global Language Toggle + Theme */}
          <div className="flex items-center gap-2.5">
            <div
              className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 p-0.5 text-xs"
              role="group"
              aria-label="Global language mode"
            >
              {(
                [
                  { id: "en", label: "English" },
                  { id: "tanglish", label: "Tanglish" },
                  { id: "side-by-side", label: "Side-by-Side" },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setLanguageMode(mode.id)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    languageMode === mode.id
                      ? "bg-white dark:bg-slate-800 text-violet-600 dark:text-violet-300 shadow-sm font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDarkMode((p) => !p)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle dark/light mode"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-xs font-semibold">
              {authRole === "admin" ? (
                <ShieldCheck className="w-3.5 h-3.5 text-violet-500" />
              ) : (
                <User className="w-3.5 h-3.5 text-sky-500" />
              )}
              <span className="capitalize">{authRole}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="ml-1 text-slate-400 hover:text-rose-500 transition-colors"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Sub-nav: Mode Tabs + Progress Stats */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab("qa")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === "qa"
                  ? "bg-violet-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Q&amp;A Bank ({allQuestions.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("visualizers")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === "visualizers"
                  ? "bg-violet-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Visualizers Lab ({allQuestions.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("flashcards")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                activeTab === "flashcards"
                  ? "bg-violet-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Flashcard Mock</span>
            </button>
          </div>

          {/* Progress Summary + Add Question */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            {authRole === "admin" && deletedIds.length > 0 && (
              <button
                type="button"
                onClick={handleRestoreDeleted}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 font-semibold transition-colors"
                title="Restore deleted built-in questions"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Deleted ({deletedIds.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-sm transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Question</span>
            </button>

            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-xl">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span className="font-semibold">
                {progress.completedIds.length}/{allQuestions.length}
              </span>
              <div className="w-16 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 rounded-xl">
              <Bookmark className="w-3.5 h-3.5 text-amber-500" />
              <span className="font-semibold">{progress.bookmarkedIds.length}</span>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 rounded-xl">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span className="font-semibold">{progress.streakDays}d streak</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === "visualizers" ? (
          <div className="space-y-8">
            <div className="rounded-2xl border border-violet-500/25 bg-violet-500/5 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Interactive Visualizers Lab ({allQuestions.length} Video + Audio Walkthroughs)
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Every question in your bank has a step-by-step animated visualizer with synchronized C# code highlighting and English/Tanglish voice narration.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Custom Video Q&amp;A</span>
              </button>
            </div>

            {allQuestions.map((q, idx) => (
              <div key={q.id} className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
                  <span className="font-mono font-bold text-violet-500">
                    #{String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {q.title}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px]">
                    {q.topic}
                  </span>
                </div>
                <VisualizerHost
                  visualizerId={q.visualizerId}
                  customVisualizer={q.customVisualizer}
                  languageMode={languageMode}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-5">
            {/* Search + Filters */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 space-y-3.5">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search English or Tanglish Q&A (e.g., Middleware, Captive, Kestrel, ValueTask)..."
                    className="w-full pl-10 pr-9 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Difficulty Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(["All", "Beginner", "Intermediate", "Advanced"] as const).map(
                    (diff) => (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setSelectedDifficulty(diff)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                          selectedDifficulty === diff
                            ? "bg-violet-600 border-violet-600 text-white"
                            : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                      >
                        {diff}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Status & Topic Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
                  Status:
                </span>
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "unread", label: "Unread" },
                    { id: "completed", label: "Completed" },
                    { id: "bookmarked", label: "Bookmarked" },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStatusFilter(st.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      statusFilter === st.id
                        ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedTopic("All")}
                  className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    selectedTopic === "All"
                      ? "bg-violet-600/15 border-violet-500 text-violet-600 dark:text-violet-300"
                      : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-400"
                  }`}
                >
                  All Topics
                </button>
                {ALL_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setSelectedTopic(topic)}
                    className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      selectedTopic === topic
                        ? "bg-violet-600/15 border-violet-500 text-violet-600 dark:text-violet-300"
                        : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-400"
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            {activeTab === "qa" ? (
              <div className="space-y-4">
                {/* Pending Approval Queue */}
                {pendingQuestions.length > 0 && (
                  <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-800 dark:text-amber-300">
                        <Clock className="w-4 h-4" />
                        <span>
                          {authRole === "admin"
                            ? `Pending User Submissions (${pendingQuestions.length} awaiting approval)`
                            : `Your Submitted Questions (${pendingQuestions.length} waiting for admin approval)`}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {pendingQuestions.map((pq) => (
                        <div
                          key={pq.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-white dark:bg-slate-900 px-3.5 py-2.5"
                        >
                          <div>
                            <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {pq.title}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {pq.topic} &bull; {pq.difficulty}
                            </div>
                          </div>

                          {authRole === "admin" ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleApprovePending(pq.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget({
                                    id: pq.id,
                                    title: pq.title,
                                    type: "pending",
                                  })
                                }
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs font-semibold"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </button>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/20 text-amber-700 dark:text-amber-300">
                              <Clock className="w-3 h-3" />
                              Waiting for Admin Approval
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {filteredQuestions.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-10 text-center text-sm text-slate-500">
                    No questions match your filters. Try resetting Topic or Search.
                  </div>
                ) : (
                  filteredQuestions.map((q) => (
                    <QuestionCard
                      key={q.id}
                      question={q}
                      questionNumber={questionNumberMap[q.id] ?? 1}
                      globalLanguageMode={languageMode}
                      isCompleted={progress.completedIds.includes(q.id)}
                      isBookmarked={progress.bookmarkedIds.includes(q.id)}
                      canDelete={authRole === "admin"}
                      onToggleCompleted={toggleCompleted}
                      onToggleBookmark={toggleBookmark}
                      onDelete={(id) =>
                        setDeleteTarget({
                          id,
                          title: q.title,
                          type: "question",
                        })
                      }
                    />
                  ))
                )}
              </div>
            ) : (
              <FlashcardMode
                questions={filteredQuestions}
                languageMode={languageMode}
                confidenceMap={progress.confidenceMap}
                onSetConfidence={setConfidence}
              />
            )}
          </div>
        )}
      </main>

      <AddQuestionModal
        isOpen={isAddModalOpen}
        currentCount={allQuestions.length}
        userRole={authRole}
        onClose={() => setIsAddModalOpen(false)}
        onAddQuestion={handleAddQuestion}
      />

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-2xl p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-500 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Confirm Delete
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Are you sure you want to delete{" "}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    &ldquo;{deleteTarget.title}&rdquo;
                  </span>
                  ?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                No
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-sm"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
