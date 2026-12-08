'use client';

import React, { useState } from 'react';
import { useProgress } from '@/context/ProgressContext';
import { exportProgressJson } from '@/lib/progress/storage';
import { Button } from '@/components/ui/Button';
import { BackupIcon, CloseIcon } from '@/components/ui/Icons';

interface SaveDataModalProps {
  open: boolean;
  onClose: () => void;
}

export function SaveDataModal({ open, onClose }: SaveDataModalProps) {
  const { progress, importProgress, syncPythonBaseline, resetProgress } = useProgress();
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
    a.download = `bitward-save-${new Date().toISOString().slice(0, 10)}.json`;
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Save and Load Progress"
    >
      <div className="bw-card-elevated w-full max-w-lg p-6 text-slate-100">
        <div className="flex items-center justify-between gap-4 border-b border-[#252b38] pb-3 mb-4">
          <div className="flex items-center gap-2">
            <BackupIcon className="w-5 h-5 text-emerald-400" />
            <h2 className="display-font text-sm font-bold text-slate-100">
              SAVE &amp; SYNC // JSON BACKUP
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white cursor-pointer p-1 rounded-md hover:bg-[#252b38]"
            aria-label="Close modal"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg bg-[#0c0e12] border border-[#252b38] p-3.5">
            <p className="mono-font text-[11px] font-semibold text-emerald-400 mb-1.5">
              EXPORT PROGRESS
            </p>
            <p className="text-xs text-slate-400 mb-3">
              Back up your XP, level, daily streak, unlocked badges, and code drafts as a JSON file.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="emerald" size="sm" onClick={handleDownload}>
                Download .JSON
              </Button>
              <Button variant="slate" size="sm" onClick={handleCopy}>
                Copy JSON
              </Button>
            </div>
          </div>

          <div className="rounded-lg bg-[#0c0e12] border border-[#252b38] p-3.5">
            <p className="mono-font text-[11px] font-semibold text-amber-400 mb-2">
              IMPORT PROGRESS
            </p>
            <label className="inline-block mb-2 text-xs text-slate-400">
              <span className="mr-2">Load from file:</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileUpload}
                className="text-xs text-slate-200 file:mr-2 file:px-2.5 file:py-1 file:rounded-md file:border file:border-[#343d50] file:bg-[#1b202b] file:text-slate-100 file:cursor-pointer"
              />
            </label>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="...or paste exported JSON here"
              rows={4}
              className="w-full mono-font text-xs rounded-md bg-[#090b0f] border border-[#252b38] p-2.5 text-slate-100 focus:outline-none focus:border-emerald-400"
            />
            <div className="mt-2 flex justify-end">
              <Button variant="amber" size="sm" onClick={handleImportPaste}>
                Restore Save
              </Button>
            </div>
          </div>

          {statusMessage && (
            <div
              className={`rounded-md border p-2.5 text-xs ${
                statusMessage.type === 'ok'
                  ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-200'
                  : 'border-rose-500/50 bg-rose-950/50 text-rose-200'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#252b38] pt-3">
            <div className="flex flex-wrap items-center gap-2">
              {!confirmReset ? (
                <Button variant="rose" size="sm" onClick={handleReset}>
                  Reset Progress
                </Button>
              ) : (
                <>
                  <Button variant="rose" size="sm" onClick={handleReset}>
                    Confirm Wipe?
                  </Button>
                  <Button variant="slate" size="sm" onClick={() => setConfirmReset(false)}>
                    Cancel
                  </Button>
                </>
              )}
              <Button
                variant="slate"
                size="sm"
                onClick={() => {
                  syncPythonBaseline();
                  setStatusMessage({
                    type: 'ok',
                    text: 'Synced Module 1 (Core Foundations) Python progress.',
                  });
                }}
              >
                Sync Python Progress
              </Button>
            </div>
            <Button variant="slate" size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
