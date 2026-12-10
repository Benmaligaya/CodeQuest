'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CourseWithExercises, Exercise, WebStarterFiles } from '@/lib/content/schema';
import { useProgress } from '@/context/ProgressContext';
import {
  calculateEffectiveXp,
  getExerciseKey,
  isExerciseUnlocked,
} from '@/lib/progress/gamification';
import { pyodideClient } from '@/lib/runners/pyodideClient';
import { RuntimeStatus } from '@/lib/runners/types';
import { WebConsoleMessage } from '@/lib/runners/webRunner';
import { CheckOutcome, evaluateChecks } from '@/lib/grader/evaluate';
import {
  playErrorBuzz,
  playLevelUpFanfare,
  playRunClick,
  playSuccessChime,
} from '@/lib/audio/chiptune';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { HelpIcon, LockIcon, PlayIcon, XpZapIcon } from '@/components/ui/Icons';
import { LevelUpModal } from '@/components/modals/LevelUpModal';
import { LessonPane } from './LessonPane';
import { HintPopover } from './HintPopover';
import { CodeEditor, CodeEditorHandle } from './CodeEditor';
import { TerminalConsole } from './TerminalConsole';
import { WebPreviewFrame } from './WebPreviewFrame';
import { MobileSymbolBar } from './MobileSymbolBar';

interface LessonWorkspaceProps {
  course: CourseWithExercises;
  exercise: Exercise;
  nextExercise: Exercise | null;
}

type WebTab = 'html' | 'css' | 'js';

const EMPTY_WEB_FILES: WebStarterFiles = { html: '', css: '', js: '' };

export function LessonWorkspace({
  course,
  exercise,
  nextExercise,
}: LessonWorkspaceProps) {
  const {
    progress,
    hydrated,
    completeExercise,
    revealNextHint,
    saveDraftCode,
    saveDraftWebFiles,
  } = useProgress();

  const exerciseKey = getExerciseKey(course.id, exercise.id);
  const isPython = course.language === 'python';
  const soundEnabled = progress.settings.soundEnabled;

  // Code state
  const [pythonCode, setPythonCode] = useState(exercise.starterCode ?? '');
  const [webFiles, setWebFiles] = useState<WebStarterFiles>(
    exercise.starterFiles ?? EMPTY_WEB_FILES
  );
  const [activeWebTab, setActiveWebTab] = useState<WebTab>('html');
  const [draftLoaded, setDraftLoaded] = useState(false);

  // Runner & output state
  const [runtimeStatus, setRuntimeStatus] = useState<RuntimeStatus>('idle');
  const [isExecuting, setIsExecuting] = useState(false);
  const [stdout, setStdout] = useState('');
  const [stderr, setStderr] = useState('');
  const [stdinText, setStdinText] = useState('');
  const [showStdin, setShowStdin] = useState(Boolean(exercise.testInputs?.length));

  // Web preview state
  const [webRunId, setWebRunId] = useState(() => `init_${exercise.id}`);
  const [renderedWebFiles, setRenderedWebFiles] = useState<WebStarterFiles>(
    exercise.starterFiles ?? EMPTY_WEB_FILES
  );
  const webLogsRef = useRef<{ runId: string; stdout: string[]; stderr: string[] }>({
    runId: '',
    stdout: [],
    stderr: [],
  });
  const pendingWebCheckRef = useRef<{
    runId: string;
    files: WebStarterFiles;
  } | null>(null);

  // Grader & modal state
  const [checkOutcomes, setCheckOutcomes] = useState<CheckOutcome[] | null>(null);
  const [activeHintIndex, setActiveHintIndex] = useState<number | null>(null);
  const [gradeBanner, setGradeBanner] = useState<{
    passed: boolean;
    message: string;
  } | null>(null);
  const [modalState, setModalState] = useState<{
    open: boolean;
    xpAwarded: number;
    alreadyCompleted: boolean;
    leveledUp: boolean;
    newLevel: number;
    newlyUnlockedBadges: string[];
  } | null>(null);

  // Split pane width percentage + mobile tabs
  const [leftPercent, setLeftPercent] = useState(42);
  const draggingRef = useRef(false);
  const editorRef = useRef<CodeEditorHandle | null>(null);
  const [mobileTab, setMobileTab] = useState<'lesson' | 'code' | 'output'>('lesson');
  const [outputBadge, setOutputBadge] = useState<'ok' | 'err' | null>(null);

  // Load saved draft once hydrated
  useEffect(() => {
    if (!hydrated || draftLoaded) return;
    if (isPython) {
      const saved = progress.savedCode[exerciseKey];
      setPythonCode(saved !== undefined ? saved : (exercise.starterCode ?? ''));
    } else {
      const saved = progress.savedWebFiles[exerciseKey];
      const initial = saved ?? exercise.starterFiles ?? EMPTY_WEB_FILES;
      setWebFiles(initial);
      setRenderedWebFiles(initial);
    }
    setDraftLoaded(true);
  }, [hydrated, draftLoaded, isPython, progress.savedCode, progress.savedWebFiles, exerciseKey, exercise.starterCode, exercise.starterFiles]);

  // Debounced draft auto-save
  useEffect(() => {
    if (!hydrated || !draftLoaded) return;
    const timer = setTimeout(() => {
      if (isPython) {
        saveDraftCode(course.id, exercise.id, pythonCode);
      } else {
        saveDraftWebFiles(course.id, exercise.id, webFiles);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [hydrated, draftLoaded, isPython, pythonCode, webFiles, course.id, exercise.id, saveDraftCode, saveDraftWebFiles]);

  // Subscribe & preload Pyodide for Python courses
  useEffect(() => {
    if (!isPython) return;
    const unsub = pyodideClient.subscribe((status) => {
      setRuntimeStatus(status);
    });
    pyodideClient.preload();
    return unsub;
  }, [isPython]);

  // Split drag listeners
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!draggingRef.current) return;
      const pct = (e.clientX / window.innerWidth) * 100;
      setLeftPercent(Math.min(68, Math.max(26, pct)));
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

  const unlocked = hydrated
    ? isExerciseUnlocked(exercise, progress.completedExercises)
    : exercise.prerequisites.length === 0;
  const completedEntry = hydrated ? progress.completedExercises[exerciseKey] : undefined;
  const revealedHintsCount = hydrated ? (progress.revealedHints[exerciseKey] ?? 0) : 0;
  const effectiveXp = calculateEffectiveXp(exercise.xp, revealedHintsCount);
  const firstFailure = checkOutcomes?.find((c) => !c.passed) ?? null;

  const finalizeGrade = useCallback(
    (
      out: string,
      err: string,
      assertionResults: { id: string; passed: boolean; message?: string }[],
      timedOut?: boolean,
      filesSnapshot?: WebStarterFiles
    ) => {
      const grade = evaluateChecks({
        checks: exercise.checks,
        stdout: out,
        stderr: err,
        timedOut,
        assertionResults,
        code: isPython ? pythonCode : undefined,
        webFiles: isPython ? undefined : (filesSnapshot ?? webFiles),
      });

      setCheckOutcomes(grade.checks);

      if (grade.passed) {
        const res = completeExercise(exercise);
        if (res.leveledUp) {
          playLevelUpFanfare(soundEnabled);
        } else {
          playSuccessChime(soundEnabled);
        }
        setGradeBanner({
          passed: true,
          message: res.alreadyCompleted
            ? 'All checks passed! (Mission already cleared)'
            : `All checks passed! +${res.xpAwarded} XP`,
        });
        setModalState({
          open: true,
          xpAwarded: res.xpAwarded,
          alreadyCompleted: res.alreadyCompleted,
          leveledUp: res.leveledUp,
          newLevel: res.newLevel,
          newlyUnlockedBadges: res.newlyUnlockedBadges,
        });
      } else {
        playErrorBuzz(soundEnabled);
        const failedCount = grade.checks.filter((c) => !c.passed).length;
        setGradeBanner({
          passed: false,
          message: `${failedCount} check${failedCount > 1 ? 's' : ''} need attention — see the note below Instructions.`,
        });
        setOutputBadge('err');
        setMobileTab('output');
      }
    },
    [exercise, isPython, pythonCode, webFiles, completeExercise, soundEnabled]
  );

  const handleRun = useCallback(async () => {
    playRunClick(soundEnabled);
    setGradeBanner(null);

    if (isPython) {
      setIsExecuting(true);
      const stdinLines = stdinText.length > 0 ? stdinText.split(/\r?\n/) : [];
      const result = await pyodideClient.runPython({
        code: pythonCode,
        stdinLines,
      });
      setStdout(result.stdout);
      setStderr(result.stderr);
      setIsExecuting(false);
      setOutputBadge(result.stderr ? 'err' : 'ok');
      setMobileTab('output');
      return;
    }

    const nextRunId = `run_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    webLogsRef.current = { runId: nextRunId, stdout: [], stderr: [] };
    pendingWebCheckRef.current = null;
    setStdout('');
    setStderr('');
    setRenderedWebFiles(webFiles);
    setWebRunId(nextRunId);
    setOutputBadge('ok');
    setMobileTab('output');
  }, [soundEnabled, isPython, stdinText, pythonCode, webFiles]);

  const handleCheck = useCallback(async () => {
    playRunClick(soundEnabled);
    setGradeBanner(null);

    if (isPython) {
      setIsExecuting(true);
      const assertions = exercise.checks
        .filter((c): c is Extract<typeof c, { type: 'python_assert' }> => c.type === 'python_assert')
        .map((c) => ({ id: c.id, assertion: c.assertion }));
      const stdinLines = exercise.testInputs ?? (stdinText.length > 0 ? stdinText.split(/\r?\n/) : []);

      const result = await pyodideClient.runPython({
        code: pythonCode,
        stdinLines,
        assertions,
      });
      setStdout(result.stdout);
      setStderr(result.stderr);
      setIsExecuting(false);
      finalizeGrade(result.stdout, result.stderr, result.assertionResults, result.timedOut);
      return;
    }

    setIsExecuting(true);
    const nextRunId = `chk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    webLogsRef.current = { runId: nextRunId, stdout: [], stderr: [] };
    pendingWebCheckRef.current = { runId: nextRunId, files: { ...webFiles } };
    setStdout('');
    setStderr('');
    setRenderedWebFiles({ ...webFiles });
    setWebRunId(nextRunId);
  }, [soundEnabled, isPython, exercise, stdinText, pythonCode, webFiles, finalizeGrade]);

  const handleWebConsoleMessage = useCallback((msg: WebConsoleMessage) => {
    if (webLogsRef.current.runId !== msg.runId) return;
    if (msg.level === 'error') {
      webLogsRef.current.stderr.push(msg.text);
      setStderr(webLogsRef.current.stderr.join('\n'));
    } else {
      webLogsRef.current.stdout.push(msg.text);
      setStdout(webLogsRef.current.stdout.join('\n'));
    }
  }, []);

  const handleWebFrameLoaded = useCallback(
    (loadedRunId: string) => {
      const pending = pendingWebCheckRef.current;
      if (!pending || pending.runId !== loadedRunId) return;
      pendingWebCheckRef.current = null;
      setTimeout(() => {
        const out = webLogsRef.current.stdout.join('\n');
        const err = webLogsRef.current.stderr.join('\n');
        setIsExecuting(false);
        finalizeGrade(out, err, [], false, pending.files);
      }, 150);
    },
    [finalizeGrade]
  );

  const handleResetCode = () => {
    setCheckOutcomes(null);
    setGradeBanner(null);
    setStdout('');
    setStderr('');
    if (isPython) {
      const starter = exercise.starterCode ?? '';
      setPythonCode(starter);
      saveDraftCode(course.id, exercise.id, starter);
    } else {
      const starter = exercise.starterFiles ?? EMPTY_WEB_FILES;
      setWebFiles(starter);
      setRenderedWebFiles(starter);
      saveDraftWebFiles(course.id, exercise.id, starter);
    }
  };

  if (hydrated && !unlocked) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Card elevated className="p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#343d50] bg-[#0c0e12]">
            <LockIcon className="w-6 h-6 text-slate-400" />
          </div>
          <h1 className="display-font text-lg font-bold text-slate-100 mb-2">MISSION LOCKED</h1>
          <p className="text-sm text-slate-300 mb-6">
            Clear the prerequisite mission(s) on the track roadmap before opening{' '}
            <strong>{exercise.title}</strong>.
          </p>
          <Link
            href={`/courses/${course.id}`}
            className="bw-btn mono-font text-xs font-semibold px-4 py-2.5 bg-emerald-500 text-slate-950 border-emerald-400 inline-block"
          >
            ← RETURN TO ROADMAP
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col h-[calc(100dvh-56px)] min-h-[540px]">
      {/* Workspace Subheader */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252b38] bg-[#14171f] px-3 sm:px-4 py-2">
        <div className="flex items-center gap-2 text-xs min-w-0">
          <Link
            href={`/courses/${course.id}`}
            className="mono-font text-xs font-semibold text-emerald-400 hover:underline shrink-0"
          >
            ← ROADMAP
          </Link>
          <span className="text-slate-600">/</span>
          <span className="mono-font text-slate-400 hidden sm:inline">{course.title}</span>
          <span className="text-slate-600 hidden sm:inline">/</span>
          <span className="mono-font text-xs font-semibold text-slate-100 truncate">
            {String(exercise.order).padStart(2, '0')}. {exercise.title}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {gradeBanner && (
            <span
              className={`hidden md:inline-block mono-font text-xs px-2.5 py-0.5 rounded-md border ${
                gradeBanner.passed
                  ? 'border-emerald-500/45 bg-emerald-950/50 text-emerald-200'
                  : 'border-rose-500/45 bg-rose-950/50 text-rose-200'
              }`}
            >
              {gradeBanner.message}
            </span>
          )}
          <span className="mono-font text-xs font-semibold text-amber-300 flex items-center gap-1">
            <XpZapIcon className="w-3.5 h-3.5 text-amber-400" />
            {completedEntry
              ? `${completedEntry.xpEarned} XP`
              : `${effectiveXp} XP`}
          </span>
        </div>
      </div>

      {/* Mobile 3-Tab Switcher (< lg) */}
      <div className="lg:hidden grid grid-cols-3 border-b border-[#252b38] bg-[#0f1218]">
        {(
          [
            { id: 'lesson', label: 'Lesson' },
            { id: 'code', label: 'Code' },
            { id: 'output', label: 'Output' },
          ] as const
        ).map((tab) => {
          const active = mobileTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMobileTab(tab.id);
                if (tab.id === 'output') setOutputBadge(null);
              }}
              className={`py-2.5 mono-font text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-emerald-400 text-emerald-300 bg-[#14171f]'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              {tab.id === 'output' && outputBadge && !active && (
                <span
                  className={`h-2 w-2 rounded-full ${
                    outputBadge === 'err' ? 'bg-rose-400' : 'bg-emerald-400'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Split Workspace */}
      <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        {/* Left Pane: Minimalist Progressive Explanation + Instructions */}
        <div
          className={`${
            mobileTab === 'lesson' ? 'flex-1 flex flex-col' : 'hidden'
          } lg:block lg:flex-none lg:h-full w-full lg:w-[var(--left-w)] overflow-hidden lg:border-b-0 border-[#252b38] shrink-0`}
          style={{ ['--left-w' as string]: `${leftPercent}%` }}
        >
          <LessonPane
            exercise={exercise}
            alreadyCompleted={Boolean(completedEntry)}
            firstFailure={firstFailure}
            onStartCoding={() => setMobileTab('code')}
          />
        </div>

        {/* Desktop Drag Handle */}
        <div
          role="separator"
          aria-orientation="vertical"
          onMouseDown={() => {
            draggingRef.current = true;
          }}
          className="hidden lg:flex w-1.5 cursor-col-resize items-center justify-center bg-[#1b202b] hover:bg-emerald-500/70 transition-colors shrink-0"
          title="Drag to resize panes"
        >
          <div className="h-8 w-0.5 bg-[#343d50]" />
        </div>

        {/* Right Pane: Editor + Hint/Run/Check Bar + Terminal / Preview */}
        <div
          className={`${
            mobileTab === 'lesson' ? 'hidden' : 'flex'
          } lg:flex flex-1 flex-col overflow-hidden min-w-0`}
        >
          {/* Code Section (Top File Bar + CodeEditor + Symbol Bar + Action Bar) */}
          <div
            className={`${
              mobileTab === 'code' ? 'flex flex-1 flex-col overflow-hidden' : 'hidden'
            } lg:flex lg:flex-1 lg:flex-col lg:overflow-hidden`}
          >
            {/* Top File Tab Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252b38] bg-[#14171f] px-3 py-1.5">
              {isPython ? (
                <div className="flex items-center gap-2.5">
                  <span className="mono-font text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#090b0f] border border-emerald-500/40 text-emerald-300">
                    main.py
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowStdin((s) => !s)}
                    className="mono-font text-[11px] text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showStdin ? 'Hide Stdin' : '+ Stdin'}
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: 'html', label: 'index.html' },
                      { id: 'css', label: 'styles.css' },
                      { id: 'js', label: 'script.js' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveWebTab(tab.id)}
                      className={`mono-font text-[11px] px-2.5 py-1 rounded-md border cursor-pointer ${
                        activeWebTab === tab.id
                          ? 'bg-[#090b0f] border-amber-400/50 text-amber-300 font-semibold'
                          : 'bg-[#1b202b] border-[#252b38] text-slate-400 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={handleResetCode}
                className="mono-font text-[11px] text-slate-400 hover:text-rose-400 cursor-pointer px-2 py-1"
              >
                Reset
              </button>
            </div>

            {/* Code Editor */}
            <div className="flex-1 min-h-[180px] overflow-hidden">
              {isPython ? (
                <CodeEditor
                  ref={editorRef}
                  value={pythonCode}
                  language="python"
                  onChange={setPythonCode}
                  onRunShortcut={handleRun}
                  onCheckShortcut={handleCheck}
                />
              ) : (
                <CodeEditor
                  ref={editorRef}
                  value={webFiles[activeWebTab]}
                  language={activeWebTab}
                  onChange={(val) =>
                    setWebFiles((prev) => ({
                      ...prev,
                      [activeWebTab]: val,
                    }))
                  }
                  onRunShortcut={handleRun}
                  onCheckShortcut={handleCheck}
                />
              )}
            </div>

            {/* Mobile 1-Tap Coding Symbol Bar */}
            <MobileSymbolBar
              mode={isPython ? 'python' : 'web'}
              onInsert={(text, back) => editorRef.current?.insertSnippet(text, back)}
            />

            {/* Editor Action Bar: Hints + Run + Check */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#252b38] bg-[#14171f] px-3 py-2 safe-bottom">
              <div className="flex flex-wrap items-center gap-1.5">
                {exercise.hints.map((_, idx) => {
                  const unlockedHint = Boolean(completedEntry) || idx < revealedHintsCount;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveHintIndex(idx)}
                      className={`bw-btn mono-font text-[11px] px-2.5 py-1.5 border inline-flex items-center gap-1.5 cursor-pointer ${
                        unlockedHint
                          ? 'bg-amber-950/35 border-amber-400/45 text-amber-200'
                          : 'bg-[#1b202b] border-[#252b38] text-slate-300 hover:border-slate-500'
                      }`}
                      title={`Open Hint ${idx + 1}`}
                    >
                      <HelpIcon className="w-3.5 h-3.5 text-amber-400" />
                      <span>Hint {idx + 1}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <Button
                  variant="teal"
                  size="sm"
                  onClick={handleRun}
                  disabled={isExecuting}
                >
                  <PlayIcon className="w-3.5 h-3.5" />
                  Run
                </Button>
                <Button
                  variant="emerald"
                  size="sm"
                  onClick={handleCheck}
                  disabled={isExecuting}
                >
                  {isExecuting ? 'Checking…' : 'Check'}
                </Button>
              </div>
            </div>
          </div>

          {/* Bottom Console / Web Preview */}
          <div
            className={`${
              mobileTab === 'output' ? 'flex-1 flex flex-col' : 'hidden'
            } lg:block ${
              isPython
                ? 'lg:h-56 lg:shrink-0'
                : 'lg:h-64 lg:shrink-0 lg:grid lg:grid-cols-2 lg:border-t lg:border-[#252b38]'
            }`}
          >
            {!isPython && (
              <div className="flex-1 lg:h-full overflow-hidden border-b lg:border-b-0 lg:border-r border-[#252b38]">
                <WebPreviewFrame
                  files={renderedWebFiles}
                  runId={webRunId}
                  onConsoleMessage={handleWebConsoleMessage}
                  onFrameLoaded={handleWebFrameLoaded}
                />
              </div>
            )}
            <div className="flex-1 lg:h-full overflow-hidden">
              <TerminalConsole
                stdout={stdout}
                stderr={stderr}
                runtimeStatus={runtimeStatus}
                showRuntimeBadge={isPython}
                onClear={() => {
                  setStdout('');
                  setStderr('');
                }}
                stdinValue={stdinText}
                onStdinChange={setStdinText}
                showStdinBox={isPython && showStdin}
                hasTestInputs={Boolean(exercise.testInputs?.length)}
              />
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
