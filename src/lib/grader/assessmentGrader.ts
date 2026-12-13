import { SqlCell } from '@/lib/runners/types';

export interface SqlGradeResult {
  passed: boolean;
  message: string;
}

function normalizeCell(cell: SqlCell): string {
  if (cell === null || cell === undefined) return 'NULL';
  if (typeof cell === 'number') {
    if (Number.isInteger(cell)) return String(cell);
    return String(Number(cell.toFixed(6)));
  }
  return String(cell).trim();
}

function serializeRow(row: SqlCell[]): string {
  return JSON.stringify(row.map(normalizeCell));
}

export function gradeSqlResult(
  actualColumns: string[],
  actualRows: SqlCell[][],
  expectedRows: SqlCell[][],
  expectedColumns?: string[],
  orderSensitive = true
): SqlGradeResult {
  if (expectedColumns && expectedColumns.length > 0) {
    const normActualCols = actualColumns.map((c) => c.trim().toLowerCase());
    const normExpectedCols = expectedColumns.map((c) => c.trim().toLowerCase());
    if (
      normActualCols.length !== normExpectedCols.length ||
      normActualCols.some((c, i) => c !== normExpectedCols[i])
    ) {
      return {
        passed: false,
        message: `Expected columns [${expectedColumns.join(', ')}], got [${actualColumns.join(', ') || 'none'}].`,
      };
    }
  }

  if (actualRows.length !== expectedRows.length) {
    return {
      passed: false,
      message: `Expected ${expectedRows.length} row(s), got ${actualRows.length}.`,
    };
  }

  const actualSerialized = actualRows.map(serializeRow);
  const expectedSerialized = expectedRows.map(serializeRow);

  if (orderSensitive) {
    const mismatchIdx = actualSerialized.findIndex((r, i) => r !== expectedSerialized[i]);
    if (mismatchIdx !== -1) {
      return {
        passed: false,
        message: `Row ${mismatchIdx + 1} did not match expected output (check ordering or values).`,
      };
    }
    return {
      passed: true,
      message: `All ${expectedRows.length} row(s) matched!`,
    };
  }

  const sortedActual = [...actualSerialized].sort();
  const sortedExpected = [...expectedSerialized].sort();
  const mismatch = sortedActual.some((r, i) => r !== sortedExpected[i]);
  if (mismatch) {
    return {
      passed: false,
      message: 'Returned rows did not match expected result set.',
    };
  }

  return {
    passed: true,
    message: `All ${expectedRows.length} row(s) matched!`,
  };
}

export interface JavaStaticResult {
  passed: boolean;
  message: string;
}

export function gradeJavaStatic(
  code: string,
  requiredPatterns: string[] = []
): JavaStaticResult {
  const trimmed = code.trim();
  if (!trimmed) {
    return { passed: false, message: 'Editor is empty. Write your Java solution first.' };
  }

  // Check balanced braces ignoring string literals
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (const ch of trimmed) {
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (ch === '{') depth += 1;
      if (ch === '}') depth -= 1;
      if (depth < 0) {
        return { passed: false, message: 'Unmatched closing brace `}` detected.' };
      }
    }
  }
  if (depth !== 0) {
    return { passed: false, message: 'Unbalanced `{` / `}` braces detected.' };
  }

  if (/\bTODO\b/.test(trimmed)) {
    return {
      passed: false,
      message: 'Starter TODO still present — implement the method body before checking.',
    };
  }

  for (const pat of requiredPatterns) {
    const regex = new RegExp(pat);
    if (!regex.test(trimmed)) {
      return {
        passed: false,
        message: `Expected Java structure matching \`${pat}\`.`,
      };
    }
  }

  return {
    passed: true,
    message:
      'Java structure checks passed! Switch to Python 3 or JavaScript to run live test cases in-browser.',
  };
}
