'use client';

import React from 'react';
import { BADGES, BadgeDefinition } from '@/lib/progress/gamification';
import {
  CoinStarIcon,
  FlameIcon,
  LockIcon,
  SparklesPixelIcon,
  SwordIcon,
  TrophyIcon,
} from '@/components/ui/PixelIcons';

function BadgeGlyph({ icon }: { icon: BadgeDefinition['icon'] }) {
  switch (icon) {
    case 'sword':
      return <SwordIcon className="w-5 h-5" />;
    case 'sparkles':
      return <SparklesPixelIcon className="w-5 h-5" />;
    case 'trophy':
      return <TrophyIcon className="w-5 h-5" />;
    case 'flame':
      return <FlameIcon className="w-5 h-5" />;
    case 'coin':
      return <CoinStarIcon className="w-5 h-5" />;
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Unlocked Badges"
    >
      <div className="pixel-panel-elevated w-full max-w-lg p-6">
        <div className="flex items-center justify-between border-b-2 border-[#2e3f6e] pb-3 mb-4">
          <div className="flex items-center gap-2">
            <TrophyIcon className="w-5 h-5" />
            <h2 className="pixel-font text-xs text-[#facc15]">
              TROPHY CASE ({unlockedBadges.length}/{BADGES.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-font text-xs text-[#9fb0d9] hover:text-white cursor-pointer px-2 py-1"
          >
            [X]
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {BADGES.map((badge) => {
            const unlocked = unlockedSet.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`border-2 p-3 flex items-start gap-3 ${
                  unlocked
                    ? 'bg-[#0d1730] border-[#facc15]'
                    : 'bg-[#090e1c] border-[#253359] opacity-60'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {unlocked ? <BadgeGlyph icon={badge.icon} /> : <LockIcon className="w-5 h-5" />}
                </div>
                <div>
                  <div className="pixel-font text-[10px] text-[#eef2ff] mb-1">
                    {badge.name}
                  </div>
                  <div className="text-xs text-[#9fb0d9] leading-snug">{badge.description}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
