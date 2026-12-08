---
id: error-handling-try-except
courseId: python-chronicles
chapterId: ch4-errors-and-oop
order: 12
title: "Error Handling"
subtitle: "Catching exceptions with try/except"
xp: 75
prerequisites:
  - config-manager-project
starterCode: |
  def safe_divide(a, b):
      # Return a / b, or None if b == 0
      pass
  
  print(safe_divide(10, 2), safe_divide(10, 0))
  
hints:
  - "Wrap `return a / b` inside a `try:` block."
  - "Catch the error with `except ZeroDivisionError: return None`."
expectedOutput: "5.0 None"
instructions: "Implement safe_divide(a, b) using try/except ZeroDivisionError to return a / b or None on division by zero."
checks:
  - id: uses-try
    label: "Use a `try` block"
    type: code_pattern
    pattern: "\\btry\\b"
  - id: uses-except
    label: "Use an `except` handler"
    type: code_pattern
    pattern: "\\bexcept\\b"
  - id: division-cases
    label: "Return `5.0` for `safe_divide(10, 2)` and `None` for `safe_divide(10, 0)`"
    type: python_assert
    assertion: "assert safe_divide(10, 2) == 5.0 and safe_divide(10, 0) is None"
---
Unhandled exceptions crash a program mid-run. Wrapping risky code in **`try` / `except`** intercepts specific errors gracefully so execution continues.

```python
try:
    value = int("42")
except ValueError:
    value = 0
```

<!-- step -->

Always catch the narrowest exception type possible—like `ZeroDivisionError`—instead of a bare `except:` so unrelated bugs aren't silently hidden.
