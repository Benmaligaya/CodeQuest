---
id: log-line-normalization
courseId: ibm-assessment-prep
chapterId: mod2-big-four
order: 6
title: "Log String Normalization"
subtitle: "Pattern B — Arrays, Strings & Sorting (Easy)"
kind: assessment_code
difficulty: Easy
xp: 75
prerequisites: []
hints:
  - "Split each log line by `:` (or `split(\":\", 2)`), strip whitespace, and lowercase/uppercase consistently."
  - "Keep only entries whose trimmed level is `'ERROR'` or `'WARN'`, formatted as `\"[LEVEL] message\"`, sorted alphabetically."
instructions: "Parse raw log strings \" level : message \", filter to ERROR or WARN levels, format as \"[LEVEL] message\", and return them sorted alphabetically."
---
IBM assessments frequently ask you to clean messy log strings: extra spaces, mixed casing like `" error "`, and empty lines. Normalize strings using `.strip()` / `.trim()` and `.upper()` / `.lower()` before filtering.

<!-- step -->

Split each log on the first `:` only (`split(":", 1)` in Python or `indexOf(":")` in JS/Java) so colons inside the message body stay intact, then sort the formatted results alphabetically.
