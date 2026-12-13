/* eslint-disable no-undef */
// Isolated JavaScript Web Worker for running algorithm drills & test assertions

function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i += 1) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  if (typeof a === 'object') {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    for (const k of keysA) {
      if (!Object.prototype.hasOwnProperty.call(b, k)) return false;
      if (!deepEqual(a[k], b[k])) return false;
    }
    return true;
  }
  return false;
}

function formatArgs(args) {
  return Array.from(args)
    .map((item) => {
      if (typeof item === 'string') return item;
      try {
        return JSON.stringify(item);
      } catch {
        return String(item);
      }
    })
    .join(' ');
}

self.onmessage = (event) => {
  const msg = event.data;
  if (!msg || typeof msg !== 'object' || msg.type !== 'run_tests') return;

  const { requestId, code, testCases = [] } = msg;
  const stdoutLines = [];
  const stderrLines = [];

  const origLog = console.log;
  const origWarn = console.warn;
  const origError = console.error;

  console.log = (...args) => stdoutLines.push(formatArgs(args));
  console.warn = (...args) => stdoutLines.push(formatArgs(args));
  console.error = (...args) => stderrLines.push(formatArgs(args));

  const testResults = [];
  let compileOk = true;

  try {
    const runnerBody = `${code}\n;\nreturn (${JSON.stringify(testCases)}).map((tc) => {\n  const expectedVal = JSON.parse(tc.expectedJson);\n  try {\n    const actualVal = eval(tc.jsCall);\n    const passed = __bwDeepEqual(actualVal, expectedVal);\n    let actualJson;\n    try { actualJson = JSON.stringify(actualVal); } catch { actualJson = String(actualVal); }\n    return {\n      id: tc.id,\n      label: tc.label,\n      hidden: Boolean(tc.hidden),\n      passed,\n      expected: JSON.stringify(expectedVal),\n      actual: actualJson,\n    };\n  } catch (err) {\n    return {\n      id: tc.id,\n      label: tc.label,\n      hidden: Boolean(tc.hidden),\n      passed: false,\n      expected: JSON.stringify(expectedVal),\n      error: err && err.message ? err.message : String(err),\n    };\n  }\n});`;

    const fn = new Function('__bwDeepEqual', runnerBody);
    const results = fn(deepEqual);
    testResults.push(...results);
  } catch (err) {
    compileOk = false;
    stderrLines.push(err && err.stack ? err.stack : String(err));
    for (const tc of testCases) {
      testResults.push({
        id: tc.id,
        label: tc.label,
        hidden: Boolean(tc.hidden),
        passed: false,
        error: err && err.message ? err.message : String(err),
      });
    }
  } finally {
    console.log = origLog;
    console.warn = origWarn;
    console.error = origError;
  }

  self.postMessage({
    type: 'result',
    requestId,
    ok: compileOk && testResults.every((r) => r.passed),
    stdout: stdoutLines.join('\n'),
    stderr: stderrLines.join('\n'),
    testResults,
  });
};
