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

export interface TestCaseResult {
  id: string;
  label: string;
  hidden: boolean;
  passed: boolean;
  expected?: string;
  actual?: string;
  error?: string;
}

export interface TestRunResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  timedOut?: boolean;
  testResults: TestCaseResult[];
}

export type SqlCell = string | number | null;

export interface SqlRunResult {
  ok: boolean;
  columns: string[];
  rows: SqlCell[][];
  error?: string;
  timedOut?: boolean;
}
