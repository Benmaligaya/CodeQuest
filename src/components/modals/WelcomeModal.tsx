'use client';

import React, { useState } from 'react';
import { useProgress } from '@/context/ProgressContext';
import { playSuccessChime } from '@/lib/audio/chiptune';
import { PixelButton } from '@/components/ui/PixelButton';
import { CoinStarIcon, FlameIcon, SwordIcon } from '@/components/ui/PixelIcons';

const SPRITE_SRC = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/sprites/code-mage.png`;

export function WelcomeModal() {
  const { progress, hydrated, dismissWelcome } = useProgress();
  const [heroNameInput, setHeroNameInput] = useState('');

  if (!hydrated || progress.hasSeenWelcome) {
    return null;
  }

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    playSuccessChime(progress.settings.soundEnabled);
    dismissWelcome(heroNameInput);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to CodéQuest"
    >
      <div className="pixel-panel-elevated w-full max-w-2xl p-5 sm:p-7 text-[#eef2ff]">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Generated 16-bit Pixel Mascot Sprite */}
          <div className="shrink-0 flex flex-col items-center">
            <div className="border-2 border-[#facc15] bg-[#0b1020] p-2 shadow-[4px_4px_0_#050814]">
              <img
                src={SPRITE_SRC}
                alt="Sage Byte, 16-bit Pixel Code Wizard"
                width={144}
                height={144}
                className="pixelated animate-sprite-bob h-36 w-36 object-contain"
              />
            </div>
            <span className="mt-2.5 pixel-font text-[9px] px-2 py-1 bg-[#1b2644] border border-[#38bdf8] text-[#38bdf8]">
              SAGE BYTE
            </span>
          </div>

          {/* RPG Dialogue & Name Entry */}
          <form onSubmit={handleStart} className="flex-1 space-y-4">
            <div>
              <div className="pixel-font text-[9px] text-[#34d399] mb-1.5">
                GUILD MENTOR // FIRST-TIME BRIEFING
              </div>
              <h2 className="pixel-font text-sm sm:text-base text-[#facc15] leading-relaxed">
                WELCOME TO CODÉQUEST!
              </h2>
            </div>

            <div className="border-2 border-[#2e3f6e] bg-[#0b1020] p-3.5 text-xs sm:text-sm text-[#dce4ff] leading-relaxed space-y-2.5">
              <p>
                &ldquo;Hail, traveler! You&apos;ve entered the 16-bit Code Sanctuary. Every realm
                here runs right in your browser — Python 3 spells via Pyodide and live HTML/CSS/JS
                forges.&rdquo;
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px] mono-font">
                <div className="flex items-center gap-1.5 text-[#38bdf8]">
                  <SwordIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>Unlock Skill Trees</span>
                </div>
                <div className="flex items-center gap-1.5 text-[#facc15]">
                  <CoinStarIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>Earn XP &amp; Level Up</span>
                </div>
                <div className="flex items-center gap-1.5 text-[#fb923c]">
                  <FlameIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>Keep Daily Streaks</span>
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="welcome-hero-name"
                className="block pixel-font text-[9px] text-[#9fb0d9] mb-1.5"
              >
                ENTER YOUR HERO NAME (OPTIONAL)
              </label>
              <input
                id="welcome-hero-name"
                type="text"
                maxLength={24}
                value={heroNameInput}
                onChange={(e) => setHeroNameInput(e.target.value)}
                placeholder="Adventurer"
                className="w-full mono-font text-sm bg-[#090e1c] border-2 border-[#2e3f6e] px-3 py-2 text-[#eef2ff] focus:outline-none focus:border-[#38bdf8]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="mono-font text-[11px] text-[#9fb0d9]">
                Progress auto-saves locally (export anytime via SAVE)
              </span>
              <PixelButton type="submit" variant="gold" size="md">
                BEGIN MY QUEST →
              </PixelButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
