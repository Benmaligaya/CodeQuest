import { describe, expect, it } from 'vitest';
import { gradeJavaStatic, gradeSqlResult } from '@/lib/grader/assessmentGrader';

describe('assessmentGrader', () => {
  it('grades SQL results accurately for exact and order-insensitive queries', () => {
    const exact = gradeSqlResult(
      ['department', 'headcount'],
      [
        ['Engineering', 2],
        ['Design', 0],
      ],
      [
        ['Engineering', 2],
        ['Design', 0],
      ],
      ['department', 'headcount'],
      true
    );
    expect(exact.passed).toBe(true);

    const wrongOrder = gradeSqlResult(
      ['department', 'headcount'],
      [
        ['Design', 0],
        ['Engineering', 2],
      ],
      [
        ['Engineering', 2],
        ['Design', 0],
      ],
      ['department', 'headcount'],
      true
    );
    expect(wrongOrder.passed).toBe(false);

    const unordered = gradeSqlResult(
      ['department', 'headcount'],
      [
        ['Design', 0],
        ['Engineering', 2],
      ],
      [
        ['Engineering', 2],
        ['Design', 0],
      ],
      ['department', 'headcount'],
      false
    );
    expect(unordered.passed).toBe(true);
  });

  it('catches column mismatches and row count mismatches in SQL', () => {
    const colMismatch = gradeSqlResult(['dept'], [['Engineering']], [['Engineering']], ['department']);
    expect(colMismatch.passed).toBe(false);
    expect(colMismatch.message).toContain('Expected columns');

    const rowMismatch = gradeSqlResult(['department'], [['A']], [['A'], ['B']], ['department']);
    expect(rowMismatch.passed).toBe(false);
    expect(rowMismatch.message).toContain('Expected 2 row(s)');
  });

  it('validates Java static structure and detects TODOs or brace errors', () => {
    expect(gradeJavaStatic('class Solution { // TODO }', ['class\\s+Solution']).passed).toBe(false);
    expect(gradeJavaStatic('class Solution { int x() { return 1; }', ['class\\s+Solution']).passed).toBe(false);
    expect(
      gradeJavaStatic('class Solution { public int solve() { return 42; } }', [
        'class\\s+Solution',
        'return',
      ]).passed
    ).toBe(true);
  });
});
