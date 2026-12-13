---
id: first-unique-char
courseId: ibm-assessment-prep
chapterId: mod2-big-four
order: 4
title: "First Unique Character"
subtitle: "Pattern A — Hash Maps & Frequency (Easy)"
kind: assessment_code
difficulty: Easy
xp: 70
prerequisites: []
hints:
  - "Pass 1: build a frequency map counting how many times each character appears."
  - "Pass 2: scan `s` left-to-right and return the first index whose count is `1` (or `-1`)."
instructions: "Return the index of the first non-repeating character in s, or -1 if every character repeats."
---
Frequency counting turns a nested $O(n^2)$ scan into two clean $O(n)$ passes. First count occurrences of every item into a hash map (`dict` / `HashMap` / `Map`).

<!-- step -->

Next, loop over the original string in index order and return the first index whose frequency equals `1`. Iterating the original string preserves order even if your map doesn't.
