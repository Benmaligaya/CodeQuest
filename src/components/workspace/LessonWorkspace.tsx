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
import { PixelButton } from '@/components/ui/PixelButton';
import { PixelCard } from '@/components/ui/PixelCard';
import { CoinStarIcon, LockIcon, PlayPixelIcon } from '@/components/ui/PixelIcons';
import { LevelUpModal } from '@/components/modals/LevelUpModal';
import { LessonPane } from './LessonPane';
import { CodeEditor } from './CodeEditor';
import { TerminalConsole } from './TerminalConsole';
import { WebPreviewFrame } from './WebPreviewFrame';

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

  // Split pane width percentage
  const [leftPercent, setLeftPercent] = useState(42);
  const draggingRef = useRef(false);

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
            ? 'All checks passed! (Quest already cleared)'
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
          message: `${failedCount} check${failedCount > 1 ? 's' : ''} need attention — inspect the Quest Checklist on the left.`,
        });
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
      return;
    }

    // Web run
    const nextRunId = `run_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    webLogsRef.current = { runId: nextRunId, stdout: [], stderr: [] };
    pendingWebCheckRef.current = null;
    setStdout('');
    setStderr('');
    setRenderedWebFiles(webFiles);
    setWebRunId(nextRunId);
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

    // Web Check: launch fresh sandboxed iframe run and grade after onLoad + brief postMessage flush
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
        <PixelCard elevated className="p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center border-2 border-[#475569] bg-[#0b1020]">
            <LockIcon className="w-6 h-6" />
          </div>
          <h1 className="pixel-font text-sm text-[#facc15] mb-3">QUEST LOCKED</h1>
          <p className="text-sm text-[#cbd5f5] mb-6">
            You must clear the prerequisite quest(s) on the Skill Tree before entering{' '}
            <strong>{exercise.title}</strong>.
          </p>
          <Link
            href={`/courses/${course.id}`}
            className="pixel-btn pixel-font text-[10px] px-4 py-2.5 bg-[#38bdf8] text-[#082f49] border-[#bae6fd]"
          >
            ← RETURN TO SKILL TREE
          </Link>
        </PixelCard>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col h-[calc(100vh-62px)] min-h-[580px]">
      {/* Workspace Subheader */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#2e3f6e] bg-[#131b31] px-4 py-2">
        <div className="flex items-center gap-2 text-xs">
          <Link
            href={`/courses/${course.id}`}
            className="pixel-font text-[9px] text-[#38bdf8] hover:underline"
          >
            ← MAP
          </Link>
          <span className="text-[#4962a6]">/</span>
          <span className="mono-font text-[#9fb0d9] hidden sm:inline">{course.title}</span>
          <span className="text-[#4962a6] hidden sm:inline">/</span>
          <span className="pixel-font text-[10px] text-[#eef2ff]">
            {String(exercise.order).padStart(2, '0')}. {exercise.title}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {gradeBanner && (
            <span
              className={`mono-font text-xs px-2.5 py-0.5 border ${
                gradeBanner.passed
                  ? 'border-[#34d399] bg-[#052e16]/70 text-[#a7f3d0]'
                  : 'border-[#fb7185] bg-[#4c0519]/70 text-[#fecdd3]'
              }`}
            >
              {gradeBanner.message}
            </span>
          )}
          <span className="pixel-font text-[10px] text-[#facc15] flex items-center gap-1">
            <CoinStarIcon className="w-3.5 h-3.5" />
            {completedEntry
              ? `${completedEntry.xpEarned} XP CLEARED`
              : `${effectiveXp} XP`}
          </span>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        {/* Left Pane: Instructions + Checklist + Hints */}
        <div
          className="h-[44vh] lg:h-full w-full lg:w-[var(--left-w)] overflow-hidden border-b-2 lg:border-b-0 border-[#2e3f6e] shrink-0"
          style={{ ['--left-w' as string]: `${leftPercent}%` }}
        >
          <LessonPane
            exercise={exercise}
            checkOutcomes={checkOutcomes}
            revealedHintsCount={revealedHintsCount}
            alreadyCompleted={Boolean(completedEntry)}
            onRevealNextHint={() =>
              revealNextHint(course.id, exercise.id, exercise.hints.length)
            }
          />
        </div>

        {/* Desktop Drag Handle */}
        <div
          role="separator"
          aria-orientation="vertical"
          onMouseDown={() => {
            draggingRef.current = true;
          }}
          className="hidden lg:flex w-1.5 cursor-col-resize items-center justify-center bg-[#1b2644] hover:bg-[#38bdf8] transition-colors shrink-0"
          title="Drag to resize panes"
        >
          <div className="h-8 w-0.5 bg-[#4962a6]" />
        </div>

        {/* Right Pane: Editor + Terminal / Preview */}
        <div className="flex flex-1 flex-col overflow-hidden min-w-0">
          {/* Editor Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#2e3f6e] bg-[#0d1428] px-3 py-1.5">
            {isPython ? (
              <div className="flex items-center gap-2">
                <span className="pixel-font text-[9px] px-2.5 py-1 bg-[#090e1c] border border-[#38bdf8] text-[#38bdf8]">
                  quest.py
                </span>
                <button
                  type="button"
                  onClick={() => setShowStdin((s) => !s)}
                  className="mono-font text-[11px] text-[#9fb0d9] hover:text-white cursor-pointer"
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
                    className={`pixel-font text-[9px] px-2.5 py-1 border cursor-pointer ${
                      activeWebTab === tab.id
                        ? 'bg-[#090e1c] border-[#38bdf8] text-[#38bdf8]'
                        : 'bg-[#131b31] border-[#2e3f6e] text-[#9fb0d9] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetCode}
                className="mono-font text-[11px] text-[#9fb0d9] hover:text-[#fb7185] cursor-pointer px-2 py-1"
              >
                Reset Code
              </button>
              <PixelButton
                variant="cyan"
                size="sm"
                onClick={handleRun}
                disabled={isExecuting}
              >
                <PlayPixelIcon className="w-3 h-3" />
                Run
              </PixelButton>
              <PixelButton
                variant="emerald"
                size="sm"
                onClick={handleCheck}
                disabled={isExecuting}
              >
                {isExecuting ? 'Checking…' : 'Check'}
              </PixelButton>
            </div>
          </div>

          {/* Code Editor */}
          <div className="flex-1 min-h-[180px] overflow-hidden">
            {isPython ? (
              <CodeEditor
                value={pythonCode}
                language="python"
                onChange={setPythonCode}
                onRunShortcut={handleRun}
                onCheckShortcut={handleCheck}
              />
            ) : (
              <CodeEditor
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

          {/* Bottom Console / Web Preview */}
          <div className={isPython ? 'h-48 sm:h-56 shrink-0' : 'h-64 shrink-0 grid grid-cols-1 md:grid-cols-2 border-t-2 border-[#2e3f6e]'}>
            {!isPython && (
              <div className="h-full overflow-hidden border-b-2 md:border-b-0 md:border-r-2 border-[#2e3f6e]">
                <WebPreviewFrame
                  files={renderedWebFiles}
                  runId={webRunId}
                  onConsoleMessage={handleWebConsoleMessage}
                  onFrameLoaded={handleWebFrameLoaded}
                />
              </div>
            )}
            <div className="h-full overflow-hidden">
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
