---
type: Rule
title: "SQL style"
description: "The numbered rules for SQL a reader can trace."
---

# SQL style

How to do it: [sql-unslop](../skills/sql-unslop/SKILL.md).

Rule numbers are stable ids that other skills and reviews cite. A removed rule leaves a gap.

1. Name the columns a query returns. `select *` is allowed only in a CTE that reads one table or one `ref()` and passes it on, and only when a later select names the columns.
2. Name each step as a CTE. A subquery nested inside another subquery's `from` becomes a CTE with a name that says what its rows are.
3. Delete a CTE, a column, or a join that nothing downstream reads.
4. No `DISTINCT`, `GROUP BY` on every column, or `UNION` that only exists to undo a fan-out. Fix the grain where it breaks: aggregate the many side to the join key before the join, or filter with `exists`. Then the duplicates never appear. The [declare-the-grain](declare-the-grain.md).
5. Write every join as `join ... on` with its condition. No comma joins. A cross join is written `cross join` and has a comment that says why.
6. Write a date, threshold, status, or ID literal once, in the CTE or variable that names it. A literal repeated in two places drifts.
7. Filter a partitioned table on the bare partition column, compared with a constant expression. Move arithmetic to the other side of the comparison, and use `>=` and `<` for a time range. On BigQuery, a function around the column prunes only when it is one of a listed set of built-ins, and a comparison with another column or a subquery's result prunes nothing, so the query scans every partition (BigQuery's page on querying partitioned tables). On a table partitioned by day, dry runs pruned for `date_add(col, ...)` and `date_trunc(col, month)` and scanned everything for `extract(month from col)`, a comparison with another column, and a subquery, and the subquery's real run read the full scan too. On DuckDB reading hive-partitioned Parquet, `explain analyze` (`Total Files Read`) showed that the bare column, `col + interval`, `date_trunc('month', col)`, `extract(month from col)`, and a subquery each read only the matching files, and a comparison with another column read every file. Which forms prune is each engine's own list. The bare column prunes on both, so write that, and check any other form on the engine at hand. Check the bytes with a dry run, through **cost-check**.
8. No `ORDER BY` in a view, a CTE, or a subquery unless a `LIMIT` or a window needs it. Order only the final result, and only when a reader needs the order.
9. Call one concept by one name, the one in `GLOSSARY.md`. Rename columns and CTEs that use a name the glossary lists under `_Avoid_`.
10. A comment says why, not what. Delete `-- join orders` above a join of orders. Keep the comment that says why a filter excludes test accounts.
11. Cast explicitly. A join or a comparison between a string and a number, or a date and a timestamp, relies on an implicit conversion that differs between engines. On DuckDB, a comparison of a string column with a number column casts the string to the number: `'01'` matches `1`, and one non-numeric string fails the whole query with `Could not convert string 'abc' to INT32`. A date compared with a timestamp becomes midnight of that day.
12. State what a NULL does wherever it can arrive: a join key that is null matches nothing, `count(column)` skips nulls and `count(*)` does not, `<>` and `not in` drop rows whose value is null, and `not in` over a list that holds a null returns no rows.
13. `UNION ALL` unless removing duplicates is the point. Then say so in a comment, and see rule 4.
14. A `left join` whose right table is filtered in `WHERE` is an inner join. Put the condition in `on`, or write `inner join` if that is the intent.
15. A window that picks one row per key, as in `row_number() over (partition by key order by updated_at)`, orders by columns that are unique within the key. A tie lets two runs pick different rows. Add a tiebreaker column.
