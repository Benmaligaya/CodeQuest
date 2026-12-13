/* eslint-disable no-undef */
// Isolated Pyodide Web Worker for in-browser Python 3 execution, test grading & SQLite

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/';

let pyodideInstance = null;
let initPromise = null;
let sqliteLoaded = false;

function postStatus(status, error) {
  self.postMessage({ type: 'status', status, error });
}

async function ensurePyodide() {
  if (pyodideInstance) return pyodideInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      postStatus('loading');
      importScripts(PYODIDE_INDEX_URL + 'pyodide.js');
      const instance = await loadPyodide({
        indexURL: PYODIDE_INDEX_URL,
      });
      pyodideInstance = instance;
      postStatus('ready');
      return instance;
    } catch (err) {
      initPromise = null;
      const message = err && err.message ? err.message : String(err);
      postStatus('error', message);
      throw err;
    }
  })();

  return initPromise;
}

const HARNESS_CODE = `
import sys
import io
import json
import builtins
import traceback

def __bitward_run(user_code, stdin_lines, assertions):
    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    orig_stdout = sys.stdout
    orig_stderr = sys.stderr
    orig_input = builtins.input

    queue = list(stdin_lines or [])
    def mock_input(prompt=""):
        if prompt:
            stdout_buf.write(str(prompt))
        if not queue:
            raise EOFError("No input provided! Open the Stdin box below the editor to enter values for input().")
        val = str(queue.pop(0))
        stdout_buf.write(val + "\\n")
        return val

    ns = {"__name__": "__main__"}
    ok = True
    assertion_results = []

    try:
        sys.stdout = stdout_buf
        sys.stderr = stderr_buf
        builtins.input = mock_input
        compiled = compile(user_code, "<mission.py>", "exec")
        exec(compiled, ns, ns)
    except BaseException:
        ok = False
        stderr_buf.write(traceback.format_exc())
    finally:
        sys.stdout = orig_stdout
        sys.stderr = orig_stderr
        builtins.input = orig_input

    if ok and assertions:
        for item in assertions:
            aid = item["id"]
            expr = item["assertion"]
            try:
                exec(compile(expr, "<check:" + aid + ">", "exec"), ns, ns)
                assertion_results.append({"id": aid, "passed": True})
            except AssertionError as ae:
                msg = str(ae) or "Assertion failed"
                assertion_results.append({"id": aid, "passed": False, "message": msg})
            except Exception as ex:
                assertion_results.append({"id": aid, "passed": False, "message": f"{type(ex).__name__}: {ex}"})

    return json.dumps({
        "ok": ok,
        "stdout": stdout_buf.getvalue(),
        "stderr": stderr_buf.getvalue(),
        "assertionResults": assertion_results
    })

def __bitward_run_tests(user_code, test_cases):
    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    orig_stdout = sys.stdout
    orig_stderr = sys.stderr

    ns = {"__name__": "__main__"}
    ok = True
    test_results = []

    try:
        sys.stdout = stdout_buf
        sys.stderr = stderr_buf
        compiled = compile(user_code, "<solution.py>", "exec")
        exec(compiled, ns, ns)
    except BaseException:
        ok = False
        stderr_buf.write(traceback.format_exc())
    finally:
        sys.stdout = orig_stdout
        sys.stderr = orig_stderr

    if ok:
        for tc in test_cases:
            tid = tc["id"]
            label = tc["label"]
            hidden = bool(tc.get("hidden", False))
            call_expr = tc["pythonCall"]
            expected_raw = tc["expectedJson"]
            expected_val = json.loads(expected_raw)

            try:
                sys.stdout = stdout_buf
                sys.stderr = stderr_buf
                actual_val = eval(compile(call_expr, "<test:" + tid + ">", "eval"), ns, ns)
            except BaseException as ex:
                test_results.append({
                    "id": tid,
                    "label": label,
                    "hidden": hidden,
                    "passed": False,
                    "expected": json.dumps(expected_val),
                    "error": f"{type(ex).__name__}: {ex}"
                })
                continue
            finally:
                sys.stdout = orig_stdout
                sys.stderr = orig_stderr

            passed = (actual_val == expected_val) and (type(actual_val) is type(expected_val) or (isinstance(actual_val, (int, float)) and not isinstance(actual_val, bool) and isinstance(expected_val, (int, float)) and not isinstance(expected_val, bool)))
            try:
                actual_json = json.dumps(actual_val)
            except Exception:
                actual_json = repr(actual_val)
            test_results.append({
                "id": tid,
                "label": label,
                "hidden": hidden,
                "passed": bool(passed),
                "expected": json.dumps(expected_val),
                "actual": actual_json
            })
    else:
        for tc in test_cases:
            test_results.append({
                "id": tc["id"],
                "label": tc["label"],
                "hidden": bool(tc.get("hidden", False)),
                "passed": False,
                "error": "Execution failed with syntax or runtime error"
            })

    return json.dumps({
        "ok": ok and all(r["passed"] for r in test_results),
        "stdout": stdout_buf.getvalue(),
        "stderr": stderr_buf.getvalue(),
        "testResults": test_results
    })

def __bitward_run_sql(setup_sql, user_query):
    import sqlite3
    conn = sqlite3.connect(":memory:")
    try:
        conn.executescript(setup_sql)
        cleaned = user_query.strip()
        if not cleaned:
            return json.dumps({"ok": False, "columns": [], "rows": [], "error": "Please write a SQL query first."})
        cur = conn.cursor()
        cur.execute(cleaned)
        if cur.description is None:
            conn.commit()
            return json.dumps({"ok": True, "columns": [], "rows": []})
        columns = [d[0] for d in cur.description]
        rows = [list(r) for r in cur.fetchall()]
        return json.dumps({"ok": True, "columns": columns, "rows": rows})
    except Exception as ex:
        return json.dumps({"ok": False, "columns": [], "rows": [], "error": str(ex)})
    finally:
        conn.close()
`;

let harnessLoaded = false;

self.onmessage = async (event) => {
  const msg = event.data;
  if (!msg || typeof msg !== 'object') return;

  if (msg.type === 'preload') {
    try {
      await ensurePyodide();
    } catch {
      // status already posted
    }
    return;
  }

  if (msg.type === 'run') {
    const { requestId, code, stdinLines = [], assertions = [] } = msg;
    try {
      const pyodide = await ensurePyodide();
      if (!harnessLoaded) {
        pyodide.runPython(HARNESS_CODE);
        harnessLoaded = true;
      }

      postStatus('running');
      pyodide.globals.set('__bw_code', code);
      pyodide.globals.set('__bw_stdin', pyodide.toPy(stdinLines));
      pyodide.globals.set('__bw_assertions', pyodide.toPy(assertions));

      const rawJson = pyodide.runPython(
        '__bitward_run(__bw_code, __bw_stdin, __bw_assertions)'
      );
      const result = JSON.parse(rawJson);

      postStatus('ready');
      self.postMessage({
        type: 'result',
        requestId,
        ...result,
      });
    } catch (err) {
      postStatus('error', err && err.message ? err.message : String(err));
      self.postMessage({
        type: 'result',
        requestId,
        ok: false,
        stdout: '',
        stderr: err && err.message ? err.message : String(err),
        assertionResults: [],
      });
    }
    return;
  }

  if (msg.type === 'run_tests') {
    const { requestId, code, testCases = [] } = msg;
    try {
      const pyodide = await ensurePyodide();
      if (!harnessLoaded) {
        pyodide.runPython(HARNESS_CODE);
        harnessLoaded = true;
      }

      postStatus('running');
      pyodide.globals.set('__bw_code', code);
      pyodide.globals.set('__bw_tests', pyodide.toPy(testCases));

      const rawJson = pyodide.runPython(
        '__bitward_run_tests(__bw_code, __bw_tests)'
      );
      const result = JSON.parse(rawJson);

      postStatus('ready');
      self.postMessage({
        type: 'result',
        requestId,
        ...result,
      });
    } catch (err) {
      postStatus('error', err && err.message ? err.message : String(err));
      self.postMessage({
        type: 'result',
        requestId,
        ok: false,
        stdout: '',
        stderr: err && err.message ? err.message : String(err),
        testResults: [],
      });
    }
    return;
  }

  if (msg.type === 'run_sql') {
    const { requestId, setupSql = '', query = '' } = msg;
    try {
      const pyodide = await ensurePyodide();
      if (!harnessLoaded) {
        pyodide.runPython(HARNESS_CODE);
        harnessLoaded = true;
      }
      if (!sqliteLoaded) {
        postStatus('loading');
        await pyodide.loadPackage('sqlite3');
        sqliteLoaded = true;
      }

      postStatus('running');
      pyodide.globals.set('__bw_setup_sql', setupSql);
      pyodide.globals.set('__bw_sql_query', query);

      const rawJson = pyodide.runPython(
        '__bitward_run_sql(__bw_setup_sql, __bw_sql_query)'
      );
      const result = JSON.parse(rawJson);

      postStatus('ready');
      self.postMessage({
        type: 'result',
        requestId,
        ...result,
      });
    } catch (err) {
      postStatus('error', err && err.message ? err.message : String(err));
      self.postMessage({
        type: 'result',
        requestId,
        ok: false,
        columns: [],
        rows: [],
        error: err && err.message ? err.message : String(err),
      });
    }
  }
};
