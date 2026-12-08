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
  
  # Calculate total_hp (each potion heals 25 HP) and print it
  
hints:
  - "Multiply `potions` by `25` and add it to `hp`: `total_hp = hp + potions * 25`"
  - "Call `print(total_hp)` so the console outputs `125`."
expectedOutput: "125"
instructions: "Compute total_hp from hp plus 3 potions worth 25 HP each, then print total_hp."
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
**Variables** let your program name and store values in memory for later use. You assign a variable with `=` and reference it by name in expressions.

```python
attack = 12
total = attack + 5
```

<!-- step -->

Python follows standard math order of operations: multiplication (`*`) happens before addition (`+`). Once stored, pass a variable straight to `print(total_hp)` to display its value.
