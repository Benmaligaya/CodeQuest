---
id: sql-window-functions-drill
courseId: ibm-assessment-prep
chapterId: mod3-sql-cs
order: 14
title: "SQL Drill: Window Functions"
subtitle: "ROW_NUMBER() and RANK() OVER partitions"
kind: sql
difficulty: SQL
xp: 100
prerequisites: []
hints:
  - "Use a CTE (`WITH ranked AS (...)`) computing `ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn`."
  - "In the outer query, select `dept, emp_name, salary FROM ranked WHERE rn = 1 ORDER BY dept ASC`."
instructions: "Return dept, emp_name, and salary for the highest-paid employee in each department using ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC), ordered by dept ASC."
---
**Window functions** (`ROW_NUMBER()`, `RANK()`) compute rankings across a group (`PARTITION BY`) without collapsing rows like `GROUP BY` does.

<!-- step -->

Because window functions run *after* `WHERE`, wrap the windowed `SELECT` inside a CTE (`WITH ranked AS (...)`) and filter `WHERE rn = 1` in the outer query.
