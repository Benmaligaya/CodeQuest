---
id: graph-bfs-traversal
courseId: python-chronicles
chapterId: ch6-algorithms-graphs-dp
order: 19
title: "Breadth-First Search"
subtitle: "Queue-based graph traversal"
xp: 110
prerequisites:
  - quicksort-sorting
starterCode: |
  from collections import deque
  
  def bfs(graph, start):
      # Return list of nodes visited in breadth-first order
      pass
  
  sample = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}
  print(bfs(sample, "A"))
  
hints:
  - "Initialize `queue = deque([start])`, `visited = {start}`, and `order = []`."
  - "While `queue` is non-empty, pop from left (`node = queue.popleft()`), append to `order`, and enqueue any unvisited neighbors."
expectedOutput: "['A', 'B', 'C', 'D']"
instructions: "Implement bfs(graph, start) using a queue and visited set to return nodes in breadth-first order."
checks:
  - id: defines-fn
    label: "Define `bfs(graph, start)`"
    type: code_pattern
    pattern: "def\\s+bfs"
  - id: bfs-order
    label: "Visit `['A', 'B', 'C', 'D']` without revisiting `'D'`"
    type: python_assert
    assertion: "g = {'A': ['B', 'C'], 'B': ['D'], 'C': ['D'], 'D': []}; assert bfs(g, 'A') == ['A', 'B', 'C', 'D']"
---
**Breadth-First Search (BFS)** explores a graph layer by layer from a starting node using a FIFO queue (`collections.deque`).

```python
queue = deque([start])
visited = {start}
```

<!-- step -->

Mark neighbors in `visited` as soon as you enqueue them so shared nodes like `"D"` are never queued twice.
