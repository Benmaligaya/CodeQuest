---
id: sql-groupby-having-drill
courseId: ibm-assessment-prep
chapterId: mod3-sql-cs
order: 13
title: "SQL Drill: GROUP BY & HAVING"
subtitle: "Filter aggregated groups with HAVING"
kind: sql
difficulty: SQL
xp: 85
prerequisites: []
hints:
  - "`WHERE` filters individual rows before grouping; `HAVING` filters groups after `COUNT()` and `SUM()` are computed."
  - "Filter `WHERE status = 'PAID'`, group by `customer_id`, apply `HAVING SUM(amount) >= 200`, and `ORDER BY total_spent DESC`."
instructions: "Return customer_id, order_count, and total_spent for PAID orders where total_spent >= 200, ordered by total_spent DESC."
---
SQL filters rows in two distinct stages: **`WHERE`** filters raw rows *before* grouping, while **`HAVING`** filters aggregated groups *after* `GROUP BY` calculates `COUNT()` or `SUM()`.

<!-- step -->

Combine both in one query: keep only `status = 'PAID'` rows in `WHERE`, group by `customer_id`, keep groups with `HAVING SUM(amount) >= 200`, and sort descending.
