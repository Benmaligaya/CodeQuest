'use client';

import React, { useEffect, useMemo } from 'react';
import { WebStarterFiles } from '@/lib/content/schema';
import { buildSandboxedSrcDoc, WebConsoleMessage } from '@/lib/runners/webRunner';

interface WebPreviewFrameProps {
  files: WebStarterFiles;
  runId: string;
  onConsoleMessage: (msg: WebConsoleMessage) => void;
  onFrameLoaded?: (loadedRunId: string) => void;
}

export function WebPreviewFrame({
  files,
  runId,
  onConsoleMessage,
  onFrameLoaded,
}: WebPreviewFrameProps) {
  const srcDoc = useMemo(() => buildSandboxedSrcDoc(files, runId), [files, runId]);

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const data = event.data as Partial<WebConsoleMessage> | null;
      if (!data || data.source !== 'bitward-preview') return;
      if (data.runId !== runId) return;
      onConsoleMessage({
        source: 'bitward-preview',
        runId: data.runId,
        level: data.level === 'error' || data.level === 'warn' ? data.level : 'log',
        text: String(data.text ?? ''),
      });
    };

    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [runId, onConsoleMessage]);

  return (
    <div className="flex h-full flex-col bg-[#090b0f]">
      <div className="flex items-center justify-between border-b border-[#252b38] bg-[#14171f] px-3 py-1.5">
        <span className="mono-font text-[11px] font-semibold text-amber-300">
          LIVE SANDBOX PREVIEW
        </span>
        <span className="mono-font text-[10px] text-slate-400">
          sandbox=&quot;allow-scripts&quot;
        </span>
      </div>
      <div className="flex-1 bg-[#0c0e12]">
        <iframe
          key={runId}
          title="Web Sandbox Preview"
          sandbox="allow-scripts"
          srcDoc={srcDoc}
          onLoad={() => onFrameLoaded?.(runId)}
          className="h-full w-full border-0 bg-white/5"
        />
      </div>
    </div>
  );
}
