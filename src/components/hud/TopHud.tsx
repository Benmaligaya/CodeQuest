'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useProgress } from '@/context/ProgressContext';
import { getLevelInfo } from '@/lib/progress/gamification';
import {
  CoinStarIcon,
  FlameIcon,
  FloppyIcon,
  SwordIcon,
  TrophyIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from '@/components/ui/PixelIcons';
import { SaveDataModal } from './SaveDataModal';
import { BadgesPopover } from './BadgesPopover';

export function TopHud() {
  const { progress, hydrated, toggleSound } = useProgress();
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [badgesOpen, setBadgesOpen] = useState(false);

  const levelInfo = getLevelInfo(hydrated ? progress.xp : 0);
  const streakCurrent = hydrated ? progress.streak.current : 0;
  const unlockedBadges = hydrated ? progress.unlockedBadges : [];
  const soundEnabled = hydrated ? progress.settings.soundEnabled : true;

  return (
    <>
      <header className="sticky top-0 z-40 border-b-2 border-[#2e3f6e] bg-[#0d1428]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            <div className="flex h-8 w-8 items-center justify-center border-2 border-[#38bdf8] bg-[#131b31] shadow-[2px_2px_0_#050814] group-hover:translate-y-[-1px] transition-transform">
              <SwordIcon className="w-5 h-5" />
            </div>
            <div>
              <span className="pixel-font text-xs text-[#facc15] tracking-wider block">
                CODÉQUEST
              </span>
              <span className="text-[10px] text-[#9fb0d9] hidden sm:block">
                16-BIT CODE SANCTUARY
              </span>
            </div>
          </Link>

          {/* Center Stats: Level + XP Bar + Streak */}
          <div className="flex flex-1 items-center justify-center gap-4 max-w-xl">
            <div className="flex items-center gap-2.5 flex-1 max-w-xs">
              <span className="pixel-font text-[10px] px-2 py-1 bg-[#facc15] text-[#0b1020] border-2 border-[#fef08a] shadow-[2px_2px_0_#050814] shrink-0">
                LV {levelInfo.level}
              </span>
              <div className="flex-1 min-w-[110px]">
                <div className="flex items-center justify-between text-[10px] mb-1">
                  <span className="pixel-font text-[#38bdf8] flex items-center gap-1">
                    <CoinStarIcon className="w-3 h-3" />
                    {hydrated ? progress.xp : 0} XP
                  </span>
                  <span className="mono-font text-[#9fb0d9]">
                    {levelInfo.xpIntoLevel}/{levelInfo.xpNeededForNext}
                  </span>
                </div>
                <div className="h-3 w-full border-2 border-[#2e3f6e] bg-[#070b16] p-[1px]">
                  <div
                    className="h-full bg-gradient-to-r from-[#38bdf8] via-[#34d399] to-[#facc15] animate-xp-shimmer transition-all duration-300"
                    style={{ width: `${levelInfo.progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div
              className="flex items-center gap-1.5 border-2 border-[#2e3f6e] bg-[#131b31] px-2.5 py-1 shadow-[2px_2px_0_#050814]"
              title="Daily Quest Streak"
            >
              <FlameIcon className="w-4 h-4" />
              <span className="pixel-font text-[10px] text-[#fb923c]">
                {streakCurrent}d
              </span>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBadgesOpen(true)}
              className="pixel-btn bg-[#1b2644] text-[#facc15] border-[#4962a6] px-2.5 py-1.5 flex items-center gap-1.5 cursor-pointer"
              title="View Badges"
            >
              <TrophyIcon className="w-4 h-4" />
              <span className="pixel-font text-[10px] hidden sm:inline">
                {unlockedBadges.length}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              className="pixel-btn bg-[#1b2644] text-[#eef2ff] border-[#4962a6] p-1.5 cursor-pointer"
              title={soundEnabled ? 'Mute 8-bit SFX' : 'Enable 8-bit SFX'}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            >
              {soundEnabled ? (
                <VolumeOnIcon className="w-4 h-4" />
              ) : (
                <VolumeOffIcon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSaveModalOpen(true)}
              className="pixel-btn bg-[#1b2644] text-[#38bdf8] border-[#4962a6] px-2.5 py-1.5 flex items-center gap-1.5 cursor-pointer"
              title="Export or Import Save JSON"
            >
              <FloppyIcon className="w-4 h-4" />
              <span className="pixel-font text-[10px] hidden md:inline">SAVE</span>
            </button>
          </div>
        </div>
      </header>

      <SaveDataModal open={saveModalOpen} onClose={() => setSaveModalOpen(false)} />
      <BadgesPopover
        open={badgesOpen}
        unlockedBadges={unlockedBadges}
        onClose={() => setBadgesOpen(false)}
      />
    </>
  );
}
