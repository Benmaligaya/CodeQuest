---
id: config-manager-project
courseId: python-chronicles
chapterId: ch3-dicts-sets-regex
order: 11
title: "User Config Manager"
subtitle: "Milestone project: dictionary CRUD"
xp: 120
prerequisites:
  - regex-pattern-matcher
starterCode: |
  def add_setting(settings, key, value):
      pass
  
  def update_setting(settings, key, value):
      pass
  
  cfg = {"theme": "dark"}
  print(add_setting(cfg, "Font", "mono"), update_setting(cfg, "THEME", "slate"))
  
hints:
  - "Normalize keys with `k = key.lower()` in both functions."
  - "In `add_setting`, check `if k in settings: return 'Exists'`; otherwise set `settings[k] = value` and return `'Added'`. Mirror for `update_setting` (`'Updated'` / `'Missing'`)."
expectedOutput: "Added Updated"
instructions: "Implement add_setting and update_setting with lowercased keys returning 'Added'/'Exists' and 'Updated'/'Missing'."
checks:
  - id: crud-operations
    label: "Handle adding, duplicate check, updating, and missing keys"
    type: python_assert
    assertion: "d = {'theme': 'dark'}; assert add_setting(d, 'Theme', 'light') == 'Exists' and add_setting(d, 'Tab', 4) == 'Added' and d['tab'] == 4 and update_setting(d, 'THEME', 'slate') == 'Updated' and d['theme'] == 'slate' and update_setting(d, 'ghost', 1) == 'Missing'"
---
Real configuration stores normalize keys to lowercase so `"Theme"` and `"theme"` never collide into duplicate settings.

```python
key = raw_key.lower()
```

<!-- step -->

Mutate the dictionary in-place when adding or updating entries, and return clear status strings (`"Added"`, `"Exists"`, `"Updated"`, `"Missing"`) so callers know the outcome.
