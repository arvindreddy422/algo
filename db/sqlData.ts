import type { Difficulty, SqlSource } from "../types";

export const SQL_STAGES = [
  {
    id: "1. Basics & Filtering",
    short: "Basics & Filtering",
    desc: "Execution order, SELECT, WHERE, 3-valued NULL logic (IS NULL / IS DISTINCT FROM), LIKE, sorting, and LIMIT.",
  },
  {
    id: "2. Aggregations & CASE",
    short: "Aggregations & CASE",
    desc: "COUNT(*) vs COUNT(col), GROUP BY + HAVING, integer division traps, conditional CASE sums, and FILTER (WHERE).",
  },
  {
    id: "3. Joins & Anti-Joins",
    short: "Joins & Anti-Joins",
    desc: "INNER vs LEFT JOIN, finding missing rows (LEFT JOIN / NOT EXISTS), self-joins, and non-equi date range joins.",
  },
  {
    id: "4. Subqueries, CTEs & Set Ops",
    short: "Subqueries & CTEs",
    desc: "Scalar vs correlated subqueries, IN vs EXISTS NULL trap, multi-step WITH CTEs, UNION ALL, and COALESCE.",
  },
  {
    id: "5. Window Functions & Frames",
    short: "Window Functions",
    desc: "ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD deltas, running sums, and sliding ROWS/RANGE window frames.",
  },
  {
    id: "6. Retention, Funnels & Gaps-and-Islands",
    short: "Intense Analytics",
    desc: "Day-N retention cohorts, conversion funnels, streak gaps-and-islands, clickstream sessionization, and generate_series.",
  },
  {
    id: "7. PostgreSQL & Production SQL",
    short: "PostgreSQL & Production",
    desc: "WITH RECURSIVE hierarchies, LATERAL Top-K, JSONB unnesting, ON CONFLICT upserts, SKIP LOCKED queues, and keyset pagination.",
  },
] as const;

export const SQL_PREREQUISITES = [
  {
    id: 1,
    topic: "1. Query Execution Order & NULLs",
    title: "FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT",
    description:
      "Always remember SQL does NOT execute top-to-bottom. You cannot filter a SELECT alias inside WHERE, NULL != 2 evaluates to UNKNOWN (never TRUE), and COUNT(*) counts NULL rows while COUNT(col) skips NULLs.",
    docUrl: "https://www.postgresql.org/docs/current/tutorial-select.html",
    completed: false,
  },
  {
    id: 2,
    topic: "2. Aggregations & Conditional Metrics",
    title: "GROUP BY, HAVING, CASE WHEN & FILTER (WHERE ...)",
    description:
      "WHERE filters raw rows before grouping; HAVING filters aggregated groups afterward. Multiply counts by 1.0 (or ::numeric) before dividing so integer division doesn't truncate ratios to 0.",
    docUrl: "https://www.postgresql.org/docs/current/tutorial-agg.html",
    completed: false,
  },
  {
    id: 3,
    topic: "3. Joins, Self-Joins & Anti-Joins",
    title: "INNER vs LEFT JOIN, Putting Filters in ON vs WHERE, NOT EXISTS",
    description:
      "Filtering a right-table column in WHERE turns a LEFT JOIN back into an INNER JOIN—keep optional-table predicates inside ON. Use NOT EXISTS or LEFT JOIN ... WHERE right.id IS NULL instead of NOT IN (which breaks on NULLs).",
    docUrl: "https://www.postgresql.org/docs/current/tutorial-join.html",
    completed: false,
  },
  {
    id: 4,
    topic: "4. Subqueries & CTEs (WITH)",
    title: "Decompose Multi-Step Queries Cleanly with WITH",
    description:
      "Break complex reporting queries into named CTE building blocks (base_events -> daily_totals -> ranked). Reach for EXISTS when checking existence instead of materializing huge IN lists.",
    docUrl: "https://www.postgresql.org/docs/current/queries-with.html",
    completed: false,
  },
  {
    id: 5,
    topic: "5. Window Functions & Frames",
    title: "PARTITION BY, ORDER BY, ROW_NUMBER/RANK/DENSE_RANK, LAG/LEAD, ROWS BETWEEN",
    description:
      "Window functions compute values across peer rows WITHOUT collapsing groups. Watch the default RANGE frame trap with LAST_VALUE—always specify ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING when needed.",
    docUrl: "https://www.postgresql.org/docs/current/tutorial-window.html",
    completed: false,
  },
  {
    id: 6,
    topic: "6. Gaps-and-Islands & Retention Patterns",
    title: "date - ROW_NUMBER() Trick, Sessionization, Cohorts & generate_series",
    description:
      "Subtracting ROW_NUMBER() from consecutive dates/integers gives a constant island_id for streaks. Use LAG + cumulative SUM(is_new_session) to group events into inactivity-bounded sessions.",
    docUrl: "https://www.postgresql.org/docs/current/functions-srf.html",
    completed: false,
  },
  {
    id: 7,
    topic: "7. PostgreSQL Production SQL",
    title: "WITH RECURSIVE, LATERAL, JSONB, Upserts, SKIP LOCKED & Keyset Pagination",
    description:
      "Backend engineers go beyond LeetCode: traverse trees with WITH RECURSIVE, unpack payloads via jsonb_array_elements, prevent overselling with UPDATE ... WHERE qty >= $1 RETURNING, and dequeue jobs safely via FOR UPDATE SKIP LOCKED.",
    docUrl: "https://www.postgresql.org/docs/current/queries-with.html#QUERIES-WITH-RECURSIVE",
    completed: false,
  },
];

export type SqlCatalogEntry = {
  id: number;
  stage: (typeof SQL_STAGES)[number]["id"];
  title: string;
  difficulty: Difficulty;
  topics: string[];
  companyTags?: string[] | null;
  url: string;
  source: SqlSource;
  prerequisiteTopics: string[];
  status: "pending";
  attempts: number;
  prompt?: string;
  schemaSql?: string;
  solutionSql?: string;
};

export const SQL_PROBLEMS: SqlCatalogEntry[] = [
  // =========================================================================
  // STAGE 1: BASICS, FILTERING & NULLS (1 - 9)
  // =========================================================================
  {
    id: 1,
    stage: "1. Basics & Filtering",
    title: "Recyclable and Low Fat Products",
    difficulty: "Easy",
    topics: ["SELECT", "WHERE", "AND"],
    companyTags: ["Amazon"],
    url: "https://leetcode.com/problems/recyclable-and-low-fat-products/",
    source: "LeetCode",
    prerequisiteTopics: ["1. Query Execution Order & NULLs"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 2,
    stage: "1. Basics & Filtering",
    title: "Find Customer Referee (NULL Logic Trap)",
    difficulty: "Easy",
    topics: ["WHERE", "IS NULL", "NULL Trap"],
    url: "https://leetcode.com/problems/find-customer-referee/",
    source: "LeetCode",
    prerequisiteTopics: ["1. Query Execution Order & NULLs"],
    status: "pending",
    attempts: 0,
    prompt:
      "Return names of customers not referred by customer id = 2. Why does `WHERE referee_id != 2` miss NULL rows, and how does `IS DISTINCT FROM` solve it in PostgreSQL?",
  },
  {
    id: 3,
    stage: "1. Basics & Filtering",
    title: "Big Countries",
    difficulty: "Easy",
    topics: ["WHERE", "OR"],
    url: "https://leetcode.com/problems/big-countries/",
    source: "LeetCode",
    prerequisiteTopics: ["1. Query Execution Order & NULLs"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 4,
    stage: "1. Basics & Filtering",
    title: "Article Views I",
    difficulty: "Easy",
    topics: ["DISTINCT", "ORDER BY"],
    url: "https://leetcode.com/problems/article-views-i/",
    source: "LeetCode",
    prerequisiteTopics: ["1. Query Execution Order & NULLs"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 5,
    stage: "1. Basics & Filtering",
    title: "Invalid Tweets",
    difficulty: "Easy",
    topics: ["Strings", "CHAR_LENGTH"],
    url: "https://leetcode.com/problems/invalid-tweets/",
    source: "LeetCode",
    prerequisiteTopics: ["1. Query Execution Order & NULLs"],
    status: "pending",
    attempts: 0,
    prompt:
      "Note the difference between `LENGTH()` / `OCTET_LENGTH()` (bytes) vs `CHAR_LENGTH()` (characters) on UTF-8 text in Postgres.",
  },
  {
    id: 6,
    stage: "1. Basics & Filtering",
    title: "Control Which Rows Are Retrieved (Date & Boolean Filtering)",
    difficulty: "Easy",
    topics: ["WHERE", "Timestamps", "IN"],
    url: "https://pgexercises.com/questions/basic/where2.html",
    source: "PGExercises",
    prerequisiteTopics: ["1. Query Execution Order & NULLs"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 7,
    stage: "1. Basics & Filtering",
    title: "Customers Who Never Order",
    difficulty: "Easy",
    topics: ["NOT EXISTS", "Anti-Join"],
    url: "https://leetcode.com/problems/customers-who-never-order/",
    source: "LeetCode",
    prerequisiteTopics: ["1. Query Execution Order & NULLs", "3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 8,
    stage: "1. Basics & Filtering",
    title: "Patients With a Condition",
    difficulty: "Easy",
    topics: ["LIKE", "Regex"],
    url: "https://leetcode.com/problems/patients-with-a-condition/",
    source: "LeetCode",
    prerequisiteTopics: ["1. Query Execution Order & NULLs"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 9,
    stage: "1. Basics & Filtering",
    title: "Find Users With Valid E-Mails",
    difficulty: "Easy",
    topics: ["Regex", "Strings"],
    url: "https://leetcode.com/problems/find-users-with-valid-e-mails/",
    source: "LeetCode",
    prerequisiteTopics: ["1. Query Execution Order & NULLs"],
    status: "pending",
    attempts: 0,
  },

  // =========================================================================
  // STAGE 2: AGGREGATIONS, GROUP BY, HAVING & CASE (10 - 23)
  // =========================================================================
  {
    id: 10,
    stage: "2. Aggregations & CASE",
    title: "Not Boring Movies",
    difficulty: "Easy",
    topics: ["Modulo", "ORDER BY"],
    url: "https://leetcode.com/problems/not-boring-movies/",
    source: "LeetCode",
    prerequisiteTopics: ["2. Aggregations & Conditional Metrics"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 11,
    stage: "2. Aggregations & CASE",
    title: "Duplicate Emails",
    difficulty: "Easy",
    topics: ["GROUP BY", "HAVING"],
    url: "https://leetcode.com/problems/duplicate-emails/",
    source: "LeetCode",
    prerequisiteTopics: ["2. Aggregations & Conditional Metrics"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 12,
    stage: "2. Aggregations & CASE",
    title: "Find Followers Count",
    difficulty: "Easy",
    topics: ["GROUP BY", "COUNT"],
    url: "https://leetcode.com/problems/find-followers-count/",
    source: "LeetCode",
    prerequisiteTopics: ["2. Aggregations & Conditional Metrics"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 13,
    stage: "2. Aggregations & CASE",
    title: "Classes With at Least 5 Students",
    difficulty: "Easy",
    topics: ["GROUP BY", "HAVING"],
    url: "https://leetcode.com/problems/classes-with-at-least-5-students/",
    source: "LeetCode",
    prerequisiteTopics: ["2. Aggregations & Conditional Metrics"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 14,
    stage: "2. Aggregations & CASE",
    title: "Number of Unique Subjects Taught by Each Teacher",
    difficulty: "Easy",
    topics: ["COUNT DISTINCT", "GROUP BY"],
    url: "https://leetcode.com/problems/number-of-unique-subjects-taught-by-each-teacher/",
    source: "LeetCode",
    prerequisiteTopics: ["2. Aggregations & Conditional Metrics"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 15,
    stage: "2. Aggregations & CASE",
    title: "Find Total Time Spent by Each Employee",
    difficulty: "Easy",
    topics: ["GROUP BY", "SUM"],
    url: "https://leetcode.com/problems/find-total-time-spent-by-each-employee/",
    source: "LeetCode",
    prerequisiteTopics: ["2. Aggregations & Conditional Metrics"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 16,
    stage: "2. Aggregations & CASE",
    title: "Teams Power Users",
    difficulty: "Easy",
    topics: ["GROUP BY", "Date Filtering", "LIMIT"],
    companyTags: ["Microsoft"],
    url: "https://datalemur.com/questions/sql-teams-power-users",
    source: "DataLemur",
    prerequisiteTopics: ["2. Aggregations & Conditional Metrics"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 17,
    stage: "2. Aggregations & CASE",
    title: "Average Review Ratings",
    difficulty: "Easy",
    topics: ["EXTRACT", "GROUP BY", "ROUND"],
    companyTags: ["Amazon"],
    url: "https://datalemur.com/questions/sql-average-review-ratings",
    source: "DataLemur",
    prerequisiteTopics: ["2. Aggregations & Conditional Metrics"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 18,
    stage: "2. Aggregations & CASE",
    title: "Laptop vs. Mobile Viewership",
    difficulty: "Easy",
    topics: ["CASE", "Conditional SUM"],
    companyTags: ["NY Times"],
    url: "https://datalemur.com/questions/sql-laptop-mobile-viewership",
    source: "DataLemur",
    prerequisiteTopics: ["2. Aggregations & Conditional Metrics"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 19,
    stage: "2. Aggregations & CASE",
    title: "Histogram of Tweets (Double GROUP BY)",
    difficulty: "Easy",
    topics: ["GROUP BY", "Subquery"],
    companyTags: ["Twitter"],
    url: "https://datalemur.com/questions/sql-histogram-tweets",
    source: "DataLemur",
    prerequisiteTopics: ["2. Aggregations & Conditional Metrics"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 20,
    stage: "2. Aggregations & CASE",
    title: "Percentage of Users Attended a Contest",
    difficulty: "Easy",
    topics: ["Aggregation", "Division Casting"],
    url: "https://leetcode.com/problems/percentage-of-users-attended-a-contest/",
    source: "LeetCode",
    prerequisiteTopics: ["2. Aggregations & Conditional Metrics"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 21,
    stage: "2. Aggregations & CASE",
    title: "Count Salary Categories (Zero-Row Bucket Trap)",
    difficulty: "Medium",
    topics: ["UNION ALL", "CASE", "Buckets"],
    url: "https://leetcode.com/problems/count-salary-categories/",
    source: "LeetCode",
    prerequisiteTopics: ["2. Aggregations & Conditional Metrics"],
    status: "pending",
    attempts: 0,
    prompt:
      "GROUP BY alone drops categories with 0 accounts (`Average Salary`). Force all 3 categories to appear using `UNION ALL` or a static category CTE LEFT JOIN.",
  },
  {
    id: 22,
    stage: "2. Aggregations & CASE",
    title: "Customers Who Bought All Products",
    difficulty: "Medium",
    topics: ["GROUP BY", "HAVING", "COUNT DISTINCT"],
    url: "https://leetcode.com/problems/customers-who-bought-all-products/",
    source: "LeetCode",
    prerequisiteTopics: ["2. Aggregations & Conditional Metrics"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 23,
    stage: "2. Aggregations & CASE",
    title: "Monthly Revenue Breakdown with FILTER (WHERE ...)",
    difficulty: "Medium",
    topics: ["Pivot", "FILTER", "COALESCE"],
    url: "",
    source: "Curated",
    prerequisiteTopics: ["2. Aggregations & Conditional Metrics"],
    status: "pending",
    attempts: 0,
    prompt:
      "Given `orders(id, user_id, country, status, amount_cents, created_at)`, return one row per calendar month with: total paid orders, paid revenue USD, refunded amount USD, and refund rate % (0.00 if no orders). Ensure canceled orders are excluded from paid totals.",
    schemaSql: `CREATE TABLE orders (
  id BIGINT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  country TEXT NOT NULL,
  status TEXT NOT NULL, -- 'paid' | 'refunded' | 'canceled'
  amount_cents INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);`,
    solutionSql: `SELECT
  DATE_TRUNC('month', created_at)::date AS month,
  COUNT(*) FILTER (WHERE status = 'paid') AS paid_orders,
  ROUND(COALESCE(SUM(amount_cents) FILTER (WHERE status = 'paid'), 0) / 100.0, 2) AS paid_usd,
  ROUND(COALESCE(SUM(amount_cents) FILTER (WHERE status = 'refunded'), 0) / 100.0, 2) AS refunded_usd,
  ROUND(
    100.0 * COUNT(*) FILTER (WHERE status = 'refunded')
    / NULLIF(COUNT(*) FILTER (WHERE status IN ('paid', 'refunded')), 0),
    2
  ) AS refund_pct
FROM orders
GROUP BY 1
ORDER BY 1;`,
  },

  // =========================================================================
  // STAGE 3: JOINS, SELF-JOINS & ANTI-JOINS (24 - 39)
  // =========================================================================
  {
    id: 24,
    stage: "3. Joins & Anti-Joins",
    title: "Replace Employee ID With The Unique Identifier",
    difficulty: "Easy",
    topics: ["LEFT JOIN"],
    url: "https://leetcode.com/problems/replace-employee-id-with-the-unique-identifier/",
    source: "LeetCode",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 25,
    stage: "3. Joins & Anti-Joins",
    title: "Page With No Likes",
    difficulty: "Easy",
    topics: ["LEFT JOIN", "IS NULL"],
    companyTags: ["Facebook"],
    url: "https://datalemur.com/questions/sql-page-with-no-likes",
    source: "DataLemur",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 26,
    stage: "3. Joins & Anti-Joins",
    title: "Customer Who Visited but Did Not Make Any Transactions",
    difficulty: "Easy",
    topics: ["LEFT JOIN", "GROUP BY"],
    url: "https://leetcode.com/problems/customer-who-visited-but-did-not-make-any-transactions/",
    source: "LeetCode",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 27,
    stage: "3. Joins & Anti-Joins",
    title: "Employee Bonus (LEFT JOIN + NULL Filter)",
    difficulty: "Easy",
    topics: ["LEFT JOIN", "IS NULL"],
    url: "https://leetcode.com/problems/employee-bonus/",
    source: "LeetCode",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 28,
    stage: "3. Joins & Anti-Joins",
    title: "Product Sales Analysis I & II",
    difficulty: "Easy",
    topics: ["INNER JOIN"],
    url: "https://leetcode.com/problems/product-sales-analysis-i/",
    source: "LeetCode",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 29,
    stage: "3. Joins & Anti-Joins",
    title: "Employees Earning More Than Their Managers",
    difficulty: "Easy",
    topics: ["Self Join"],
    url: "https://leetcode.com/problems/employees-earning-more-than-their-managers/",
    source: "LeetCode",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 30,
    stage: "3. Joins & Anti-Joins",
    title: "Well Paid Employees",
    difficulty: "Easy",
    topics: ["Self Join"],
    url: "https://datalemur.com/questions/sql-well-paid-employees",
    source: "DataLemur",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 31,
    stage: "3. Joins & Anti-Joins",
    title: "Rising Temperature",
    difficulty: "Easy",
    topics: ["Self Join", "Date/Time"],
    url: "https://leetcode.com/problems/rising-temperature/",
    source: "LeetCode",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 32,
    stage: "3. Joins & Anti-Joins",
    title: "Average Time of Process per Machine",
    difficulty: "Easy",
    topics: ["Self Join", "Aggregation"],
    url: "https://leetcode.com/problems/average-time-of-process-per-machine/",
    source: "LeetCode",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 33,
    stage: "3. Joins & Anti-Joins",
    title: "Average Selling Price (Non-Equi Date Range Join)",
    difficulty: "Easy",
    topics: ["Range Join", "LEFT JOIN", "COALESCE"],
    url: "https://leetcode.com/problems/average-selling-price/",
    source: "LeetCode",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
    prompt:
      "Key edge case: a product in `Prices` might have zero rows in `UnitsSold`—use `LEFT JOIN` + `COALESCE(..., 0)` so average_price defaults to `0.00` instead of vanishing.",
  },
  {
    id: 34,
    stage: "3. Joins & Anti-Joins",
    title: "Sales Person",
    difficulty: "Easy",
    topics: ["Anti-Join", "NOT EXISTS"],
    url: "https://leetcode.com/problems/sales-person/",
    source: "LeetCode",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 35,
    stage: "3. Joins & Anti-Joins",
    title: "Managers with at Least 5 Direct Reports",
    difficulty: "Medium",
    topics: ["JOIN", "GROUP BY", "HAVING"],
    url: "https://leetcode.com/problems/managers-with-at-least-5-direct-reports/",
    source: "LeetCode",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 36,
    stage: "3. Joins & Anti-Joins",
    title: "Confirmation Rate",
    difficulty: "Medium",
    topics: ["LEFT JOIN", "AVG", "CASE"],
    companyTags: ["Meta"],
    url: "https://leetcode.com/problems/confirmation-rate/",
    source: "LeetCode",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 37,
    stage: "3. Joins & Anti-Joins",
    title: "Signup Activation Rate",
    difficulty: "Medium",
    topics: ["LEFT JOIN", "Ratio", "ROUND"],
    companyTags: ["TikTok"],
    url: "https://datalemur.com/questions/sql-signup-activation-rate",
    source: "DataLemur",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 38,
    stage: "3. Joins & Anti-Joins",
    title: "The Report (Non-Equi Grade Band Join)",
    difficulty: "Medium",
    topics: ["Range Join", "CASE", "ORDER BY"],
    url: "https://www.hackerrank.com/challenges/the-report/problem",
    source: "HackerRank",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 39,
    stage: "3. Joins & Anti-Joins",
    title: "Detect Orphan Foreign Keys Safely (NOT IN NULL Trap)",
    difficulty: "Medium",
    topics: ["Anti-Join", "NOT EXISTS", "NULL Trap"],
    url: "",
    source: "Curated",
    prerequisiteTopics: ["3. Joins, Self-Joins & Anti-Joins"],
    status: "pending",
    attempts: 0,
    prompt:
      "You inherit a legacy DB without foreign-key constraints: `orders(id, customer_id)` and `customers(id, email)`. Some `orders` have `customer_id = NULL` or point to deleted customer IDs. Write a query to find all `customers` who have zero orders AND explain why `WHERE id NOT IN (SELECT customer_id FROM orders)` returns 0 rows!",
    schemaSql: `CREATE TABLE customers (id BIGINT PRIMARY KEY, email TEXT);
CREATE TABLE orders (id BIGINT PRIMARY KEY, customer_id BIGINT); -- customer_id nullable!`,
    solutionSql: `-- Why NOT IN fails: if ANY row in orders has customer_id IS NULL,
-- x NOT IN (1, 2, NULL) becomes (x != 1 AND x != 2 AND UNKNOWN) -> NEVER TRUE!

-- Safe Anti-Join Option 1 (NOT EXISTS — handles NULLs cleanly & uses anti-join plan):
SELECT c.id, c.email
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM orders o WHERE o.customer_id = c.id
);

-- Safe Anti-Join Option 2 (LEFT JOIN):
SELECT c.id, c.email
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;`,
  },

  // =========================================================================
  // STAGE 4: SUBQUERIES, CTEs & SET OPERATIONS (40 - 50)
  // =========================================================================
  {
    id: 40,
    stage: "4. Subqueries, CTEs & Set Ops",
    title: "Employees Whose Manager Left the Company",
    difficulty: "Easy",
    topics: ["Subquery", "NOT EXISTS"],
    url: "https://leetcode.com/problems/employees-whose-manager-left-the-company/",
    source: "LeetCode",
    prerequisiteTopics: ["4. Subqueries & CTEs (WITH)"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 41,
    stage: "4. Subqueries, CTEs & Set Ops",
    title: "List Total Hours Booked & Filter With Subquery / HAVING",
    difficulty: "Easy",
    topics: ["GROUP BY", "HAVING", "JOIN"],
    url: "https://pgexercises.com/questions/aggregates/fachours2.html",
    source: "PGExercises",
    prerequisiteTopics: ["4. Subqueries & CTEs (WITH)"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 42,
    stage: "4. Subqueries, CTEs & Set Ops",
    title: "Second Highest Salary (Scalar NULL Edge Case)",
    difficulty: "Medium",
    topics: ["Subquery", "COALESCE", "DENSE_RANK"],
    companyTags: ["Amazon", "Google"],
    url: "https://leetcode.com/problems/second-highest-salary/",
    source: "LeetCode",
    prerequisiteTopics: ["4. Subqueries & CTEs (WITH)"],
    status: "pending",
    attempts: 0,
    prompt:
      "Must return a single row containing `NULL` (not 0 rows!) when there are fewer than 2 distinct salaries.",
  },
  {
    id: 43,
    stage: "4. Subqueries, CTEs & Set Ops",
    title: "Department Highest Salary",
    difficulty: "Medium",
    topics: ["CTE", "JOIN", "DENSE_RANK"],
    url: "https://leetcode.com/problems/department-highest-salary/",
    source: "LeetCode",
    prerequisiteTopics: ["4. Subqueries & CTEs (WITH)"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 44,
    stage: "4. Subqueries, CTEs & Set Ops",
    title: "Exchange Seats",
    difficulty: "Medium",
    topics: ["CASE", "Modulo", "COALESCE"],
    url: "https://leetcode.com/problems/exchange-seats/",
    source: "LeetCode",
    prerequisiteTopics: ["4. Subqueries & CTEs (WITH)"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 45,
    stage: "4. Subqueries, CTEs & Set Ops",
    title: "Friend Requests II: Who Has the Most Friends",
    difficulty: "Medium",
    topics: ["UNION ALL", "GROUP BY"],
    url: "https://leetcode.com/problems/friend-requests-ii-who-has-the-most-friends/",
    source: "LeetCode",
    prerequisiteTopics: ["4. Subqueries & CTEs (WITH)"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 46,
    stage: "4. Subqueries, CTEs & Set Ops",
    title: "Number of Calls Between Two Persons (Undirected Canonical Pair)",
    difficulty: "Medium",
    topics: ["LEAST", "GREATEST", "GROUP BY"],
    url: "https://leetcode.com/problems/number-of-calls-between-two-persons/",
    source: "LeetCode",
    prerequisiteTopics: ["4. Subqueries & CTEs (WITH)"],
    status: "pending",
    attempts: 0,
    prompt:
      "Use `LEAST(from_id, to_id)` and `GREATEST(from_id, to_id)` to normalize `(A, B)` and `(B, A)` into a single unordered pair.",
  },
  {
    id: 47,
    stage: "4. Subqueries, CTEs & Set Ops",
    title: "Movie Rating",
    difficulty: "Medium",
    topics: ["CTE", "UNION ALL", "ORDER BY"],
    url: "https://leetcode.com/problems/movie-rating/",
    source: "LeetCode",
    prerequisiteTopics: ["4. Subqueries & CTEs (WITH)"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 48,
    stage: "4. Subqueries, CTEs & Set Ops",
    title: "Immediate Food Delivery II (First Order Cohort)",
    difficulty: "Medium",
    topics: ["CTE", "Subquery", "AVG"],
    url: "https://leetcode.com/problems/immediate-food-delivery-ii/",
    source: "LeetCode",
    prerequisiteTopics: ["4. Subqueries & CTEs (WITH)"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 49,
    stage: "4. Subqueries, CTEs & Set Ops",
    title: "Top Competitors (Multi-Table Join & Exact Match Filter)",
    difficulty: "Medium",
    topics: ["JOIN", "HAVING", "COUNT"],
    url: "https://www.hackerrank.com/challenges/full-score/problem",
    source: "HackerRank",
    prerequisiteTopics: ["4. Subqueries & CTEs (WITH)"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 50,
    stage: "4. Subqueries, CTEs & Set Ops",
    title: "Investments in 2016",
    difficulty: "Medium",
    topics: ["CTE", "Window", "IN"],
    url: "https://leetcode.com/problems/investments-in-2016/",
    source: "LeetCode",
    prerequisiteTopics: ["4. Subqueries & CTEs (WITH)", "5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },

  // =========================================================================
  // STAGE 5: WINDOW FUNCTIONS & FRAMES (51 - 65)
  // =========================================================================
  {
    id: 51,
    stage: "5. Window Functions & Frames",
    title: "Game Play Analysis I (First Login per Player)",
    difficulty: "Easy",
    topics: ["GROUP BY", "MIN", "ROW_NUMBER"],
    url: "https://leetcode.com/problems/game-play-analysis-i/",
    source: "LeetCode",
    prerequisiteTopics: ["5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 52,
    stage: "5. Window Functions & Frames",
    title: "Product Sales Analysis III (First Year Sold)",
    difficulty: "Medium",
    topics: ["RANK", "Window"],
    url: "https://leetcode.com/problems/product-sales-analysis-iii/",
    source: "LeetCode",
    prerequisiteTopics: ["5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 53,
    stage: "5. Window Functions & Frames",
    title: "User's Third Transaction",
    difficulty: "Medium",
    topics: ["ROW_NUMBER", "PARTITION BY"],
    companyTags: ["Uber"],
    url: "https://datalemur.com/questions/sql-users-third-transaction",
    source: "DataLemur",
    prerequisiteTopics: ["5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 54,
    stage: "5. Window Functions & Frames",
    title: "Highest-Grossing Items (Top 2 per Category)",
    difficulty: "Medium",
    topics: ["DENSE_RANK", "RANK", "CTE"],
    companyTags: ["Amazon"],
    url: "https://datalemur.com/questions/sql-highest-grossing",
    source: "DataLemur",
    prerequisiteTopics: ["5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 55,
    stage: "5. Window Functions & Frames",
    title: "Top Three Salaries (Department Ties)",
    difficulty: "Medium",
    topics: ["DENSE_RANK", "JOIN"],
    companyTags: ["FAANG"],
    url: "https://datalemur.com/questions/sql-top-three-salaries",
    source: "DataLemur",
    prerequisiteTopics: ["5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 56,
    stage: "5. Window Functions & Frames",
    title: "Consecutive Numbers",
    difficulty: "Medium",
    topics: ["LAG", "LEAD", "Window"],
    url: "https://leetcode.com/problems/consecutive-numbers/",
    source: "LeetCode",
    prerequisiteTopics: ["5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 57,
    stage: "5. Window Functions & Frames",
    title: "Consecutive Available Seats",
    difficulty: "Medium",
    topics: ["LAG", "LEAD", "Self Join"],
    url: "https://leetcode.com/problems/consecutive-available-seats/",
    source: "LeetCode",
    prerequisiteTopics: ["5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 58,
    stage: "5. Window Functions & Frames",
    title: "Game Play Analysis III (Running Total per Player)",
    difficulty: "Medium",
    topics: ["Running Sum", "OVER"],
    url: "https://leetcode.com/problems/game-play-analysis-iii/",
    source: "LeetCode",
    prerequisiteTopics: ["5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 59,
    stage: "5. Window Functions & Frames",
    title: "Last Person to Fit in the Bus (Cumulative Weight Cutoff)",
    difficulty: "Medium",
    topics: ["Running Sum", "ORDER BY", "LIMIT"],
    url: "https://leetcode.com/problems/last-person-to-fit-in-the-bus/",
    source: "LeetCode",
    prerequisiteTopics: ["5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 60,
    stage: "5. Window Functions & Frames",
    title: "Product Price at a Given Date (Latest Snapshot Before Date)",
    difficulty: "Medium",
    topics: ["ROW_NUMBER", "LEFT JOIN", "COALESCE"],
    url: "https://leetcode.com/problems/product-price-at-a-given-date/",
    source: "LeetCode",
    prerequisiteTopics: ["5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 61,
    stage: "5. Window Functions & Frames",
    title: "Tweets' Rolling Averages (3-Day Sliding Frame)",
    difficulty: "Medium",
    topics: ["ROWS BETWEEN", "AVG", "Window"],
    companyTags: ["Twitter"],
    url: "https://datalemur.com/questions/sql-tweets-rolling-averages",
    source: "DataLemur",
    prerequisiteTopics: ["5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 62,
    stage: "5. Window Functions & Frames",
    title: "Restaurant Growth (7-Day Moving Window)",
    difficulty: "Medium",
    topics: ["RANGE BETWEEN", "CTE", "Window"],
    url: "https://leetcode.com/problems/restaurant-growth/",
    source: "LeetCode",
    prerequisiteTopics: ["5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 63,
    stage: "5. Window Functions & Frames",
    title: "Activity Rank",
    difficulty: "Medium",
    topics: ["ROW_NUMBER", "Tie-Breaking", "COUNT"],
    companyTags: ["Google"],
    url: "https://platform.stratascratch.com/coding/10351-activity-rank",
    source: "StratasScratch",
    prerequisiteTopics: ["5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 64,
    stage: "5. Window Functions & Frames",
    title: "Placements (Compare Friend vs Self Offer)",
    difficulty: "Medium",
    topics: ["Multi-Join", "ORDER BY"],
    url: "https://www.hackerrank.com/challenges/placements/problem",
    source: "HackerRank",
    prerequisiteTopics: ["5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 65,
    stage: "5. Window Functions & Frames",
    title: "Department Top Three Salaries",
    difficulty: "Hard",
    topics: ["DENSE_RANK", "PARTITION BY", "JOIN"],
    companyTags: ["FAANG"],
    url: "https://leetcode.com/problems/department-top-three-salaries/",
    source: "LeetCode",
    prerequisiteTopics: ["5. Window Functions & Frames"],
    status: "pending",
    attempts: 0,
  },

  // =========================================================================
  // STAGE 6: INTENSE ANALYTICS — COHORTS, FUNNELS, GAPS & ISLANDS (66 - 77)
  // =========================================================================
  {
    id: 66,
    stage: "6. Retention, Funnels & Gaps-and-Islands",
    title: "Y-on-Y Growth Rate (LAG by Product & Year)",
    difficulty: "Hard",
    topics: ["LAG", "CTE", "Growth %"],
    url: "https://datalemur.com/questions/yoy-growth-rate",
    source: "DataLemur",
    prerequisiteTopics: ["6. Gaps-and-Islands & Retention Patterns"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 67,
    stage: "6. Retention, Funnels & Gaps-and-Islands",
    title: "Game Play Analysis IV (Day-1 Login Retention)",
    difficulty: "Hard",
    topics: ["Retention", "MIN OVER", "LEFT JOIN"],
    url: "https://leetcode.com/problems/game-play-analysis-iv/",
    source: "LeetCode",
    prerequisiteTopics: ["6. Gaps-and-Islands & Retention Patterns"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 68,
    stage: "6. Retention, Funnels & Gaps-and-Islands",
    title: "Active User Retention (Month-over-Month)",
    difficulty: "Hard",
    topics: ["Retention", "EXISTS", "Cohort"],
    companyTags: ["Facebook"],
    url: "https://datalemur.com/questions/user-retention",
    source: "DataLemur",
    prerequisiteTopics: ["6. Gaps-and-Islands & Retention Patterns"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 69,
    stage: "6. Retention, Funnels & Gaps-and-Islands",
    title: "Repeated Payments Within 10 Minutes",
    difficulty: "Hard",
    topics: ["LAG", "INTERVAL", "Fraud Detection"],
    companyTags: ["Stripe"],
    url: "https://datalemur.com/questions/repeated-payments",
    source: "DataLemur",
    prerequisiteTopics: ["6. Gaps-and-Islands & Retention Patterns"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 70,
    stage: "6. Retention, Funnels & Gaps-and-Islands",
    title: "New And Existing Users Share Per Month",
    difficulty: "Hard",
    topics: ["Cohort", "MIN OVER", "Ratio"],
    companyTags: ["Apple"],
    url: "https://platform.stratascratch.com/coding/2028-new-and-existing-users",
    source: "StratasScratch",
    prerequisiteTopics: ["6. Gaps-and-Islands & Retention Patterns"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 71,
    stage: "6. Retention, Funnels & Gaps-and-Islands",
    title: "Rank Variance Per Country",
    difficulty: "Hard",
    topics: ["DENSE_RANK", "CTE", "Date Compare"],
    companyTags: ["Meta"],
    url: "https://platform.stratascratch.com/coding/2007-rank-variance-per-country",
    source: "StratasScratch",
    prerequisiteTopics: ["6. Gaps-and-Islands & Retention Patterns"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 72,
    stage: "6. Retention, Funnels & Gaps-and-Islands",
    title: "Trips and Users (Multi-Role Exclusion Cancellation Rate)",
    difficulty: "Hard",
    topics: ["JOIN", "Conditional Ratio", "Date Range"],
    url: "https://leetcode.com/problems/trips-and-users/",
    source: "LeetCode",
    prerequisiteTopics: ["6. Gaps-and-Islands & Retention Patterns"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 73,
    stage: "6. Retention, Funnels & Gaps-and-Islands",
    title: "SQL Project Planning (Consecutive Date Ranges)",
    difficulty: "Medium",
    topics: ["Gaps & Islands", "ROW_NUMBER"],
    url: "https://www.hackerrank.com/challenges/sql-projects/problem",
    source: "HackerRank",
    prerequisiteTopics: ["6. Gaps-and-Islands & Retention Patterns"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 74,
    stage: "6. Retention, Funnels & Gaps-and-Islands",
    title: "Gaps & Islands: Longest Consecutive Login Streak per User",
    difficulty: "Hard",
    topics: ["Gaps & Islands", "date - ROW_NUMBER()", "Streaks"],
    url: "",
    source: "Curated",
    prerequisiteTopics: ["6. Gaps-and-Islands & Retention Patterns"],
    status: "pending",
    attempts: 0,
    prompt:
      "Given `user_logins(user_id, login_ts)` where a user may log in multiple times on the same day, return each `user_id` along with their longest consecutive-day login streak (`streak_days`, `start_date`, `end_date`). Remember to deduplicate `(user_id, login_date)` before computing islands!",
    schemaSql: `CREATE TABLE user_logins (
  user_id BIGINT NOT NULL,
  login_ts TIMESTAMPTZ NOT NULL
);`,
    solutionSql: `WITH daily AS (
  SELECT DISTINCT user_id, login_ts::date AS d
  FROM user_logins
),
islands AS (
  SELECT
    user_id,
    d,
    d - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY d))::int AS grp
  FROM daily
),
streaks AS (
  SELECT
    user_id,
    MIN(d) AS start_date,
    MAX(d) AS end_date,
    COUNT(*) AS streak_days
  FROM islands
  GROUP BY user_id, grp
),
ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY streak_days DESC, end_date DESC) AS rn
  FROM streaks
)
SELECT user_id, streak_days, start_date, end_date
FROM ranked
WHERE rn = 1;`,
  },
  {
    id: 75,
    stage: "6. Retention, Funnels & Gaps-and-Islands",
    title: "Clickstream Sessionization (30-Minute Inactivity Timeout)",
    difficulty: "Hard",
    topics: ["LAG", "Sessionization", "Running Sum"],
    url: "",
    source: "Curated",
    prerequisiteTopics: ["6. Gaps-and-Islands & Retention Patterns"],
    status: "pending",
    attempts: 0,
    prompt:
      "Given `page_events(user_id, event_ts, page)`, start a new session whenever `event_ts` is more than 30 minutes after the user's previous event (or for their first event). Output `(user_id, session_id, session_start, session_end, event_count)`.",
    schemaSql: `CREATE TABLE page_events (
  user_id BIGINT NOT NULL,
  event_ts TIMESTAMPTZ NOT NULL,
  page TEXT NOT NULL
);`,
    solutionSql: `WITH gaps AS (
  SELECT
    user_id,
    event_ts,
    CASE
      WHEN event_ts - LAG(event_ts) OVER (PARTITION BY user_id ORDER BY event_ts)
           > INTERVAL '30 minutes'
        OR LAG(event_ts) OVER (PARTITION BY user_id ORDER BY event_ts) IS NULL
      THEN 1 ELSE 0
    END AS is_new_session
  FROM page_events
),
sessionized AS (
  SELECT
    user_id,
    event_ts,
    SUM(is_new_session) OVER (PARTITION BY user_id ORDER BY event_ts) AS session_num
  FROM gaps
)
SELECT
  user_id,
  user_id || '-' || session_num AS session_id,
  MIN(event_ts) AS session_start,
  MAX(event_ts) AS session_end,
  COUNT(*) AS event_count
FROM sessionized
GROUP BY user_id, session_num
ORDER BY user_id, session_num;`,
  },
  {
    id: 76,
    stage: "6. Retention, Funnels & Gaps-and-Islands",
    title: "E-Commerce Ordered Funnel Conversion Drop-Off",
    difficulty: "Hard",
    topics: ["Funnel", "Ordered Steps", "Conversion Rate"],
    url: "",
    source: "Curated",
    prerequisiteTopics: ["6. Gaps-and-Islands & Retention Patterns"],
    status: "pending",
    attempts: 0,
    prompt:
      "Given `events(user_id, event_name, event_ts)` with steps `'view' -> 'add_to_cart' -> 'purchase'`, count unique users who completed each step IN ORDER (`t_view <= t_cart <= t_purchase`) and calculate step-to-step conversion %.",
    schemaSql: `CREATE TABLE events (
  user_id BIGINT NOT NULL,
  event_name TEXT NOT NULL, -- 'view', 'add_to_cart', 'purchase'
  event_ts TIMESTAMPTZ NOT NULL
);`,
    solutionSql: `WITH per_user AS (
  SELECT
    user_id,
    MIN(event_ts) FILTER (WHERE event_name = 'view') AS t_view,
    MIN(event_ts) FILTER (WHERE event_name = 'add_to_cart') AS t_cart,
    MIN(event_ts) FILTER (WHERE event_name = 'purchase') AS t_buy
  FROM events
  GROUP BY user_id
),
counts AS (
  SELECT
    COUNT(*) FILTER (WHERE t_view IS NOT NULL) AS viewed,
    COUNT(*) FILTER (WHERE t_view <= t_cart) AS added_to_cart,
    COUNT(*) FILTER (WHERE t_view <= t_cart AND t_cart <= t_buy) AS purchased
  FROM per_user
)
SELECT
  viewed,
  added_to_cart,
  purchased,
  ROUND(100.0 * added_to_cart / NULLIF(viewed, 0), 2) AS view_to_cart_pct,
  ROUND(100.0 * purchased / NULLIF(added_to_cart, 0), 2) AS cart_to_buy_pct
FROM counts;`,
  },
  {
    id: 77,
    stage: "6. Retention, Funnels & Gaps-and-Islands",
    title: "Dense Daily Revenue Series With Zero-Filled Gaps (generate_series)",
    difficulty: "Medium",
    topics: ["generate_series", "LEFT JOIN", "7-Day Rolling"],
    url: "",
    source: "Curated",
    prerequisiteTopics: ["6. Gaps-and-Islands & Retention Patterns"],
    status: "pending",
    attempts: 0,
    prompt:
      "Notice why `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` breaks on sparse `orders` tables when some days have 0 sales! Generate a continuous calendar from `2026-01-01` to `2026-01-31` via `generate_series`, LEFT JOIN daily revenue, fill gaps with `0`, then compute true 7-day rolling revenue.",
    schemaSql: `CREATE TABLE daily_orders (id BIGINT PRIMARY KEY, paid_at TIMESTAMPTZ NOT NULL, amount_cents INT NOT NULL);`,
    solutionSql: `WITH calendar AS (
  SELECT d::date AS day
  FROM generate_series('2026-01-01'::date, '2026-01-31'::date, INTERVAL '1 day') AS d
),
by_day AS (
  SELECT paid_at::date AS day, SUM(amount_cents) AS rev_cents
  FROM daily_orders
  WHERE paid_at >= '2026-01-01' AND paid_at < '2026-02-01'
  GROUP BY 1
),
filled AS (
  SELECT c.day, COALESCE(b.rev_cents, 0) AS rev_cents
  FROM calendar c
  LEFT JOIN by_day b ON b.day = c.day
)
SELECT
  day,
  rev_cents,
  SUM(rev_cents) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS rolling_7d_cents
FROM filled
ORDER BY day;`,
  },

  // =========================================================================
  // STAGE 7: POSTGRESQL MASTERY, RECURSIVE CTEs & PRODUCTION SQL (78 - 86)
  // =========================================================================
  {
    id: 78,
    stage: "7. PostgreSQL & Production SQL",
    title: "Upward Recommendation Chain (WITH RECURSIVE)",
    difficulty: "Medium",
    topics: ["Recursive CTE", "Graph Traversal"],
    url: "https://pgexercises.com/questions/recursive/upward.html",
    source: "PGExercises",
    prerequisiteTopics: ["7. PostgreSQL Production SQL"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 79,
    stage: "7. PostgreSQL & Production SQL",
    title: "All People Report to the Given Manager (Org Hierarchy)",
    difficulty: "Medium",
    topics: ["Recursive CTE", "Hierarchy"],
    url: "https://leetcode.com/problems/all-people-report-to-the-given-manager/",
    source: "LeetCode",
    prerequisiteTopics: ["7. PostgreSQL Production SQL"],
    status: "pending",
    attempts: 0,
  },
  {
    id: 80,
    stage: "7. PostgreSQL & Production SQL",
    title: "Org Chart Path Breadcrumb & Cycle Guard (WITH RECURSIVE)",
    difficulty: "Hard",
    topics: ["Recursive CTE", "CYCLE", "Depth"],
    url: "",
    source: "Curated",
    prerequisiteTopics: ["7. PostgreSQL Production SQL"],
    status: "pending",
    attempts: 0,
    prompt:
      "Given `employees(id, name, manager_id)`, build the full hierarchy starting from the CEO (`manager_id IS NULL`), emitting `(id, name, depth, path)` such as `'Alice -> Bob -> Carol'`, while protecting against accidental cycles in dirty data using an ID `path_ids` array (or PostgreSQL `CYCLE` clause).",
    schemaSql: `CREATE TABLE employees (id INT PRIMARY KEY, name TEXT NOT NULL, manager_id INT);`,
    solutionSql: `WITH RECURSIVE org AS (
  SELECT
    id, name, manager_id,
    0 AS depth,
    name AS path,
    ARRAY[id] AS visited
  FROM employees
  WHERE manager_id IS NULL

  UNION ALL

  SELECT
    e.id, e.name, e.manager_id,
    o.depth + 1,
    o.path || ' -> ' || e.name,
    o.visited || e.id
  FROM employees e
  JOIN org o ON e.manager_id = o.id
  WHERE NOT (e.id = ANY(o.visited)) -- stops infinite recursion on cycles!
    AND o.depth < 20
)
SELECT id, name, depth, path FROM org ORDER BY path;`,
  },
  {
    id: 81,
    stage: "7. PostgreSQL & Production SQL",
    title: "Latest 2 Orders Per Customer Using LATERAL Join",
    difficulty: "Medium",
    topics: ["LATERAL", "Index Scan", "Top-K"],
    url: "",
    source: "Curated",
    prerequisiteTopics: ["7. PostgreSQL Production SQL"],
    status: "pending",
    attempts: 0,
    prompt:
      "Why is `JOIN LATERAL (... ORDER BY created_at DESC LIMIT 2)` often dramatically faster than `ROW_NUMBER()` over 50M orders when you only inspect 20 customers (and have a `(customer_id, created_at DESC)` index)? Write the `CROSS/LEFT JOIN LATERAL` query.",
    schemaSql: `CREATE TABLE customers (id BIGINT PRIMARY KEY, name TEXT);
CREATE TABLE orders (id BIGINT PRIMARY KEY, customer_id BIGINT, total_cents INT, created_at TIMESTAMPTZ);
CREATE INDEX idx_orders_cust_date ON orders (customer_id, created_at DESC);`,
    solutionSql: `SELECT c.id AS customer_id, c.name, recent.id AS order_id, recent.total_cents, recent.created_at
FROM customers c
LEFT JOIN LATERAL (
  SELECT o.id, o.total_cents, o.created_at
  FROM orders o
  WHERE o.customer_id = c.id
  ORDER BY o.created_at DESC
  LIMIT 2
) recent ON true
WHERE c.id IN (101, 102, 103);`,
  },
  {
    id: 82,
    stage: "7. PostgreSQL & Production SQL",
    title: "JSONB Nested Array Unnesting & SKU Revenue Aggregation",
    difficulty: "Medium",
    topics: ["JSONB", "jsonb_array_elements", "GROUP BY"],
    url: "",
    source: "Curated",
    prerequisiteTopics: ["7. PostgreSQL Production SQL"],
    status: "pending",
    attempts: 0,
    prompt:
      "Given `checkout_events(id, payload JSONB)` where `payload` holds `{\"currency\":\"USD\",\"items\":[{\"sku\":\"A1\",\"qty\":2,\"price_cents\":1500}]}`, compute total units sold and revenue per `sku` across all events.",
    schemaSql: `CREATE TABLE checkout_events (id BIGINT PRIMARY KEY, payload JSONB NOT NULL);`,
    solutionSql: `SELECT
  item->>'sku' AS sku,
  SUM((item->>'qty')::int) AS units_sold,
  SUM((item->>'qty')::bigint * (item->>'price_cents')::bigint) AS revenue_cents
FROM checkout_events e
CROSS JOIN LATERAL jsonb_array_elements(e.payload->'items') AS item
WHERE e.payload->>'currency' = 'USD'
GROUP BY 1
ORDER BY revenue_cents DESC;`,
  },
  {
    id: 83,
    stage: "7. PostgreSQL & Production SQL",
    title: "Detect Overlapping Room Bookings (Range Conflict Query)",
    difficulty: "Medium",
    topics: ["Intervals", "Self Join", "OVERLAPS / tsrange"],
    url: "",
    source: "Curated",
    prerequisiteTopics: ["7. PostgreSQL Production SQL", "6. Gaps-and-Islands & Retention Patterns"],
    status: "pending",
    attempts: 0,
    prompt:
      "Two half-open reservations `[a.start_at, a.end_at)` and `[b.start_at, b.end_at)` overlap iff `a.start_at < b.end_at AND b.start_at < a.end_at` (back-to-back `10:00-11:00` and `11:00-12:00` do NOT overlap!). List all pairs of conflicting bookings for the same `room_id`, and state the Postgres constraint (`EXCLUDE USING gist`) that prevents them at the DB level.",
    schemaSql: `CREATE TABLE room_bookings (
  id BIGINT PRIMARY KEY,
  room_id INT NOT NULL,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL
);`,
    solutionSql: `SELECT a.room_id, a.id AS booking_1, b.id AS booking_2
FROM room_bookings a
JOIN room_bookings b
  ON a.room_id = b.room_id
 AND a.id < b.id
 AND a.start_at < b.end_at
 AND b.start_at < a.end_at;

-- DB-level enforcement in PostgreSQL (requires btree_gist):
-- ALTER TABLE room_bookings ADD CONSTRAINT no_double_booking
--   EXCLUDE USING gist (room_id WITH =, tstzrange(start_at, end_at, '[)') WITH &&);`,
  },
  {
    id: 84,
    stage: "7. PostgreSQL & Production SQL",
    title: "Atomic Stock Decrement Without Overselling (UPDATE ... RETURNING)",
    difficulty: "Medium",
    topics: ["Concurrency", "Atomic Update", "RETURNING"],
    url: "",
    source: "Curated",
    prerequisiteTopics: ["7. PostgreSQL Production SQL"],
    status: "pending",
    attempts: 0,
    prompt:
      "Why does `SELECT stock FROM inventory` followed by `if stock >= qty: UPDATE inventory SET stock = stock - qty` oversell under concurrent requests (lost-update / TOCTOU race)? Write the single atomic statement that avoids explicit table locks and tells the app whether it succeeded.",
    schemaSql: `CREATE TABLE inventory (sku TEXT PRIMARY KEY, stock INT NOT NULL CHECK (stock >= 0));`,
    solutionSql: `-- Single atomic SQL statement (acquires row lock only during statement, 0 rows returned = insufficient stock):
UPDATE inventory
SET stock = stock - $2
WHERE sku = $1
  AND stock >= $2
RETURNING sku, stock;`,
  },
  {
    id: 85,
    stage: "7. PostgreSQL & Production SQL",
    title: "Concurrent Worker Queue Dequeue (FOR UPDATE SKIP LOCKED)",
    difficulty: "Hard",
    topics: ["Concurrency", "SKIP LOCKED", "Job Queue"],
    url: "",
    source: "Curated",
    prerequisiteTopics: ["7. PostgreSQL Production SQL"],
    status: "pending",
    attempts: 0,
    prompt:
      "Design a single atomic PostgreSQL query for 20 concurrent Go/Python workers to claim the next due job from `jobs(id, status, run_at, payload, attempts)` without two workers claiming the same row and without blocking on locked rows held by other workers.",
    schemaSql: `CREATE TABLE jobs (
  id BIGINT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'queued', -- 'queued' | 'running' | 'done' | 'failed'
  run_at TIMESTAMPTZ NOT NULL,
  attempts INT NOT NULL DEFAULT 0,
  payload JSONB NOT NULL
);
CREATE INDEX idx_jobs_ready ON jobs (run_at) WHERE status = 'queued';`,
    solutionSql: `WITH next_job AS (
  SELECT id
  FROM jobs
  WHERE status = 'queued'
    AND run_at <= NOW()
  ORDER BY run_at ASC, id ASC
  LIMIT 1
  FOR UPDATE SKIP LOCKED
)
UPDATE jobs j
SET status = 'running',
    attempts = j.attempts + 1
FROM next_job
WHERE j.id = next_job.id
RETURNING j.id, j.payload, j.attempts;`,
  },
  {
    id: 86,
    stage: "7. PostgreSQL & Production SQL",
    title: "Keyset (Cursor) Pagination vs Slow OFFSET",
    difficulty: "Medium",
    topics: ["Pagination", "Composite Index", "Tuple Comparison"],
    url: "",
    source: "Curated",
    prerequisiteTopics: ["7. PostgreSQL Production SQL"],
    status: "pending",
    attempts: 0,
    prompt:
      "Explain why `ORDER BY created_at DESC LIMIT 20 OFFSET 50000` gets slower per page AND duplicates/skips rows if new rows arrive, then write an O(log N) keyset pagination query using a tie-breaking `(created_at, id)` cursor.",
    schemaSql: `CREATE TABLE feed_posts (
  id BIGINT PRIMARY KEY,
  author_id BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  body TEXT NOT NULL
);
CREATE INDEX idx_feed_cursor ON feed_posts (created_at DESC, id DESC);`,
    solutionSql: `-- Page 1:
SELECT id, author_id, created_at, body
FROM feed_posts
ORDER BY created_at DESC, id DESC
LIMIT 20;

-- Page N (pass last seen ($cursor_ts, $cursor_id) from previous page):
SELECT id, author_id, created_at, body
FROM feed_posts
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 20;`,
  },
];
