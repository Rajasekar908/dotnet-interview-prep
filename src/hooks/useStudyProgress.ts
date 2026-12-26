"use client";

import { useEffect, useState } from "react";
import { ConfidenceLevel, StudyProgress } from "@/types/interview";

const STORAGE_KEY = "dotnet_interview_prep_progress_v1";

const DEFAULT_PROGRESS: StudyProgress = {
  completedIds: [],
  bookmarkedIds: [],
  confidenceMap: {},
  streakDays: 1,
  lastStudyDate: null,
};

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function useStudyProgress() {
  const [progress, setProgress] = useState<StudyProgress>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StudyProgress;
        setProgress({ ...DEFAULT_PROGRESS, ...parsed });
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage errors
    }
  }, [progress, hydrated]);

  const touchStreak = (prev: StudyProgress): Partial<StudyProgress> => {
    const today = getTodayDateString();
    if (!prev.lastStudyDate) {
      return { streakDays: 1, lastStudyDate: today };
    }
    if (prev.lastStudyDate === today) {
      return {};
    }
    const last = new Date(prev.lastStudyDate);
    const curr = new Date(today);
    const diffDays = Math.round(
      (curr.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
    );
    return {
      streakDays: diffDays === 1 ? prev.streakDays + 1 : 1,
      lastStudyDate: today,
    };
  };

  const toggleCompleted = (id: string) => {
    setProgress((prev) => {
      const exists = prev.completedIds.includes(id);
      const completedIds = exists
        ? prev.completedIds.filter((x) => x !== id)
        : [...prev.completedIds, id];
      return { ...prev, completedIds, ...touchStreak(prev) };
    });
  };

  const toggleBookmark = (id: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(id);
      const bookmarkedIds = exists
        ? prev.bookmarkedIds.filter((x) => x !== id)
        : [...prev.bookmarkedIds, id];
      return { ...prev, bookmarkedIds };
    });
  };

  const setConfidence = (id: string, level: ConfidenceLevel) => {
    setProgress((prev) => ({
      ...prev,
      confidenceMap: { ...prev.confidenceMap, [id]: level },
      completedIds: prev.completedIds.includes(id)
        ? prev.completedIds
        : [...prev.completedIds, id],
      ...touchStreak(prev),
    }));
  };

  const resetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
  };

  return {
    progress,
    hydrated,
    toggleCompleted,
    toggleBookmark,
    setConfidence,
    resetProgress,
  };
}
