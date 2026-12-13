---
id: bracket-depth-simulation
courseId: ibm-assessment-prep
chapterId: mod2-big-four
order: 11
title: "Task Queue & Depth Simulation"
subtitle: "Pattern D — Step-by-Step Simulation (Medium)"
kind: assessment_code
difficulty: Medium
xp: 105
prerequisites: []
hints:
  - "Simulate commands sequentially on a stack of scores or depth counter: `PUSH <n>` pushes `n`, `POP` removes top if non-empty, `DUP` duplicates top if non-empty."
  - "After simulating all commands, return `[sum_of_stack, max_depth_reached]`."
instructions: "Simulate stack commands ('PUSH x', 'POP', 'DUP') and return [final_sum, max_depth_reached]."
---
IBM HackerRank assessments often test **step-by-step simulation**: given a list of string operations (`"PUSH 5"`, `"DUP"`, `"POP"`), maintain exact state without crashing on empty stacks.

<!-- step -->

Parse each command safely, guard `POP` and `DUP` against empty stacks, track `max_depth = max(max_depth, len(stack))` after each step, and return `[sum(stack), max_depth]`.
