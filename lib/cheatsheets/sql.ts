import type { CheatSheet } from "@/lib/cheatsheets/types";

export const sqlSheet: CheatSheet = {
  slug: "sql",
  title: "SQL Cheat Sheet",
  subtitle: "Every SQL clause, join, aggregate, window function and CTE, searchable and copy-ready.",
  guideFile: "sql-guide.md",
  sections: [
    {
      id: "querying",
      title: "Querying",
      quick: [
        ["Select all rows", "SELECT * FROM ..."],
        ["Full basic query", "SELECT ... WHERE ... LIMIT"],
        ["Unique values", "SELECT DISTINCT"],
        ["Conditional output", "CASE WHEN ... THEN"],
      ],
      groups: [
        {
          title: "SELECT Basics",
          dialects: ["STD", "MySQL", "PG"],
          snippets: [
            {
              title: "Select all columns",
              lang: "sql",
              code: `SELECT * FROM users;`,
            },
            {
              title: "Select specific columns",
              lang: "sql",
              code: `SELECT id, name, email FROM users;`,
            },
            {
              title: "Column alias with AS",
              lang: "sql",
              code: `SELECT first_name AS name, salary * 12 AS annual_salary FROM employees;`,
            },
            {
              title: "Select distinct values",
              lang: "sql",
              code: `SELECT DISTINCT country FROM customers;`,
            },
            {
              title: "Limit rows returned",
              lang: "sql",
              code: `SELECT * FROM products LIMIT 10;`,
            },
            {
              title: "Limit with offset (pagination)",
              lang: "sql",
              code: `SELECT * FROM products LIMIT 10 OFFSET 20;`,
              note: "Returns rows 21-30",
            },
            {
              title: "Order results ascending",
              lang: "sql",
              code: `SELECT * FROM users ORDER BY last_name ASC;`,
            },
            {
              title: "Order by multiple columns",
              lang: "sql",
              code: `SELECT * FROM orders ORDER BY status ASC, created_at DESC;`,
            },
            {
              title: "Full SELECT anatomy",
              lang: "sql",
              code: `SELECT col1, col2
FROM table_name
WHERE condition
GROUP BY col1
HAVING aggregate_condition
ORDER BY col2 DESC
LIMIT 10;`,
            },
          ],
        },
        {
          title: "Expressions & Literals",
          dialects: ["STD", "MySQL", "PG"],
          snippets: [
            {
              title: "Arithmetic in SELECT",
              lang: "sql",
              code: `SELECT price * quantity AS total FROM order_items;`,
            },
            {
              title: "String concatenation",
              lang: "sql",
              code: `-- Standard SQL / PostgreSQL (|| operator)
SELECT first_name || ' ' || last_name AS full_name FROM users;

-- MySQL (CONCAT function)
SELECT CONCAT(first_name, ' ', last_name) AS full_name FROM users;`,
            },
            {
              title: "CASE expression (if/else)",
              lang: "sql",
              code: `SELECT name,
  CASE
    WHEN score >= 90 THEN 'A'
    WHEN score >= 80 THEN 'B'
    ELSE 'C'
  END AS grade
FROM students;`,
            },
            {
              title: "COALESCE: return first non-null",
              lang: "sql",
              code: `SELECT COALESCE(phone, mobile, 'N/A') AS contact FROM users;`,
            },
            {
              title: "NULLIF: return null if two values are equal",
              lang: "sql",
              code: `SELECT NULLIF(votes, 0) FROM polls; -- avoids divide-by-zero`,
            },
            {
              title: "CASE in ORDER BY: custom sort order",
              lang: "sql",
              added: true,
              desc: "Sort by a business priority instead of alphabetical order by mapping each value to a number.",
              code: `SELECT id, status, created_at
FROM tickets
ORDER BY
  CASE status
    WHEN 'urgent' THEN 1
    WHEN 'high'   THEN 2
    WHEN 'normal' THEN 3
    ELSE 4
  END,
  created_at;`,
            },
            {
              title: "Quoting identifiers (reserved words, spaces, case)",
              lang: "sql",
              added: true,
              desc: "Unquoted identifiers are folded to lowercase in PostgreSQL (uppercase in the standard). Quote names that clash with keywords or contain spaces.",
              code: `SELECT "order", "user" FROM "Order Items";    -- Standard / PostgreSQL
SELECT \`order\`, \`user\` FROM \`Order Items\`;    -- MySQL
SELECT [order], [user] FROM [Order Items];    -- SQL Server`,
            },
          ],
        },
        {
          title: "Pagination Across Dialects",
          dialects: ["STD", "MySQL", "PG", "SQL Server"],
          snippets: [
            {
              title: "OFFSET ... FETCH FIRST n ROWS ONLY (standard)",
              lang: "sql",
              added: true,
              desc: "The SQL:2008 standard form. Works in PostgreSQL, SQL Server 2012+, Oracle 12c+ and Db2. SQL Server requires an ORDER BY.",
              code: `SELECT id, name, price
FROM products
ORDER BY id
OFFSET 20 ROWS
FETCH NEXT 10 ROWS ONLY;`,
            },
            {
              title: "TOP (SQL Server) and WITH TIES",
              lang: "sql",
              added: true,
              desc: "SQL Server uses TOP instead of LIMIT. WITH TIES also returns rows that tie with the last one on the ORDER BY value.",
              code: `-- SQL Server
SELECT TOP 10 * FROM products ORDER BY price DESC;
SELECT TOP (3) WITH TIES name, score FROM leaderboard ORDER BY score DESC;

-- Standard / PostgreSQL 13+ equivalent of WITH TIES
SELECT name, score FROM leaderboard
ORDER BY score DESC
FETCH FIRST 3 ROWS WITH TIES;`,
            },
            {
              title: "Keyset (seek) pagination",
              lang: "sql",
              added: true,
              desc: "Instead of OFFSET (which still reads and discards every skipped row), remember the last row's sort key and seek past it. Stays fast on deep pages and doesn't skip or repeat rows when data changes between requests.",
              code: `-- First page
SELECT id, created_at, title
FROM posts
ORDER BY created_at DESC, id DESC
LIMIT 10;

-- Next page: pass in the last row's (created_at, id)
SELECT id, created_at, title
FROM posts
WHERE (created_at, id) < ('2026-11-20 09:15:00', 48213)
ORDER BY created_at DESC, id DESC
LIMIT 10;

-- Supporting index
CREATE INDEX idx_posts_created_id ON posts (created_at DESC, id DESC);`,
              note: "Row-value comparison works in PostgreSQL and MySQL. Elsewhere expand it: created_at < x OR (created_at = x AND id < y).",
            },
            {
              title: "Always pair LIMIT with a deterministic ORDER BY",
              lang: "sql",
              added: true,
              desc: "Without ORDER BY, row order is undefined and pages can overlap. Add a unique tiebreaker (usually the primary key) when the sort column has duplicates.",
              code: `SELECT id, name, price
FROM products
ORDER BY price DESC, id   -- id breaks ties so every page is stable
LIMIT 10 OFFSET 0;`,
            },
          ],
        },
      ],
    },
    {
      id: "execution-order",
      title: "Query Execution Order",
      added: true,
      intro:
        "SQL is written SELECT-first, but the engine logically evaluates clauses in a different order. Knowing this order explains most 'column does not exist' and 'aggregate not allowed here' errors.",
      quick: [
        ["Logical order", "FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT"],
        ["Filter rows", "WHERE (before grouping)"],
        ["Filter groups", "HAVING (after grouping)"],
        ["Reuse an alias", "wrap in a subquery or CTE"],
      ],
      groups: [
        {
          title: "Logical Processing Order",
          dialects: ["STD", "MySQL", "PG"],
          tables: [
            {
              title: "Order in which clauses are evaluated",
              columns: ["Step", "Clause", "What happens", "Can see SELECT aliases?"],
              rows: [
                ["1", "FROM / JOIN / ON", "Build the working row set from tables and joins", "No"],
                ["2", "WHERE", "Filter individual rows (no aggregates allowed)", "No"],
                ["3", "GROUP BY", "Collapse rows into groups", "No (standard); MySQL & PG allow it"],
                ["4", "HAVING", "Filter groups; aggregates allowed", "No (standard); MySQL allows it"],
                ["5", "SELECT", "Compute expressions, aliases and window functions", "Defines them"],
                ["6", "DISTINCT", "Remove duplicate result rows", "Yes"],
                ["7", "ORDER BY", "Sort the result", "Yes"],
                ["8", "LIMIT / OFFSET / FETCH", "Trim the sorted result", "Yes"],
              ],
            },
          ],
          snippets: [
            {
              title: "SELECT alias is not visible in WHERE",
              lang: "sql",
              added: true,
              desc: "WHERE runs before SELECT, so the alias doesn't exist yet. Repeat the expression or move the query into a derived table.",
              code: `-- ERROR: column "annual_salary" does not exist
SELECT name, salary * 12 AS annual_salary
FROM employees
WHERE annual_salary > 100000;

-- Fix: repeat the expression
SELECT name, salary * 12 AS annual_salary
FROM employees
WHERE salary * 12 > 100000;`,
            },
            {
              title: "SELECT alias works in ORDER BY",
              lang: "sql",
              added: true,
              desc: "ORDER BY runs after SELECT, so aliases (and column positions) are available there.",
              code: `SELECT name, salary * 12 AS annual_salary
FROM employees
ORDER BY annual_salary DESC;`,
            },
            {
              title: "Reuse an alias via a CTE or derived table",
              lang: "sql",
              added: true,
              desc: "Compute once in an inner query, then filter on the named column in the outer query.",
              code: `WITH pay AS (
  SELECT name, salary * 12 AS annual_salary
  FROM employees
)
SELECT name, annual_salary
FROM pay
WHERE annual_salary > 100000;`,
            },
            {
              title: "Aggregates belong in HAVING, not WHERE",
              lang: "sql",
              added: true,
              desc: "WHERE runs before GROUP BY, so aggregates aren't computed yet. Filter rows in WHERE, then groups in HAVING.",
              code: `-- ERROR: aggregate functions are not allowed in WHERE
SELECT department, AVG(salary) FROM employees
WHERE AVG(salary) > 70000
GROUP BY department;

-- Correct
SELECT department, AVG(salary) AS avg_salary
FROM employees
WHERE hired_at >= '2020-01-01'      -- row filter first
GROUP BY department
HAVING AVG(salary) > 70000;          -- then group filter`,
            },
            {
              title: "Filtering on a window function result",
              lang: "sql",
              added: true,
              desc: "Window functions are computed in the SELECT step, after WHERE and HAVING. Wrap the query and filter outside.",
              code: `SELECT name, department, salary
FROM (
  SELECT name, department, salary,
    ROW_NUMBER() OVER (PARTITION BY department ORDER BY salary DESC) AS rn
  FROM employees
) ranked
WHERE rn = 1;`,
              note: "Snowflake, BigQuery, DuckDB and Databricks offer QUALIFY rn = 1 as a shortcut; PostgreSQL, MySQL and SQL Server do not.",
            },
            {
              title: "DISTINCT runs before ORDER BY",
              lang: "sql",
              added: true,
              desc: "With SELECT DISTINCT, PostgreSQL requires ORDER BY expressions to appear in the select list, because sorting happens on the de-duplicated rows.",
              code: `-- ERROR in PostgreSQL: for SELECT DISTINCT, ORDER BY expressions must appear in select list
SELECT DISTINCT country FROM customers ORDER BY created_at;

-- Fix: order by something derived from the distinct rows
SELECT country, MIN(created_at) AS first_seen
FROM customers
GROUP BY country
ORDER BY first_seen;`,
            },
          ],
        },
      ],
    },
    {
      id: "filtering",
      title: "Filtering",
      quick: [
        ["Equality filter", "WHERE col = 'value'"],
        ["Match list", "WHERE col IN (...)"],
        ["Pattern match", "WHERE col LIKE '%...'"],
        ["Check for null", "WHERE col IS NULL"],
      ],
      groups: [
        {
          title: "WHERE Conditions",
          dialects: ["STD", "MySQL", "PG"],
          snippets: [
            {
              title: "Equality and inequality",
              lang: "sql",
              code: `SELECT * FROM users WHERE status = 'active';
SELECT * FROM users WHERE status != 'banned';`,
            },
            {
              title: "Comparison operators",
              lang: "sql",
              code: `=   !=   <   >   <=   >=`,
              note: "<> is the ANSI-standard spelling of != and works everywhere.",
            },
            {
              title: "AND / OR / NOT",
              lang: "sql",
              code: `SELECT * FROM products
WHERE price > 100 AND stock > 0;

SELECT * FROM users
WHERE role = 'admin' OR role = 'mod';`,
            },
            {
              title: "BETWEEN (inclusive)",
              lang: "sql",
              code: `SELECT * FROM orders
WHERE total BETWEEN 100 AND 500;`,
            },
            {
              title: "IN: match a list",
              lang: "sql",
              code: `SELECT * FROM users
WHERE country IN ('US', 'CA', 'GB');`,
            },
            {
              title: "NOT IN",
              lang: "sql",
              code: `SELECT * FROM products
WHERE category_id NOT IN (5, 10, 15);`,
              warn: "If the list (or subquery) contains a NULL, NOT IN returns no rows at all. Prefer NOT EXISTS for subqueries.",
            },
            {
              title: "LIKE pattern matching",
              lang: "sql",
              code: `SELECT * FROM users WHERE email LIKE '%@gmail.com';
SELECT * FROM users WHERE name LIKE 'Jo%'; -- starts with Jo
SELECT * FROM users WHERE name LIKE '_ohn'; -- _ matches one char`,
            },
            {
              title: "ILIKE: case-insensitive LIKE (PostgreSQL)",
              lang: "sql",
              code: `SELECT * FROM users WHERE name ILIKE 'john%';`,
            },
            {
              title: "NULL checks",
              lang: "sql",
              code: `SELECT * FROM users WHERE deleted_at IS NULL;
SELECT * FROM users WHERE phone IS NOT NULL;`,
            },
            {
              title: "Operator precedence: parenthesize OR",
              lang: "sql",
              added: true,
              desc: "AND binds tighter than OR. Without parentheses the first query also returns trial users from every country.",
              code: `-- Intended: active or trial users in the US
-- Bug: parsed as (country = 'US' AND status = 'active') OR status = 'trial'
SELECT * FROM users
WHERE country = 'US' AND status = 'active' OR status = 'trial';

-- Fix
SELECT * FROM users
WHERE country = 'US' AND (status = 'active' OR status = 'trial');`,
            },
            {
              title: "Half-open date ranges",
              lang: "sql",
              added: true,
              desc: "BETWEEN on timestamps misses most of the last day ('2026-01-31' means midnight). Use >= start AND < next period instead; it is also index-friendly.",
              code: `-- Misses everything after 2026-01-31 00:00:00
SELECT * FROM orders
WHERE created_at BETWEEN '2026-01-01' AND '2026-01-31';

-- Correct: all of January
SELECT * FROM orders
WHERE created_at >= '2026-01-01'
  AND created_at <  '2026-02-01';`,
            },
          ],
        },
        {
          title: "HAVING & GROUP BY",
          dialects: ["STD", "MySQL", "PG"],
          snippets: [
            {
              title: "GROUP BY single column",
              lang: "sql",
              code: `SELECT country, COUNT(*) AS total
FROM users
GROUP BY country;`,
            },
            {
              title: "GROUP BY multiple columns",
              lang: "sql",
              code: `SELECT year, month, SUM(revenue)
FROM sales
GROUP BY year, month;`,
            },
            {
              title: "HAVING: filter after grouping",
              lang: "sql",
              code: `SELECT customer_id, COUNT(*) AS orders
FROM orders
GROUP BY customer_id
HAVING COUNT(*) > 5;`,
              note: "WHERE filters rows; HAVING filters groups",
            },
          ],
        },
        {
          title: "NULL & Three-Valued Logic",
          dialects: ["STD", "MySQL", "PG"],
          tables: [
            {
              title: "Three-valued logic (UNKNOWN = NULL boolean)",
              added: true,
              columns: ["Expression", "Result"],
              rows: [
                ["NULL = NULL", "UNKNOWN"],
                ["NULL <> 1", "UNKNOWN"],
                ["TRUE AND UNKNOWN", "UNKNOWN"],
                ["FALSE AND UNKNOWN", "FALSE"],
                ["TRUE OR UNKNOWN", "TRUE"],
                ["FALSE OR UNKNOWN", "UNKNOWN"],
                ["NOT UNKNOWN", "UNKNOWN"],
                ["WHERE UNKNOWN", "Row is filtered out (only TRUE passes)"],
                ["CHECK (UNKNOWN)", "Row is accepted (only FALSE fails)"],
              ],
            },
          ],
          snippets: [
            {
              title: "NULL = NULL is unknown, not true",
              lang: "sql",
              added: true,
              desc: "Any comparison with NULL yields UNKNOWN, and WHERE only keeps TRUE rows. Always use IS NULL / IS NOT NULL.",
              code: `SELECT * FROM users WHERE phone = NULL;   -- always returns 0 rows
SELECT * FROM users WHERE phone IS NULL;  -- correct

SELECT * FROM users WHERE phone <> '555-0100';
-- also skips rows where phone IS NULL`,
            },
            {
              title: "NOT IN with a NULL returns nothing",
              lang: "sql",
              added: true,
              desc: "x NOT IN (1, NULL) expands to x <> 1 AND x <> NULL, which is never TRUE. A single NULL in the subquery empties the result. NOT EXISTS has no such trap.",
              code: `-- Returns ZERO rows if any orders.customer_id is NULL
SELECT * FROM customers
WHERE id NOT IN (SELECT customer_id FROM orders);

-- Safe: NOT EXISTS
SELECT * FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM orders o WHERE o.customer_id = c.id
);

-- Or filter NULLs explicitly
SELECT * FROM customers
WHERE id NOT IN (SELECT customer_id FROM orders WHERE customer_id IS NOT NULL);`,
            },
            {
              title: "COUNT(*) vs COUNT(col) vs COUNT(DISTINCT col)",
              lang: "sql",
              added: true,
              desc: "COUNT(*) counts rows; COUNT(col) counts non-NULL values; COUNT(DISTINCT col) counts unique non-NULL values.",
              code: `SELECT
  COUNT(*)                AS all_rows,
  COUNT(phone)            AS with_phone,
  COUNT(DISTINCT phone)   AS unique_phones,
  COUNT(*) - COUNT(phone) AS missing_phone
FROM users;`,
            },
            {
              title: "NULLs in ORDER BY: NULLS FIRST / NULLS LAST",
              lang: "sql",
              added: true,
              desc: "PostgreSQL and Oracle sort NULLs as larger than any value (last in ASC, first in DESC). MySQL and SQL Server sort them as smaller. Be explicit.",
              code: `-- Standard / PostgreSQL / Oracle
SELECT name, last_login FROM users
ORDER BY last_login DESC NULLS LAST;

-- MySQL / SQL Server: emulate (false sorts before true)
SELECT name, last_login FROM users
ORDER BY CASE WHEN last_login IS NULL THEN 1 ELSE 0 END, last_login DESC;`,
            },
            {
              title: "IS DISTINCT FROM: NULL-safe comparison",
              lang: "sql",
              added: true,
              desc: "Treats two NULLs as equal and NULL vs value as different, so the result is always TRUE or FALSE. Useful for change detection.",
              code: `-- Standard / PostgreSQL / SQL Server 2022+
SELECT * FROM users WHERE phone IS DISTINCT FROM mobile;
SELECT * FROM users WHERE phone IS NOT DISTINCT FROM mobile;

-- MySQL: NULL-safe equality operator <=>
SELECT * FROM users WHERE phone <=> mobile;
SELECT * FROM users WHERE NOT (phone <=> mobile);`,
            },
            {
              title: "COALESCE in aggregates",
              lang: "sql",
              added: true,
              desc: "SUM/AVG/MAX over zero rows return NULL, not 0. AVG skips NULLs, which may or may not be what you mean.",
              code: `-- SUM over no matching rows returns NULL
SELECT COALESCE(SUM(total), 0) AS revenue_today
FROM orders
WHERE created_at >= CURRENT_DATE;

-- AVG ignores NULLs; treat missing ratings as 0 instead
SELECT
  AVG(rating)              AS avg_of_rated,
  AVG(COALESCE(rating, 0)) AS avg_of_all_rows
FROM reviews;`,
            },
            {
              title: "NULL propagates through expressions",
              lang: "sql",
              added: true,
              desc: "Arithmetic and || with NULL yield NULL. CONCAT differs by dialect.",
              code: `SELECT 5 + NULL;            -- NULL
SELECT 'a' || NULL;         -- NULL (Standard / PostgreSQL)
SELECT CONCAT('a', NULL);   -- 'a' in PostgreSQL, NULL in MySQL
SELECT CONCAT_WS('-', 'a', NULL, 'b');  -- 'a-b' (skips NULLs, MySQL & PG)`,
            },
          ],
        },
        {
          title: "Pattern Matching & Full-Text Search",
          dialects: ["MySQL", "PG"],
          snippets: [
            {
              title: "Escape % and _ in LIKE",
              lang: "sql",
              added: true,
              desc: "% and _ are wildcards. To match them literally, declare an escape character with ESCAPE (backslash is the default escape in MySQL and PostgreSQL).",
              code: `-- Codes that start with the literal text "50%"
SELECT * FROM coupons WHERE code LIKE '50!%%' ESCAPE '!';

-- File names containing a literal underscore
SELECT * FROM files WHERE name LIKE '%!_backup%' ESCAPE '!';`,
              warn: "When building LIKE patterns from user input, escape %, _ and the escape character itself, or users can match far more than intended.",
            },
            {
              title: "Regular expressions",
              lang: "sql",
              added: true,
              desc: "PostgreSQL has ~ (case-sensitive) and ~* (case-insensitive). MySQL 8 has REGEXP / REGEXP_LIKE.",
              code: `-- PostgreSQL
SELECT * FROM users WHERE email ~* '^[a-z0-9._%+-]+@example[.]com$';

-- MySQL 8
SELECT * FROM users WHERE email REGEXP '^[a-z0-9._%+-]+@example[.]com$';
SELECT * FROM users WHERE REGEXP_LIKE(email, '^[a-z]+@', 'c');  -- 'c' = case-sensitive`,
            },
            {
              title: "Case-insensitive equality",
              lang: "sql",
              added: true,
              desc: "MySQL's default collations are case-insensitive, so = already ignores case. PostgreSQL is case-sensitive: compare LOWER() on both sides and add an expression index, or use the citext type.",
              code: `-- PostgreSQL
SELECT * FROM users WHERE LOWER(email) = LOWER('Alice@Example.com');
CREATE INDEX idx_users_lower_email ON users (LOWER(email));

-- MySQL: force case-sensitive comparison when you need it
SELECT * FROM users WHERE email = 'Alice@Example.com' COLLATE utf8mb4_bin;`,
            },
            {
              title: "Full-text search (MySQL MATCH ... AGAINST)",
              lang: "sql",
              added: true,
              desc: "LIKE '%word%' can't use a B-tree index. A FULLTEXT index supports word search with relevance ranking. The MATCH column list must exactly match a FULLTEXT index.",
              code: `ALTER TABLE articles ADD FULLTEXT INDEX ft_articles (title, body);

-- Natural language mode with relevance score
SELECT id, title,
  MATCH(title, body) AGAINST ('database indexing') AS score
FROM articles
WHERE MATCH(title, body) AGAINST ('database indexing' IN NATURAL LANGUAGE MODE)
ORDER BY score DESC;

-- Boolean mode: + required, - excluded, * prefix wildcard
SELECT id, title FROM articles
WHERE MATCH(title, body) AGAINST ('+postgres -oracle index*' IN BOOLEAN MODE);`,
            },
            {
              title: "Full-text search (PostgreSQL tsvector / tsquery)",
              lang: "sql",
              added: true,
              desc: "to_tsvector normalizes text into searchable lexemes; a tsquery is matched with @@. Store the vector in a generated column (PG 12+) with a GIN index.",
              code: `ALTER TABLE articles ADD COLUMN search tsvector
  GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(body, ''))
  ) STORED;

CREATE INDEX idx_articles_search ON articles USING gin (search);

SELECT id, title, ts_rank(search, q) AS rank
FROM articles, websearch_to_tsquery('english', 'database -oracle "query plan"') AS q
WHERE search @@ q
ORDER BY rank DESC
LIMIT 20;`,
              note: "websearch_to_tsquery (PG 11+) accepts Google-style input: quotes for phrases, - to exclude, OR.",
            },
          ],
        },
      ],
    },
    {
      id: "joins",
      title: "Joins",
      quick: [
        ["Inner join", "JOIN t2 ON t1.id = t2.t1_id"],
        ["All left + matched right", "LEFT JOIN"],
        ["Join on same column name", "JOIN t2 USING (col)"],
        ["Rows with no match", "LEFT JOIN ... WHERE IS NULL"],
      ],
      groups: [
        {
          title: "Join Types",
          dialects: ["STD", "MySQL", "PG"],
          snippets: [
            {
              title: "INNER JOIN: matching rows in both tables",
              lang: "sql",
              code: `SELECT u.name, o.total
FROM users u
INNER JOIN orders o ON u.id = o.user_id;`,
            },
            {
              title: "LEFT JOIN: all left rows, matching right rows",
              lang: "sql",
              code: `SELECT u.name, o.total
FROM users u
LEFT JOIN orders o ON u.id = o.user_id;
-- users with no orders will have NULL for o.*`,
            },
            {
              title: "RIGHT JOIN: all right rows, matching left rows",
              lang: "sql",
              code: `SELECT u.name, o.total
FROM users u
RIGHT JOIN orders o ON u.id = o.user_id;`,
            },
            {
              title: "FULL OUTER JOIN: all rows from both tables",
              lang: "sql",
              code: `SELECT u.name, o.total
FROM users u
FULL OUTER JOIN orders o ON u.id = o.user_id;`,
              note: "Not supported in MySQL. See the emulation snippet below.",
            },
            {
              title: "CROSS JOIN: every combination (cartesian product)",
              lang: "sql",
              code: `SELECT colors.name, sizes.label
FROM colors
CROSS JOIN sizes;`,
              warn: "Row count is rows(A) × rows(B). Two 10,000-row tables produce 100 million rows.",
            },
            {
              title: "Self JOIN: join a table to itself",
              lang: "sql",
              code: `SELECT e.name, m.name AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id;`,
            },
            {
              title: "Multiple joins",
              lang: "sql",
              code: `SELECT u.name, p.title, c.body
FROM users u
JOIN posts p ON u.id = p.user_id
JOIN comments c ON p.id = c.post_id;`,
            },
            {
              title: "JOIN USING - shorthand when column names match",
              lang: "sql",
              code: `SELECT u.name, o.total
FROM users u
JOIN orders o USING (user_id);`,
              note: "Equivalent to ON u.user_id = o.user_id - column appears once in result",
            },
            {
              title: "NATURAL JOIN - auto-joins on all matching column names",
              lang: "sql",
              code: `SELECT * FROM users NATURAL JOIN orders;`,
              warn: "Avoid in production - fragile if columns are added later. A new shared column like created_at silently becomes part of the join condition.",
            },
          ],
        },
        {
          title: "Join Patterns & Pitfalls",
          dialects: ["STD", "MySQL", "PG"],
          tables: [
            {
              title: "Which join keeps which rows",
              added: true,
              columns: ["Join", "Keeps unmatched left?", "Keeps unmatched right?", "Typical use"],
              rows: [
                ["INNER JOIN", "No", "No", "Rows that have a match on both sides"],
                ["LEFT JOIN", "Yes (right cols NULL)", "No", "Optional related data, anti-joins"],
                ["RIGHT JOIN", "No", "Yes (left cols NULL)", "Rare; rewrite as LEFT JOIN"],
                ["FULL OUTER JOIN", "Yes", "Yes", "Reconciling two data sets"],
                ["CROSS JOIN", "n/a", "n/a", "All combinations, calendars x entities"],
              ],
            },
          ],
          snippets: [
            {
              title: "Anti-join: rows with no match",
              lang: "sql",
              added: true,
              desc: "LEFT JOIN then keep rows where the right side's key is NULL. Test a NOT NULL column (like the primary key) so real NULL data isn't mistaken for 'no match'.",
              code: `SELECT u.id, u.name
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.id IS NULL;`,
            },
            {
              title: "LEFT JOIN: filter in ON vs WHERE",
              lang: "sql",
              added: true,
              desc: "A WHERE condition on the right table discards the NULL rows a LEFT JOIN produced, silently turning it into an INNER JOIN. Put right-side filters in the ON clause.",
              code: `-- Bug: users without paid orders disappear
SELECT u.name, o.total
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.status = 'paid';

-- Correct: every user, with paid orders attached when present
SELECT u.name, o.total
FROM users u
LEFT JOIN orders o ON o.user_id = u.id AND o.status = 'paid';`,
            },
            {
              title: "FULL OUTER JOIN emulation in MySQL",
              lang: "sql",
              added: true,
              desc: "MySQL lacks FULL OUTER JOIN. Combine a LEFT JOIN with the unmatched rows from a RIGHT JOIN. UNION ALL plus the IS NULL filter avoids collapsing legitimate duplicate rows.",
              code: `SELECT u.name, o.total
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
UNION ALL
SELECT u.name, o.total
FROM users u
RIGHT JOIN orders o ON u.id = o.user_id
WHERE u.id IS NULL;`,
            },
            {
              title: "Non-equi (range) join",
              lang: "sql",
              added: true,
              desc: "Join conditions don't have to be equality. Here each order is matched to the discount tier its total falls in.",
              code: `SELECT o.id, o.total, t.name AS tier
FROM orders o
JOIN discount_tiers t
  ON o.total >= t.min_total
 AND o.total <  t.max_total;`,
            },
            {
              title: "Join fan-out inflates aggregates",
              lang: "sql",
              added: true,
              desc: "Joining a parent to two independent child tables multiplies rows (orders × payments), so SUM and COUNT come out too high. Aggregate each child first, then join.",
              code: `-- Wrong: each order is repeated once per payment
SELECT u.id, SUM(o.total) AS revenue, COUNT(p.id) AS payments
FROM users u
JOIN orders o   ON o.user_id = u.id
JOIN payments p ON p.user_id = u.id
GROUP BY u.id;

-- Right: pre-aggregate each child table
SELECT u.id, o.revenue, p.payments
FROM users u
LEFT JOIN (SELECT user_id, SUM(total) AS revenue FROM orders GROUP BY user_id) o
  ON o.user_id = u.id
LEFT JOIN (SELECT user_id, COUNT(*) AS payments FROM payments GROUP BY user_id) p
  ON p.user_id = u.id;`,
            },
          ],
        },
        {
          title: "Set Operations",
          dialects: ["STD", "MySQL", "PG"],
          snippets: [
            {
              title: "UNION: combine results, remove duplicates",
              lang: "sql",
              code: `SELECT email FROM customers
UNION
SELECT email FROM newsletter_subscribers;`,
            },
            {
              title: "UNION ALL: combine results, keep duplicates",
              lang: "sql",
              code: `SELECT product_id FROM sales_2023
UNION ALL
SELECT product_id FROM sales_2024;`,
            },
            {
              title: "INTERSECT: rows present in both queries",
              lang: "sql",
              code: `SELECT user_id FROM newsletter
INTERSECT
SELECT user_id FROM purchases;`,
              note: "MySQL supports INTERSECT and EXCEPT from 8.0.31.",
            },
            {
              title: "EXCEPT: rows in first query but not second",
              lang: "sql",
              code: `SELECT user_id FROM newsletter
EXCEPT
SELECT user_id FROM unsubscribed;`,
              note: "Oracle calls this MINUS (EXCEPT is accepted from 21c).",
            },
            {
              title: "Set operation rules and ordering",
              lang: "sql",
              added: true,
              desc: "Each branch must return the same number of columns with compatible types; names come from the first branch. A trailing ORDER BY/LIMIT applies to the combined result. UNION ALL is faster when you don't need de-duplication.",
              code: `SELECT id, email, 'customer' AS source FROM customers
UNION ALL
SELECT id, email, 'lead' AS source FROM leads
ORDER BY email
LIMIT 50;`,
            },
          ],
        },
      ],
    },
    {
      id: "aggregates",
      title: "Aggregates",
      quick: [
        ["Count all rows", "COUNT(*)"],
        ["Sum a column", "SUM(col)"],
        ["Count per group", "GROUP BY col"],
        ["Filter groups", "HAVING COUNT(*) > 1"],
      ],
      groups: [
        {
          title: "Aggregate Functions",
          snippets: [
            {
              title: "COUNT rows",
              lang: "sql",
              code: `SELECT COUNT(*) FROM orders;
SELECT COUNT(email) FROM users; -- ignores NULLs
SELECT COUNT(DISTINCT country) FROM users;`,
            },
            {
              title: "SUM values",
              lang: "sql",
              code: `SELECT SUM(total) AS revenue FROM orders;`,
            },
            {
              title: "AVG: average value",
              lang: "sql",
              code: `SELECT AVG(salary) AS avg_salary FROM employees;`,
            },
            {
              title: "MIN and MAX",
              lang: "sql",
              code: `SELECT MIN(price), MAX(price) FROM products;`,
            },
            {
              title: "All aggregates together",
              lang: "sql",
              code: `SELECT
  COUNT(*) AS total_orders,
  SUM(total) AS revenue,
  AVG(total) AS avg_order,
  MIN(total) AS smallest,
  MAX(total) AS largest
FROM orders;`,
            },
            {
              title: "STRING_AGG: concatenate strings in a group (PostgreSQL)",
              lang: "sql",
              code: `SELECT department, STRING_AGG(name, ', ') AS members
FROM employees
GROUP BY department;`,
            },
            {
              title: "GROUP_CONCAT: concatenate strings in a group (MySQL)",
              lang: "sql",
              code: `SELECT department, GROUP_CONCAT(name SEPARATOR ', ') AS members
FROM employees
GROUP BY department;`,
              note: "Output is truncated at group_concat_max_len (1024 bytes by default).",
            },
            {
              title: "Ordered string aggregation",
              lang: "sql",
              added: true,
              desc: "Without an ORDER BY inside the aggregate, the concatenation order is undefined.",
              code: `-- PostgreSQL / SQL Server 2017+ (WITHIN GROUP form)
SELECT department, STRING_AGG(name, ', ' ORDER BY name) AS members
FROM employees
GROUP BY department;

-- MySQL
SELECT department, GROUP_CONCAT(name ORDER BY name SEPARATOR ', ') AS members
FROM employees
GROUP BY department;`,
              note: "SQL Server syntax: STRING_AGG(name, ', ') WITHIN GROUP (ORDER BY name).",
            },
            {
              title: "Non-aggregated columns must be grouped",
              lang: "sql",
              added: true,
              desc: "Every selected column must be in GROUP BY or inside an aggregate. MySQL with ONLY_FULL_GROUP_BY (the default since 5.7) and PostgreSQL both reject the first query. Grouping by a primary key lets you select that table's other columns.",
              code: `-- ERROR: name is neither grouped nor aggregated
SELECT department, name, MAX(salary)
FROM employees
GROUP BY department;

-- OK: grouping by the primary key makes u.name functionally dependent
SELECT u.id, u.name, COUNT(o.id) AS orders
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
GROUP BY u.id;`,
            },
          ],
        },
        {
          title: "Conditional Aggregation & Pivots",
          dialects: ["STD", "MySQL", "PG"],
          snippets: [
            {
              title: "SUM(CASE WHEN ...): count or sum by condition",
              lang: "sql",
              added: true,
              desc: "Compute several filtered aggregates in one pass over the table. Works in every dialect.",
              code: `SELECT
  COUNT(*) AS total_orders,
  SUM(CASE WHEN status = 'paid'     THEN 1     ELSE 0 END) AS paid_orders,
  SUM(CASE WHEN status = 'refunded' THEN total ELSE 0 END) AS refunded_amount,
  AVG(CASE WHEN status = 'paid'     THEN 1.0   ELSE 0 END) AS paid_ratio
FROM orders;`,
            },
            {
              title: "COUNT(*) FILTER (WHERE ...) (PostgreSQL)",
              lang: "sql",
              added: true,
              desc: "The SQL-standard FILTER clause is a cleaner way to write conditional aggregates. Supported in PostgreSQL and SQLite, not MySQL or SQL Server.",
              code: `SELECT
  COUNT(*)                                  AS total_orders,
  COUNT(*)   FILTER (WHERE status = 'paid') AS paid_orders,
  SUM(total) FILTER (WHERE status = 'paid') AS paid_revenue
FROM orders;`,
            },
            {
              title: "MySQL boolean shortcut",
              lang: "sql",
              added: true,
              desc: "In MySQL a comparison evaluates to 1 or 0, so it can be summed directly.",
              code: `SELECT
  SUM(status = 'paid')  AS paid_orders,
  AVG(status = 'paid')  AS paid_ratio
FROM orders;`,
            },
            {
              title: "Pivot rows into columns",
              lang: "sql",
              added: true,
              desc: "Turn one row per (product, quarter) into one row per product with a column per quarter. Most engines have no portable PIVOT keyword, so use conditional aggregation.",
              code: `SELECT product_id,
  SUM(CASE WHEN EXTRACT(QUARTER FROM sold_at) = 1 THEN amount ELSE 0 END) AS q1,
  SUM(CASE WHEN EXTRACT(QUARTER FROM sold_at) = 2 THEN amount ELSE 0 END) AS q2,
  SUM(CASE WHEN EXTRACT(QUARTER FROM sold_at) = 3 THEN amount ELSE 0 END) AS q3,
  SUM(CASE WHEN EXTRACT(QUARTER FROM sold_at) = 4 THEN amount ELSE 0 END) AS q4
FROM sales
WHERE sold_at >= '2025-01-01' AND sold_at < '2026-01-01'
GROUP BY product_id;`,
            },
            {
              title: "Unpivot columns into rows",
              lang: "sql",
              added: true,
              desc: "The reverse: turn q1..q4 columns back into rows with UNION ALL (portable) or a LATERAL VALUES list (PostgreSQL).",
              code: `-- Portable
SELECT product_id, 'q1' AS quarter, q1 AS amount FROM quarterly_sales
UNION ALL SELECT product_id, 'q2', q2 FROM quarterly_sales
UNION ALL SELECT product_id, 'q3', q3 FROM quarterly_sales
UNION ALL SELECT product_id, 'q4', q4 FROM quarterly_sales;

-- PostgreSQL
SELECT s.product_id, v.quarter, v.amount
FROM quarterly_sales s
CROSS JOIN LATERAL (VALUES ('q1', s.q1), ('q2', s.q2), ('q3', s.q3), ('q4', s.q4))
  AS v(quarter, amount);`,
            },
          ],
        },
        {
          title: "GROUPING SETS, ROLLUP & CUBE",
          dialects: ["STD", "MySQL", "PG"],
          tables: [
            {
              title: "Which groupings each form produces",
              added: true,
              columns: ["Clause", "Groupings produced", "Support"],
              rows: [
                ["GROUP BY ROLLUP (a, b)", "(a, b), (a), ()", "PG, SQL Server, Oracle; MySQL: GROUP BY a, b WITH ROLLUP"],
                ["GROUP BY CUBE (a, b)", "(a, b), (a), (b), ()", "PG, SQL Server, Oracle"],
                ["GROUP BY GROUPING SETS ((a), (b), ())", "Exactly the sets listed", "PG, SQL Server, Oracle"],
              ],
            },
          ],
          snippets: [
            {
              title: "ROLLUP: subtotals and grand total",
              lang: "sql",
              added: true,
              desc: "Adds a subtotal row per region and a grand total row. Rolled-up columns are NULL in the subtotal rows.",
              code: `-- Standard / PostgreSQL / SQL Server
SELECT region, product, SUM(amount) AS total
FROM sales
GROUP BY ROLLUP (region, product)
ORDER BY region, product;

-- MySQL
SELECT region, product, SUM(amount) AS total
FROM sales
GROUP BY region, product WITH ROLLUP;`,
            },
            {
              title: "CUBE: totals for every combination",
              lang: "sql",
              added: true,
              desc: "Produces subtotals for every subset of the listed columns: per region, per product, per (region, product), and overall.",
              code: `SELECT region, product, SUM(amount) AS total
FROM sales
GROUP BY CUBE (region, product);`,
            },
            {
              title: "GROUPING SETS: pick exact groupings",
              lang: "sql",
              added: true,
              desc: "Equivalent to UNION ALL of several GROUP BY queries, but scans the table once.",
              code: `SELECT region, channel, SUM(amount) AS total
FROM sales
GROUP BY GROUPING SETS (
  (region),
  (channel),
  ()            -- grand total
);`,
            },
            {
              title: "GROUPING(): label subtotal rows",
              lang: "sql",
              added: true,
              desc: "GROUPING(col) returns 1 when the row is a subtotal over that column, so you can tell rolled-up NULLs apart from real NULL data.",
              code: `SELECT
  CASE WHEN GROUPING(region)  = 1 THEN 'All regions'  ELSE region  END AS region,
  CASE WHEN GROUPING(product) = 1 THEN 'All products' ELSE product END AS product,
  SUM(amount) AS total
FROM sales
GROUP BY ROLLUP (region, product)
ORDER BY GROUPING(region), region, GROUPING(product), product;`,
              note: "MySQL 8.0.1+ supports GROUPING() together with WITH ROLLUP.",
            },
          ],
        },
      ],
    },
    {
      id: "window-functions",
      title: "Window Functions",
      quick: [
        ["Number rows per group", "ROW_NUMBER() OVER (...)"],
        ["Running total", "SUM(col) OVER (ORDER BY)"],
        ["Previous row value", "LAG(col, 1) OVER (...)"],
        ["Rank with tie gaps", "RANK() OVER (...)"],
      ],
      groups: [
        {
          title: "OVER Clause & Ranking",
          snippets: [
            {
              title: "ROW_NUMBER: sequential row number per partition",
              lang: "sql",
              code: `SELECT name, department,
  ROW_NUMBER() OVER (PARTITION BY department ORDER BY salary DESC) AS dept_rank
FROM employees;`,
              note: "Avoid naming the column rank: RANK is a reserved word in MySQL 8.",
            },
            {
              title: "RANK: rank with gaps for ties",
              lang: "sql",
              code: `SELECT name, score,
  RANK() OVER (ORDER BY score DESC) AS score_rank
FROM leaderboard;`,
              note: "Two rows tied at rank 1 means next rank is 3",
            },
            {
              title: "DENSE_RANK: rank without gaps for ties",
              lang: "sql",
              code: `SELECT name, score,
  DENSE_RANK() OVER (ORDER BY score DESC) AS score_rank
FROM leaderboard;`,
              note: "Two rows tied at rank 1 means next rank is 2",
            },
            {
              title: "NTILE: split rows into n buckets",
              lang: "sql",
              code: `SELECT name, salary,
  NTILE(4) OVER (ORDER BY salary) AS quartile
FROM employees;`,
            },
            {
              title: "PERCENT_RANK and CUME_DIST",
              lang: "sql",
              added: true,
              desc: "PERCENT_RANK = (rank - 1) / (rows - 1), from 0 to 1. CUME_DIST = share of rows with a value <= the current one. Handy for percentiles.",
              code: `SELECT name, salary,
  ROUND(PERCENT_RANK() OVER (ORDER BY salary)::numeric, 3) AS pct_rank,
  ROUND(CUME_DIST()    OVER (ORDER BY salary)::numeric, 3) AS cume_dist
FROM employees;`,
              note: "The ::numeric casts are PostgreSQL-specific (ROUND with digits needs numeric there). In MySQL drop them.",
            },
            {
              title: "Percentage of total",
              lang: "sql",
              added: true,
              desc: "An aggregate with an empty OVER () spans the whole result; with PARTITION BY it spans the group. Multiply by 100.0 to avoid integer division.",
              code: `SELECT department, name, salary,
  ROUND(100.0 * salary / SUM(salary) OVER (PARTITION BY department), 2) AS pct_of_dept,
  ROUND(100.0 * salary / SUM(salary) OVER (), 2)                        AS pct_of_company
FROM employees;`,
            },
          ],
        },
        {
          title: "Running Totals & Navigation",
          snippets: [
            {
              title: "Running total with SUM OVER",
              lang: "sql",
              code: `SELECT order_date, total,
  SUM(total) OVER (ORDER BY order_date) AS running_total
FROM orders;`,
              note: "With the default RANGE frame, rows sharing the same order_date get the same running total. See Window Frames below.",
            },
            {
              title: "Moving average (last 7 rows)",
              lang: "sql",
              code: `SELECT sale_date, amount,
  AVG(amount) OVER (
    ORDER BY sale_date
    ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
  ) AS moving_avg_7
FROM sales;`,
            },
            {
              title: "LAG: access previous row's value",
              lang: "sql",
              code: `SELECT month, revenue,
  LAG(revenue, 1) OVER (ORDER BY month) AS prev_month
FROM monthly_sales;`,
            },
            {
              title: "LEAD: access next row's value",
              lang: "sql",
              code: `SELECT month, revenue,
  LEAD(revenue, 1) OVER (ORDER BY month) AS next_month
FROM monthly_sales;`,
            },
            {
              title: "FIRST_VALUE / LAST_VALUE",
              lang: "sql",
              code: `SELECT name, salary,
  FIRST_VALUE(salary) OVER (
    PARTITION BY department ORDER BY salary DESC
  ) AS highest_in_dept
FROM employees;`,
            },
            {
              title: "LAG with a default and row-over-row change",
              lang: "sql",
              added: true,
              desc: "The third argument to LAG/LEAD replaces the NULL on the first/last row.",
              code: `SELECT month, revenue,
  revenue - LAG(revenue, 1, 0) OVER (ORDER BY month) AS change_vs_prev
FROM monthly_sales;`,
            },
            {
              title: "NTH_VALUE: value from the nth row of the frame",
              lang: "sql",
              added: true,
              desc: "Returns the second-highest salary per department on every row. Needs the full frame for the same reason as LAST_VALUE.",
              code: `SELECT name, department, salary,
  NTH_VALUE(salary, 2) OVER (
    PARTITION BY department ORDER BY salary DESC
    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
  ) AS second_highest
FROM employees;`,
            },
          ],
        },
        {
          title: "Window Frames",
          dialects: ["STD", "MySQL", "PG"],
          tables: [
            {
              title: "Frame units and defaults",
              added: true,
              columns: ["Frame", "Meaning"],
              rows: [
                ["ROWS", "Physical row offsets: 6 PRECEDING = the 6 rows before this one"],
                ["RANGE", "Logical value range: rows whose ORDER BY value is within the offset; ties (peers) are always included together"],
                ["GROUPS", "Counts peer groups instead of rows (PG 11+, SQLite; not MySQL)"],
                ["Default with ORDER BY", "RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW (includes peers of the current row)"],
                ["Default without ORDER BY", "The whole partition"],
                ["Ranking / LAG / LEAD", "Ignore the frame entirely"],
              ],
            },
          ],
          snippets: [
            {
              title: "ROWS vs RANGE with ties",
              lang: "sql",
              added: true,
              desc: "When two orders share a date, ROWS gives each its own running total, while RANGE treats them as peers and shows the end-of-day total on both rows.",
              code: `SELECT order_date, total,
  SUM(total) OVER (
    ORDER BY order_date
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_rows,
  SUM(total) OVER (
    ORDER BY order_date
    RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_range
FROM orders;`,
            },
            {
              title: "LAST_VALUE default frame pitfall",
              lang: "sql",
              added: true,
              desc: "The default frame ends at the current row, so LAST_VALUE returns the current row (or its last tie), not the partition's last row. Extend the frame to UNBOUNDED FOLLOWING.",
              code: `SELECT name, department, salary,
  -- Wrong: frame stops at current row
  LAST_VALUE(salary) OVER (
    PARTITION BY department ORDER BY salary DESC
  ) AS not_lowest,
  -- Right: frame covers the whole partition
  LAST_VALUE(salary) OVER (
    PARTITION BY department ORDER BY salary DESC
    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
  ) AS lowest_in_dept
FROM employees;`,
            },
            {
              title: "Time-based RANGE window (last 7 days)",
              lang: "sql",
              added: true,
              desc: "ROWS 6 PRECEDING means 7 rows, which is wrong if some days have no data. A RANGE with an interval looks at actual dates.",
              code: `-- PostgreSQL 11+
SELECT sale_date, amount,
  SUM(amount) OVER (
    ORDER BY sale_date
    RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW
  ) AS last_7_days
FROM daily_sales;

-- MySQL 8: RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW`,
            },
            {
              title: "Named WINDOW clause",
              lang: "sql",
              added: true,
              desc: "Define a window once and reuse it. Supported in PostgreSQL, MySQL 8 and SQL Server 2022.",
              code: `SELECT name, department, salary,
  ROW_NUMBER() OVER w AS rn,
  RANK()       OVER w AS salary_rank,
  LAG(salary)  OVER w AS next_higher_salary
FROM employees
WINDOW w AS (PARTITION BY department ORDER BY salary DESC);`,
            },
          ],
        },
      ],
    },
    {
      id: "subqueries-ctes",
      title: "Subqueries & CTEs",
      quick: [
        ["Subquery in WHERE", "WHERE col > (SELECT ...)"],
        ["Check row exists", "WHERE EXISTS (...)"],
        ["Basic CTE", "WITH cte AS (...)"],
        ["Recursive CTE", "WITH RECURSIVE cte AS"],
      ],
      groups: [
        {
          title: "Subqueries",
          snippets: [
            {
              title: "Subquery in WHERE",
              lang: "sql",
              code: `SELECT * FROM products
WHERE price > (SELECT AVG(price) FROM products);`,
            },
            {
              title: "Subquery in FROM (derived table)",
              lang: "sql",
              code: `SELECT dept, avg_sal
FROM (
  SELECT department AS dept, AVG(salary) AS avg_sal
  FROM employees
  GROUP BY department
) AS dept_stats
WHERE avg_sal > 60000;`,
            },
            {
              title: "Correlated subquery",
              lang: "sql",
              code: `SELECT e.name, e.salary
FROM employees e
WHERE e.salary > (
  SELECT AVG(salary)
  FROM employees
  WHERE department = e.department
);`,
            },
            {
              title: "EXISTS: check if subquery returns rows",
              lang: "sql",
              code: `SELECT * FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.id
);`,
            },
            {
              title: "Scalar subquery in SELECT",
              lang: "sql",
              added: true,
              desc: "A subquery that returns exactly one value can be used as a column. It errors if it returns more than one row.",
              code: `SELECT c.name,
  (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS order_count,
  (SELECT MAX(created_at) FROM orders o WHERE o.customer_id = c.id) AS last_order_at
FROM customers c;`,
            },
          ],
        },
        {
          title: "ANY / ALL, Semi-joins, Anti-joins & LATERAL",
          dialects: ["STD", "MySQL", "PG"],
          tables: [
            {
              title: "IN vs EXISTS vs JOIN",
              added: true,
              columns: ["Form", "Returns duplicates?", "NULL behaviour", "Use when"],
              rows: [
                ["WHERE x IN (subquery)", "No (semi-join)", "Fine for IN; NOT IN breaks on NULLs", "Matching against a list of keys"],
                ["WHERE EXISTS (correlated)", "No (semi-join)", "NOT EXISTS is NULL-safe", "Checking existence, anti-joins"],
                ["JOIN", "Yes, one row per match", "NULL keys never match", "You need columns from both tables"],
              ],
            },
          ],
          snippets: [
            {
              title: "ANY / SOME and ALL",
              lang: "sql",
              added: true,
              desc: "> ANY means greater than at least one value (like > MIN); > ALL means greater than every value (like > MAX). = ANY is IN; <> ALL is NOT IN, with the same NULL trap.",
              code: `-- Earns more than at least one person in Sales
SELECT name, salary FROM employees
WHERE salary > ANY (SELECT salary FROM employees WHERE department = 'Sales');

-- Earns more than everyone in Sales
SELECT name, salary FROM employees
WHERE salary > ALL (SELECT salary FROM employees WHERE department = 'Sales');

-- PostgreSQL: ANY over an array
SELECT * FROM users WHERE id = ANY (ARRAY[1, 2, 3]);`,
              note: "> ALL over an empty subquery is TRUE, so every row qualifies.",
            },
            {
              title: "Semi-join: EXISTS vs JOIN + DISTINCT",
              lang: "sql",
              added: true,
              desc: "A semi-join returns each left row at most once if any match exists. A plain JOIN returns one row per match and needs DISTINCT to compensate.",
              code: `-- Semi-join: each customer once
SELECT c.id, c.name
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.id AND o.total > 500
);

-- JOIN version duplicates customers with several big orders
SELECT DISTINCT c.id, c.name
FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE o.total > 500;`,
            },
            {
              title: "Anti-join: NOT EXISTS",
              lang: "sql",
              added: true,
              desc: "Rows in A with no match in B. NOT EXISTS is NULL-safe and optimizers turn it into an efficient anti-join.",
              code: `SELECT p.id, p.name
FROM products p
WHERE NOT EXISTS (
  SELECT 1
  FROM order_items oi
  WHERE oi.product_id = p.id
);`,
            },
            {
              title: "LATERAL: top N related rows per row",
              lang: "sql",
              added: true,
              desc: "A LATERAL subquery can reference columns from tables earlier in FROM, like a correlated subquery that returns multiple rows and columns. Supported in PostgreSQL 9.3+ and MySQL 8.0.14+.",
              code: `-- Latest 3 orders per customer
SELECT c.name, recent.id, recent.total, recent.created_at
FROM customers c
CROSS JOIN LATERAL (
  SELECT o.id, o.total, o.created_at
  FROM orders o
  WHERE o.customer_id = c.id
  ORDER BY o.created_at DESC
  LIMIT 3
) AS recent;

-- Keep customers with no orders
SELECT c.name, recent.id, recent.total
FROM customers c
LEFT JOIN LATERAL (
  SELECT o.id, o.total
  FROM orders o
  WHERE o.customer_id = c.id
  ORDER BY o.created_at DESC
  LIMIT 3
) AS recent ON TRUE;`,
            },
            {
              title: "CROSS APPLY / OUTER APPLY (SQL Server)",
              lang: "sql",
              added: true,
              desc: "SQL Server's equivalent of CROSS JOIN LATERAL / LEFT JOIN LATERAL.",
              code: `SELECT c.name, recent.id, recent.total
FROM customers c
CROSS APPLY (
  SELECT TOP 3 o.id, o.total
  FROM orders o
  WHERE o.customer_id = c.id
  ORDER BY o.created_at DESC
) AS recent;

-- OUTER APPLY keeps customers that have no orders`,
            },
          ],
        },
        {
          title: "CTEs (Common Table Expressions)",
          snippets: [
            {
              title: "Basic CTE with WITH",
              lang: "sql",
              code: `WITH high_earners AS (
  SELECT * FROM employees
  WHERE salary > 80000
)
SELECT department, COUNT(*) AS count
FROM high_earners
GROUP BY department;`,
            },
            {
              title: "Multiple CTEs",
              lang: "sql",
              code: `WITH
  active_users AS (
    SELECT * FROM users WHERE status = 'active'
  ),
  recent_orders AS (
    SELECT * FROM orders
    WHERE created_at > NOW() - INTERVAL '30 days'
  )
SELECT u.name, COUNT(o.id) AS order_count
FROM active_users u
JOIN recent_orders o ON u.id = o.user_id
GROUP BY u.name;`,
              note: "INTERVAL '30 days' is PostgreSQL syntax; MySQL uses INTERVAL 30 DAY.",
            },
            {
              title: "Recursive CTE: tree traversal",
              lang: "sql",
              code: `WITH RECURSIVE org_chart AS (
  -- anchor: top-level employees
  SELECT id, name, manager_id, 1 AS level
  FROM employees WHERE manager_id IS NULL

  UNION ALL

  -- recursive: subordinates
  SELECT e.id, e.name, e.manager_id, o.level + 1
  FROM employees e
  JOIN org_chart o ON e.manager_id = o.id
)
SELECT * FROM org_chart ORDER BY level;`,
            },
            {
              title: "Recursive CTE: generate a date series",
              lang: "sql",
              added: true,
              desc: "Build a calendar to LEFT JOIN against, so days with no data still appear with zero.",
              code: `-- MySQL 8 (also works in PG with d + 1 instead of the INTERVAL)
WITH RECURSIVE days AS (
  SELECT DATE '2026-01-01' AS d
  UNION ALL
  SELECT d + INTERVAL 1 DAY FROM days WHERE d < '2026-01-31'
)
SELECT days.d, COUNT(o.id) AS orders
FROM days
LEFT JOIN orders o ON DATE(o.created_at) = days.d
GROUP BY days.d
ORDER BY days.d;

-- PostgreSQL: generate_series is simpler
SELECT d::date AS day
FROM generate_series(DATE '2026-01-01', DATE '2026-01-31', INTERVAL '1 day') AS d;`,
            },
            {
              title: "Recursive CTE: guard against cycles",
              lang: "sql",
              added: true,
              desc: "Bad data (A manages B, B manages A) makes recursion run forever. Cap the depth; MySQL also stops at cte_max_recursion_depth (1000).",
              code: `WITH RECURSIVE chain AS (
  SELECT id, manager_id, 1 AS depth
  FROM employees WHERE id = 42
  UNION ALL
  SELECT e.id, e.manager_id, c.depth + 1
  FROM employees e
  JOIN chain c ON e.id = c.manager_id
  WHERE c.depth < 50
)
SELECT * FROM chain;`,
              note: "PostgreSQL 14+ also has a built-in CYCLE clause: CYCLE id SET is_cycle USING path.",
            },
            {
              title: "CTE materialization (PostgreSQL 12+)",
              lang: "sql",
              added: true,
              desc: "PostgreSQL inlines simple CTEs referenced once. Force or prevent materialization when the planner's choice hurts.",
              code: `WITH recent AS MATERIALIZED (
  SELECT * FROM orders WHERE created_at > NOW() - INTERVAL '7 days'
)
SELECT * FROM recent WHERE total > 100;

WITH recent AS NOT MATERIALIZED (
  SELECT * FROM orders
)
SELECT * FROM recent WHERE id = 42;   -- lets the index on id be used`,
            },
          ],
        },
      ],
    },
    {
      id: "dml-upserts",
      title: "DML & Upserts",
      added: true,
      intro: "Insert, update, delete, and idempotent upserts across PostgreSQL and MySQL without race conditions.",
      quick: [
        ["Insert + return id (PG)", "INSERT INTO t (a) VALUES ($1) RETURNING id;"],
        ["Upsert (PG)", "INSERT ... ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v;"],
        ["Upsert (MySQL)", "INSERT ... ON DUPLICATE KEY UPDATE v = VALUES(v);"],
        ["Ignore duplicate", "ON CONFLICT DO NOTHING / INSERT IGNORE"],
      ],
      groups: [
        {
          title: "Upserts & Joins in Writes",
          snippets: [
            {
              title: "Upsert: ON CONFLICT vs ON DUPLICATE KEY",
              lang: "sql",
              added: true,
              desc: "Never implement upsert as SELECT then INSERT/UPDATE in application code — two concurrent writers race. Let the unique constraint resolve it atomically.",
              code: `-- PostgreSQL / SQLite
INSERT INTO inventory (sku, qty)
VALUES ('SKU-1', 10)
ON CONFLICT (sku) DO UPDATE
SET qty = inventory.qty + EXCLUDED.qty
RETURNING sku, qty;

-- MySQL 8+ (alias avoids deprecated VALUES() warning)
INSERT INTO inventory (sku, qty)
VALUES ('SKU-1', 10) AS new
ON DUPLICATE KEY UPDATE qty = inventory.qty + new.qty;`,
            },
            {
              title: "UPDATE from another table & safe batched DELETE",
              lang: "sql",
              added: true,
              desc: "Large unbatched deletes hold locks and bloat WAL/undo logs. Batch deletes by primary key.",
              code: `-- PostgreSQL: UPDATE ... FROM
UPDATE orders o
SET status = 'cancelled'
FROM users u
WHERE o.user_id = u.id AND u.deleted_at IS NOT NULL;

-- MySQL: UPDATE ... JOIN
UPDATE orders o
JOIN users u ON u.id = o.user_id
SET o.status = 'cancelled'
WHERE u.deleted_at IS NOT NULL;

-- Safe batched DELETE (PG): delete 1,000 old rows per transaction
DELETE FROM audit_logs
WHERE id IN (
  SELECT id FROM audit_logs
  WHERE created_at < NOW() - INTERVAL '90 days'
  LIMIT 1000
);`,
            },
            {
              title: "MERGE: conditional insert, update, delete (SQL Standard / PG 15+)",
              lang: "sql",
              added: true,
              code: `MERGE INTO accounts a
USING staged_updates s ON a.id = s.id
WHEN MATCHED AND s.closed THEN DELETE
WHEN MATCHED THEN UPDATE SET balance = a.balance + s.delta
WHEN NOT MATCHED THEN INSERT (id, balance) VALUES (s.id, s.delta);`,
            },
          ],
        },
      ],
    },
    {
      id: "transactions-locking",
      title: "Transactions, Isolation & Locking",
      added: true,
      intro: "Concurrency anomalies, isolation levels, optimistic vs pessimistic locking, and job queues.",
      groups: [
        {
          title: "Isolation Levels & Anomalies",
          tables: [
            {
              title: "Anomalies prevented by each ANSI isolation level",
              added: true,
              columns: ["Level", "Dirty Read", "Non-repeatable Read", "Phantom Read", "Write Skew"],
              rows: [
                ["READ UNCOMMITTED", "Possible", "Possible", "Possible", "Possible"],
                ["READ COMMITTED (PG default)", "Prevented", "Possible", "Possible", "Possible"],
                ["REPEATABLE READ (MySQL InnoDB default)", "Prevented", "Prevented", "Possible (PG prevents; InnoDB prevents via gap locks)", "Possible in snapshot isolation"],
                ["SERIALIZABLE", "Prevented", "Prevented", "Prevented", "Prevented (aborts with 40001; retry)"],
              ],
            },
          ],
          snippets: [
            {
              title: "Prevent lost update: atomic conditional UPDATE vs FOR UPDATE",
              lang: "sql",
              added: true,
              desc: "Reading a row in the app and updating it later loses updates even inside BEGIN/COMMIT under READ COMMITTED. Put the invariant in the WHERE clause or lock the row.",
              code: `-- 1. Single-row atomic / optimistic check (preferred when possible)
UPDATE seats
SET status = 'sold', holder_id = $1, version = version + 1
WHERE id = $2 AND status = 'free' AND version = $3
RETURNING id;

-- 2. Pessimistic row lock when multiple rows must stay consistent
BEGIN;
SELECT balance FROM accounts WHERE id = $1 FOR UPDATE;
-- check balance >= amount in app or SQL, then update
UPDATE accounts SET balance = balance - $2 WHERE id = $1;
COMMIT;`,
              warn: "Never hold a FOR UPDATE lock across external HTTP/payment API calls. Always lock multiple rows in a fixed ID order to prevent deadlocks.",
            },
            {
              title: "Concurrent job queue with SKIP LOCKED",
              lang: "sql",
              added: true,
              desc: "Multiple workers claim jobs without blocking each other or double-processing.",
              code: `WITH next_job AS (
  SELECT id
  FROM jobs
  WHERE status = 'pending' AND run_at <= NOW()
  ORDER BY run_at, id
  LIMIT 1
  FOR UPDATE SKIP LOCKED
)
UPDATE jobs j
SET status = 'running', locked_at = NOW()
FROM next_job
WHERE j.id = next_job.id
RETURNING j.*;`,
            },
          ],
        },
      ],
    },
    {
      id: "interview-patterns",
      title: "Interview & Backend Patterns",
      added: true,
      intro: "High-frequency SQL interview patterns and scalable API query patterns.",
      groups: [
        {
          title: "Ranking, Deduplication, Streaks & Pagination",
          snippets: [
            {
              title: "Top N per group (interview classic)",
              lang: "sql",
              added: true,
              desc: "Use DENSE_RANK() when ties share the same rank (e.g., top 3 salaries per dept), ROW_NUMBER() when you want strictly N rows.",
              code: `WITH ranked AS (
  SELECT department_id, name, salary,
         DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT department_id, name, salary
FROM ranked
WHERE rnk <= 3;`,
            },
            {
              title: "Deduplicate rows: keep latest per natural key",
              lang: "sql",
              added: true,
              code: `-- Preview duplicates to remove
WITH numbered AS (
  SELECT id, email,
         ROW_NUMBER() OVER (PARTITION BY email ORDER BY updated_at DESC, id DESC) AS rn
  FROM users
)
DELETE FROM users
WHERE id IN (SELECT id FROM numbered WHERE rn > 1);`,
            },
            {
              title: "Gaps & Islands: find consecutive streaks",
              lang: "sql",
              added: true,
              desc: "Subtracting a dense row number from a date (or integer) produces a constant group key for consecutive runs.",
              code: `WITH distinct_days AS (
  SELECT DISTINCT user_id, CAST(logged_at AS DATE) AS day
  FROM logins
),
islands AS (
  SELECT user_id, day,
         day - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day))::int AS grp
  FROM distinct_days
)
SELECT user_id, MIN(day) AS streak_start, MAX(day) AS streak_end, COUNT(*) AS streak_days
FROM islands
GROUP BY user_id, grp
HAVING COUNT(*) >= 3;`,
              note: "In MySQL use DATE_SUB(day, INTERVAL ROW_NUMBER() OVER (...) DAY).",
            },
            {
              title: "Keyset (cursor) pagination vs OFFSET",
              lang: "sql",
              added: true,
              desc: "OFFSET N scans and discards N rows and skips/duplicates items when rows are inserted. Keyset pagination uses an index seek in O(log N) time.",
              code: `-- Requires index: CREATE INDEX idx_orders_cursor ON orders (created_at DESC, id DESC);
-- Page 1:
SELECT id, created_at, total
FROM orders
ORDER BY created_at DESC, id DESC
LIMIT 20;

-- Next page using last row's (created_at, id) tuple:
SELECT id, created_at, total
FROM orders
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 20;`,
            },
            {
              title: "Median & percentiles (ordered-set aggregates)",
              lang: "sql",
              added: true,
              code: `-- PostgreSQL / SQL Standard
SELECT
  PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY latency_ms) AS p50,
  PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY latency_ms) AS p95,
  PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY latency_ms) AS p99
FROM request_logs;`,
            },
          ],
        },
      ],
    },
  ],
};
