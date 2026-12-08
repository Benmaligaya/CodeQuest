---
id: recursion-call-stack
courseId: python-chronicles
chapterId: ch5-data-structures-recursion
order: 16
title: "Recursion & the Call Stack"
subtitle: "Base cases & recursive steps"
xp: 90
prerequisites:
  - stacks-and-linked-nodes
starterCode: |
  def count_up(n):
      # Return [1, 2, ..., n] recursively (no for/while loops)
      pass
  
  print(count_up(4))
  
hints:
  - "Base case first: `if n <= 0: return []`."
  - "Recursive step: `return count_up(n - 1) + [n]`."
expectedOutput: "[1, 2, 3, 4]"
instructions: "Implement count_up(n) recursively (without for or while loops) to return [1, 2, ..., n], or [] when n <= 0."
checks:
  - id: defines-fn
    label: "Define `count_up(n)`"
    type: code_pattern
    pattern: "def\\s+count_up"
  - id: recursive-output
    label: "Return `[1, 2, 3, 4]` for `count_up(4)` and `[]` for `count_up(0)`"
    type: python_assert
    assertion: "assert count_up(4) == [1, 2, 3, 4] and count_up(1) == [1] and count_up(0) == []"
---
**Recursion** solves a problem by having a function call itself on a smaller input. Every recursive function needs a **base case** that stops the recursion cleanly.

```python
def countdown(n):
    if n <= 0:
        return []
    return [n] + countdown(n - 1)
```

<!-- step -->

To build `[1, 2, ..., n]` in ascending order, solve `count_up(n - 1)` first on the call stack and append `[n]` as the frames unwind.
