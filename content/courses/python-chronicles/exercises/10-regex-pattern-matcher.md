---
id: regex-pattern-matcher
courseId: python-chronicles
chapterId: ch3-dicts-sets-regex
order: 10
title: "Regex Pattern Matcher"
subtitle: "Extracting structured IDs with re"
xp: 80
prerequisites:
  - dictionaries-and-sets
starterCode: |
  import re
  
  def extract_codes(text):
      # Return all matches like PYX-101 (3 uppercase letters, hyphen, 3 digits)
      pass
  
  print(extract_codes("IDs: PYX-101, bad-12, DEV-404"))
  
hints:
  - "Use a raw string pattern: `r'[A-Z]{3}-\\d{3}'`."
  - "Return `re.findall(r'[A-Z]{3}-\\d{3}', text)`."
expectedOutput: "['PYX-101', 'DEV-404']"
instructions: "Implement extract_codes(text) using re.findall to return every 3-uppercase-letter + hyphen + 3-digit code."
checks:
  - id: imports-re
    label: "Import the `re` module"
    type: code_pattern
    pattern: "import\\s+re"
  - id: matches-codes
    label: "Extract `['PYX-101', 'DEV-404']`"
    type: python_assert
    assertion: "assert extract_codes('IDs: PYX-101, bad-12, DEV-404') == ['PYX-101', 'DEV-404'] and extract_codes('none') == []"
---
Python's **`re`** module matches text patterns using compact character classes like `[A-Z]` for uppercase letters and `\d` for digits. Quantifiers like `{3}` specify exact repetition counts.

```python
re.findall(r"\d{4}", "Years: 2024, 99, 2026")
```

<!-- step -->

Use raw strings (`r"..."`) so backslashes like `\d` pass straight to the regex engine, and `re.findall()` returns a list of every match in order.
