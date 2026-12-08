---
id: pin-extractor-lab
courseId: python-chronicles
chapterId: ch2-loops-polish
order: 7
title: "Build a PIN Extractor"
subtitle: "Nested loops & string indexing"
xp: 80
prerequisites:
  - identity-and-equality
starterCode: |
  def extract_pin(poem):
      # Split poem into lines, then pick word[i] from line i (or '0' if missing)
      pass
  
  sample = "Stars shine\nBright night sky\nCode on the moon"
  print(extract_pin(sample))
  
hints:
  - "Use `for i, line in enumerate(poem.splitlines()):` and `words = line.split()`."
  - "If `i < len(words)`, append `str(len(words[i]))`; otherwise append `'0'`, and return the joined PIN string."
expectedOutput: "553"
instructions: "Implement extract_pin(poem) so line i contributes len(words[i]) as a string (or '0' if line i has fewer than i + 1 words)."
checks:
  - id: defines-fn
    label: "Define `extract_pin(poem)`"
    type: code_pattern
    pattern: "def\\s+extract_pin"
  - id: test-sample-and-fallback
    label: "Extract `'553'` and handle short lines with `'0'`"
    type: python_assert
    assertion: "assert extract_pin('Stars shine\\nBright night sky\\nCode on the moon') == '553' and extract_pin('Hi\\nOnly') == '20'"
---
`enumerate()` pairs each item with its zero-based index while iterating, and `.splitlines()` breaks multi-line text into a list of lines.

```python
for idx, line in enumerate("hi\nbye".splitlines()):
    words = line.split()
```

<!-- step -->

To avoid an `IndexError` on short lines, check `if idx < len(words):` before indexing `words[idx]`, falling back to `'0'` when a line is too short.
