export type RuntimeStatus = 'idle' | 'loading' | 'ready' | 'running' | 'error';

export interface AssertionInput {
  id: string;
  assertion: string;
}

export interface AssertionResult {
  id: string;
  passed: boolean;
  message?: string;
}

export interface RunResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  timedOut?: boolean;
  assertionResults: AssertionResult[];
}
