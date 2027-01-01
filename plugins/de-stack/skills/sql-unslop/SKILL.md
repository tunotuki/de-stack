---
name: sql-unslop
description: "Cut the AI tells and the smells from SQL without changing its result: named columns, CTEs instead of nested subqueries, no DISTINCT over a fan-out, explicit joins, stated NULL handling, and a run that proves the rewrite returns the same rows. Use for /sql-unslop, after writing or editing SQL or a dbt model, or before a SQL diff goes to review."
---

# SQL unslop

Edit SQL so a reader can trace it, without changing what it returns. Scan for the rules it links, rewrite, then prove the result is unchanged.

Find each place that breaks a rule of [sql-style](../../rules/sql-style.md), and rewrite it.

## Prove the result did not change

A prose edit cannot change a fact. A SQL edit can. Every rewrite runs before and after on the same data:

1. Run both versions where the data has the rows that break SQL: nulls in keys and amounts, a key with several rows on the many side, a row with no match, a cancelled or test row. Development data or a sample is enough. Never production writes.
2. Fill [`references/same-result.sql`](references/same-result.sql) with the two queries and their column list, and run it. It counts the rows only one side returns, duplicates included. For a dbt model, compare the compiled SQL (`dbt compile`) of both versions, or build both into development schemas and compare the tables.
3. `ok` is 1: the rewrite ships. Quote the row.
4. `ok` is 0: the rewrite changed the result. Undo it, or decide that the old result was wrong. A changed result is a behavior change, not a cleanup. It goes through **test-first-data**, with a test that fails on the old SQL.

Clean-up that runs on a schedule follows [scheduled-refactoring](../../rules/scheduled-refactoring.md). Fixing rule 4 is where this step matters most. Deleting a `DISTINCT` over a fan-out changes the result. Moving the grain fix to the join keeps it.

## Worked example

On the dbt-shop fixture, this query sums shipping fees per customer over completed orders. It has a comma join (rule 5), a nested subquery (rule 2), a `DISTINCT` that undoes the fan-out of orders to lines (rule 4), a comment that restates the code (rule 10), and an `ORDER BY` nobody reads (rule 8).

```sql
-- get shipping per customer
select customer_id, sum(shipping_fee) as shipping
from (
  select distinct o.order_id, o.customer_id, o.shipping_fee
  from dev.stg_orders o, dev.stg_order_lines l
  where o.order_id = l.order_id and o.status = 'completed'
)
group by customer_id
order by customer_id
```

The rewrite keeps one row per order by filtering with `exists`, so no duplicate is made and none needs removing:

```sql
with completed_orders as (
  select order_id, customer_id, shipping_fee
  from dev.stg_orders
  where status = 'completed'
)

select
  completed_orders.customer_id,
  sum(completed_orders.shipping_fee) as shipping
from completed_orders
where exists (
  select 1
  from dev.stg_order_lines as order_lines
  where order_lines.order_id = completed_orders.order_id
)
group by completed_orders.customer_id
```

`same-result.sql` on DuckDB, measured in de-stack's CI:

```text
rewrite                         before_rows  after_rows  only_in_before  only_in_after  ok
exists                          4            4           0               0              1
inner join, DISTINCT deleted    4            4           2               2              0
left join, keeps o05            4            4           1               1              0
```

Deleting the `DISTINCT` and keeping the join charges each fee once per line, so two customers change. The comma join is an inner join, so the old query drops order `o05`, which has no lines. Keeping `o05` changes one customer's total. That may be the right number, but it is a behavior change: ask whether an order without lines should count, and change it through **test-first-data**, not here.

## Reply

List the rule numbers applied, with the line each changed, and quote the `same-result.sql` row. Name each rewrite you did not make because it changed the result, with the rows it moved.
