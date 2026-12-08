---
id: gatekeeper-riddle
courseId: python-chronicles
chapterId: ch1-enchanted-console
order: 3
title: "The Gatekeeper's Riddle"
subtitle: "Input & conditionals"
xp: 75
prerequisites:
  - potion-inventory
starterCode: |
  secret = input("Speak the password: ")
  
  # If secret == "pyrite", print "Gate Unlocked!"
  # Otherwise, print "Access Denied!"
  
hints:
  - "Use `if secret == \"pyrite\":` followed by an indented `print(\"Gate Unlocked!\")`."
  - "Add an `else:` block below it with `print(\"Access Denied!\")`."
expectedOutput: |
  Speak the password: pyrite
  Gate Unlocked!
testInputs:
  - "pyrite"
checks:
  - id: uses-if
    label: "Use an `if` conditional statement"
    type: code_pattern
    pattern: "\\bif\\b"
  - id: uses-else
    label: "Include an `else` fallback branch"
    type: code_pattern
    pattern: "\\belse\\b"
  - id: secret-stored
    label: "Read the password into `secret` via `input()`"
    type: python_assert
    assertion: "assert 'secret' in globals() and secret == 'pyrite', 'Keep secret = input(...)'"
  - id: gate-unlocked-output
    label: "Print `Gate Unlocked!` when password is `pyrite`"
    type: stdout_contains
    expected: "Gate Unlocked!"
---
## Mission Briefing

An access checkpoint prompts for a passphrase using `input()`, then branches using **`if` / `else`** conditionals:

```python
command = input("Enter command: ")

if command == "start":
    print("System active!")
else:
    print("Unknown command.")
```

Keep two Python syntax rules in mind:
- Equality comparisons use **double equals** (`==`), not single `=`.
- Statements inside `if` and `else` blocks must be **indented** (4 spaces).

### Your Objective

1. Keep `secret = input("Speak the password: ")` at the top.
2. If `secret` equals `"pyrite"`, print `"Gate Unlocked!"`.
3. Otherwise (`else`), print `"Access Denied!"`.

> **Testing `input()`:** For free runs with **Run**, open the **Stdin** box below the editor and enter a test value (like `pyrite`). When you click **Check**, the runner automatically feeds `"pyrite"`.
