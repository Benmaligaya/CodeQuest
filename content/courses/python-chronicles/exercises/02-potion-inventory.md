---
id: potion-inventory
courseId: python-chronicles
chapterId: ch1-enchanted-console
order: 2
title: "Potion Inventory"
subtitle: "Variables & arithmetic"
xp: 60
prerequisites:
  - hello-adventurer
starterCode: |
  hp = 50
  potions = 3
  
  # Each potion heals 25 HP.
  # Calculate total_hp and print it below!
  
hints:
  - "Multiply `potions` by `25` and add it to `hp`: `total_hp = hp + potions * 25`"
  - "Finish by calling `print(total_hp)` so the console displays `125`."
expectedOutput: "125"
checks:
  - id: var-total-hp
    label: "Define variable `total_hp` equal to 125"
    type: python_assert
    assertion: "assert 'total_hp' in globals() and total_hp == 125, 'Expected total_hp to equal 125'"
  - id: print-total-hp
    label: "Print `125` to the console"
    type: stdout_exact
    expected: "125"
---
## Mission Briefing

Before advancing further, you need to tally your supply counts. **Variables** store values like health points and counters so your program can reuse and compute with them.

```python
attack = 12
bonus = 5
total_attack = attack + bonus
print(total_attack)  # 17
```

Python follows standard operator precedence: multiplication (`*`) executes before addition (`+`).

### Your Objective

You already have `hp = 50` and `potions = 3` defined in the editor. Each potion restores **25 HP**.

1. Create a variable named `total_hp` equal to `hp` plus the healing from all `potions`.
2. Print `total_hp` to the console (expected output: `125`).

> **Note:** Passing this mission brings you to **110 XP**, advancing you to **Level 2**.
