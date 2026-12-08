---
id: hello-adventurer
courseId: legend-of-python
chapterId: ch1-enchanted-console
order: 1
title: "Hello, Adventurer!"
subtitle: "Your first console spell"
xp: 50
prerequisites: []
starterCode: |
  # Welcome to The Enchanted Console!
  # Cast a print() spell that outputs: Hello, Adventurer!
  
hints:
  - "Use the `print(...)` function with double or single quotes around your message."
  - "Make sure capitalization and punctuation match exactly: `print(\"Hello, Adventurer!\")`"
expectedOutput: "Hello, Adventurer!"
checks:
  - id: uses-print
    label: "Call the `print()` function"
    type: code_pattern
    pattern: "print\\s*\\("
  - id: exact-greeting
    label: "Output `Hello, Adventurer!` to the console"
    type: stdout_exact
    expected: "Hello, Adventurer!"
---
## Quest Briefing

Every grand RPG begins at the tavern gate, and every Python wizard begins with the **`print()`** spell.

In Python, `print()` sends text (called a **string**) straight to the terminal console:

```python
print("Entering the Pixel Kingdom...")
```

Notice how strings are wrapped in matching quotation marks (`"..."` or `'...'`).

### Your Objective

1. Delete or ignore the starter comments in the editor.
2. Write a `print()` statement that outputs the exact greeting:

```text
Hello, Adventurer!
```

3. Click **Run** to test your code in the terminal, then click **Check** to claim your **50 XP** and unlock the next node on the Skill Tree!
