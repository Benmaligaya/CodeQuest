'use client';

import React from 'react';
import Link from 'next/link';
import { Exercise } from '@/lib/content/schema';
import {
  CheckPixelIcon,
  CoinStarIcon,
  LockIcon,
  PlayPixelIcon,
} from '@/components/ui/PixelIcons';

export type NodeStatus = 'locked' | 'unlocked' | 'completed';

interface SkillNodeProps {
  exercise: Exercise;
  status: NodeStatus;
  xpEarned?: number;
  prereqTitles: string[];
  align: 'left' | 'right' | 'center';
}

export function SkillNode({
  exercise,
  status,
  xpEarned,
  prereqTitles,
  align,
}: SkillNodeProps) {
  const alignClass =
    align === 'left'
      ? 'md:mr-auto md:ml-8'
      : align === 'right'
        ? 'md:ml-auto md:mr-8'
        : 'mx-auto';

  const cardBody = (
    <div
      className={`relative w-full max-w-md border-2 p-4 transition-transform ${
        status === 'completed'
          ? 'bg-[#0f2424] border-[#34d399] shadow-[4px_4px_0_#050814] hover:-translate-y-0.5'
          : status === 'unlocked'
            ? 'bg-[#152242] border-[#38bdf8] animate-pixel-pulse hover:-translate-y-0.5'
            : 'bg-[#0c1120] border-[#253359] opacity-65 cursor-not-allowed'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Node medallion */}
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center border-2 ${
              status === 'completed'
                ? 'bg-[#052e16] border-[#34d399] text-[#34d399]'
                : status === 'unlocked'
                  ? 'bg-[#082f49] border-[#38bdf8] text-[#38bdf8]'
                  : 'bg-[#090e1c] border-[#334155] text-[#64748b]'
            }`}
          >
            {status === 'completed' ? (
              <CheckPixelIcon className="w-5 h-5" />
            ) : status === 'unlocked' ? (
              <PlayPixelIcon className="w-5 h-5" />
            ) : (
              <LockIcon className="w-5 h-5" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="pixel-font text-[9px] text-[#9fb0d9]">
                QUEST {String(exercise.order).padStart(2, '0')}
              </span>
              {status === 'unlocked' && (
                <span className="pixel-font text-[8px] px-1.5 py-0.5 bg-[#38bdf8] text-[#082f49]">
                  ACTIVE
                </span>
              )}
              {status === 'completed' && (
                <span className="pixel-font text-[8px] px-1.5 py-0.5 bg-[#34d399] text-[#052e16]">
                  CLEARED
                </span>
              )}
            </div>
            <h3 className="pixel-font text-xs text-[#eef2ff] leading-snug">
              {exercise.title}
            </h3>
            {exercise.subtitle && (
              <p className="text-xs text-[#9fb0d9] mt-1">{exercise.subtitle}</p>
            )}
          </div>
        </div>

        <div className="shrink-0 text-right">
          <span className="pixel-font text-[10px] text-[#facc15] inline-flex items-center gap-1">
            <CoinStarIcon className="w-3.5 h-3.5" />
            {status === 'completed' && xpEarned !== undefined ? `${xpEarned}` : exercise.xp} XP
          </span>
        </div>
      </div>

      {status === 'locked' && prereqTitles.length > 0 && (
        <div className="mt-3 border-t border-[#253359] pt-2 text-[11px] text-[#94a3b8] mono-font">
          Requires: {prereqTitles.join(', ')}
        </div>
      )}
    </div>
  );

  return (
    <div className={`w-full flex ${alignClass}`}>
      {status === 'locked' ? (
        <div className="w-full max-w-md" aria-disabled="true">
          {cardBody}
        </div>
      ) : (
        <Link
          href={`/courses/${exercise.courseId}/${exercise.id}`}
          className="w-full max-w-md block focus:outline-none"
        >
          {cardBody}
        </Link>
      )}
    </div>
  );
}
