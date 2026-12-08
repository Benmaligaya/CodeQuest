---
id: dungeon-torchlight
courseId: python-chronicles
chapterId: ch1-enchanted-console
order: 4
title: "Dungeon Torchlight"
subtitle: "For loops & accumulators"
xp: 100
prerequisites:
  - gatekeeper-riddle
starterCode: |
  total_gold = 0
  
  # Loop over range(1, 6), add 30 to total_gold, and print "Torch <n>"
  
hints:
  - "Start with `for i in range(1, 6):` to iterate from 1 through 5."
  - "Inside the loop, run `total_gold += 30` and `print(f\"Torch {i}\")`."
expectedOutput: |
  Torch 1
  Torch 2
  Torch 3
  Torch 4
  Torch 5
instructions: "Loop over range(1, 6) to add 30 to total_gold each step and print \"Torch 1\" through \"Torch 5\"."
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
A **`for` loop** repeats an indented block for every item in a sequence. `range(start, stop)` includes `start` and stops right before `stop`, so `range(1, 6)` yields `1` through `5`.

```python
for step in range(1, 4):
    print(f"Step {step}")
```

<!-- step -->

To keep a running total across iterations, initialize a counter before the loop and update it inside using `+=`.

```python
coins = 0
for step in range(1, 4):
    coins += 10
```
