---
id: longest-unique-substring
courseId: ibm-assessment-prep
chapterId: mod2-big-four
order: 9
title: "Longest Unique Substring"
subtitle: "Pattern C — Sliding Window (Medium)"
kind: assessment_code
difficulty: Medium
xp: 105
prerequisites: []
hints:
  - "Track the last seen index of each character in `last_seen = {}` and keep a `left` pointer."
  - "When `ch` was seen at `last_seen[ch] >= left`, jump `left = last_seen[ch] + 1` before updating `best = max(best, right - left + 1)`."
instructions: "Return the length of the longest contiguous substring of s without any repeating characters."
---
A **Sliding Window** expands `right` step by step while shrinking `left` whenever a constraint breaks—giving $O(n)$ time instead of checking all $O(n^2)$ substrings.

<!-- step -->

Store each character's most recent index in a map. If `s[right]` already appeared inside the active window (`last_seen[ch] >= left`), move `left` to `last_seen[ch] + 1` and update `best`.
