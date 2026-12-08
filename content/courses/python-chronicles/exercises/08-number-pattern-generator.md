---
id: number-pattern-generator
courseId: python-chronicles
chapterId: ch2-loops-polish
order: 8
title: "Number Pattern Generator"
subtitle: "Loops, validation & joining"
xp: 80
prerequisites:
  - pin-extractor-lab
starterCode: |
  def number_pattern(n):
      # Return "1 2 ... n" or "Invalid" if n < 1
      pass
  
  print(number_pattern(5))
  
hints:
  - "Guard first: `if n < 1: return 'Invalid'`."
  - "Build `parts = [str(i) for i in range(1, n + 1)]` and return `' '.join(parts)`."
expectedOutput: "1 2 3 4 5"
instructions: "Implement number_pattern(n) to return space-separated numbers from 1 to n, or \"Invalid\" when n < 1."
checks:
  - id: defines-fn
    label: "Define `number_pattern(n)`"
    type: code_pattern
    pattern: "def\\s+number_pattern"
  - id: valid-and-invalid
    label: "Return `'1 2 3 4 5'` for 5 and `'Invalid'` for 0"
    type: python_assert
    assertion: "assert number_pattern(5) == '1 2 3 4 5' and number_pattern(1) == '1' and number_pattern(0) == 'Invalid'"
---
Validating inputs at the top of a function keeps edge cases clean before any loop runs.

```python
if n < 1:
    return "Invalid"
```

<!-- step -->

Convert each integer to a string and combine the sequence using `' '.join(...)` so there are no trailing spaces at the end.
