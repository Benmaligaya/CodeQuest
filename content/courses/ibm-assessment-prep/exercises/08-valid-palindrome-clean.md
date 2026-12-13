---
id: valid-palindrome-clean
courseId: ibm-assessment-prep
chapterId: mod2-big-four
order: 8
title: "Valid Palindrome (Clean)"
subtitle: "Pattern C — Two Pointers (Easy)"
kind: assessment_code
difficulty: Easy
xp: 75
prerequisites: []
hints:
  - "Place `left = 0` and `right = len(s) - 1`, moving inward while `left < right`."
  - "Skip non-alphanumeric characters (`not s[left].isalnum()`), then compare lowercased `s[left]` and `s[right]`."
instructions: "Return True/true if s is a palindrome after ignoring non-alphanumeric characters and case."
---
**Two Pointers** scan a string from both ends (`left = 0`, `right = n - 1`) in $O(n)$ time and $O(1)$ extra space without allocating a reversed copy.

<!-- step -->

Whenever `s[left]` or `s[right]` isn't alphanumeric, advance that pointer past the symbol; otherwise compare the two characters case-insensitively and step both pointers inward.
