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
  # Write your print() statement below
  
hints:
  - "Wrap your text in quotes inside `print(...)`."
  - "Match spelling and punctuation exactly: `print(\"Hello, Adventurer!\")`"
expectedOutput: "Hello, Adventurer!"
instructions: "Print the exact text Hello, Adventurer! to the console."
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
In Python, **`print()`** displays text directly in the console. Anything wrapped in matching quotes (`"..."` or `'...'`) is treated as text, called a **string**.

```python
print("Hello, world!")
```

<!-- step -->

Exact capitalization and punctuation matter when comparing output. Passing `"Hello, Adventurer!"` into `print()` sends that exact message to the terminal.
