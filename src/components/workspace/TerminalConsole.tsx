'use client';

import React from 'react';
import { RuntimeStatus } from '@/lib/runners/types';
import { TerminalPixelIcon } from '@/components/ui/PixelIcons';

interface TerminalConsoleProps {
  stdout: string;
  stderr: string;
  runtimeStatus?: RuntimeStatus;
  showRuntimeBadge?: boolean;
  onClear: () => void;
  stdinValue?: string;
  onStdinChange?: (val: string) => void;
  showStdinBox?: boolean;
  hasTestInputs?: boolean;
}

const STATUS_LABEL: Record<RuntimeStatus, { text: string; color: string }> = {
  idle: { text: 'PYTHON IDLE', color: 'text-[#9fb0d9] border-[#2e3f6e]' },
  loading: { text: 'LOADING PYODIDE…', color: 'text-[#facc15] border-[#facc15]' },
  ready: { text: 'PYTHON 3 READY', color: 'text-[#34d399] border-[#34d399]' },
  running: { text: 'RUNNING…', color: 'text-[#38bdf8] border-[#38bdf8]' },
  error: { text: 'RUNTIME ERROR', color: 'text-[#fb7185] border-[#fb7185]' },
};

export function TerminalConsole({
  stdout,
  stderr,
  runtimeStatus = 'ready',
  showRuntimeBadge = true,
  onClear,
  stdinValue = '',
  onStdinChange,
  showStdinBox = false,
  hasTestInputs = false,
}: TerminalConsoleProps) {
  const statusInfo = STATUS_LABEL[runtimeStatus];

  return (
    <div className="flex h-full flex-col bg-[#070b16] border-t-2 border-[#2e3f6e]">
      <div className="flex items-center justify-between gap-2 border-b border-[#1e2c52] bg-[#0d1428] px-3 py-1.5">
        <div className="flex items-center gap-2">
          <TerminalPixelIcon className="w-4 h-4" />
          <span className="pixel-font text-[9px] text-[#eef2ff]">TERMINAL</span>
          {showRuntimeBadge && (
            <span
              className={`pixel-font text-[8px] px-1.5 py-0.5 border bg-[#070b16] ${statusInfo.color}`}
            >
              {statusInfo.text}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onClear}
          className="mono-font text-[11px] text-[#9fb0d9] hover:text-white cursor-pointer"
        >
          Clear
        </button>
      </div>

      {showStdinBox && onStdinChange && (
        <div className="border-b border-[#1e2c52] bg-[#0b1020] px-3 py-2">
          <div className="flex items-center justify-between gap-2 mb-1">
            <label
              htmlFor="stdin-input"
              className="pixel-font text-[8px] text-[#38bdf8]"
            >
              STDIN FOR input() (ONE LINE PER PROMPT)
            </label>
            {hasTestInputs && (
              <span className="mono-font text-[10px] text-[#9fb0d9]">
                Check uses quest test inputs automatically
              </span>
            )}
          </div>
          <textarea
            id="stdin-input"
            rows={2}
            value={stdinValue}
            onChange={(e) => onStdinChange(e.target.value)}
            placeholder="Type input values here for free Run (e.g. pyrite)"
            className="w-full mono-font text-xs bg-[#070b16] border border-[#2e3f6e] px-2 py-1 text-[#eef2ff] focus:outline-none focus:border-[#38bdf8]"
          />
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3 mono-font text-xs leading-relaxed">
        {!stdout && !stderr ? (
          <span className="text-[#475569]">
            &gt; Ready. Click &quot;Run&quot; (Ctrl+Enter) to execute or &quot;Check&quot; to grade.
          </span>
        ) : (
          <>
            {stdout && (
              <pre className="whitespace-pre-wrap text-[#e2e8f0]">{stdout}</pre>
            )}
            {stderr && (
              <pre className="whitespace-pre-wrap text-[#fb7185] mt-2">{stderr}</pre>
            )}
          </>
        )}
      </div>
    </div>
  );
}
