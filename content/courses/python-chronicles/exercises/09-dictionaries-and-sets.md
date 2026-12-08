---
id: dictionaries-and-sets
courseId: python-chronicles
chapterId: ch3-dicts-sets-regex
order: 9
title: "Dictionaries & Sets"
subtitle: "Unique collections & frequency maps"
xp: 75
prerequisites:
  - number-pattern-generator
starterCode: |
  tags = ["py", "web", "py", "cli", "web"]
  
  # Build unique_tags (set) and counts (dict) below
  
hints:
  - "Create the set directly with `unique_tags = set(tags)`."
  - "Initialize `counts = {}` and in a loop do `counts[t] = counts.get(t, 0) + 1`."
expectedOutput: "3"
instructions: "Create unique_tags as a set of distinct items from tags, build a frequency dictionary counts, and print len(unique_tags)."
checks:
  - id: check-set-and-dict
    label: "Verify `unique_tags` and `counts` contents"
    type: python_assert
    assertion: "assert unique_tags == {'py', 'web', 'cli'} and counts == {'py': 2, 'web': 2, 'cli': 1}, 'Check unique_tags and counts'"
---
A **`set`** automatically discards duplicates for fast membership checks, while a **`dict`** maps unique keys to values.

```python
seen = set(["a", "b", "a"])  # {"a", "b"}
```

<!-- step -->

When counting occurrences into a dictionary, `counts.get(key, 0)` safely defaults to `0` the first time a key appears.
