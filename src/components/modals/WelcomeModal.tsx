'use client';

import React, { useState } from 'react';
import { useProgress } from '@/context/ProgressContext';
import { playSuccessChime } from '@/lib/audio/chiptune';
import { Button } from '@/components/ui/Button';
import { CompassIcon, FlameIcon, XpZapIcon } from '@/components/ui/Icons';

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Bitward"
    >
      <div className="bw-card-elevated w-full max-w-2xl p-6 sm:p-7 text-slate-100">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Generated Mascot Portrait */}
          <div className="shrink-0 flex flex-col items-center">
            <div className="rounded-xl border border-emerald-500/40 bg-[#0c0e12] p-2">
              <img
                src={SPRITE_SRC}
                alt="Sage Byte, Bitward Lab Mentor"
                width={136}
                height={136}
                className="pixelated animate-sprite-bob h-34 w-34 rounded-lg object-contain"
              />
            </div>
            <span className="mt-2.5 mono-font text-[10px] font-semibold px-2.5 py-1 rounded-md bg-[#14171f] border border-[#252b38] text-emerald-400">
              SAGE BYTE
            </span>
          </div>

          {/* Studio Welcome Briefing & Name Entry */}
          <form onSubmit={handleStart} className="flex-1 space-y-4">
            <div>
              <div className="mono-font text-[11px] font-semibold text-emerald-400 mb-1">
                BITWARD // STUDIO BRIEFING
              </div>
              <h2 className="display-font text-xl sm:text-2xl font-extrabold text-slate-100">
                WELCOME TO BITWARD
              </h2>
            </div>

            <div className="rounded-lg border border-[#252b38] bg-[#0c0e12] p-3.5 text-sm text-slate-300 leading-relaxed space-y-2.5">
              <p>
                Welcome to your personal browser coding studio. Run Python 3 scripts via Pyodide
                and live HTML/CSS/JS sandboxes directly in-browser with zero backend setup.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs mono-font">
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <CompassIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>Track Roadmaps</span>
                </div>
                <div className="flex items-center gap-1.5 text-amber-300">
                  <XpZapIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>Earn XP &amp; Levels</span>
                </div>
                <div className="flex items-center gap-1.5 text-teal-300">
                  <FlameIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>Build Streaks</span>
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="welcome-hero-name"
                className="block mono-font text-[11px] font-semibold text-slate-400 mb-1.5"
              >
                BUILDER HANDLE (OPTIONAL)
              </label>
              <input
                id="welcome-hero-name"
                type="text"
                maxLength={24}
                value={heroNameInput}
                onChange={(e) => setHeroNameInput(e.target.value)}
                placeholder="Adventurer"
                className="w-full mono-font text-sm rounded-md bg-[#090b0f] border border-[#252b38] px-3 py-2 text-slate-100 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="mono-font text-[11px] text-slate-400">
                Progress auto-saves locally (export anytime via BACKUP)
              </span>
              <Button type="submit" variant="emerald" size="md">
                START BUILDING →
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
