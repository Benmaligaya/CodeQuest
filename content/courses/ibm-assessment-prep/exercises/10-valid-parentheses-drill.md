---
id: valid-parentheses-drill
courseId: ibm-assessment-prep
chapterId: mod2-big-four
order: 10
title: "Valid Parentheses"
subtitle: "Pattern D — Stacks & Matching (Easy)"
kind: assessment_code
difficulty: Easy
xp: 75
prerequisites: []
hints:
  - "Push opening brackets `(`, `[`, `{` onto a stack."
  - "On a closing bracket, check that the stack isn't empty and its popped top matches the opening pair; return `not stack` at the end."
instructions: "Return True/true if every bracket in s ((), [], {}) opens and closes in valid LIFO order."
---
A **stack** validates nested structures in one $O(n)$ pass because the most recently opened bracket must always be the very next one closed.

<!-- step -->

Map each closing bracket to its opening match (`{')': '(', ']': '[', '}': '{'}`). Reject immediately if you see a closing bracket while the stack is empty or mismatched, and verify the stack is empty at the end.
