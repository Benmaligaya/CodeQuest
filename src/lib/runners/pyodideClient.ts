'use client';

import { AssertionInput, RunResult, RuntimeStatus } from './types';

interface PendingRequest {
  resolve: (result: RunResult) => void;
  timer: ReturnType<typeof setTimeout>;
}

type StatusListener = (status: RuntimeStatus, error?: string) => void;

class PyodideClient {
  private worker: Worker | null = null;
  private status: RuntimeStatus = 'idle';
  private lastError: string | undefined;
  private listeners = new Set<StatusListener>();
  private pending = new Map<string, PendingRequest>();

  private setStatus(next: RuntimeStatus, error?: string) {
    this.status = next;
    this.lastError = error;
    for (const listener of this.listeners) {
      listener(next, error);
    }
  }

  subscribe(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.status, this.lastError);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    const worker = new Worker(`${basePath}/workers/pyodide-worker.js`);
    worker.onmessage = (event) => {
      const msg = event.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'status') {
        this.setStatus(msg.status, msg.error);
        return;
      }
      if (msg.type === 'result' && msg.requestId) {
        const entry = this.pending.get(msg.requestId);
        if (entry) {
          clearTimeout(entry.timer);
          this.pending.delete(msg.requestId);
          entry.resolve({
            ok: Boolean(msg.ok),
            stdout: String(msg.stdout ?? ''),
            stderr: String(msg.stderr ?? ''),
            assertionResults: Array.isArray(msg.assertionResults) ? msg.assertionResults : [],
          });
        }
      }
    };
    worker.onerror = (err) => {
      this.setStatus('error', err.message || 'Python worker error');
    };
    this.worker = worker;
    return worker;
  }

  preload() {
    if (typeof window === 'undefined') return;
    const worker = this.ensureWorker();
    if (this.status === 'idle') {
      worker.postMessage({ type: 'preload' });
    }
  }

  private resetWorkerAfterTimeout() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.setStatus('idle');
    this.preload();
  }

  runPython(options: {
    code: string;
    stdinLines?: string[];
    assertions?: AssertionInput[];
    timeoutMs?: number;
  }): Promise<RunResult> {
    if (typeof window === 'undefined') {
      return Promise.resolve({
        ok: false,
        stdout: '',
        stderr: 'Python runtime is only available in the browser.',
        assertionResults: [],
      });
    }

    const { code, stdinLines = [], assertions = [], timeoutMs = 5000 } = options;
    const worker = this.ensureWorker();
    const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    return new Promise<RunResult>((resolve) => {
      const effectiveTimeout = this.status === 'ready' ? timeoutMs : Math.max(timeoutMs, 25000);
      const timer = setTimeout(() => {
        this.pending.delete(requestId);
        this.resetWorkerAfterTimeout();
        resolve({
          ok: false,
          stdout: '',
          stderr: 'Execution timed out after 5s — check for an infinite loop!',
          timedOut: true,
          assertionResults: [],
        });
      }, effectiveTimeout);

      this.pending.set(requestId, { resolve, timer });
      worker.postMessage({
        type: 'run',
        requestId,
        code,
        stdinLines,
        assertions,
      });
    });
  }
}

export const pyodideClient = new PyodideClient();
