'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CourseWithExercises, Exercise, WebStarterFiles } from '@/lib/content/schema';
import {
  applyExerciseCompletion,
  CompletionResult,
  getExerciseKey,
} from '@/lib/progress/gamification';
import {
  AssessmentLanguage,
  createDefaultProgress,
  UserProgress,
} from '@/lib/progress/schema';
import { applyPythonBaseline } from '@/lib/progress/baseline';
import { importProgressJson, loadProgress, saveProgress } from '@/lib/progress/storage';

interface ProgressContextValue {
  courses: CourseWithExercises[];
  progress: UserProgress;
  hydrated: boolean;
  completeExercise: (exercise: Exercise) => CompletionResult;
  revealNextHint: (courseId: string, exerciseId: string, totalHints: number) => void;
  saveDraftCode: (courseId: string, exerciseId: string, code: string) => void;
  saveDraftWebFiles: (courseId: string, exerciseId: string, files: WebStarterFiles) => void;
  setPreferredAssessmentLang: (lang: AssessmentLanguage) => void;
  recordQuizScore: (key: string, score: number, total: number) => void;
  toggleChecklistItem: (scopeKey: string, itemId: string) => void;
  dismissWelcome: (heroName?: string) => void;
  toggleSound: () => void;
  importProgress: (raw: string) => { ok: true } | { ok: false; error: string };
  syncPythonBaseline: () => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({
  courses,
  children,
}: {
  courses: CourseWithExercises[];
  children: React.ReactNode;
}) {
  const [progress, setProgress] = useState<UserProgress>(() => createDefaultProgress());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setProgress(loadProgress());
    setHydrated(true);
  }, []);

  const updateAndPersist = useCallback((updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  const completeExercise = useCallback(
    (exercise: Exercise): CompletionResult => {
      let computed: CompletionResult | null = null;
      setProgress((prev) => {
        computed = applyExerciseCompletion(prev, exercise, courses);
        saveProgress(computed.nextProgress);
        return computed.nextProgress;
      });
      return computed!;
    },
    [courses]
  );

  const revealNextHint = useCallback(
    (courseId: string, exerciseId: string, totalHints: number) => {
      const key = getExerciseKey(courseId, exerciseId);
      updateAndPersist((prev) => {
        const currentCount = prev.revealedHints[key] ?? 0;
        if (currentCount >= totalHints) return prev;
        return {
          ...prev,
          revealedHints: {
            ...prev.revealedHints,
            [key]: currentCount + 1,
          },
        };
      });
    },
    [updateAndPersist]
  );

  const saveDraftCode = useCallback(
    (courseId: string, exerciseId: string, code: string) => {
      const key = getExerciseKey(courseId, exerciseId);
      updateAndPersist((prev) => {
        if (prev.savedCode[key] === code) return prev;
        return {
          ...prev,
          savedCode: {
            ...prev.savedCode,
            [key]: code,
          },
        };
      });
    },
    [updateAndPersist]
  );

  const saveDraftWebFiles = useCallback(
    (courseId: string, exerciseId: string, files: WebStarterFiles) => {
      const key = getExerciseKey(courseId, exerciseId);
      updateAndPersist((prev) => ({
        ...prev,
        savedWebFiles: {
          ...prev.savedWebFiles,
          [key]: files,
        },
      }));
    },
    [updateAndPersist]
  );

  const setPreferredAssessmentLang = useCallback(
    (lang: AssessmentLanguage) => {
      updateAndPersist((prev) => ({
        ...prev,
        preferredAssessmentLang: lang,
      }));
    },
    [updateAndPersist]
  );

  const recordQuizScore = useCallback(
    (key: string, score: number, total: number) => {
      updateAndPersist((prev) => {
        const prevBest = prev.quizScores[key]?.bestScore ?? 0;
        return {
          ...prev,
          quizScores: {
            ...prev.quizScores,
            [key]: {
              bestScore: Math.max(prevBest, score),
              total,
              lastAttemptAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [updateAndPersist]
  );

  const toggleChecklistItem = useCallback(
    (scopeKey: string, itemId: string) => {
      updateAndPersist((prev) => {
        const current = prev.checklistState[scopeKey] ?? [];
        const exists = current.includes(itemId);
        const nextItems = exists
          ? current.filter((id) => id !== itemId)
          : [...current, itemId];
        return {
          ...prev,
          checklistState: {
            ...prev.checklistState,
            [scopeKey]: nextItems,
          },
        };
      });
    },
    [updateAndPersist]
  );

  const dismissWelcome = useCallback(
    (heroName?: string) => {
      const cleaned = (heroName?.trim() || 'Adventurer').slice(0, 24);
      updateAndPersist((prev) => ({
        ...prev,
        hasSeenWelcome: true,
        heroName: cleaned,
      }));
    },
    [updateAndPersist]
  );

  const toggleSound = useCallback(() => {
    updateAndPersist((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        soundEnabled: !prev.settings.soundEnabled,
      },
    }));
  }, [updateAndPersist]);

  const importProgress = useCallback((raw: string) => {
    const res = importProgressJson(raw);
    if (!res.ok) return { ok: false as const, error: res.error };
    setProgress(res.data);
    saveProgress(res.data);
    return { ok: true as const };
  }, []);

  const syncPythonBaseline = useCallback(() => {
    updateAndPersist((prev) => applyPythonBaseline(prev));
  }, [updateAndPersist]);

  const resetProgress = useCallback(() => {
    const fresh: UserProgress = {
      ...createDefaultProgress(),
      syncedPythonBaseline: true,
    };
    setProgress(fresh);
    saveProgress(fresh);
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        courses,
        progress,
        hydrated,
        completeExercise,
        revealNextHint,
        saveDraftCode,
        saveDraftWebFiles,
        setPreferredAssessmentLang,
        recordQuizScore,
        toggleChecklistItem,
        dismissWelcome,
        toggleSound,
        importProgress,
        syncPythonBaseline,
        resetProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return ctx;
}
