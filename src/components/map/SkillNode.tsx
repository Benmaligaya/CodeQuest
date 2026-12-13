'use client';

import React from 'react';
import Link from 'next/link';
import { Exercise } from '@/lib/content/schema';
import { CheckIcon, LockIcon, PlayIcon, XpZapIcon } from '@/components/ui/Icons';

export type NodeStatus = 'locked' | 'unlocked' | 'completed';

interface SkillNodeProps {
  exercise: Exercise;
  status: NodeStatus;
  xpEarned?: number;
  quizScoreText?: string;
  prereqTitles: string[];
}

export function SkillNode({
  exercise,
  status,
  xpEarned,
  quizScoreText,
  prereqTitles,
}: SkillNodeProps) {
  const cardBody = (
    <div
      className={`h-full rounded-xl border p-4 transition-all flex flex-col justify-between gap-3 ${
        status === 'completed'
          ? 'bg-[#0f1916] border-emerald-500/45 hover:border-emerald-400'
          : status === 'unlocked'
            ? 'bg-[#171d27] border-amber-400/60 animate-node-pulse hover:border-amber-300'
            : 'bg-[#0f1218] border-[#252b38] opacity-60 cursor-not-allowed'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
              status === 'completed'
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-400'
                : status === 'unlocked'
                  ? 'bg-amber-950/50 border-amber-400/50 text-amber-300'
                  : 'bg-[#0c0e12] border-[#252b38] text-slate-500'
            }`}
          >
            {status === 'completed' ? (
              <CheckIcon className="w-4 h-4 text-emerald-400" />
            ) : status === 'unlocked' ? (
              <PlayIcon className="w-4 h-4 text-amber-300" />
            ) : (
              <LockIcon className="w-4 h-4 text-slate-500" />
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="mono-font text-[10px] font-semibold text-slate-400">
                MISSION {String(exercise.order).padStart(2, '0')}
              </span>
              {status === 'unlocked' && (
                <span className="mono-font text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/40">
                  ACTIVE
                </span>
              )}
              {status === 'completed' && (
                <span className="mono-font text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">
                  CLEARED
                </span>
              )}
              {status === 'locked' && (
                <span className="mono-font text-[10px] px-2 py-0.5 rounded-full bg-slate-800/70 text-slate-400">
                  LOCKED
                </span>
              )}
              {exercise.difficulty && (
                <span className="mono-font text-[10px] px-2 py-0.5 rounded-full border border-[#252b38] bg-[#0c0e12] text-slate-300">
                  {exercise.difficulty}
                </span>
              )}
              {quizScoreText && (
                <span className="mono-font text-[10px] px-2 py-0.5 rounded-full border border-teal-500/40 bg-teal-950/35 text-teal-300">
                  Best: {quizScoreText}
                </span>
              )}
            </div>
            <h3 className="display-font text-base font-bold text-slate-100 leading-snug">
              {exercise.title}
            </h3>
            {exercise.subtitle && (
              <p className="text-xs text-slate-400 mt-1">{exercise.subtitle}</p>
            )}
          </div>
        </div>

        <div className="shrink-0 text-right">
          <span className="mono-font text-xs font-semibold text-amber-300 inline-flex items-center gap-1">
            <XpZapIcon className="w-3.5 h-3.5 text-amber-400" />
            {status === 'completed' && xpEarned !== undefined ? `${xpEarned}` : exercise.xp} XP
          </span>
        </div>
      </div>

      {status === 'locked' && prereqTitles.length > 0 ? (
        <div className="border-t border-[#252b38] pt-2 text-[11px] text-slate-400 mono-font">
          Requires: {prereqTitles.join(', ')}
        </div>
      ) : (
        <div className="border-t border-[#252b38]/80 pt-2 flex items-center justify-between text-[11px] mono-font text-slate-400">
          <span>{status === 'completed' ? 'Review or replay mission' : 'Launch workspace'}</span>
          <span className={status === 'completed' ? 'text-emerald-400' : 'text-amber-300'}>
            →
          </span>
        </div>
      )}
    </div>
  );

  if (status === 'locked') {
    return (
      <div className="h-full" aria-disabled="true">
        {cardBody}
      </div>
    );
  }

  return (
    <Link
      href={`/courses/${exercise.courseId}/${exercise.id}`}
      className="block h-full focus:outline-none"
    >
      {cardBody}
    </Link>
  );
}
