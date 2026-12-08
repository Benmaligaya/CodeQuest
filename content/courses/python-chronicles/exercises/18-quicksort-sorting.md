---
id: quicksort-sorting
courseId: python-chronicles
chapterId: ch6-algorithms-graphs-dp
order: 18
title: "Quicksort Algorithm"
subtitle: "Pivot partitioning & recursion"
xp: 110
prerequisites:
  - binary-search
starterCode: |
  def quicksort(arr):
      # Sort arr recursively using a pivot (without .sort() or sorted())
      pass
  
  print(quicksort([9, 3, 7, 1, 5]))
  
hints:
  - "Base case: `if len(arr) <= 1: return arr`."
  - "Pick `pivot = arr[len(arr) // 2]`, partition into `left`, `mid`, `right`, and return `quicksort(left) + mid + quicksort(right)`."
expectedOutput: "[1, 3, 5, 7, 9]"
instructions: "Implement quicksort(arr) recursively by partitioning elements around a pivot without calling .sort() or sorted()."
checks:
  - id: defines-fn
    label: "Define `quicksort(arr)`"
    type: code_pattern
    pattern: "def\\s+quicksort"
  - id: sort-cases
    label: "Sort unsorted lists, duplicates, and empty lists"
    type: python_assert
    assertion: "assert quicksort([9, 3, 7, 1, 5]) == [1, 3, 5, 7, 9] and quicksort([4, 2, 4, 1]) == [1, 2, 4, 4] and quicksort([]) == []"
---
**Quicksort** divides an array around a chosen **pivot** value into elements smaller than, equal to, and greater than the pivot.

```python
left = [x for x in arr if x < pivot]
```

<!-- step -->

Recursively sorting `left` and `right` and concatenating `quicksort(left) + mid + quicksort(right)` yields a sorted list in $O(n \log n)$ average time.
