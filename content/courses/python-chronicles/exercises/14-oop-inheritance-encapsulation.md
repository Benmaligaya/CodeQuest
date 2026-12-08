---
id: oop-inheritance-encapsulation
courseId: python-chronicles
chapterId: ch4-errors-and-oop
order: 14
title: "Inheritance & Encapsulation"
subtitle: "Properties, subclasses & super()"
xp: 100
prerequisites:
  - classes-and-objects
starterCode: |
  class Account:
      def __init__(self, balance=0):
          self._balance = balance
  
      # Add @property def balance(self) and deposit(self, amount)
  
  class SavingsAccount(Account):
      # Add apply_interest(self, rate) using self.deposit(self.balance * rate)
      pass
  
  acct = SavingsAccount(100)
  acct.apply_interest(0.1)
  print(acct.balance)
  
hints:
  - "Expose `_balance` safely with `@property def balance(self): return self._balance` and `def deposit(self, amount): self._balance += amount`."
  - "In `SavingsAccount`, implement `def apply_interest(self, rate): self.deposit(self.balance * rate)`."
expectedOutput: "110.0"
instructions: "Expose read-only Account.balance via @property, implement deposit(amount), and add SavingsAccount.apply_interest(rate)."
checks:
  - id: inherits-account
    label: "Inherit `SavingsAccount` from `Account`"
    type: code_pattern
    pattern: "class\\s+SavingsAccount\\(\\s*Account\\s*\\)"
  - id: oop-behavior
    label: "Verify encapsulated `balance` and `apply_interest`"
    type: python_assert
    assertion: "s = SavingsAccount(100); s.apply_interest(0.1); assert abs(s.balance - 110.0) < 1e-9 and s._balance == s.balance"
---
**Encapsulation** protects internal state using a leading underscore (`_balance`) paired with a `@property` getter for safe read access.

```python
@property
def balance(self):
    return self._balance
```

<!-- step -->

**Inheritance** lets a child class like `SavingsAccount(Account)` reuse its parent's methods while adding specialized behavior on top.
