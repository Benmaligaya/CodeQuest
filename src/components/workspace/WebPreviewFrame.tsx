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
      if (!data || data.source !== 'codedex-preview') return;
      if (data.runId !== runId) return;
      onConsoleMessage({
        source: 'codedex-preview',
        runId: data.runId,
        level: data.level === 'error' || data.level === 'warn' ? data.level : 'log',
        text: String(data.text ?? ''),
      });
    };

    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [runId, onConsoleMessage]);

  return (
    <div className="flex h-full flex-col bg-[#090e1c]">
      <div className="flex items-center justify-between border-b border-[#1e2c52] bg-[#0d1428] px-3 py-1.5">
        <span className="pixel-font text-[9px] text-[#38bdf8]">
          LIVE SANDBOX PREVIEW
        </span>
        <span className="mono-font text-[10px] text-[#9fb0d9]">
          sandbox=&quot;allow-scripts&quot;
        </span>
      </div>
      <div className="flex-1 bg-[#0b1020]">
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
