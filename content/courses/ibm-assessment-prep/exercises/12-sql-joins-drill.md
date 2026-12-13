---
id: sql-joins-drill
courseId: ibm-assessment-prep
chapterId: mod3-sql-cs
order: 12
title: "SQL Drill: INNER & LEFT JOIN"
subtitle: "Keep zero-count rows with LEFT JOIN"
kind: sql
difficulty: SQL
xp: 80
prerequisites: []
hints:
  - "Use `LEFT JOIN employees e ON d.dept_id = e.dept_id` so departments with 0 employees aren't dropped like an `INNER JOIN` would."
  - "Count `COUNT(e.emp_id)` (not `COUNT(*)`, which counts NULL joined rows as 1!) and `ORDER BY d.dept_name ASC`."
instructions: "Return dept_name and headcount for every department—including departments with 0 employees—ordered by dept_name ASC."
---
`INNER JOIN` drops rows that have no matching record in the joined table. When a prompt asks for **"every department, even with 0 employees"**, use **`LEFT JOIN`**.

<!-- step -->

Always pass a non-null column from the right table into `COUNT(e.emp_id)`. Using `COUNT(*)` on a `LEFT JOIN` wrongly counts an unmatched `NULL` row as `1` instead of `0`.
