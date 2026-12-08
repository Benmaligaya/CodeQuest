# Bitward

**Bitward** is an interactive, browser-first coding studio and learning platform built with Next.js (App Router), TypeScript, Tailwind CSS, and CodeMirror 6.

## Features

- **In-Browser Python 3 Execution**: Runs Python directly in an isolated Web Worker using Pyodide with `stdout`/`stderr` capture, `input()` Stdin support, hidden assertion grading, and a 5-second infinite-loop timeout watchdog.
- **Sandboxed HTML/CSS/JS Preview**: Live 3-tab editor (`index.html`, `styles.css`, `script.js`) rendering inside `<iframe sandbox="allow-scripts">` with `postMessage` console forwarding.
- **Structured Track Roadmaps**: Chapter-based horizontal milestone tracks and sequential mission unlocking.
- **Gamified Progress & Backup**: Tracks XP, levels, daily streaks, badges, and code drafts in `localStorage` (`bitward_progress_v1`) with JSON export/import.
- **Modular Markdown Content**: Add new tracks and missions via `course.json` and YAML-frontmatter `.md` files under `content/courses/`.

## Seeded Tracks

- **Python Chronicles** (`content/courses/python-chronicles`): 4 foundational missions covering `print()`, variables, `if`/`else` conditionals with `input()`, and `for` loops.
- **Web Forge Studio** (`content/courses/web-playground`): Interactive HTML, CSS, and JavaScript sandbox starter mission.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Scripts

- `npm run lint` — Run ESLint checks
- `npm test` — Run Vitest unit tests
- `npm run build` — Build static production export (`./out`)

## Third-Party Runtime Notice

- **Pyodide (`v0.27.2`)** is loaded dynamically at runtime inside `public/workers/pyodide-worker.js` from jsDelivr (`https://cdn.jsdelivr.net/pyodide/v0.27.2/full/`) and is licensed under the **Mozilla Public License 2.0 (MPL-2.0)**.

## License

This project is licensed under the [MIT License](LICENSE).
