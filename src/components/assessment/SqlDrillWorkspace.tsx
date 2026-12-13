'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  AssessmentPayload,
  CourseWithExercises,
  Exercise,
} from '@/lib/content/schema';
import { useProgress } from '@/context/ProgressContext';
import { calculateEffectiveXp, getExerciseKey } from '@/lib/progress/gamification';
import { pyodideClient } from '@/lib/runners/pyodideClient';
import { RuntimeStatus, SqlRunResult } from '@/lib/runners/types';
import { gradeSqlResult } from '@/lib/grader/assessmentGrader';
import {
  playErrorBuzz,
  playLevelUpFanfare,
  playRunClick,
  playSuccessChime,
} from '@/lib/audio/chiptune';
import { Button } from '@/components/ui/Button';
import { HelpIcon, PlayIcon, XpZapIcon } from '@/components/ui/Icons';
import { LevelUpModal } from '@/components/modals/LevelUpModal';
import { CodeEditor } from '@/components/workspace/CodeEditor';
import { HintPopover } from '@/components/workspace/HintPopover';

type SqlPayload = Extract<AssessmentPayload, { kind: 'sql' }>;

interface SqlDrillWorkspaceProps {
  course: CourseWithExercises;
  exercise: Exercise;
  payload: SqlPayload;
  nextExercise: Exercise | null;
}

export function SqlDrillWorkspace({
  course,
  exercise,
  payload,
  nextExercise,
}: SqlDrillWorkspaceProps) {
  const {
    progress,
    hydrated,
    completeExercise,
    revealNextHint,
    saveDraftCode,
  } = useProgress();

  const exerciseKey = getExerciseKey(course.id, exercise.id);
  const completedEntry = hydrated ? progress.completedExercises[exerciseKey] : undefined;
  const revealedHintsCount = hydrated ? (progress.revealedHints[exerciseKey] ?? 0) : 0;
  const effectiveXp = calculateEffectiveXp(exercise.xp, revealedHintsCount);
  const soundEnabled = progress.settings.soundEnabled;

  const [query, setQuery] = useState(payload.starterSql);
  const [loadedDraft, setLoadedDraft] = useState(false);
  const [runtimeStatus, setRuntimeStatus] = useState<RuntimeStatus>('idle');
  const [isExecuting, setIsExecuting] = useState(false);
  const [sqlResult, setSqlResult] = useState<SqlRunResult | null>(null);
  const [gradeMessage, setGradeMessage] = useState<{ passed: boolean; text: string } | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [activeHintIndex, setActiveHintIndex] = useState<number | null>(null);
  const [modalState, setModalState] = useState<{
    open: boolean;
    xpAwarded: number;
    alreadyCompleted: boolean;
    leveledUp: boolean;
    newLevel: number;
    newlyUnlockedBadges: string[];
  } | null>(null);

  const [mobileTab, setMobileTab] = useState<'lesson' | 'code' | 'output'>('lesson');
  const draggingRef = useRef(false);
  const [leftPercent, setLeftPercent] = useState(44);

  useEffect(() => {
    if (!hydrated || loadedDraft) return;
    const saved = progress.savedCode[exerciseKey];
    if (saved !== undefined) setQuery(saved);
    setLoadedDraft(true);
  }, [hydrated, loadedDraft, progress.savedCode, exerciseKey]);

  useEffect(() => {
    if (!hydrated || !loadedDraft) return;
    const timer = setTimeout(() => {
      if (progress.savedCode[exerciseKey] !== query) {
        saveDraftCode(course.id, exercise.id, query);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [hydrated, loadedDraft, query, exerciseKey, progress.savedCode, saveDraftCode, course.id, exercise.id]);

  useEffect(() => {
    const unsub = pyodideClient.subscribe((s) => setRuntimeStatus(s));
    pyodideClient.preload();
    return unsub;
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!draggingRef.current) return;
      const pct = (e.clientX / window.innerWidth) * 100;
      setLeftPercent(Math.min(65, Math.max(28, pct)));
    };
    const onUp = () => {
      draggingRef.current = false;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  const executeSql = async (submitMode: boolean) => {
    playRunClick(soundEnabled);
    setIsExecuting(true);
    setGradeMessage(null);

    const res = await pyodideClient.runSql({
      setupSql: payload.setupSql,
      query,
    });
    setSqlResult(res);
    setIsExecuting(false);

    if (!res.ok) {
      playErrorBuzz(soundEnabled);
      setGradeMessage({ passed: false, text: res.error || 'SQL error' });
      setMobileTab('output');
      return;
    }

    if (!submitMode) {
      playSuccessChime(soundEnabled);
      setMobileTab('output');
      return;
    }

    const graded = gradeSqlResult(
      res.columns,
      res.rows,
      payload.expectedRows,
      payload.expectedColumns,
      payload.orderSensitive
    );
    setGradeMessage({ passed: graded.passed, text: graded.message });

    if (graded.passed) {
      const completion = completeExercise(exercise);
      if (completion.leveledUp) {
        playLevelUpFanfare(soundEnabled);
      } else {
        playSuccessChime(soundEnabled);
      }
      setModalState({
        open: true,
        xpAwarded: completion.xpAwarded,
        alreadyCompleted: completion.alreadyCompleted,
        leveledUp: completion.leveledUp,
        newLevel: completion.newLevel,
        newlyUnlockedBadges: completion.newlyUnlockedBadges,
      });
    } else {
      playErrorBuzz(soundEnabled);
      setMobileTab('output');
    }
  };

  return (
    <div className="flex flex-1 flex-col h-[calc(100dvh-56px)] min-h-[540px]">
      {/* Subheader */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252b38] bg-[#14171f] px-3 sm:px-4 py-2">
        <div className="flex items-center gap-2 text-xs min-w-0">
          <Link
            href={`/courses/${course.id}`}
            className="mono-font text-xs font-semibold text-emerald-400 hover:underline shrink-0"
          >
            ← ROADMAP
          </Link>
          <span className="text-slate-600">/</span>
          <span className="mono-font text-xs font-semibold text-slate-100 truncate">
            {String(exercise.order).padStart(2, '0')}. {exercise.title}
          </span>
          <span className="hidden sm:inline-block mono-font text-[10px] px-2 py-0.5 rounded-full border border-amber-500/40 bg-amber-950/30 text-amber-300">
            SQLite 3
          </span>
        </div>

        <span className="mono-font text-xs font-semibold text-amber-300 flex items-center gap-1">
          <XpZapIcon className="w-3.5 h-3.5 text-amber-400" />
          {completedEntry ? `${completedEntry.xpEarned} XP` : `${effectiveXp} XP`}
        </span>
      </div>

      {/* Mobile Tabs */}
      <div className="lg:hidden grid grid-cols-3 border-b border-[#252b38] bg-[#0f1218]">
        {(
          [
            { id: 'lesson', label: 'Schema' },
            { id: 'code', label: 'SQL' },
            { id: 'output', label: 'Results' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobileTab(tab.id)}
            className={`py-2.5 mono-font text-xs font-semibold border-b-2 cursor-pointer ${
              mobileTab === tab.id
                ? 'border-emerald-400 text-emerald-300 bg-[#14171f]'
                : 'border-transparent text-slate-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Split Workspace */}
      <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        {/* Left Pane: Concept + Schema Tables + Task */}
        <div
          className={`${
            mobileTab === 'lesson' ? 'flex-1 flex flex-col' : 'hidden'
          } lg:block lg:flex-none lg:h-full w-full lg:w-[var(--left-w)] overflow-hidden border-[#252b38] shrink-0`}
          style={{ ['--left-w' as string]: `${leftPercent}%` }}
        >
          <div className="h-full overflow-y-auto bg-[#101319] p-5 sm:p-7 space-y-6">
            <div className="lesson-markdown">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{exercise.content}</ReactMarkdown>
            </div>

            {exercise.instructions && (
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/25 px-4 py-3.5">
                <div className="mono-font text-[10px] font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                  Query Task
                </div>
                <p className="text-sm leading-relaxed text-slate-100">
                  {exercise.instructions}
                </p>
              </div>
            )}

            {/* Schema Preview */}
            <div className="space-y-4">
              <div className="mono-font text-[11px] font-semibold text-slate-400">
                TABLES IN MEMORY
              </div>
              {payload.schemaTables.map((tbl) => (
                <div
                  key={tbl.name}
                  className="rounded-lg border border-[#252b38] bg-[#090b0f] overflow-hidden"
                >
                  <div className="border-b border-[#252b38] bg-[#14171f] px-3 py-1.5 mono-font text-xs font-semibold text-teal-300">
                    {tbl.name}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left mono-font text-xs">
                      <thead>
                        <tr className="border-b border-[#252b38] text-slate-400">
                          {tbl.columns.map((c) => (
                            <th key={c} className="px-3 py-1.5 font-semibold">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {tbl.sampleRows.map((row, rIdx) => (
                          <tr key={rIdx} className="border-b border-[#252b38]/50 text-slate-200">
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="px-3 py-1.5">
                                {cell === null ? 'NULL' : String(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[#252b38] pt-4">
              <button
                type="button"
                onClick={() => setShowSolution((s) => !s)}
                className="mono-font text-xs text-amber-300 hover:underline cursor-pointer"
              >
                {showSolution ? 'Hide Reference SQL' : 'View Reference SQL'}
              </button>
              {showSolution && (
                <pre className="mt-3 rounded-lg border border-[#252b38] bg-[#090b0f] p-3.5 mono-font text-xs text-slate-200 overflow-x-auto">
                  {payload.solutionSql}
                </pre>
              )}
            </div>

            <div className="lg:hidden">
              <Button
                variant="emerald"
                size="md"
                className="w-full"
                onClick={() => setMobileTab('code')}
              >
                Write SQL →
              </Button>
            </div>
          </div>
        </div>

        {/* Drag Handle */}
        <div
          role="separator"
          aria-orientation="vertical"
          onMouseDown={() => {
            draggingRef.current = true;
          }}
          className="hidden lg:flex w-1.5 cursor-col-resize items-center justify-center bg-[#1b202b] hover:bg-emerald-500/70 transition-colors shrink-0"
        >
          <div className="h-8 w-0.5 bg-[#343d50]" />
        </div>

        {/* Right Pane */}
        <div
          className={`${
            mobileTab === 'lesson' ? 'hidden' : 'flex'
          } lg:flex flex-1 flex-col overflow-hidden min-w-0`}
        >
          <div
            className={`${
              mobileTab === 'code' ? 'flex flex-1 flex-col overflow-hidden' : 'hidden'
            } lg:flex lg:flex-1 lg:flex-col lg:overflow-hidden`}
          >
            <div className="flex items-center justify-between border-b border-[#252b38] bg-[#14171f] px-3 py-1.5">
              <span className="mono-font text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#090b0f] border border-amber-400/40 text-amber-300">
                query.sql
              </span>
              <button
                type="button"
                onClick={() => {
                  setQuery(payload.starterSql);
                  saveDraftCode(course.id, exercise.id, payload.starterSql);
                  setSqlResult(null);
                  setGradeMessage(null);
                }}
                className="mono-font text-[11px] text-slate-400 hover:text-rose-400 cursor-pointer"
              >
                Reset
              </button>
            </div>

            <div className="flex-1 min-h-[180px] overflow-hidden">
              <CodeEditor
                value={query}
                language="sql"
                onChange={setQuery}
                onRunShortcut={() => void executeSql(false)}
                onCheckShortcut={() => void executeSql(true)}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#252b38] bg-[#14171f] px-3 py-2 safe-bottom">
              <div className="flex flex-wrap items-center gap-1.5">
                {exercise.hints.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveHintIndex(idx)}
                    className="bw-btn mono-font text-[11px] px-2.5 py-1.5 border bg-[#1b202b] border-[#252b38] text-slate-300 hover:border-slate-500 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <HelpIcon className="w-3.5 h-3.5 text-amber-400" />
                    <span>Hint {idx + 1}</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <Button
                  variant="teal"
                  size="sm"
                  onClick={() => void executeSql(false)}
                  disabled={isExecuting}
                >
                  <PlayIcon className="w-3.5 h-3.5" />
                  Run Query
                </Button>
                <Button
                  variant="emerald"
                  size="sm"
                  onClick={() => void executeSql(true)}
                  disabled={isExecuting}
                >
                  {isExecuting ? 'Running…' : 'Submit'}
                </Button>
              </div>
            </div>
          </div>

          {/* SQL Output Table */}
          <div
            className={`${
              mobileTab === 'output' ? 'flex-1 flex flex-col' : 'hidden'
            } lg:flex lg:flex-col lg:h-60 lg:shrink-0 border-t border-[#252b38] bg-[#090b0f] overflow-hidden`}
          >
            <div className="flex items-center justify-between border-b border-[#252b38] bg-[#14171f] px-3 py-1.5">
              <span className="mono-font text-[11px] font-semibold text-slate-200">
                QUERY OUTPUT
              </span>
              <span className="mono-font text-[10px] text-emerald-300">
                {runtimeStatus === 'loading' ? 'LOADING SQLITE…' : 'SQLITE 3 READY'}
              </span>
            </div>

            <div className="flex-1 overflow-auto p-3 space-y-3 mono-font text-xs">
              {gradeMessage && (
                <div
                  className={`rounded-md border px-3 py-2 ${
                    gradeMessage.passed
                      ? 'border-emerald-500/45 bg-emerald-950/35 text-emerald-200'
                      : 'border-rose-500/45 bg-rose-950/35 text-rose-200'
                  }`}
                >
                  {gradeMessage.text}
                </div>
              )}

              {sqlResult && sqlResult.ok && sqlResult.columns.length > 0 && (
                <div className="overflow-x-auto rounded-md border border-[#252b38]">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#252b38] bg-[#14171f] text-amber-300">
                        {sqlResult.columns.map((col) => (
                          <th key={col} className="px-3 py-1.5 font-semibold">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sqlResult.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-b border-[#252b38]/60 text-slate-200">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-3 py-1.5">
                              {cell === null ? 'NULL' : String(cell)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sqlResult && sqlResult.ok && sqlResult.rows.length === 0 && (
                <span className="text-slate-400">Query returned 0 rows.</span>
              )}

              {!sqlResult && (
                <span className="text-slate-500">
                  &gt; Click &quot;Run Query&quot; to inspect results or &quot;Submit&quot; to grade.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <HintPopover
        openIndex={activeHintIndex}
        hints={exercise.hints}
        revealedCount={revealedHintsCount}
        alreadyCompleted={Boolean(completedEntry)}
        onRevealNext={() =>
          revealNextHint(course.id, exercise.id, exercise.hints.length)
        }
        onClose={() => setActiveHintIndex(null)}
      />

      {modalState && (
        <LevelUpModal
          open={modalState.open}
          questTitle={exercise.title}
          xpAwarded={modalState.xpAwarded}
          alreadyCompleted={modalState.alreadyCompleted}
          leveledUp={modalState.leveledUp}
          newLevel={modalState.newLevel}
          newlyUnlockedBadges={modalState.newlyUnlockedBadges}
          courseId={course.id}
          nextExercise={
            nextExercise ? { id: nextExercise.id, title: nextExercise.title } : null
          }
          onClose={() => setModalState(null)}
        />
      )}
    </div>
  );
}
