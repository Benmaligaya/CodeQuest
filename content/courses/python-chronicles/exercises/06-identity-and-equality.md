---
id: identity-and-equality
courseId: python-chronicles
chapterId: ch2-loops-polish
order: 6
title: "Identity vs Equality"
subtitle: "Understanding == and is"
xp: 60
prerequisites:
  - fstring-number-formatting
starterCode: |
  a = [1, 2, 3]
  b = [1, 2, 3]
  item = None
  
  # Set same_value, same_object, and is_missing below, then print(same_value, same_object, is_missing)
  
hints:
  - "Use `==` for value equality (`a == b`) and `is` for object identity (`a is b`)."
  - "Check `None` with `item is None` (`is_missing = item is None`), then `print(same_value, same_object, is_missing)`."
expectedOutput: "True False True"
instructions: "Set same_value = (a == b), same_object = (a is b), and is_missing = (item is None), then print all three."
checks:
  - id: uses-is
    label: "Use the `is` identity operator"
    type: code_pattern
    pattern: "\\bis\\b"
  - id: check-booleans
    label: "Verify `same_value`, `same_object`, and `is_missing`"
    type: python_assert
    assertion: "assert same_value is True and same_object is False and is_missing is True, 'Expected True, False, True'"
  - id: check-stdout
    label: "Print the boolean results"
    type: stdout_contains
    expected: "True"
---
In Python, **`==`** compares whether two objects hold equal values, whereas **`is`** checks whether both names point to the exact same object in memory.

```python
x = [1, 2]
y = [1, 2]
print(x == y, x is y)  # True False
```

<!-- step -->

Always use **`is`** (or `is not`) when checking against singleton `None`, because there is only one `None` instance in Python.
