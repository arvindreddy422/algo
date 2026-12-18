import type { Concept } from "../types";

export const sqlConcepts: Concept[] = [
  {
    id: "joins-and-fanout",
    title: "Joins, missing rows, and multiplied totals",
    because: "An unpaid order disappears from a revenue report the moment you inner-join it to payments, and a join to line items counts the order once per item.",
    expect: {
      sde1: "Pick INNER vs LEFT from whether the child row is required, and aggregate the child to one row per parent before you sum.",
      sde2: "Pre-aggregate each side to the grain of the report, use LATERAL for “top 1 per parent,” and treat a CROSS JOIN as something you meant.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Yesterday’s orders, including the ones nobody paid",
        body: "Finance wants every order placed yesterday, the payment if it exists, and the order total. Joining orders straight to payments drops anything still unpaid. Joining straight to line items repeats the order once per item, so a three-item order adds three times into SUM(orders.shipping).",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "LEFT JOIN keeps the parent, and you group before you sum",
        body: "LEFT JOIN payments so an unpaid order survives with NULL payment columns. INNER JOIN only when the child is required, such as orders that have shipped. Sum line items in their own grouped query, one row per order_id, and join that result. The report grain stays “one row per order.”",
        sql: `SELECT o.id, o.total, p.status
FROM orders o
LEFT JOIN payments p ON p.order_id = o.id
WHERE o.placed_on = DATE '2026-12-13';`,
      },
      {
        phase: "Still costly",
        title: "Two children at once multiply each other",
        body: "A LEFT JOIN to payments and a LEFT JOIN to items in the same SELECT crosses those children. Two payments and three items produce six rows, and both sums are wrong. FULL OUTER JOIN is the right shape for “billed versus shipped,” and it is just as easy to mis-group. Postgres has FULL OUTER JOIN; MySQL builds it from a LEFT UNION and a RIGHT anti-join.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Aggregate each side, then join. LATERAL when you want one child.",
        body: "Build a CTE per side at the grain you will report (one row per order), then join the CTEs. Use CROSS JOIN LATERAL when the extra data is “the single most expensive item on this order,” so the subquery runs for that order and can stop at LIMIT 1. Reserve a plain CROSS JOIN for a combination you actually want, such as sizes × colors.",
        sql: `SELECT o.id, items.total, top_item.sku
FROM orders o
JOIN (
  SELECT order_id, SUM(price) AS total
  FROM order_items
  GROUP BY order_id
) items ON items.order_id = o.id
CROSS JOIN LATERAL (
  SELECT sku FROM order_items i
  WHERE i.order_id = o.id
  ORDER BY price DESC
  LIMIT 1
) top_item;`,
        tradeoff: "The CTEs are more SQL, and the planner may materialize them. That cost is smaller than a total nobody can explain. A LATERAL plan is often a nested loop: fine for a selective outer set, painful if you lateral-join every row of a huge table.",
      },
    ],
  },
  {
    id: "union-exists-null",
    title: "UNION, IN, and the NULL that empties the result",
    because: "“People in either campaign” either duplicates them or sorts the world to dedup them, and NOT IN against a subquery that contains NULL returns nobody.",
    expect: {
      sde1: "Choose UNION ALL when duplicates are acceptable or already impossible, and UNION when the list is a set of people. Know that IN is for a real list of values.",
      sde2: "Use NOT EXISTS for anti-joins so NULL in the inner set means “this row did not match,” and say why NOT IN collapses.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Two lists of customers, and a fraud check that suddenly returns zero rows",
        body: "Marketing wants each person once from the email list or the app list. Fraud wants users with no captured payment. One bad payments row has user_id NULL. The anti-join that worked in staging, where every user_id was filled, returns an empty set in production.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "UNION ALL unless you truly need set semantics",
        body: "UNION ALL stacks the two campaign lists and keeps duplicates. Use it when you are counting events, or when a primary key already makes the sides disjoint. UNION (without ALL) returns each person once and pays for a distinct. IN ($1, $2, $3) is the right tool for a short explicit list in the query text.",
      },
      {
        phase: "Still costly",
        title: "NOT IN is three-valued, so one NULL rejects every candidate",
        body: "id NOT IN (SELECT user_id FROM payments) is unknown for every id when any user_id is NULL, because the comparison id = NULL is unknown. The WHERE clause keeps only true, so the query returns no users. UNION’s distinct is a sort or a hash of both sides, which dominates when the lists are large and already clean.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "NOT EXISTS is the anti-join that means “no matching row”",
        body: "NOT EXISTS checks whether a matching row was found. A NULL user_id inside payments does not match u.id, so that bad row does not wipe the result. EXISTS is a semi-join: the engine can stop at the first match. Prefer UNION ALL plus a dedup you control (a primary key, or DISTINCT on the small side only) when the lists are large.",
        sql: `SELECT u.id
FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM payments p
  WHERE p.user_id = u.id
    AND p.status = 'captured'
);`,
        tradeoff: "A nested-loop semi-join probes the inner index once per outer row. With an index on payments(user_id) that is cheap; without it the planner should hash the inner set. You still have to mean “no captured payment,” which is a predicate on status, not merely “no payments row.”",
      },
    ],
  },
  {
    id: "where-having-case",
    title: "WHERE, HAVING, and one scan for several counts",
    because: "“Paid orders over $50 from customers who ordered more than three times” filters rows and groups at different moments, and a dashboard of five filtered queries scans the table five times.",
    expect: {
      sde1: "Put row filters in WHERE and group filters in HAVING, and use SUM(CASE WHEN …) to count several buckets in one GROUP BY.",
      sde2: "Collapse a family of dashboard queries into one grouped scan, and keep HAVING for predicates that are actually about the group.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "A daily dashboard that asks the same table five questions",
        body: "The homepage wants, per day, paid count, refunded count, and revenue. The first version is five queries that differ only by status. A second bug puts the date filter in HAVING, so the database builds groups for every day in history and then throws them away.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Filter rows early, filter groups late, bucket with CASE",
        body: "WHERE runs before grouping: status, date, tenant. HAVING runs after: customers with COUNT(*) > 3, or days with SUM(amount) > 1000. SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) computes paid and refunded revenue in the same pass. COUNT(*) FILTER (WHERE status = 'paid') is the same idea in Postgres.",
        sql: `SELECT placed_on,
       COUNT(*) FILTER (WHERE status = 'paid') AS paid_orders,
       SUM(CASE WHEN status = 'refunded' THEN amount ELSE 0 END) AS refunded
FROM orders
WHERE placed_on >= DATE '2026-12-01'
GROUP BY placed_on
HAVING SUM(amount) > 0;`,
      },
      {
        phase: "Still costly",
        title: "A HAVING on a plain column builds groups you immediately discard",
        body: "HAVING placed_on >= … still reads the history, groups it, and drops the old groups. Five correct queries still touch the heap five times and fight for cache. Conditional aggregation reads every row that passes WHERE, including rare statuses you barely show.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "One grouped query, predicates pushed to WHERE",
        body: "Keep the date and the tenant in WHERE. Keep HAVING for a predicate on an aggregate. Name the CASE columns so the single query stays readable. When one bucket is a tiny slice of the table (status = 'queued'), a partial index serves that slice; splitting into five statements does not.",
        tradeoff: "One wide query is harder to read than five short ones, and a bad estimate on a CASE expression can still pick a poor plan. On a small table, five simple queries are a fine operational choice. The single scan wins when the orders heap is large enough that reading it five times shows up in the latency budget.",
      },
    ],
  },
  {
    id: "top-n-per-group",
    title: "Top N per group",
    because: "“The three best-selling SKUs in each category” is a different question from “the three best-selling SKUs,” and a global LIMIT answers the second one.",
    expect: {
      sde1: "Write a correct top-N with a correlated count or a join to a grouped max, and say what happens on ties.",
      sde2: "Use ROW_NUMBER, RANK, or DENSE_RANK for the tie policy you were actually asked for, and filter the rank in an outer query.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Merchandising wants three winners in every category",
        body: "ORDER BY revenue DESC LIMIT 3 returns three products, all from the largest category. The categories with a smaller catalog disappear. A tie at the boundary (two SKUs with the same revenue) makes “top 3” ambiguous until someone picks a rule.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Count how many peers beat this row",
        body: "A correlated subquery counts products in the same category with a higher revenue and keeps the row when that count is less than 3. You can also join to a per-category MAX when N is 1. Both are correct, and both are explainable on a whiteboard without window syntax.",
        sql: `SELECT p.sku, p.category_id, p.revenue
FROM product_sales p
WHERE (
  SELECT COUNT(*) FROM product_sales h
  WHERE h.category_id = p.category_id
    AND (h.revenue, h.sku) > (p.revenue, p.sku)
) < 3;`,
      },
      {
        phase: "Still costly",
        title: "The subquery runs once per product, and ties are still a policy",
        body: "The count executes per candidate. A missing index on (category_id, revenue) turns it into a scan per row. RANK gives tied rows the same place and then skips (1, 1, 3). DENSE_RANK does not skip (1, 1, 2). ROW_NUMBER always produces a unique place, so the tiebreaker column decides who is third.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Number inside the partition, then filter",
        body: "ROW_NUMBER() OVER (PARTITION BY category_id ORDER BY revenue DESC, sku) assigns a unique place, and the outer query keeps rn <= 3. Use RANK or DENSE_RANK when the prompt says ties share a rank. Window functions run after WHERE, so filter the region or the date before the window.",
        sql: `SELECT sku, category_id, revenue
FROM (
  SELECT sku, category_id, revenue,
         ROW_NUMBER() OVER (
           PARTITION BY category_id
           ORDER BY revenue DESC, sku
         ) AS rn
  FROM product_sales
) ranked
WHERE rn <= 3;`,
        tradeoff: "Each partition is still sorted. An index on (category_id, revenue DESC, sku) can supply that order. ROW_NUMBER is deterministic only because sku broke the tie; say the tiebreaker out loud or the interviewer will ask who wins when revenue matches.",
      },
    ],
  },
  {
    id: "frames-and-neighbors",
    title: "Running totals, moving averages, and the neighboring row",
    because: "A balance after each ledger entry, and a 7-day refund average, are sequences. Grouping collapses the days you still need to show.",
    expect: {
      sde1: "Explain a running total as “sum every earlier row for this account,” and be able to write it as a self-join for a short history.",
      sde2: "Write the window with an explicit frame, and use LAG, LEAD, and FIRST_VALUE instead of joining the row to its neighbor.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Support wants the balance after every payment, not one number per month",
        body: "GROUP BY month answers “how much moved in March.” The ticket is “what was the balance after the 14th payment.” Risk wants a 7-day moving average of refunds, which still has one output row per day. The days have to stay in the result.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Join each row to the rows that come before it",
        body: "Self-join the ledger to itself on account_id and earlier.posted_at <= this.posted_at, then SUM(earlier.amount). For a demo account with a few dozen entries the result is correct and the plan is obvious: each row gathers its own history.",
      },
      {
        phase: "Still costly",
        title: "The self-join builds a triangle of history",
        body: "Entry 1,000 joins to 1,000 earlier rows. A 7-day window is an extra predicate on the age of those rows, and it is easy to include six days or eight. Fetching the previous event’s timestamp is yet another join. The sort key has to be unique or two events at the same timestamp swap places between runs.",
      },
      {
        phase: "Better fix",
        title: "A window keeps the row and adds the aggregate",
        body: "SUM(amount) OVER (PARTITION BY account_id ORDER BY posted_at, entry_id) is the running balance. With ORDER BY and no frame clause, the default frame is RANGE UNBOUNDED PRECEDING through the current row, which is the balance you want. The output still has one row per entry.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Name the frame. LAG when you need the neighbor, not the sum.",
        body: "A moving average needs a physical window: AVG(amount) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW). ROWS counts rows. RANGE includes peers with the same ORDER BY value, so a tie pulls extra rows into the frame. LAG(occurred_at) and LEAD(occurred_at) fetch the neighbor. FIRST_VALUE(amount) reads the start of the frame. Give the frame a unique ORDER BY.",
        sql: `SELECT day,
       SUM(refunds) OVER (
         ORDER BY day
         ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
       ) AS refunds_7d,
       LAG(day) OVER (ORDER BY day) AS prev_day
FROM daily_refunds;`,
        tradeoff: "The remaining cost is the sort of each partition, and an off-by-one in the frame (does CURRENT ROW belong in a “previous 7” metric?). Say whether the current row is included. RANGE looks friendlier and surprises you on ties.",
      },
    ],
  },
  {
    id: "ctes-and-recursion",
    title: "CTEs, correlation, and a tree you cannot unroll",
    because: "Department totals should be computed once, while “everyone under this manager” has no fixed depth a chain of self-joins can cover.",
    expect: {
      sde1: "Use a non-correlated subquery or a WITH clause to compute a set once, then join it. Know that a subquery which mentions the outer row runs per outer row.",
      sde2: "Write a recursive CTE with a depth cap for a hierarchy, and move a hot subtree read to a stored path or closure table when the walk shows up in production.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Three levels of managers worked until someone hired a fourth",
        body: "“Employee, manager, manager’s manager” is three self-joins, and the fourth level returns NULL forever. Beside that, a report repeats the same department-total subquery in three places, and one copy drifts. A different query compares each employee to their own department average and mentions the outer row inside the subquery.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "WITH names a result you join, instead of copying it",
        body: "A non-correlated subquery or a CTE computes department totals once. The outer query joins them. That is the same move as pre-aggregating line items: fix the grain, then join. Use it for readability even when the table is small, so the next person does not paste a third copy.",
        sql: `WITH dept_pay AS (
  SELECT dept_id, AVG(salary) AS avg_salary
  FROM employees
  GROUP BY dept_id
)
SELECT e.name, e.salary, d.avg_salary
FROM employees e
JOIN dept_pay d ON d.dept_id = e.dept_id;`,
      },
      {
        phase: "Still costly",
        title: "Correlation forces the inner query to see the outer row",
        body: "WHERE salary > (SELECT AVG(salary) FROM employees d WHERE d.dept_id = e.dept_id) depends on e. The inner query cannot be computed a single time for the whole statement. It tends to become a nested loop. A CTE is not a hint that says “materialize me and make it faster.” In current Postgres, a CTE the outer query uses once can be inlined, so you still write a join the planner can see.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Recurse with a depth cap, or stop recursing on the hot path",
        body: "A recursive CTE has an anchor (the employee, or the root category) and a step that joins children whose parent is already in the working set. Cap the depth. A cycle (A manages B manages A) spins until the cap if you use UNION ALL; carry a path array and stop when the id reappears. UNION instead of UNION ALL also cuts cycles and hides which row looped, so the path check is the clearer guard. When this query is on a product page, store a materialized path or a closure table and read that with one indexed lookup.",
        sql: `WITH RECURSIVE tree AS (
  SELECT id, parent_id, 1 AS depth
  FROM categories
  WHERE id = $1
  UNION ALL
  SELECT c.id, c.parent_id, t.depth + 1
  FROM categories c
  JOIN tree t ON c.parent_id = t.id
  WHERE t.depth < 20
)
SELECT id, depth FROM tree;`,
        tradeoff: "A recursive CTE is a search. It does not become an index range scan just because the parent_id is indexed; the index helps each step, and the number of steps is the data. Hot reads want a shape you can look up, which is a schema decision, not a smarter WITH.",
      },
    ],
  },
  {
    id: "gaps-islands-sessions",
    title: "Sessions, gaps, and islands",
    because: "“How many sessions did this user have” depends on a gap: a new session starts when the next event is more than 30 minutes after the previous one.",
    expect: {
      sde1: "Use LAG to show where a gap breaks a sequence, and define the gap in the product’s units (minutes, calendar days, missing invoice numbers).",
      sde2: "Turn those break flags into a session id with a running sum, and use the gaps-and-islands key when the group is a run of consecutive values.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The events table has no session column",
        body: "Product defines a session as a burst of events separated by at most 30 minutes. GROUP BY user_id counts events. Invoice audit wants missing numbers in a sequence, and growth wants streaks of consecutive purchase days. All three are “rows in a line, and a hole starts a new group.”",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "LAG sees the previous event on the same user",
        body: "LAG(occurred_at) OVER (PARTITION BY user_id ORDER BY occurred_at) puts the previous timestamp on each event. A session starts when that value is NULL or the difference exceeds 30 minutes. You can list the starts and count them. That is a real answer for “how many sessions.”",
      },
      {
        phase: "Still costly",
        title: "A list of starts is not an id on every event",
        body: "Revenue per session and events per session need every row to know which session it belongs to. Filtering to the start rows throws the rest away. Consecutive-day streaks have the same hole: you can see a break and still cannot GROUP BY the island.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "A running sum of break flags is the session id",
        body: "Mark 1 on a break and 0 otherwise, then SUM(flag) OVER (PARTITION BY user_id ORDER BY occurred_at) assigns an id that stays constant until the next break. For consecutive days or invoice numbers, (day - ROW_NUMBER() OVER (ORDER BY day)) is constant inside an island and changes after a hole, so you group by that key. Compute LAG once in an inner query so the flag and the sum do not each call it.",
        sql: `SELECT user_id, occurred_at,
       SUM(new_session) OVER (
         PARTITION BY user_id ORDER BY occurred_at
       ) AS session_id
FROM (
  SELECT user_id, occurred_at,
         CASE
           WHEN occurred_at - LAG(occurred_at) OVER (
                  PARTITION BY user_id ORDER BY occurred_at
                ) > INTERVAL '30 minutes'
             OR LAG(occurred_at) OVER (
                  PARTITION BY user_id ORDER BY occurred_at
                ) IS NULL
           THEN 1 ELSE 0
         END AS new_session
  FROM events
) marked;`,
        tradeoff: "The SQL is only as good as the gap constant, and that constant is a product decision. Out-of-order events need a timestamp you trust. Time zones change which calendar day a timestamp falls on. The window sort is the cost that remains.",
      },
    ],
  },
  {
    id: "dedup-latest",
    title: "The latest row per user, not an arbitrary one",
    because: "DISTINCT keeps a value. Shipping needs the newest address row, and two addresses for the same user are not duplicates of each other.",
    expect: {
      sde1: "GROUP BY the user, take MAX(updated_at), and join back to fetch the full row. Say what happens when two rows share that timestamp.",
      sde2: "Keep rn = 1 from ROW_NUMBER with a unique tiebreaker so the winner is deterministic in one pass.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Address history, and a job that must ship to one of them",
        body: "user_addresses stores every change. SELECT DISTINCT user_id, city returns a city with no promise it is the latest. DISTINCT ON (user_id) in Postgres keeps one row and still depends on ORDER BY matching the “latest” rule. A wrong ORDER BY ships to an old house.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "Max timestamp, then join back for the rest of the columns",
        body: "GROUP BY user_id and take MAX(updated_at). Join to user_addresses on user_id and that timestamp to recover city, line1, and the rest. The rule is visible: latest means greatest updated_at.",
      },
      {
        phase: "Still costly",
        title: "A tied timestamp joins back to two addresses",
        body: "Two edits in the same transaction share updated_at, the join matches both, and the shipping job emits two labels. The pattern is also two passes over the table. DISTINCT ON without a unique trailing key has the same tie.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Number the rows and keep the winner",
        body: "ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY updated_at DESC, address_id DESC) and keep rn = 1. address_id makes a single winner when timestamps tie. The same pattern dedups an event log down to the earliest delivery per message id.",
        sql: `SELECT user_id, city, updated_at
FROM (
  SELECT user_id, city, updated_at,
         ROW_NUMBER() OVER (
           PARTITION BY user_id
           ORDER BY updated_at DESC, address_id DESC
         ) AS rn
  FROM user_addresses
) ranked
WHERE rn = 1;`,
        tradeoff: "The query throws the older versions away for this read; the table still stores them. If every reader wants only the current address, a current_address row maintained on the write path is fewer reads, and it brings a new problem: every writer must update that row in the same transaction as the history insert.",
      },
    ],
  },
  {
    id: "atomic-upsert",
    title: "Insert or update as one statement",
    because: "Two workers both see “no row for this idempotency key” and both insert, or the second insert throws and the retry never records the later status.",
    expect: {
      sde1: "Put a unique constraint on the natural key and treat the second insert’s unique violation as “the row already exists.”",
      sde2: "Write a single upsert (ON CONFLICT or ON DUPLICATE KEY) whose UPDATE clause refuses to rewind a terminal state.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "The webhook and the button record the same charge",
        body: "A payment webhook and the user’s click both try to insert the charge. Each does SELECT by idempotency key, sees nothing, and INSERT. You now have two charges, or one insert fails unhandled and the client marks the payment as failed after the bank took the money.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "A unique key makes the second insert fail",
        body: "UNIQUE (idempotency_key) lets one insert win. The loser gets a unique-violation error. The application loads the existing row and, if the payload matches, returns success. The race is closed because the constraint is checked inside the insert, not in a select you ran earlier.",
      },
      {
        phase: "Still costly",
        title: "A violation aborts the statement, and status still needs a second write",
        body: "“Pending” arriving after “captured” must not rewind the charge. Handling that as “catch the error, then update” is two round trips, and a third worker can sit between them. The unique violation also aborts the surrounding transaction in Postgres unless you catch it inside a subtransaction, which is a poor place to encode business rules.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "One upsert, and the WHERE guards the terminal state",
        body: "Postgres INSERT … ON CONFLICT (idempotency_key) DO UPDATE updates the row only when you say so. A WHERE on the existing row can refuse to move a captured charge back to pending. MySQL does the same job with ON DUPLICATE KEY UPDATE. The atomicity comes from the unique index, not from the keyword. A partial unique index matches ON CONFLICT only if you repeat its predicate.",
        sql: `INSERT INTO charges (idempotency_key, amount, status)
VALUES ($1, $2, 'pending')
ON CONFLICT (idempotency_key) DO UPDATE
SET status = EXCLUDED.status
WHERE charges.status <> 'captured';`,
        tradeoff: "The upsert overwrites columns in place, so the history of attempts disappears unless you also append an event. The conflict target has to match a real unique index. Two writers updating different columns of the same row can still lose one of those columns if each DO UPDATE sets a full image of the row.",
      },
    ],
  },
  {
    id: "keyset-pagination",
    title: "The next page of a feed",
    because: "OFFSET 100000 makes the database walk and discard 100,000 rows before it returns 20, and a new row at the top shifts every later page.",
    expect: {
      sde1: "Use LIMIT/OFFSET for a short admin list and say what it costs: the skipped rows are still produced.",
      sde2: "Page with a keyset on an ordered unique pair, (created_at, id), backed by an index in that order.",
    },
    rungs: [
      {
        phase: "Problem",
        title: "Infinite scroll of orders, newest first",
        body: "Page 1 is fine. Page 5,000 times out. A new order inserted while the user scrolls shifts OFFSET, so a row appears twice or a row is skipped. The API promised stable “page 47,” and the table is a moving log.",
      },
      {
        phase: "Workable fix",
        bar: "sde1",
        title: "LIMIT and OFFSET for a list a person can click through",
        body: "LIMIT 20 OFFSET 40 is the right interface for a small admin table: numbered pages, a few hundred rows, low concurrency. You can explain the implementation. The database sorts, walks the first OFFSET + LIMIT rows, and returns the tail.",
        sql: `SELECT id, created_at, total
FROM orders
WHERE user_id = $1
ORDER BY created_at DESC, id DESC
LIMIT 20 OFFSET 40;`,
      },
      {
        phase: "Still costly",
        title: "The cost grows with the rows you do not return",
        body: "OFFSET 100000 still identifies those 100,000 rows. An index helps the order, and the engine still counts off the skipped entries. Concurrent inserts at the head of the order move the window. Deep offsets are how a feed endpoint falls over after launch, when “just paging” starts at page one and crawlers walk to the end.",
      },
      {
        phase: "Optimal",
        bar: "sde2",
        title: "Remember the last row and seek past it",
        body: "Keyset pagination: WHERE (created_at, id) < ($cursor_created_at, $cursor_id) with the same ORDER BY and LIMIT 20. The cursor is the last row the client displayed. An index on (user_id, created_at DESC, id DESC) turns the page into a range walk. The client asks for “after this row,” so an insert above the cursor does not shift the rest of the page.",
        sql: `SELECT id, created_at, total
FROM orders
WHERE user_id = $1
  AND (created_at, id) < ($2::timestamptz, $3::bigint)
ORDER BY created_at DESC, id DESC
LIMIT 20;`,
        tradeoff: "You give up “jump to page 47.” The sort must be a total order, so the cursor includes a unique column beside the timestamp. A row that changes its sort key (an UPDATE of created_at) moves relative to the cursor. OFFSET stays the better interface for small random-access admin pages.",
      },
    ],
  },
];
