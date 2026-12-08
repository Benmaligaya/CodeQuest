---
id: retro-hero-card
courseId: web-playground
chapterId: ch1-pixel-forge
order: 1
title: "Retro Hero Card"
subtitle: "HTML + CSS + JS live sandbox"
xp: 50
prerequisites: []
starterFiles:
  html: |
    <div class="hero-card">
      <!-- Add an <h1> with your hero's name -->
      <p class="class-tag">LV 1 CODE KNIGHT</p>
      <button id="quest-btn">Accept Quest</button>
    </div>
  css: |
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #0b1020;
      color: #eef2ff;
      font-family: monospace;
    }

    .hero-card {
      background: #131b31;
      padding: 24px;
      text-align: center;
      /* Add a border and box-shadow for 16-bit style! */
      box-shadow: 6px 6px 0 #050814;
    }

    .class-tag {
      color: #facc15;
      font-size: 12px;
      letter-spacing: 1px;
    }

    button {
      margin-top: 12px;
      padding: 10px 16px;
      background: #34d399;
      color: #052e16;
      border: 2px solid #a7f3d0;
      font-family: monospace;
      font-weight: bold;
      cursor: pointer;
    }
  js: |
    const btn = document.getElementById('quest-btn');
    btn.addEventListener('click', () => {
      btn.textContent = 'Quest Accepted!';
      console.log('Button clicked!');
    });

    // Log "Quest Accepted!" below so the forge records your vow:
    
hints:
  - "In `index.html`, add `<h1>Aria the Bold</h1>` inside `<div class=\"hero-card\">`."
  - "In `styles.css`, add `border: 3px solid #38bdf8;` to `.hero-card`, and in `script.js`, add `console.log('Quest Accepted!');`."
expectedOutput: "Quest Accepted!"
checks:
  - id: has-h1
    label: "Add an `<h1>` hero title in `index.html`"
    type: code_pattern
    target: html
    pattern: "<h1\\b"
  - id: has-border
    label: "Style `.hero-card` with a CSS `border` in `styles.css`"
    type: code_pattern
    target: css
    pattern: "border\\s*:"
  - id: logs-quest-accepted
    label: "Log `Quest Accepted!` in `script.js`"
    type: stdout_contains
    expected: "Quest Accepted!"
---
## Quest Briefing

Welcome to **The Pixel Forge**! Unlike Python, web quests run directly inside a **sandboxed live browser iframe** with three switchable tabs: `index.html`, `styles.css`, and `script.js`.

### Your Objective

1. Open **`index.html`** and add an `<h1>` heading with your hero's name inside `.hero-card`.
2. Open **`styles.css`** and give `.hero-card` a retro `border:` (e.g., `border: 3px solid #38bdf8;`).
3. Open **`script.js`** and call `console.log("Quest Accepted!");` at the bottom of the file.
4. Click **Run** to refresh the live preview and watch the console panel capture your `console.log`, then click **Check** to earn **50 XP**!
