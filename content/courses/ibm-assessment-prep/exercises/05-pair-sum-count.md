---
id: pair-sum-count
courseId: ibm-assessment-prep
chapterId: mod2-big-four
order: 5
title: "Two Sum Pair Count"
subtitle: "Pattern A — Hash Maps & Frequency (Medium)"
kind: assessment_code
difficulty: Medium
xp: 95
prerequisites: []
hints:
  - "Maintain `counts` of numbers seen so far BEFORE adding the current number `x`."
  - "Add `counts.get(target - x, 0)` to `total_pairs`, then increment `counts[x]` by 1."
instructions: "Count how many pairs (i < j) in nums satisfy nums[i] + nums[j] == target in O(n) time."
---
When an array contains **duplicate values** like `[2, 2, 2]` with `target = 4`, a plain `Set` loses frequency information. Instead, map each seen value to how many times it appeared earlier.

<!-- step -->

For each `x`, add `counts[target - x]` to your running answer **before** inserting `x` into `counts`. That counts every valid earlier partner `i < j` exactly once in $O(n)$ time.
