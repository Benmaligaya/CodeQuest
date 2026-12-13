---
id: drill-empty-and-negatives
courseId: ibm-assessment-prep
chapterId: mod1-mechanics
order: 2
title: "Debug Drill: Empty & Negatives"
subtitle: "Fix silent bugs on edge-case arrays"
kind: assessment_code
difficulty: Easy
xp: 60
prerequisites: []
hints:
  - "Initializing `best = 0` breaks when every number in `nums` is negative (it wrongly returns `0`)."
  - "Return `None` / `null` when `nums` is empty, and start `best = nums[0]`."
instructions: "Fix max_gain(nums) so it returns None/null on an empty array and the true maximum when all numbers are negative."
---
A classic HackerRank trap is initializing `best = 0` or indexing `nums[0]` without checking if `nums` is empty. That passes positive sample tests and fails hidden edge cases.

<!-- step -->

Guard empty inputs first, then initialize `best` with `nums[0]` (or negative infinity) so `[-8, -3, -12]` returns `-3` instead of `0`.
