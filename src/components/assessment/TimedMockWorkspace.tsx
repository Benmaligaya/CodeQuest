'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AssessmentPayload,
  CourseWithExercises,
  Exercise,
} from '@/lib/content/schema';
import { useProgress } from '@/context/ProgressContext';
import { AssessmentLanguage } from '@/lib/progress/schema';
import { getExerciseKey } from '@/lib/progress/gamification';
import { pyodideClient } from '@/lib/runners/pyodideClient';
import { jsWorkerClient } from '@/lib/runners/jsClient';
import { TestCaseResult } from '@/lib/runners/types';
import { gradeJavaStatic } from '@/lib/grader/assessmentGrader';
import {
  playErrorBuzz,
  playLevelUpFanfare,
  playRunClick,
  playSuccessChime,
} from '@/lib/audio/chiptune';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CheckIcon, PlayIcon } from '@/components/ui/Icons';
import { CodeEditor, CodeEditorHandle } from '@/components/workspace/CodeEditor';
import { MobileSymbolBar } from '@/components/workspace/MobileSymbolBar';
import { LevelUpModal } from '@/components/modals/LevelUpModal';

type MockPayload = Extract<AssessmentPayload, { kind: 'mock_exam' }>;

interface TimedMockWorkspaceProps {
  course: CourseWithExercises;
  exercise: Exercise;
  payload: MockPayload;
  nextExercise: Exercise | null;
}

type ExamTab = 'p0' | 'p1' | 'mcq';

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function TimedMockWorkspace({
  course,
  exercise,
  payload,
  nextExercise,
}: TimedMockWorkspaceProps) {
  const {
    progress,
    hydrated,
    completeExercise,
    recordQuizScore,
    setPreferredAssessmentLang,
  } = useProgress();

  const exerciseKey = getExerciseKey(course.id, exercise.id);
  const completedEntry = hydrated ? progress.completedExercises[exerciseKey] : undefined;
  const soundEnabled = progress.settings.soundEnabled;
  const lang: AssessmentLanguage = hydrated ? progress.preferredAssessmentLang : 'python';

  const initialSeconds = payload.durationMinutes * 60;
  const [phase, setPhase] = useState<'briefing' | 'active' | 'summary'>('briefing');
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [paused, setPaused] = useState(false);
  const [activeTab, setActiveTab] = useState<ExamTab>('p0');

  // Code state per problem & language
  const [codeState, setCodeState] = useState<
    Record<string, Record<AssessmentLanguage, string>>
  >(() => {
    const map: Record<string, Record<AssessmentLanguage, string>> = {};
    for (const prob of payload.problems) {
      map[prob.id] = { ...prob.starters };
    }
    return map;
  });

  // Submission & test results per problem
  const [problemResults, setProblemResults] = useState<
    Record<
      string,
      {
        submitted: boolean;
        passed: boolean;
        passedCount: number;
        totalCount: number;
        cases: TestCaseResult[];
        stdout: string;
        stderr: string;
        javaNote?: string;
      }
    >
  >({});
  const [isExecuting, setIsExecuting] = useState(false);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const editorRef = useRef<CodeEditorHandle | null>(null);
  const [modalState, setModalState] = useState<{
    open: boolean;
    xpAwarded: number;
    alreadyCompleted: boolean;
    leveledUp: boolean;
    newLevel: number;
    newlyUnlockedBadges: string[];
  } | null>(null);

  useEffect(() => {
    if (lang === 'python') {
      pyodideClient.preload();
    }
  }, [lang]);

  useEffect(() => {
    if (phase !== 'active' || paused) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase, paused]);

  const finishExam = () => {
    const totalPoints = payload.problems.length * 10 + payload.mcqs.length * 2;
    const codingPoints = payload.problems.reduce((acc, p) => {
      const r = problemResults[p.id];
      if (!r || r.totalCount === 0) return acc;
      return acc + Math.round((r.passedCount / r.totalCount) * 10);
    }, 0);
    const mcqCorrect = payload.mcqs.reduce(
      (acc, q) => (mcqAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );
    const earnedPoints = codingPoints + mcqCorrect * 2;

    recordQuizScore(exerciseKey, earnedPoints, totalPoints);
    setPhase('summary');

    if (earnedPoints >= Math.ceil(totalPoints * 0.5)) {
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
    }
  };

  useEffect(() => {
    if (phase === 'active' && secondsLeft === 0) {
      finishExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, phase]);

  const runProblem = async (problemIdx: number, includeHidden: boolean) => {
    const prob = payload.problems[problemIdx];
    const code = codeState[prob.id][lang];
    playRunClick(soundEnabled);

    if (lang === 'java') {
      const javaRes = gradeJavaStatic(code, prob.javaRequiredPatterns);
      setProblemResults((prev) => ({
        ...prev,
        [prob.id]: {
          submitted: includeHidden,
          passed: javaRes.passed,
          passedCount: javaRes.passed ? prob.testCases.length : 0,
          totalCount: prob.testCases.length,
          cases: [],
          stdout: '',
          stderr: '',
          javaNote: javaRes.message,
        },
      }));
      if (javaRes.passed) playSuccessChime(soundEnabled);
      else playErrorBuzz(soundEnabled);
      return;
    }

    const casesToRun = includeHidden
      ? prob.testCases
      : prob.testCases.filter((tc) => !tc.hidden);
    setIsExecuting(true);
    const res =
      lang === 'python'
        ? await pyodideClient.runPythonTests({ code, testCases: casesToRun })
        : await jsWorkerClient.runTests({ code, testCases: casesToRun });
    setIsExecuting(false);

    const passedCount = res.testResults.filter((r) => r.passed).length;
    setProblemResults((prev) => ({
      ...prev,
      [prob.id]: {
        submitted: includeHidden,
        passed: res.ok,
        passedCount,
        totalCount: res.testResults.length,
        cases: res.testResults,
        stdout: res.stdout,
        stderr: res.stderr,
      },
    }));
    if (res.ok) playSuccessChime(soundEnabled);
    else playErrorBuzz(soundEnabled);
  };

  if (phase === 'briefing') {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-12">
        <Card elevated className="p-7 space-y-5">
          <div className="flex items-center justify-between">
            <Link
              href={`/courses/${course.id}`}
              className="mono-font text-xs text-emerald-400 hover:underline"
            >
              ← ROADMAP
            </Link>
            <span className="mono-font text-xs text-amber-300 font-semibold">
              {exercise.xp} XP
            </span>
          </div>

          <h1 className="display-font text-2xl font-extrabold text-slate-100">
            {exercise.title}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Simulate an IBM HackerRank technical screen: <strong>{payload.durationMinutes} minutes</strong>,{' '}
            <strong>{payload.problems.length} unseen coding problems</strong> (with separate{' '}
            <em>Run Sample</em> and <em>Submit</em> hidden test cases), plus{' '}
            <strong>{payload.mcqs.length} quick CS/SQL MCQs</strong>.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs mono-font">
            <div className="rounded-lg border border-[#252b38] bg-[#0c0e12] p-3">
              <div className="text-slate-400 mb-1">TIMER</div>
              <div className="text-amber-300 font-bold">{payload.durationMinutes}:00</div>
            </div>
            <div className="rounded-lg border border-[#252b38] bg-[#0c0e12] p-3">
              <div className="text-slate-400 mb-1">CODING</div>
              <div className="text-emerald-300 font-bold">2 Unseen Problems</div>
            </div>
            <div className="rounded-lg border border-[#252b38] bg-[#0c0e12] p-3">
              <div className="text-slate-400 mb-1">FUNDAMENTALS</div>
              <div className="text-teal-300 font-bold">5 Quick MCQs</div>
            </div>
          </div>

          <Button
            variant="emerald"
            size="lg"
            className="w-full"
            onClick={() => {
              setSecondsLeft(initialSeconds);
              setPaused(false);
              setPhase('active');
            }}
          >
            Start 60-Minute Mock Assessment →
          </Button>
        </Card>
      </div>
    );
  }

  if (phase === 'summary') {
    const mcqCorrect = payload.mcqs.reduce(
      (acc, q) => (mcqAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );
    const totalPoints = payload.problems.length * 10 + payload.mcqs.length * 2;
    const codingPoints = payload.problems.reduce((acc, p) => {
      const r = problemResults[p.id];
      if (!r || r.totalCount === 0) return acc;
      return acc + Math.round((r.passedCount / r.totalCount) * 10);
    }, 0);
    const earnedPoints = codingPoints + mcqCorrect * 2;

    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 space-y-6">
        <Card elevated className="p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252b38] pb-4">
            <div>
              <div className="mono-font text-xs text-emerald-400 mb-1">MOCK COMPLETE</div>
              <h1 className="display-font text-2xl font-extrabold text-slate-100">
                Score: {earnedPoints} / {totalPoints} pts
              </h1>
            </div>
            <div className="mono-font text-xs text-slate-400">
              Time used: {formatClock(initialSeconds - secondsLeft)}
            </div>
          </div>

          <div className="space-y-3">
            {payload.problems.map((p) => {
              const r = problemResults[p.id];
              return (
                <div
                  key={p.id}
                  className="rounded-lg border border-[#252b38] bg-[#0c0e12] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-100">{p.title}</div>
                    <div className="mono-font text-xs text-slate-400 mt-0.5">
                      {r
                        ? `${r.passedCount}/${r.totalCount} test cases passed (${r.submitted ? 'Submitted' : 'Sample only'})`
                        : 'Not run'}
                    </div>
                  </div>
                  <span
                    className={`mono-font text-xs font-bold px-2.5 py-1 rounded-md border ${
                      r?.passed
                        ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                        : 'border-amber-500/40 bg-amber-950/30 text-amber-300'
                    }`}
                  >
                    {r ? `${Math.round((r.passedCount / r.totalCount) * 10)}/10` : '0/10'}
                  </span>
                </div>
              );
            })}

            <div className="rounded-lg border border-[#252b38] bg-[#0c0e12] p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-100">5 Quick MCQs</div>
                <div className="mono-font text-xs text-slate-400 mt-0.5">
                  {mcqCorrect} of {payload.mcqs.length} answered correctly
                </div>
              </div>
              <span className="mono-font text-xs font-bold px-2.5 py-1 rounded-md border border-teal-500/40 bg-teal-950/40 text-teal-300">
                {mcqCorrect * 2}/{payload.mcqs.length * 2}
              </span>
            </div>
          </div>

          {/* MCQ Explanations */}
          <div className="space-y-2.5 pt-2">
            <div className="mono-font text-xs font-semibold text-slate-400">
              MCQ REVIEW
            </div>
            {payload.mcqs.map((q, idx) => {
              const userPick = mcqAnswers[q.id];
              const right = userPick === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className={`rounded-lg border p-3.5 text-xs space-y-1 ${
                    right
                      ? 'border-emerald-500/35 bg-emerald-950/20'
                      : 'border-rose-500/35 bg-rose-950/20'
                  }`}
                >
                  <div className="font-semibold text-slate-100">
                    Q{idx + 1}. {q.prompt}
                  </div>
                  <div className="text-emerald-300">Answer: {q.options[q.correctIndex]}</div>
                  <div className="text-slate-300">{q.explanation}</div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button
              variant="slate"
              size="sm"
              onClick={() => {
                setSecondsLeft(initialSeconds);
                setPhase('active');
              }}
            >
              Resume / Retake
            </Button>
            {nextExercise ? (
              <Link
                href={`/courses/${course.id}/${nextExercise.id}`}
                className="bw-btn mono-font text-xs font-semibold px-4 py-2 bg-emerald-500 text-slate-950 border-emerald-400"
              >
                Next: Pre-Test Cheat Sheet →
              </Link>
            ) : (
              <Link
                href={`/courses/${course.id}`}
                className="bw-btn mono-font text-xs font-semibold px-4 py-2 bg-emerald-500 text-slate-950 border-emerald-400"
              >
                Back to Roadmap →
              </Link>
            )}
          </div>
        </Card>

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

  const problemIdx = activeTab === 'p0' ? 0 : 1;
  const activeProblem = payload.problems[problemIdx];
  const activeRes = problemResults[activeProblem.id];

  return (
    <div className="flex flex-1 flex-col h-[calc(100dvh-56px)] min-h-[560px]">
      {/* Exam Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252b38] bg-[#14171f] px-3 sm:px-4 py-2">
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'p0', label: 'Problem 1 (Easy)' },
              { id: 'p1', label: 'Problem 2 (Med)' },
              { id: 'mcq', label: '5 MCQs' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`mono-font text-xs px-2.5 py-1.5 rounded-md border cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#090b0f] border-emerald-500/50 text-emerald-300 font-semibold'
                  : 'bg-[#1b202b] border-[#252b38] text-slate-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`mono-font text-xs font-bold px-2.5 py-1 rounded-md border ${
              secondsLeft < 300
                ? 'border-rose-500/50 bg-rose-950/40 text-rose-300'
                : 'border-amber-400/50 bg-amber-950/30 text-amber-300'
            }`}
          >
            {formatClock(secondsLeft)}
          </span>
          <Button variant="slate" size="sm" onClick={() => setPaused((p) => !p)}>
            {paused ? 'Resume' : 'Pause'}
          </Button>
          <Button variant="amber" size="sm" onClick={finishExam}>
            Finish Mock
          </Button>
        </div>
      </div>

      {activeTab === 'mcq' ? (
        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="mx-auto max-w-2xl space-y-5">
            {payload.mcqs.map((q, idx) => (
              <Card key={q.id} className="p-5 space-y-3">
                <div className="mono-font text-[11px] text-teal-300">
                  Q{idx + 1} · {q.category}
                </div>
                <p className="text-sm font-medium text-slate-100">{q.prompt}</p>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const picked = mcqAnswers[q.id] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          setMcqAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`w-full text-left rounded-md border px-3 py-2 text-xs transition-colors cursor-pointer ${
                          picked
                            ? 'border-emerald-400 bg-emerald-950/40 text-emerald-200 font-semibold'
                            : 'border-[#252b38] bg-[#0c0e12] text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}. {opt}
                      </button>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
          {/* Problem Statement */}
          <div className="h-[38vh] lg:h-full w-full lg:w-[42%] overflow-y-auto bg-[#101319] p-5 border-b lg:border-b-0 lg:border-r border-[#252b38] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="display-font text-lg font-bold text-slate-100">
                {activeProblem.title}
              </h2>
              <span className="mono-font text-[10px] px-2 py-0.5 rounded-full border border-teal-500/40 bg-teal-950/30 text-teal-300">
                {activeProblem.difficulty}
              </span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              {activeProblem.description}
            </p>
            {activeProblem.examples.map((ex, i) => (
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
            <div>
              <div className="mono-font text-[10px] text-slate-400 mb-1">CONSTRAINTS</div>
              <ul className="space-y-1 mono-font text-xs text-slate-300 list-disc pl-4">
                {activeProblem.constraints.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Code + Test Output */}
          <div className="flex flex-1 flex-col overflow-hidden min-w-0">
            <div className="flex items-center justify-between border-b border-[#252b38] bg-[#14171f] px-3 py-1.5">
              <div className="flex items-center gap-1.5">
                {(['python', 'java', 'javascript'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setPreferredAssessmentLang(l)}
                    className={`mono-font text-[11px] px-2.5 py-1 rounded-md border cursor-pointer ${
                      lang === l
                        ? 'bg-[#090b0f] border-emerald-500/50 text-emerald-300 font-semibold'
                        : 'bg-[#1b202b] border-[#252b38] text-slate-400'
                    }`}
                  >
                    {l === 'python' ? 'Python 3' : l === 'java' ? 'Java' : 'JavaScript'}
                  </button>
                ))}
              </div>
              <span className="mono-font text-[11px] text-slate-400">
                {completedEntry ? 'Cleared' : 'Timed Mode'}
              </span>
            </div>

            <div className="flex-1 min-h-[160px] overflow-hidden">
              <CodeEditor
                ref={editorRef}
                value={codeState[activeProblem.id][lang]}
                language={lang === 'javascript' ? 'js' : lang}
                onChange={(val) =>
                  setCodeState((prev) => ({
                    ...prev,
                    [activeProblem.id]: { ...prev[activeProblem.id], [lang]: val },
                  }))
                }
                onRunShortcut={() => void runProblem(problemIdx, false)}
                onCheckShortcut={() => void runProblem(problemIdx, true)}
              />
            </div>

            <MobileSymbolBar
              mode={lang === 'python' ? 'python' : 'web'}
              onInsert={(text, back) => editorRef.current?.insertSnippet(text, back)}
            />

            <div className="flex items-center justify-between border-t border-[#252b38] bg-[#14171f] px-3 py-2">
              <span className="mono-font text-[11px] text-slate-400">
                {activeRes
                  ? `${activeRes.passedCount}/${activeRes.totalCount} passed`
                  : 'Run sample before submitting'}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="teal"
                  size="sm"
                  disabled={isExecuting}
                  onClick={() => void runProblem(problemIdx, false)}
                >
                  <PlayIcon className="w-3.5 h-3.5" />
                  Run Sample Tests
                </Button>
                <Button
                  variant="emerald"
                  size="sm"
                  disabled={isExecuting}
                  onClick={() => void runProblem(problemIdx, true)}
                >
                  Submit (All Hidden)
                </Button>
              </div>
            </div>

            <div className="h-44 shrink-0 overflow-y-auto border-t border-[#252b38] bg-[#090b0f] p-3 mono-font text-xs space-y-1.5">
              {activeRes?.javaNote && (
                <div className="rounded-md border border-amber-500/40 bg-amber-950/30 p-2 text-amber-200">
                  {activeRes.javaNote}
                </div>
              )}
              {activeRes?.cases.map((tc) => (
                <div
                  key={tc.id}
                  className={`rounded-md border px-2.5 py-1.5 flex items-center justify-between ${
                    tc.passed
                      ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
                      : 'border-rose-500/40 bg-rose-950/20 text-rose-200'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {tc.passed ? (
                      <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <span>✗</span>
                    )}
                    {tc.label}
                  </span>
                  <span>{tc.passed ? 'PASS' : tc.error || 'FAIL'}</span>
                </div>
              ))}
              {activeRes?.stderr && (
                <pre className="whitespace-pre-wrap text-rose-400">{activeRes.stderr}</pre>
              )}
              {!activeRes && (
                <span className="text-slate-500">
                  &gt; Run Sample Tests or Submit to execute against hidden cases.
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
