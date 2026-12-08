'use client';

import React from 'react';
import Link from 'next/link';
import { BADGES } from '@/lib/progress/gamification';
import { Button } from '@/components/ui/Button';
import { AwardIcon, SparklesIcon, XpZapIcon } from '@/components/ui/Icons';

interface LevelUpModalProps {
  open: boolean;
  questTitle: string;
  xpAwarded: number;
  alreadyCompleted: boolean;
  leveledUp: boolean;
  newLevel: number;
  newlyUnlockedBadges: string[];
  courseId: string;
  nextExercise: { id: string; title: string } | null;
  onClose: () => void;
}

const CONFETTI_PIECES = [
  { left: '8%', color: '#10b981', delay: '0s' },
  { left: '18%', color: '#f59e0b', delay: '0.15s' },
  { left: '28%', color: '#2dd4bf', delay: '0.05s' },
  { left: '42%', color: '#fbbf24', delay: '0.22s' },
  { left: '56%', color: '#34d399', delay: '0.1s' },
  { left: '68%', color: '#f59e0b', delay: '0.18s' },
  { left: '80%', color: '#2dd4bf', delay: '0.08s' },
  { left: '90%', color: '#10b981', delay: '0.25s' },
];

export function LevelUpModal({
  open,
  questTitle,
  xpAwarded,
  alreadyCompleted,
  leveledUp,
  newLevel,
  newlyUnlockedBadges,
  courseId,
  nextExercise,
  onClose,
}: LevelUpModalProps) {
  if (!open) return null;

  const badgeObjects = newlyUnlockedBadges
    .map((id) => BADGES.find((b) => b.id === id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={leveledUp ? 'Level Up!' : 'Mission Complete!'}
    >
      <div className="bw-card-elevated relative w-full max-w-md overflow-hidden p-6 text-center">
        {(leveledUp || !alreadyCompleted) && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-40 overflow-hidden">
            {CONFETTI_PIECES.map((p, idx) => (
              <span
                key={idx}
                className="absolute top-0 h-2.5 w-2.5 rounded-xs"
                style={{
                  left: p.left,
                  backgroundColor: p.color,
                  animation: `confetti-fall 1.6s linear ${p.delay} forwards`,
                }}
              />
            ))}
          </div>
        )}

        <div className="relative z-10">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-amber-400/50 bg-[#0c0e12]">
            {leveledUp ? (
              <SparklesIcon className="w-7 h-7 text-amber-400" />
            ) : (
              <AwardIcon className="w-7 h-7 text-emerald-400" />
            )}
          </div>

          <h2 className="display-font text-xl font-bold text-slate-100 mb-1.5">
            {leveledUp
              ? `LEVEL UP! LV ${newLevel}`
              : alreadyCompleted
                ? 'MISSION REPLAYED'
                : 'MISSION COMPLETE!'}
          </h2>

          <p className="text-sm text-slate-300 mb-4">{questTitle}</p>

          <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2 mb-5">
            <XpZapIcon className="w-4 h-4 text-emerald-400" />
            <span className="mono-font text-xs font-semibold text-emerald-300">
              {alreadyCompleted ? '+0 XP (ALREADY CLEARED)' : `+${xpAwarded} XP EARNED`}
            </span>
          </div>

          {badgeObjects.length > 0 && (
            <div className="mb-5 rounded-lg border border-[#252b38] bg-[#0c0e12] p-3 text-left">
              <div className="mono-font text-[10px] font-semibold text-amber-400 mb-2">
                NEW BADGE UNLOCKED
              </div>
              <div className="space-y-2">
                {badgeObjects.map((badge) => (
                  <div key={badge.id} className="flex items-center gap-2.5">
                    <AwardIcon className="w-4 h-4 text-amber-400 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-100">{badge.name}</div>
                      <div className="text-xs text-slate-400">{badge.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="slate" size="sm" onClick={onClose}>
              Stay Here
            </Button>

            {nextExercise ? (
              <Link
                href={`/courses/${courseId}/${nextExercise.id}`}
                onClick={onClose}
                className="bw-btn mono-font text-xs font-semibold px-4 py-2 bg-emerald-500 text-slate-950 border-emerald-400"
              >
                NEXT MISSION →
              </Link>
            ) : (
              <Link
                href={`/courses/${courseId}`}
                onClick={onClose}
                className="bw-btn mono-font text-xs font-semibold px-4 py-2 bg-amber-400 text-slate-950 border-amber-300"
              >
                TRACK ROADMAP →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
