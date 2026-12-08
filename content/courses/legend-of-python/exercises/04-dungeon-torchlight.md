---
id: dungeon-torchlight
courseId: legend-of-python
chapterId: ch1-enchanted-console
order: 4
title: "Dungeon Torchlight"
subtitle: "For loops & accumulators"
xp: 100
prerequisites:
  - gatekeeper-riddle
starterCode: |
  total_gold = 0
  
  # Light torches 1 through 5 using a for loop and range(1, 6).
  # In each step, add 30 to total_gold and print "Torch <n>"!
  
hints:
  - "Start with `for i in range(1, 6):` — remember `range(1, 6)` stops before 6, yielding 1, 2, 3, 4, 5."
  - "Inside the loop, run `total_gold += 30` and `print(f\"Torch {i}\")` (or `print(\"Torch\", i)`)."
expectedOutput: |
  Torch 1
  Torch 2
  Torch 3
  Torch 4
  Torch 5
checks:
  - id: uses-for-loop
    label: "Use a `for` loop"
    type: code_pattern
    pattern: "\\bfor\\b"
  - id: torch-1
    label: "Print `Torch 1`"
    type: stdout_contains
    expected: "Torch 1"
  - id: torch-5
    label: "Print `Torch 5`"
    type: stdout_contains
    expected: "Torch 5"
  - id: gold-accumulator
    label: "Accumulate `total_gold` to equal 150"
    type: python_assert
    assertion: "assert 'total_gold' in globals() and total_gold == 150, 'Expected total_gold to reach 150 (5 torches * 30 gold)'"
---
## Quest Briefing

Beyond the iron gate lies a pitch-black corridor lined with **5 unlit torches**. Rather than repeating `print()` five times by hand, a **`for` loop** lets you automate repetitive tasks cleanly:

```python
coins = 0
for step in range(1, 4):
    coins += 10
    print(f"Step {step}: {coins} coins")
```

Remember that `range(start, stop)` includes `start` and stops **just before** `stop`. So `range(1, 6)` produces `1, 2, 3, 4, 5`.

### Your Objective

1. Keep `total_gold = 0` initialized before the loop.
2. Write a `for` loop over `range(1, 6)`.
3. On each iteration:
   - Add `30` to `total_gold`.
   - Print `"Torch 1"`, `"Torch 2"`, ... up to `"Torch 5"`.

Completing this final trial earns **100 XP** and unlocks the **Chapter 1 Champion** badge!
