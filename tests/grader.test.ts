import { describe, expect, it } from 'vitest';
import { Check } from '@/lib/content/schema';
import { evaluateChecks } from '@/lib/grader/evaluate';

describe('auto-grader evaluateChecks', () => {
  it('passes stdout_exact, stdout_contains, stdout_regex, python_assert, and code_pattern', () => {
    const checks: Check[] = [
      { id: 'c1', label: 'Exact output', type: 'stdout_exact', expected: '125', trim: true },
      { id: 'c2', label: 'Contains', type: 'stdout_contains', expected: 'Gate Unlocked!', caseInsensitive: false },
      { id: 'c3', label: 'Regex', type: 'stdout_regex', pattern: 'Torch\\s+\\d+' },
      { id: 'c4', label: 'Assert', type: 'python_assert', assertion: 'assert total_hp == 125' },
      { id: 'c5', label: 'Pattern', type: 'code_pattern', pattern: '\\bfor\\b' },
    ];

    const result = evaluateChecks({
      checks,
      stdout: '125\nGate Unlocked!\nTorch 1\n',
      stderr: '',
      assertionResults: [{ id: 'c4', passed: true }],
      code: 'for i in range(5): pass',
    });

    // c1 trims whole stdout so it won't equal '125' with extra lines, verify individual behavior:
    expect(result.checks[1].passed).toBe(true);
    expect(result.checks[2].passed).toBe(true);
    expect(result.checks[3].passed).toBe(true);
    expect(result.checks[4].passed).toBe(true);
    expect(result.checks[0].passed).toBe(false);
  });

  it('passes stdout_exact when trimmed output matches', () => {
    const result = evaluateChecks({
      checks: [{ id: 'c1', label: 'Exact', type: 'stdout_exact', expected: 'Hello, Adventurer!', trim: true }],
      stdout: 'Hello, Adventurer!\n',
      stderr: '',
      assertionResults: [],
      code: 'print("Hello, Adventurer!")',
    });
    expect(result.passed).toBe(true);
  });

  it('evaluates web code_pattern targets independently across html/css/js', () => {
    const checks: Check[] = [
      { id: 'h1', label: 'Has h1', type: 'code_pattern', target: 'html', pattern: '<h1\\b' },
      { id: 'css', label: 'Has border', type: 'code_pattern', target: 'css', pattern: 'border\\s*:' },
      { id: 'log', label: 'Logs vow', type: 'stdout_contains', expected: 'Quest Accepted!', caseInsensitive: false },
    ];

    const result = evaluateChecks({
      checks,
      stdout: 'Quest Accepted!',
      stderr: '',
      assertionResults: [],
      webFiles: {
        html: '<h1>Aria</h1>',
        css: '.hero-card { border: 2px solid #38bdf8; }',
        js: 'console.log("Quest Accepted!");',
      },
    });
    expect(result.passed).toBe(true);
  });

  it('fails execution checks when stderr or timeout is present', () => {
    const result = evaluateChecks({
      checks: [
        { id: 'pat', label: 'Has print', type: 'code_pattern', pattern: 'print\\(' },
        { id: 'out', label: 'Exact output', type: 'stdout_exact', expected: 'Hi', trim: true },
      ],
      stdout: 'Hi',
      stderr: 'NameError: name x is not defined',
      assertionResults: [],
      code: 'print(x)',
    });

    expect(result.passed).toBe(false);
    expect(result.checks[0].passed).toBe(true);
    expect(result.checks[1].passed).toBe(false);
    expect(result.checks[1].message).toContain('runtime/syntax errors');
  });
});
