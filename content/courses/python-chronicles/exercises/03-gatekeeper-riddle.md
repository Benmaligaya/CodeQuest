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
  
  # Check if secret == "pyrite"
  
hints:
  - "Use `if secret == \"pyrite\":` followed by an indented `print(\"Gate Unlocked!\")`."
  - "Add an `else:` branch below it with `print(\"Access Denied!\")`."
expectedOutput: |
  Speak the password: pyrite
  Gate Unlocked!
instructions: "Print \"Gate Unlocked!\" when secret equals \"pyrite\", otherwise print \"Access Denied!\"."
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
The **`input()`** function pauses for text and returns what the user typed as a string.

```python
code = input("Passphrase: ")
```

<!-- step -->

Use **`if` / `else`** to run different branches depending on a condition. Equality checks use `==`, and code inside each branch must be indented 4 spaces.

```python
if code == "open":
    print("Welcome!")
else:
    print("Locked!")
```
