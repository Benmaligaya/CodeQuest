/* eslint-disable no-undef */
// Isolated Pyodide Web Worker for in-browser Python 3 execution & grading

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/';

let pyodideInstance = null;
let initPromise = null;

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

def __codedex_run(user_code, stdin_lines, assertions):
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
        compiled = compile(user_code, "<quest.py>", "exec")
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
      pyodide.globals.set('__cdx_code', code);
      pyodide.globals.set('__cdx_stdin', pyodide.toPy(stdinLines));
      pyodide.globals.set('__cdx_assertions', pyodide.toPy(assertions));

      const rawJson = pyodide.runPython(
        '__codedex_run(__cdx_code, __cdx_stdin, __cdx_assertions)'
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
  }
};
