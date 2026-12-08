---
id: dp-fibonacci-memoization
courseId: python-chronicles
chapterId: ch6-algorithms-graphs-dp
order: 20
title: "Dynamic Programming: Fibonacci"
subtitle: "Memoization & bottom-up speed"
xp: 125
prerequisites:
  - graph-bfs-traversal
starterCode: |
  def nth_fib(n):
      # Return the nth Fibonacci number in O(n) time (fib(0)=0, fib(1)=1)
      pass
  
  print(nth_fib(35))
  
hints:
  - "Use bottom-up iteration (`a, b = 0, 1`) or a `memo = {}` dictionary so each subproblem computes once."
  - "For bottom-up: `if n <= 1: return n`, then loop `n` times updating `a, b = b, a + b` and return `a`."
expectedOutput: "9227465"
instructions: "Implement nth_fib(n) with memoization or bottom-up DP so nth_fib(35) returns 9227465 instantaneously."
checks:
  - id: defines-fn
    label: "Define `nth_fib(n)`"
    type: code_pattern
    pattern: "def\\s+nth_fib"
  - id: fast-fib
    label: "Compute `nth_fib(0)`, `nth_fib(10)`, and `nth_fib(35)`"
    type: python_assert
    assertion: "assert nth_fib(0) == 0 and nth_fib(1) == 1 and nth_fib(10) == 55 and nth_fib(35) == 9227465"
---
Naive recursive Fibonacci recomputes the same values exponentially many times. **Dynamic Programming** eliminates duplicate work by caching subproblem results or building answers bottom-up.

```python
a, b = 0, 1
for _ in range(n):
    a, b = b, a + b
```

<!-- step -->

By keeping only the previous two values in $O(1)$ space, `nth_fib(35)` completes in microseconds instead of seconds.
