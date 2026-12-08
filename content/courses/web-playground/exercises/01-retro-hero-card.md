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
instructions: "Add an <h1> hero name in index.html, a border on .hero-card in styles.css, and console.log(\"Quest Accepted!\") in script.js."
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
Web sandboxes combine structure in **`index.html`** with visual rules in **`styles.css`**. Add semantic tags inside your markup and target classes with CSS properties like `border`.

```css
.hero-card { border: 2px solid #10b981; }
```

<!-- step -->

JavaScript in **`script.js`** brings the page to life and writes logs directly into the terminal below via `console.log()`.

```js
console.log("Ready!");
```
