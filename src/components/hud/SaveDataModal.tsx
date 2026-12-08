'use client';

import React, { useState } from 'react';
import { useProgress } from '@/context/ProgressContext';
import { exportProgressJson } from '@/lib/progress/storage';
import { PixelButton } from '@/components/ui/PixelButton';
import { FloppyIcon } from '@/components/ui/PixelIcons';

interface SaveDataModalProps {
  open: boolean;
  onClose: () => void;
}

export function SaveDataModal({ open, onClose }: SaveDataModalProps) {
  const { progress, importProgress, resetProgress } = useProgress();
  const [importText, setImportText] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const handleDownload = () => {
    const json = exportProgressJson(progress);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codequest-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage({ type: 'ok', text: 'Save file exported!' });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exportProgressJson(progress));
      setStatusMessage({ type: 'ok', text: 'Copied save JSON to clipboard!' });
    } catch {
      setStatusMessage({ type: 'err', text: 'Could not access clipboard. Use Download JSON instead.' });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setImportText(text);
      const res = importProgress(text);
      if (res.ok) {
        setStatusMessage({ type: 'ok', text: 'Save file loaded successfully!' });
      } else {
        setStatusMessage({ type: 'err', text: res.error });
      }
    };
    reader.readAsText(file);
  };

  const handleImportPaste = () => {
    if (!importText.trim()) {
      setStatusMessage({ type: 'err', text: 'Paste save JSON or pick a .json file first.' });
      return;
    }
    const res = importProgress(importText);
    if (res.ok) {
      setStatusMessage({ type: 'ok', text: 'Progress restored from JSON!' });
    } else {
      setStatusMessage({ type: 'err', text: res.error });
    }
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetProgress();
    setConfirmReset(false);
    setStatusMessage({ type: 'ok', text: 'Progress reset to Level 1.' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Save and Load Progress"
    >
      <div className="pixel-panel-elevated w-full max-w-lg p-6 text-[#eef2ff]">
        <div className="flex items-center justify-between gap-4 border-b-2 border-[#2e3f6e] pb-3 mb-4">
          <div className="flex items-center gap-2">
            <FloppyIcon className="w-5 h-5" />
            <h2 className="pixel-font text-xs text-[#facc15]">MEMORY CARD // SAVE &amp; LOAD</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-font text-xs text-[#9fb0d9] hover:text-white cursor-pointer px-2 py-1"
            aria-label="Close modal"
          >
            [X]
          </button>
        </div>

        <div className="space-y-4">
          <div className="bg-[#0b1020] border-2 border-[#2e3f6e] p-3">
            <p className="pixel-font text-[10px] text-[#38bdf8] mb-2">EXPORT PROGRESS</p>
            <p className="text-xs text-[#9fb0d9] mb-3">
              Back up your XP, level, daily streak, unlocked badges, and code drafts as a JSON file.
            </p>
            <div className="flex flex-wrap gap-2">
              <PixelButton variant="cyan" size="sm" onClick={handleDownload}>
                Download .JSON
              </PixelButton>
              <PixelButton variant="slate" size="sm" onClick={handleCopy}>
                Copy JSON
              </PixelButton>
            </div>
          </div>

          <div className="bg-[#0b1020] border-2 border-[#2e3f6e] p-3">
            <p className="pixel-font text-[10px] text-[#34d399] mb-2">IMPORT PROGRESS</p>
            <label className="inline-block mb-2 text-xs text-[#9fb0d9]">
              <span className="mr-2">Load from file:</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileUpload}
                className="text-xs text-[#eef2ff] file:mr-2 file:px-2 file:py-1 file:border-2 file:border-[#4962a6] file:bg-[#1b2644] file:text-[#eef2ff] file:cursor-pointer"
              />
            </label>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="...or paste exported JSON here"
              rows={4}
              className="w-full mono-font text-xs bg-[#080c18] border-2 border-[#2e3f6e] p-2 text-[#eef2ff] focus:outline-none focus:border-[#38bdf8]"
            />
            <div className="mt-2 flex justify-end">
              <PixelButton variant="emerald" size="sm" onClick={handleImportPaste}>
                Restore Save
              </PixelButton>
            </div>
          </div>

          {statusMessage && (
            <div
              className={`border-2 p-2.5 text-xs ${
                statusMessage.type === 'ok'
                  ? 'border-[#34d399] bg-[#052e16]/60 text-[#a7f3d0]'
                  : 'border-[#fb7185] bg-[#4c0519]/60 text-[#fecdd3]'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          <div className="flex items-center justify-between border-t-2 border-[#2e3f6e] pt-3">
            {!confirmReset ? (
              <PixelButton variant="coral" size="sm" onClick={handleReset}>
                Reset Progress
              </PixelButton>
            ) : (
              <div className="flex items-center gap-2">
                <PixelButton variant="coral" size="sm" onClick={handleReset}>
                  Confirm Wipe?
                </PixelButton>
                <PixelButton variant="slate" size="sm" onClick={() => setConfirmReset(false)}>
                  Cancel
                </PixelButton>
              </div>
            )}
            <PixelButton variant="slate" size="sm" onClick={onClose}>
              Done
            </PixelButton>
          </div>
        </div>
      </div>
    </div>
  );
}
