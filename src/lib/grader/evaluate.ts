import { Check, WebStarterFiles } from '@/lib/content/schema';
import { AssertionResult } from '@/lib/runners/types';

export interface CheckOutcome {
  id: string;
  label: string;
  passed: boolean;
  message?: string;
}

export interface GradeResult {
  passed: boolean;
  checks: CheckOutcome[];
}

export interface EvaluateInput {
  checks: Check[];
  stdout: string;
  stderr: string;
  timedOut?: boolean;
  assertionResults: AssertionResult[];
  code?: string;
  webFiles?: WebStarterFiles;
}

function getSourceForPattern(
  target: 'python' | 'html' | 'css' | 'js' | undefined,
  code: string | undefined,
  webFiles: WebStarterFiles | undefined
): string {
  if (target === 'html') return webFiles?.html ?? '';
  if (target === 'css') return webFiles?.css ?? '';
  if (target === 'js') return webFiles?.js ?? '';
  return code ?? webFiles?.js ?? '';
}

export function evaluateChecks(input: EvaluateInput): GradeResult {
  const { checks, stdout, stderr, timedOut, assertionResults, code, webFiles } = input;
  const assertionMap = new Map(assertionResults.map((a) => [a.id, a]));
  const hasRuntimeFailure = Boolean(timedOut || stderr.trim().length > 0);

  const outcomes: CheckOutcome[] = checks.map((check) => {
    if (check.type === 'code_pattern') {
      const targetText = getSourceForPattern(check.target, code, webFiles);
      const regex = new RegExp(check.pattern, check.flags ?? '');
      const matched = regex.test(targetText);
      return {
        id: check.id,
        label: check.label,
        passed: matched,
        message: matched ? undefined : 'Required code pattern not found in your solution.',
      };
    }

    if (hasRuntimeFailure) {
      return {
        id: check.id,
        label: check.label,
        passed: false,
        message: timedOut
          ? 'Code timed out before check could pass.'
          : 'Fix runtime/syntax errors in the console first.',
      };
    }

    switch (check.type) {
      case 'stdout_exact': {
        const actual = check.trim ? stdout.trim() : stdout;
        const expected = check.trim ? check.expected.trim() : check.expected;
        const normalizedActual = actual.replace(/\r\n/g, '\n');
        const normalizedExpected = expected.replace(/\r\n/g, '\n');
        const passed = normalizedActual === normalizedExpected;
        return {
          id: check.id,
          label: check.label,
          passed,
          message: passed
            ? undefined
            : `Expected "${normalizedExpected}", got "${normalizedActual || '(empty)'}"`,
        };
      }
      case 'stdout_contains': {
        const actual = check.caseInsensitive ? stdout.toLowerCase() : stdout;
        const expected = check.caseInsensitive ? check.expected.toLowerCase() : check.expected;
        const passed = actual.includes(expected);
        return {
          id: check.id,
          label: check.label,
          passed,
          message: passed ? undefined : `Output did not include "${check.expected}".`,
        };
      }
      case 'stdout_regex': {
        const regex = new RegExp(check.pattern, check.flags ?? '');
        const passed = regex.test(stdout);
        return {
          id: check.id,
          label: check.label,
          passed,
          message: passed ? undefined : 'Console output did not match expected format.',
        };
      }
      case 'python_assert': {
        const res = assertionMap.get(check.id);
        if (!res) {
          return {
            id: check.id,
            label: check.label,
            passed: false,
            message: 'Assertion did not run.',
          };
        }
        return {
          id: check.id,
          label: check.label,
          passed: res.passed,
          message: res.message,
        };
      }
    }
  });

  return {
    passed: outcomes.every((o) => o.passed),
    checks: outcomes,
  };
}
