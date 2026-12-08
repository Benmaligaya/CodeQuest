---
id: fstring-number-formatting
courseId: python-chronicles
chapterId: ch2-loops-polish
order: 5
title: "F-String Number Formatting"
subtitle: "Decimals & currency formatting"
xp: 60
prerequisites:
  - dungeon-torchlight
starterCode: |
  price = 19.5
  tax = 0.08
  total = price * (1 + tax)
  
  # Format total into label = "Total: $21.06" and print it
  
hints:
  - "Use a format specifier inside `{...}`: `{total:.2f}` rounds and pads to 2 decimal places."
  - "Set `label = f\"Total: ${total:.2f}\"` and call `print(label)`."
expectedOutput: "Total: $21.06"
instructions: "Store f\"Total: ${total:.2f}\" in label and print it."
checks:
  - id: uses-format-spec
    label: "Use `:.2f` inside an f-string"
    type: code_pattern
    pattern: ":\\.2f"
  - id: label-value
    label: "Set `label` equal to `Total: $21.06`"
    type: python_assert
    assertion: "assert 'label' in globals() and label == 'Total: $21.06', 'Expected label == \"Total: $21.06\"'"
  - id: stdout-match
    label: "Print `Total: $21.06`"
    type: stdout_exact
    expected: "Total: $21.06"
---
**F-strings** let you embed variables directly inside text using `{...}` and control how numbers display. Adding `:.2f` formats a float to exactly two decimal places.

```python
amount = 7.5
print(f"${amount:.2f}")  # $7.50
```

<!-- step -->

Combine literal text like `$` right before `{total:.2f}` so currencies always render cleanly, even when trailing zeroes would otherwise disappear.
