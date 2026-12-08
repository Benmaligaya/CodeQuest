---
id: classes-and-objects
courseId: python-chronicles
chapterId: ch4-errors-and-oop
order: 13
title: "Classes & Objects"
subtitle: "Blueprints, attributes & methods"
xp: 85
prerequisites:
  - error-handling-try-except
starterCode: |
  class Planet:
      # Define __init__(self, name, moons=0) and summary(self)
      pass
  
  mars = Planet("Mars", 2)
  print(mars.summary())
  
hints:
  - "In `__init__`, assign `self.name = name` and `self.moons = moons`."
  - "In `summary(self)`, return `f\"{self.name} ({self.moons} moons)\"`."
expectedOutput: "Mars (2 moons)"
instructions: "Define class Planet with __init__(self, name, moons=0) and summary(self) returning \"<name> (<moons> moons)\"."
checks:
  - id: defines-class
    label: "Define class `Planet`"
    type: code_pattern
    pattern: "class\\s+Planet"
  - id: instance-behavior
    label: "Verify `Planet('Mars', 2)` and default `moons=0`"
    type: python_assert
    assertion: "assert Planet('Mars', 2).summary() == 'Mars (2 moons)' and Planet('Venus').summary() == 'Venus (0 moons)'"
---
A **`class`** bundles data (attributes) and behavior (methods) into a reusable blueprint. `__init__` runs automatically whenever you construct a new object from that class.

```python
class Hero:
    def __init__(self, name):
        self.name = name
```

<!-- step -->

Every instance method takes `self` as its first parameter so it can read attributes stored on that specific object.
