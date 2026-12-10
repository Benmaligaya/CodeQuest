'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useProgress } from '@/context/ProgressContext';
import { getLevelInfo } from '@/lib/progress/gamification';
import { playRunClick } from '@/lib/audio/chiptune';
import {
  AwardIcon,
  BackupIcon,
  BrandIcon,
  FlameIcon,
  VolumeOffIcon,
  VolumeOnIcon,
  XpZapIcon,
} from '@/components/ui/Icons';
import { SaveDataModal } from './SaveDataModal';
import { BadgesPopover } from './BadgesPopover';
import { InstallAppButton } from '@/components/pwa/InstallAppButton';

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
      <header className="sticky top-0 z-40 border-b border-[#252b38] bg-[#0c0e12]/90 backdrop-blur-md safe-top">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-2.5">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2 group focus:outline-none">
            <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-emerald-500/40 bg-[#14171f] group-hover:border-emerald-400 transition-colors">
              <BrandIcon className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
            </div>
            <div>
              <span className="display-font text-xs sm:text-sm font-extrabold text-slate-100 tracking-tight block leading-none">
                BITWARD
              </span>
              <span className="mono-font text-[10px] text-emerald-400/90 hidden sm:block mt-0.5">
                CODE SANDBOX &amp; LABS
              </span>
            </div>
          </Link>

          {/* Center Stats: Level + XP Bar + Streak */}
          <div className="flex flex-1 items-center justify-center gap-2 sm:gap-3.5 max-w-xl">
            <div className="flex items-center gap-2 sm:gap-3 flex-1 max-w-xs">
              <span className="mono-font text-[11px] sm:text-xs font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 shrink-0">
                LV {levelInfo.level}
              </span>
              <div className="flex-1 min-w-[76px] sm:min-w-[110px]">
                <div className="flex items-center justify-between text-[10px] sm:text-[11px] mb-1">
                  <span className="mono-font font-semibold text-amber-300 flex items-center gap-1">
                    <XpZapIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
                    {hydrated ? progress.xp : 0} XP
                  </span>
                  <span className="mono-font text-slate-400 hidden sm:inline">
                    {levelInfo.xpIntoLevel}/{levelInfo.xpNeededForNext}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full border border-[#252b38] bg-[#090b0f] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${levelInfo.progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div
              className="flex items-center gap-1 rounded-md border border-[#252b38] bg-[#14171f] px-2 py-1"
              title="Daily Mission Streak"
            >
              <FlameIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              <span className="mono-font text-[11px] sm:text-xs font-semibold text-amber-300">
                {streakCurrent}d
              </span>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <InstallAppButton />

            <button
              type="button"
              onClick={() => setBadgesOpen(true)}
              className="bw-btn bg-[#14171f] text-amber-300 border-[#252b38] hover:border-amber-400/50 px-2 sm:px-2.5 py-1.5 flex items-center gap-1.5 cursor-pointer"
              title="View Badges"
            >
              <AwardIcon className="w-4 h-4 text-amber-400" />
              <span className="mono-font text-xs font-semibold hidden sm:inline">
                {unlockedBadges.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!soundEnabled) {
                  playRunClick(true);
                }
                toggleSound();
              }}
              className="bw-btn bg-[#14171f] text-slate-200 border-[#252b38] hover:border-slate-500 p-1.5 cursor-pointer"
              title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            >
              {soundEnabled ? (
                <VolumeOnIcon className="w-4 h-4 text-slate-300" />
              ) : (
                <VolumeOffIcon className="w-4 h-4 text-rose-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSaveModalOpen(true)}
              className="bw-btn bg-[#14171f] text-emerald-300 border-[#252b38] hover:border-emerald-500/50 px-2 sm:px-2.5 py-1.5 flex items-center gap-1.5 cursor-pointer"
              title="Export or Import Save JSON"
            >
              <BackupIcon className="w-4 h-4 text-emerald-400" />
              <span className="mono-font text-xs font-semibold hidden md:inline">BACKUP</span>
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
