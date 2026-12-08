---
id: stacks-and-linked-nodes
courseId: python-chronicles
chapterId: ch5-data-structures-recursion
order: 15
title: "Stacks & Balanced Brackets"
subtitle: "LIFO data structures in action"
xp: 90
prerequisites:
  - oop-inheritance-encapsulation
starterCode: |
  def is_balanced(text):
      # Use a list stack to verify (), [], {} brackets match in order
      pass
  
  print(is_balanced("([{}])"), is_balanced("([)]"))
  
hints:
  - "Map closing brackets to opening ones: `pairs = {')': '(', ']': '[', '}': '{'}`."
  - "Push opening brackets onto `stack`; on a closing bracket, return `False` if `not stack or stack.pop() != pairs[ch]`. At the end, return `len(stack) == 0`."
expectedOutput: "True False"
instructions: "Implement is_balanced(text) using a stack to return True only when all (), [], and {} brackets close in valid LIFO order."
checks:
  - id: defines-fn
    label: "Define `is_balanced(text)`"
    type: code_pattern
    pattern: "def\\s+is_balanced"
  - id: bracket-cases
    label: "Validate balanced and unbalanced bracket strings"
    type: python_assert
    assertion: "assert is_balanced('([{}])') is True and is_balanced('([)]') is False and is_balanced('(') is False and is_balanced('') is True"
---
A **stack** follows Last-In, First-Out (LIFO) order—just like a stack of plates. In Python, a standard list acts as an O(1) stack using `.append()` to push and `.pop()` to pop.

```python
stack = []
stack.append("(")
top = stack.pop()
```

<!-- step -->

Each closing bracket must match the most recent unclosed opening bracket on top of the stack, and the stack must be empty once the scan finishes.
