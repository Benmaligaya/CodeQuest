'use client';

import { TestRunResult } from './types';

export interface JsTestCaseInput {
  id: string;
  label: string;
  hidden?: boolean;
  jsCall: string;
  expectedJson: string;
}

class JsWorkerClient {
  private worker: Worker | null = null;

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
    this.worker = new Worker(`${basePath}/workers/js-worker.js`);
    return this.worker;
  }

  private resetWorker() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }

  runTests(options: {
    code: string;
    testCases: JsTestCaseInput[];
    timeoutMs?: number;
  }): Promise<TestRunResult> {
    if (typeof window === 'undefined') {
      return Promise.resolve({
        ok: false,
        stdout: '',
        stderr: 'JavaScript runner is only available in the browser.',
        testResults: [],
      });
    }

    const { code, testCases, timeoutMs = 5000 } = options;
    const worker = this.ensureWorker();
    const requestId = `js_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    return new Promise<TestRunResult>((resolve) => {
      const timer = setTimeout(() => {
        this.resetWorker();
        resolve({
          ok: false,
          stdout: '',
          stderr: 'Execution timed out after 5s — check for an infinite loop!',
          timedOut: true,
          testResults: [],
        });
      }, timeoutMs);

      const handleMessage = (event: MessageEvent) => {
        const msg = event.data;
        if (!msg || msg.type !== 'result' || msg.requestId !== requestId) return;
        clearTimeout(timer);
        worker.removeEventListener('message', handleMessage);
        resolve({
          ok: Boolean(msg.ok),
          stdout: String(msg.stdout ?? ''),
          stderr: String(msg.stderr ?? ''),
          testResults: Array.isArray(msg.testResults) ? msg.testResults : [],
        });
      };

      worker.addEventListener('message', handleMessage);
      worker.postMessage({
        type: 'run_tests',
        requestId,
        code,
        testCases,
      });
    });
  }
}

export const jsWorkerClient = new JsWorkerClient();
