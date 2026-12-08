---
id: binary-search
courseId: python-chronicles
chapterId: ch6-algorithms-graphs-dp
order: 17
title: "Binary Search"
subtitle: "O(log n) divide-and-conquer search"
xp: 100
prerequisites:
  - recursion-call-stack
starterCode: |
  def binary_search(nums, target):
      # Return index of target in sorted list nums, or -1 if missing
      pass
  
  print(binary_search([2, 5, 8, 12, 19], 12))
  
hints:
  - "Maintain `low, high = 0, len(nums) - 1` and loop `while low <= high:`."
  - "Compute `mid = (low + high) // 2`: return `mid` if `nums[mid] == target`, move `low = mid + 1` if smaller, or `high = mid - 1` if larger."
expectedOutput: "3"
instructions: "Implement binary_search(nums, target) to return target's index in a sorted list or -1 if not found."
checks:
  - id: defines-fn
    label: "Define `binary_search(nums, target)`"
    type: code_pattern
    pattern: "def\\s+binary_search"
  - id: search-cases
    label: "Find existing items and return `-1` when absent"
    type: python_assert
    assertion: "assert binary_search([2, 5, 8, 12, 19], 12) == 3 and binary_search([2, 5, 8], 2) == 0 and binary_search([2, 5, 8], 7) == -1"
---
**Binary search** locates a value in a **sorted** list in $O(\log n)$ time by repeatedly halving the search window.

```python
mid = (low + high) // 2
```

<!-- step -->

If the middle element is smaller than `target`, discard the left half (`low = mid + 1`); if larger, discard the right half (`high = mid - 1`).
