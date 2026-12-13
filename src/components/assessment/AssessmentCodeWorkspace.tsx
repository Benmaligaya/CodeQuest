'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  AssessmentPayload,
  CourseWithExercises,
  Exercise,
} from '@/lib/content/schema';
import { useProgress } from '@/context/ProgressContext';
import { AssessmentLanguage } from '@/lib/progress/schema';
import {
  calculateEffectiveXp,
  getExerciseKey,
} from '@/lib/progress/gamification';
import { pyodideClient } from '@/lib/runners/pyodideClient';
import { jsWorkerClient } from '@/lib/runners/jsClient';
import { RuntimeStatus, TestCaseResult } from '@/lib/runners/types';
import { gradeJavaStatic } from '@/lib/grader/assessmentGrader';
import {
  playErrorBuzz,
  playLevelUpFanfare,
  playRunClick,
  playSuccessChime,
} from '@/lib/audio/chiptune';
import { Button } from '@/components/ui/Button';
import { CheckIcon, HelpIcon, PlayIcon, XpZapIcon } from '@/components/ui/Icons';
import { LevelUpModal } from '@/components/modals/LevelUpModal';
import { CodeEditor, CodeEditorHandle } from '@/components/workspace/CodeEditor';
import { HintPopover } from '@/components/workspace/HintPopover';
import { MobileSymbolBar } from '@/components/workspace/MobileSymbolBar';

type AssessmentCodePayload = Extract<AssessmentPayload, { kind: 'assessment_code' }>;

interface AssessmentCodeWorkspaceProps {
  course: CourseWithExercises;
  exercise: Exercise;
  payload: AssessmentCodePayload;
  nextExercise: Exercise | null;
}

const LANG_OPTIONS: { id: AssessmentLanguage; label: string; file: string }[] = [
  { id: 'python', label: 'Python 3', file: 'solution.py' },
  { id: 'java', label: 'Java', file: 'Solution.java' },
  { id: 'javascript', label: 'JavaScript', file: 'solution.js' },
];

export function AssessmentCodeWorkspace({
  course,
  exercise,
  payload,
  nextExercise,
}: AssessmentCodeWorkspaceProps) {
  const {
    progress,
    hydrated,
    completeExercise,
    revealNextHint,
    saveDraftCode,
    setPreferredAssessmentLang,
  } = useProgress();

  const exerciseKey = getExerciseKey(course.id, exercise.id);
  const completedEntry = hydrated ? progress.completedExercises[exerciseKey] : undefined;
  const revealedHintsCount = hydrated ? (progress.revealedHints[exerciseKey] ?? 0) : 0;
  const effectiveXp = calculateEffectiveXp(exercise.xp, revealedHintsCount);
  const soundEnabled = progress.settings.soundEnabled;

  const lang: AssessmentLanguage = hydrated ? progress.preferredAssessmentLang : 'python';
  const draftKey = `${exercise.id}__${lang}`;
  const fullDraftKey = `${course.id}/${draftKey}`;

  const [codeByLang, setCodeByLang] = useState<Record<AssessmentLanguage, string>>({
    python: payload.starters.python,
    java: payload.starters.java,
    javascript: payload.starters.javascript,
  });
  const [loadedDrafts, setLoadedDrafts] = useState(false);

  // Progressive lesson step reveal
  const steps = exercise.steps.length > 0 ? exercise.steps : [exercise.content];
  const [visibleSteps, setVisibleSteps] = useState(() =>
    completedEntry ? steps.length : 1
  );
  const [showSolution, setShowSolution] = useState(false);

  // Runner & test results
  const [runtimeStatus, setRuntimeStatus] = useState<RuntimeStatus>('idle');
  const [isExecuting, setIsExecuting] = useState(false);
  const [stdout, setStdout] = useState('');
  const [stderr, setStderr] = useState('');
  const [testResults, setTestResults] = useState<TestCaseResult[] | null>(null);
  const [javaBanner, setJavaBanner] = useState<{ passed: boolean; message: string } | null>(null);
  const [activeHintIndex, setActiveHintIndex] = useState<number | null>(null);
  const [modalState, setModalState] = useState<{
    open: boolean;
    xpAwarded: number;
    alreadyCompleted: boolean;
    leveledUp: boolean;
    newLevel: number;
    newlyUnlockedBadges: string[];
  } | null>(null);

  // Mobile tabs & split pane
  const [leftPercent, setLeftPercent] = useState(44);
  const draggingRef = useRef(false);
  const editorRef = useRef<CodeEditorHandle | null>(null);
  const [mobileTab, setMobileTab] = useState<'lesson' | 'code' | 'output'>('lesson');
  const [outputBadge, setOutputBadge] = useState<'ok' | 'err' | null>(null);

  useEffect(() => {
    setVisibleSteps(completedEntry ? steps.length : 1);
  }, [exercise.id, completedEntry, steps.length]);

  useEffect(() => {
    if (!hydrated || loadedDrafts) return;
    setCodeByLang({
      python: progress.savedCode[`${course.id}/${exercise.id}__python`] ?? payload.starters.python,
      java: progress.savedCode[`${course.id}/${exercise.id}__java`] ?? payload.starters.java,
      javascript:
        progress.savedCode[`${course.id}/${exercise.id}__javascript`] ??
        payload.starters.javascript,
    });
    setLoadedDrafts(true);
  }, [hydrated, loadedDrafts, progress.savedCode, course.id, exercise.id, payload.starters]);

  // Debounced auto-save for current language draft
  useEffect(() => {
    if (!hydrated || !loadedDrafts) return;
    const currentCode = codeByLang[lang];
    const timer = setTimeout(() => {
      if (progress.savedCode[fullDraftKey] !== currentCode) {
        saveDraftCode(course.id, draftKey, currentCode);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [hydrated, loadedDrafts, codeByLang, lang, fullDraftKey, progress.savedCode, saveDraftCode, course.id, draftKey]);

  useEffect(() => {
    if (lang !== 'python') return;
    const unsub = pyodideClient.subscribe((status) => setRuntimeStatus(status));
    pyodideClient.preload();
    return unsub;
  }, [lang]);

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

  const currentCode = codeByLang[lang];

  const runCases = useCallback(
    async (includeHidden: boolean) => {
      playRunClick(soundEnabled);
      setJavaBanner(null);
      setStderr('');
      setStdout('');

      if (lang === 'java') {
        const res = gradeJavaStatic(currentCode, payload.javaRequiredPatterns);
        setJavaBanner(res);
        setTestResults(null);
        if (res.passed) {
          playSuccessChime(soundEnabled);
          setOutputBadge('ok');
          if (includeHidden) {
            const completion = completeExercise(exercise);
            setModalState({
              open: true,
              xpAwarded: completion.xpAwarded,
              alreadyCompleted: completion.alreadyCompleted,
              leveledUp: completion.leveledUp,
              newLevel: completion.newLevel,
              newlyUnlockedBadges: completion.newlyUnlockedBadges,
            });
          } else {
            setMobileTab('output');
          }
        } else {
          playErrorBuzz(soundEnabled);
          setOutputBadge('err');
          setMobileTab('output');
        }
        return;
      }

      const selectedCases = includeHidden
        ? payload.testCases
        : payload.testCases.filter((tc) => !tc.hidden);
      const casesToRun = selectedCases.length > 0 ? selectedCases : payload.testCases.slice(0, 1);

      setIsExecuting(true);
      const result =
        lang === 'python'
          ? await pyodideClient.runPythonTests({
              code: currentCode,
              testCases: casesToRun,
            })
          : await jsWorkerClient.runTests({
              code: currentCode,
              testCases: casesToRun,
            });

      setStdout(result.stdout);
      setStderr(result.stderr);
      setTestResults(result.testResults);
      setIsExecuting(false);

      if (result.ok) {
        if (includeHidden) {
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
          playSuccessChime(soundEnabled);
          setOutputBadge('ok');
          setMobileTab('output');
        }
      } else {
        playErrorBuzz(soundEnabled);
        setOutputBadge('err');
        setMobileTab('output');
      }
    },
    [soundEnabled, lang, currentCode, payload, completeExercise, exercise]
  );

  const handleReset = () => {
    const starter = payload.starters[lang];
    setCodeByLang((prev) => ({ ...prev, [lang]: starter }));
    saveDraftCode(course.id, draftKey, starter);
    setTestResults(null);
    setJavaBanner(null);
    setStdout('');
    setStderr('');
  };

  const activeFileMeta = LANG_OPTIONS.find((l) => l.id === lang) ?? LANG_OPTIONS[0];
  const allStepsRevealed = visibleSteps >= steps.length;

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
          {exercise.difficulty && (
            <span className="hidden sm:inline-block mono-font text-[10px] px-2 py-0.5 rounded-full border border-teal-500/40 bg-teal-950/40 text-teal-300">
              {exercise.difficulty}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="mono-font text-[11px] text-slate-400 hidden md:inline">
            Target: {payload.complexityTarget}
          </span>
          <span className="mono-font text-xs font-semibold text-amber-300 flex items-center gap-1">
            <XpZapIcon className="w-3.5 h-3.5 text-amber-400" />
            {completedEntry ? `${completedEntry.xpEarned} XP` : `${effectiveXp} XP`}
          </span>
        </div>
      </div>

      {/* Mobile 3-Tab Bar */}
      <div className="lg:hidden grid grid-cols-3 border-b border-[#252b38] bg-[#0f1218]">
        {(
          [
            { id: 'lesson', label: 'Problem' },
            { id: 'code', label: 'Code' },
            { id: 'output', label: 'Tests' },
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
              className={`py-2.5 mono-font text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 cursor-pointer ${
                active
                  ? 'border-emerald-400 text-emerald-300 bg-[#14171f]'
                  : 'border-transparent text-slate-400'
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
        {/* Left Pane: Concept + Problem + Examples + Constraints */}
        <div
          className={`${
            mobileTab === 'lesson' ? 'flex-1 flex flex-col' : 'hidden'
          } lg:block lg:flex-none lg:h-full w-full lg:w-[var(--left-w)] overflow-hidden border-[#252b38] shrink-0`}
          style={{ ['--left-w' as string]: `${leftPercent}%` }}
        >
          <div className="h-full overflow-y-auto bg-[#101319] p-5 sm:p-7 space-y-6">
            {/* Language Tag + Step Progress */}
            <div className="flex items-center justify-between text-xs mono-font text-slate-400">
              <span>{payload.patternTag ?? 'Assessment Drill'}</span>
              {!allStepsRevealed && (
                <button
                  type="button"
                  onClick={() => setVisibleSteps(steps.length)}
                  className="underline underline-offset-4 hover:text-slate-200 cursor-pointer"
                >
                  Show all
                </button>
              )}
            </div>

            {/* Concept Micro-Steps */}
            <div className="space-y-4">
              {steps.slice(0, visibleSteps).map((stepMd, idx) => (
                <div
                  key={idx}
                  className={idx > 0 ? 'border-t border-[#252b38]/80 pt-4' : undefined}
                >
                  <div className="lesson-markdown">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{stepMd}</ReactMarkdown>
                  </div>
                </div>
              ))}

              {!allStepsRevealed && (
                <Button
                  variant="emerald"
                  size="sm"
                  onClick={() => setVisibleSteps((n) => Math.min(steps.length, n + 1))}
                >
                  Continue →
                </Button>
              )}
            </div>

            {/* Optional Language Snippet */}
            {allStepsRevealed && payload.codeExamples && (
              <div className="rounded-lg border border-[#252b38] bg-[#090b0f] p-3.5">
                <div className="mono-font text-[10px] font-semibold text-teal-400 mb-2">
                  PATTERN SYNTAX ({activeFileMeta.label.toUpperCase()})
                </div>
                <pre className="mono-font text-xs text-slate-200 overflow-x-auto whitespace-pre">
                  {payload.codeExamples[lang]}
                </pre>
              </div>
            )}

            {/* Instructions + Examples + Constraints */}
            {allStepsRevealed && (
              <>
                <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/25 px-4 py-3.5">
                  <div className="mono-font text-[10px] font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                    Task
                  </div>
                  <p className="text-sm leading-relaxed text-slate-100">
                    {exercise.instructions}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="mono-font text-[11px] font-semibold text-slate-400">
                    EXAMPLES
                  </div>
                  {payload.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-[#252b38] bg-[#090b0f] p-3 mono-font text-xs space-y-1"
                    >
                      <div>
                        <span className="text-slate-400">Input: </span>
                        <span className="text-slate-100">{ex.input}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Output: </span>
                        <span className="text-emerald-300">{ex.output}</span>
                      </div>
                      {ex.explanation && (
                        <div className="text-slate-400 font-sans pt-0.5">{ex.explanation}</div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <div className="mono-font text-[11px] font-semibold text-slate-400">
                    CONSTRAINTS
                  </div>
                  <ul className="space-y-1 text-xs mono-font text-slate-300 list-disc pl-4">
                    {payload.constraints.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>

                {/* Reference Solution Toggle */}
                <div className="border-t border-[#252b38] pt-4">
                  <button
                    type="button"
                    onClick={() => setShowSolution((s) => !s)}
                    className="mono-font text-xs text-amber-300 hover:underline cursor-pointer"
                  >
                    {showSolution
                      ? `Hide ${activeFileMeta.label} Reference Solution`
                      : `View ${activeFileMeta.label} Reference Solution`}
                  </button>
                  {showSolution && (
                    <pre className="mt-3 rounded-lg border border-[#252b38] bg-[#090b0f] p-3.5 mono-font text-xs text-slate-200 overflow-x-auto">
                      {payload.solutions[lang]}
                    </pre>
                  )}
                </div>

                <div className="lg:hidden pt-1">
                  <Button
                    variant="emerald"
                    size="md"
                    className="w-full"
                    onClick={() => setMobileTab('code')}
                  >
                    Write Code →
                  </Button>
                </div>
              </>
            )}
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
          {/* Code Section */}
          <div
            className={`${
              mobileTab === 'code' ? 'flex flex-1 flex-col overflow-hidden' : 'hidden'
            } lg:flex lg:flex-1 lg:flex-col lg:overflow-hidden`}
          >
            {/* Language Switcher + Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252b38] bg-[#14171f] px-3 py-1.5">
              <div className="flex items-center gap-1.5">
                {LANG_OPTIONS.map((opt) => {
                  const selected = lang === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setPreferredAssessmentLang(opt.id);
                        setTestResults(null);
                        setJavaBanner(null);
                      }}
                      className={`mono-font text-[11px] px-2.5 py-1 rounded-md border cursor-pointer ${
                        selected
                          ? 'bg-[#090b0f] border-emerald-500/50 text-emerald-300 font-semibold'
                          : 'bg-[#1b202b] border-[#252b38] text-slate-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <span className="mono-font text-[11px] text-slate-500 hidden sm:inline">
                  {activeFileMeta.file}
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mono-font text-[11px] text-slate-400 hover:text-rose-400 cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            {lang === 'java' && (
              <div className="border-b border-amber-500/30 bg-amber-950/25 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-200">
                <span>
                  Java mode checks syntax &amp; structure locally. Switch to Python 3 or JavaScript to execute live test cases.
                </span>
              </div>
            )}

            {/* Editor */}
            <div className="flex-1 min-h-[180px] overflow-hidden">
              <CodeEditor
                ref={editorRef}
                value={currentCode}
                language={lang === 'javascript' ? 'js' : lang}
                onChange={(val) =>
                  setCodeByLang((prev) => ({ ...prev, [lang]: val }))
                }
                onRunShortcut={() => void runCases(false)}
                onCheckShortcut={() => void runCases(true)}
              />
            </div>

            <MobileSymbolBar
              mode={lang === 'python' ? 'python' : 'web'}
              onInsert={(text, back) => editorRef.current?.insertSnippet(text, back)}
            />

            {/* Action Bar */}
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
                  onClick={() => void runCases(false)}
                  disabled={isExecuting}
                >
                  <PlayIcon className="w-3.5 h-3.5" />
                  Run Sample
                </Button>
                <Button
                  variant="emerald"
                  size="sm"
                  onClick={() => void runCases(true)}
                  disabled={isExecuting}
                >
                  {isExecuting ? 'Testing…' : 'Submit'}
                </Button>
              </div>
            </div>
          </div>

          {/* Test Cases & Terminal Output */}
          <div
            className={`${
              mobileTab === 'output' ? 'flex-1 flex flex-col' : 'hidden'
            } lg:flex lg:flex-col lg:h-56 lg:shrink-0 border-t border-[#252b38] bg-[#090b0f] overflow-hidden`}
          >
            <div className="flex items-center justify-between border-b border-[#252b38] bg-[#14171f] px-3 py-1.5">
              <div className="flex items-center gap-2">
                <span className="mono-font text-[11px] font-semibold text-slate-200">
                  TEST RESULTS
                </span>
                {lang === 'python' && (
                  <span className="mono-font text-[10px] px-2 py-0.5 rounded-sm border border-[#252b38] bg-[#090b0f] text-emerald-300">
                    {runtimeStatus === 'loading' ? 'LOADING PYODIDE…' : 'PYTHON 3'}
                  </span>
                )}
              </div>
              {testResults && (
                <span className="mono-font text-[11px] text-slate-400">
                  {testResults.filter((r) => r.passed).length}/{testResults.length} passed
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2.5 mono-font text-xs">
              {javaBanner && (
                <div
                  className={`rounded-md border p-2.5 ${
                    javaBanner.passed
                      ? 'border-emerald-500/45 bg-emerald-950/35 text-emerald-200'
                      : 'border-rose-500/45 bg-rose-950/35 text-rose-200'
                  }`}
                >
                  {javaBanner.message}
                </div>
              )}

              {testResults && testResults.length > 0 && (
                <div className="space-y-1.5">
                  {testResults.map((tc) => (
                    <div
                      key={tc.id}
                      className={`rounded-md border px-3 py-2 ${
                        tc.passed
                          ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-200'
                          : 'border-rose-500/45 bg-rose-950/25 text-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-semibold">
                          {tc.passed ? (
                            <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <span className="text-rose-400">✗</span>
                          )}
                          {tc.label}
                        </span>
                        <span className="text-[10px] uppercase">
                          {tc.passed ? 'PASS' : 'FAIL'}
                        </span>
                      </div>
                      {!tc.passed && (
                        <div className="mt-1 text-[11px] text-rose-300">
                          {tc.error
                            ? tc.error
                            : tc.hidden
                              ? 'Hidden edge-case assertion failed.'
                              : `Expected ${tc.expected}, got ${tc.actual ?? 'undefined'}`}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {stdout && <pre className="whitespace-pre-wrap text-slate-200">{stdout}</pre>}
              {stderr && <pre className="whitespace-pre-wrap text-rose-400">{stderr}</pre>}

              {!javaBanner && !testResults && !stdout && !stderr && (
                <span className="text-slate-500">
                  &gt; Click &quot;Run Sample&quot; to test sample cases, or &quot;Submit&quot; to run all hidden edge cases.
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
