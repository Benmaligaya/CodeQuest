---
id: hello-adventurer
courseId: python-chronicles
chapterId: ch1-enchanted-console
order: 1
title: "Hello, Adventurer!"
subtitle: "Your first console output"
xp: 50
prerequisites: []
starterCode: |
  # Welcome to Bitward — Python Chronicles!
  # Write a print() statement that outputs: Hello, Adventurer!
  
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
## Mission Briefing

Every Python script starts with clear terminal output. In Python, the **`print()`** function sends text (called a **string**) directly to the console:

```python
print("Booting Bitward Python sandbox...")
```

Notice how strings are wrapped in matching quotation marks (`"..."` or `'...'`).

### Your Objective

1. Keep or clear the starter comments in the editor.
2. Write a `print()` statement that outputs the exact greeting:

```text
Hello, Adventurer!
```

3. Click **Run** to test your code in the terminal, then click **Check** to earn **50 XP** and unlock the next mission!
