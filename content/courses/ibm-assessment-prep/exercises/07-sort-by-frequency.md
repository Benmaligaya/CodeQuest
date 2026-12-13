---
id: sort-by-frequency
courseId: ibm-assessment-prep
chapterId: mod2-big-four
order: 7
title: "Sort Items by Frequency"
subtitle: "Pattern B — Custom Multi-Key Sorting (Medium)"
kind: assessment_code
difficulty: Medium
xp: 100
prerequisites: []
hints:
  - "First count frequencies of every number into a hash map."
  - "Sort using a two-part key: `(-freq[x], x)` in Python, or compare `freq[b] - freq[a]` then `a - b` in JS/Java."
instructions: "Sort nums by decreasing frequency, breaking ties by smaller numeric value first."
---
Multi-key custom sorting pairs a frequency map with a comparator. First build `freq[x]` in $O(n)$.

<!-- step -->

Next, sort the array using primary key **highest frequency first** and secondary tie-breaker **smallest number first** (`key=lambda x: (-freq[x], x)` in Python).
