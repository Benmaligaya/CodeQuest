---
id: hackerrank-mechanics-guide
courseId: ibm-assessment-prep
chapterId: mod1-mechanics
order: 1
title: "HackerRank Mechanics & Complexity"
subtitle: "Return vs stdout, constraints & edge-case checklist"
kind: cheatsheet
difficulty: Concept
xp: 40
prerequisites: []
instructions: "Review return vs stdout behavior, constraint-to-Big-O limits, and check off every item on the Edge-Case Checklist."
---
On HackerRank-style IBM assessments, your code typically lives inside a **function stub** that **returns** a value while HackerRank's hidden `main()` handles `stdin`/`stdout` parsing. Calling `print()` instead of `return` makes every test fail with `None` or `null`.

<!-- step -->

Before writing a loop, read the **Constraints** (`n <= 10^3` vs `n <= 10^5`). Nested `O(n²)` loops pass small samples (`n = 10`) and **Time Limit Exceeded (TLE)** on hidden tests where `n = 10^5` requires `O(n)` or `O(n log n)`.
