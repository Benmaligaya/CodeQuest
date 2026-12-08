'use client';

import React from 'react';
import { BADGES, BadgeDefinition } from '@/lib/progress/gamification';
import {
  AwardIcon,
  CloseIcon,
  CompassIcon,
  FlameIcon,
  LockIcon,
  SparklesIcon,
  XpZapIcon,
} from '@/components/ui/Icons';

function BadgeGlyph({ icon }: { icon: BadgeDefinition['icon'] }) {
  switch (icon) {
    case 'sword':
      return <CompassIcon className="w-5 h-5 text-emerald-400" />;
    case 'sparkles':
      return <SparklesIcon className="w-5 h-5 text-teal-400" />;
    case 'trophy':
      return <AwardIcon className="w-5 h-5 text-amber-400" />;
    case 'flame':
      return <FlameIcon className="w-5 h-5 text-amber-400" />;
    case 'coin':
      return <XpZapIcon className="w-5 h-5 text-amber-400" />;
  }
}

export function BadgesPopover({
  open,
  unlockedBadges,
  onClose,
}: {
  open: boolean;
  unlockedBadges: string[];
  onClose: () => void;
}) {
  if (!open) return null;
  const unlockedSet = new Set(unlockedBadges);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Unlocked Badges"
    >
      <div className="bw-card-elevated w-full max-w-lg p-6">
        <div className="flex items-center justify-between border-b border-[#252b38] pb-3 mb-4">
          <div className="flex items-center gap-2">
            <AwardIcon className="w-5 h-5 text-amber-400" />
            <h2 className="display-font text-sm font-bold text-slate-100">
              ACHIEVEMENTS ({unlockedBadges.length}/{BADGES.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white cursor-pointer p-1 rounded-md hover:bg-[#252b38]"
            aria-label="Close badges"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {BADGES.map((badge) => {
            const unlocked = unlockedSet.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-lg border p-3 flex items-start gap-3 ${
                  unlocked
                    ? 'bg-[#0f171b] border-emerald-500/40'
                    : 'bg-[#0c0e12] border-[#252b38] opacity-55'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {unlocked ? <BadgeGlyph icon={badge.icon} /> : <LockIcon className="w-5 h-5 text-slate-500" />}
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-100 mb-0.5">
                    {badge.name}
                  </div>
                  <div className="text-xs text-slate-400 leading-snug">{badge.description}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
