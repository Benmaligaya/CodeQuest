import { WebStarterFiles } from '@/lib/content/schema';

export interface WebConsoleMessage {
  source: 'bitward-preview';
  runId: string;
  level: 'log' | 'warn' | 'error';
  text: string;
}

export function buildSandboxedSrcDoc(files: WebStarterFiles, runId: string): string {
  const safeRunId = JSON.stringify(runId);
  const safeUserJs = files.js.replace(/<\/script>/gi, '<\\/script>');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>${files.css}</style>
  <script>
    (function () {
      var RUN_ID = ${safeRunId};
      function emit(level, args) {
        try {
          var text = Array.prototype.slice.call(args).map(function (item) {
            if (typeof item === 'string') return item;
            try { return JSON.stringify(item); } catch (_) { return String(item); }
          }).join(' ');
          window.parent.postMessage({
            source: 'bitward-preview',
            runId: RUN_ID,
            level: level,
            text: text
          }, '*');
        } catch (_) {}
      }
      var origLog = console.log;
      var origWarn = console.warn;
      var origError = console.error;
      console.log = function () { emit('log', arguments); origLog.apply(console, arguments); };
      console.warn = function () { emit('warn', arguments); origWarn.apply(console, arguments); };
      console.error = function () { emit('error', arguments); origError.apply(console, arguments); };
      window.onerror = function (message, _src, line) {
        emit('error', [message + (line ? ' (line ' + line + ')' : '')]);
      };
    })();
  </script>
</head>
<body>
  ${files.html}
  <script>
    try {
      ${safeUserJs}
    } catch (err) {
      console.error(err && err.message ? err.message : String(err));
    }
  </script>
</body>
</html>`;
}
