'use client';

import React from 'react';
import { RuntimeStatus } from '@/lib/runners/types';
import { TerminalIcon } from '@/components/ui/Icons';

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
  idle: { text: 'PYTHON IDLE', color: 'text-slate-400 border-[#252b38]' },
  loading: { text: 'LOADING PYODIDE…', color: 'text-amber-300 border-amber-400/50' },
  ready: { text: 'PYTHON 3 READY', color: 'text-emerald-300 border-emerald-500/50' },
  running: { text: 'RUNNING…', color: 'text-teal-300 border-teal-400/50' },
  error: { text: 'RUNTIME ERROR', color: 'text-rose-300 border-rose-500/50' },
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
    <div className="flex h-full flex-col bg-[#090b0f] border-t border-[#252b38]">
      <div className="flex items-center justify-between gap-2 border-b border-[#252b38] bg-[#14171f] px-3 py-1.5">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-emerald-400" />
          <span className="mono-font text-[11px] font-semibold text-slate-200">TERMINAL</span>
          {showRuntimeBadge && (
            <span
              className={`mono-font text-[10px] px-2 py-0.5 rounded-sm border bg-[#090b0f] ${statusInfo.color}`}
            >
              {statusInfo.text}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onClear}
          className="mono-font text-[11px] text-slate-400 hover:text-white cursor-pointer"
        >
          Clear
        </button>
      </div>

      {showStdinBox && onStdinChange && (
        <div className="border-b border-[#252b38] bg-[#0c0e12] px-3 py-2">
          <div className="flex items-center justify-between gap-2 mb-1">
            <label
              htmlFor="stdin-input"
              className="mono-font text-[10px] font-semibold text-teal-400"
            >
              STDIN FOR input() (ONE LINE PER PROMPT)
            </label>
            {hasTestInputs && (
              <span className="mono-font text-[10px] text-slate-400">
                Check uses automated test inputs
              </span>
            )}
          </div>
          <textarea
            id="stdin-input"
            rows={2}
            value={stdinValue}
            onChange={(e) => onStdinChange(e.target.value)}
            placeholder="Type input values here for free Run (e.g. pyrite)"
            className="w-full mono-font text-xs rounded-md bg-[#090b0f] border border-[#252b38] px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-emerald-400"
          />
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3 mono-font text-xs leading-relaxed">
        {!stdout && !stderr ? (
          <span className="text-slate-500">
            &gt; Ready. Click &quot;Run&quot; (Ctrl+Enter) to execute or &quot;Check&quot; to grade.
          </span>
        ) : (
          <>
            {stdout && <pre className="whitespace-pre-wrap text-slate-100">{stdout}</pre>}
            {stderr && <pre className="whitespace-pre-wrap text-rose-400 mt-2">{stderr}</pre>}
          </>
        )}
      </div>
    </div>
  );
}
