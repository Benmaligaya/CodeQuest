---
id: drill-optimize-duplicate-check
courseId: ibm-assessment-prep
chapterId: mod1-mechanics
order: 3
title: "Debug Drill: O(n²) to O(n) Pair Check"
subtitle: "Eliminate nested loops before TLE"
kind: assessment_code
difficulty: Easy
xp: 70
prerequisites: []
hints:
  - "Check if `(target - x)` is already in a `seen` HashSet before adding `x`."
  - "Using a HashSet drops time complexity from `O(n^2)` to `O(n)` and avoids matching an element with itself."
instructions: "Refactor has_pair_sum(nums, target) to run in O(n) time using a Set and return True/true if two distinct indices sum to target."
---
Nested `for i` / `for j` loops check every pair in $O(n^2)$ time. When constraints allow `n <= 10^5`, hidden performance tests will time out.

<!-- step -->

Track values you have already visited in a **`set` / `HashSet` / `Set`**. For each `x`, check if `target - x` is already in `seen`—that takes $O(1)$ per element and naturally prevents pairing an element with itself.
