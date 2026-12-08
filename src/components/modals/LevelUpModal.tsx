'use client';

import React from 'react';
import Link from 'next/link';
import { BADGES } from '@/lib/progress/gamification';
import { PixelButton } from '@/components/ui/PixelButton';
import { CoinStarIcon, SparklesPixelIcon, TrophyIcon } from '@/components/ui/PixelIcons';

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
  { left: '8%', color: '#facc15', delay: '0s' },
  { left: '18%', color: '#38bdf8', delay: '0.15s' },
  { left: '28%', color: '#34d399', delay: '0.05s' },
  { left: '42%', color: '#fb7185', delay: '0.22s' },
  { left: '56%', color: '#facc15', delay: '0.1s' },
  { left: '68%', color: '#a78bfa', delay: '0.18s' },
  { left: '80%', color: '#38bdf8', delay: '0.08s' },
  { left: '90%', color: '#34d399', delay: '0.25s' },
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={leveledUp ? 'Level Up!' : 'Quest Complete!'}
    >
      <div className="pixel-panel-elevated relative w-full max-w-md overflow-hidden p-6 text-center">
        {/* Pixel confetti on level-up or first clear */}
        {(leveledUp || !alreadyCompleted) && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-40 overflow-hidden">
            {CONFETTI_PIECES.map((p, idx) => (
              <span
                key={idx}
                className="absolute top-0 h-2.5 w-2.5"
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
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center border-2 border-[#facc15] bg-[#0b1020] shadow-[3px_3px_0_#050814]">
            {leveledUp ? (
              <SparklesPixelIcon className="w-8 h-8" />
            ) : (
              <TrophyIcon className="w-8 h-8" />
            )}
          </div>

          <h2 className="pixel-font text-base text-[#facc15] mb-2">
            {leveledUp
              ? `LEVEL UP! LV ${newLevel}`
              : alreadyCompleted
                ? 'QUEST REPLAYED!'
                : 'QUEST COMPLETE!'}
          </h2>

          <p className="text-sm text-[#cbd5f5] mb-4">{questTitle}</p>

          <div className="inline-flex items-center gap-2 border-2 border-[#34d399] bg-[#052e16]/70 px-4 py-2 mb-5">
            <CoinStarIcon className="w-4 h-4" />
            <span className="pixel-font text-xs text-[#34d399]">
              {alreadyCompleted ? '+0 XP (ALREADY CLEARED)' : `+${xpAwarded} XP EARNED`}
            </span>
          </div>

          {badgeObjects.length > 0 && (
            <div className="mb-5 border-2 border-[#2e3f6e] bg-[#0b1020] p-3 text-left">
              <div className="pixel-font text-[9px] text-[#38bdf8] mb-2">
                NEW BADGE UNLOCKED!
              </div>
              <div className="space-y-2">
                {badgeObjects.map((badge) => (
                  <div key={badge.id} className="flex items-center gap-2">
                    <TrophyIcon className="w-4 h-4 shrink-0" />
                    <div>
                      <div className="pixel-font text-[10px] text-[#facc15]">
                        {badge.name}
                      </div>
                      <div className="text-xs text-[#9fb0d9]">{badge.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            <PixelButton variant="slate" size="sm" onClick={onClose}>
              Stay Here
            </PixelButton>

            {nextExercise ? (
              <Link
                href={`/courses/${courseId}/${nextExercise.id}`}
                onClick={onClose}
                className="pixel-btn pixel-font text-[10px] px-4 py-2.5 bg-[#34d399] text-[#052e16] border-[#a7f3d0]"
              >
                NEXT QUEST →
              </Link>
            ) : (
              <Link
                href={`/courses/${courseId}`}
                onClick={onClose}
                className="pixel-btn pixel-font text-[10px] px-4 py-2.5 bg-[#facc15] text-[#0b1020] border-[#fef08a]"
              >
                COURSE MAP →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
