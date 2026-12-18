import type { DesignPage } from "./types";

const draw =
  "Draw before you open the reference. Entities, the relationships as sentences, primary keys, the scandal as a constraint, and what delete means for each table. Then write the three lines: the invariant, the index for the main screen, and how a row ends.";

export const practicePagesB: DesignPage[] = [
  {
    n: 31,
    slug: "practice-urls",
    part: "practice",
    title: "Practice: a URL shortener",
    kicker: "The code is the key people type. It must not be a sequence they can walk.",
    level: "practice",
    sources: [],
    blocks: [
      {
        type: "p",
        text: "A user submits a long URL and receives a short code. Visiting the code redirects to the long URL. Codes must not collide. Users can list their own links. Optional: count how many times a code was opened, without making the redirect wait on a heavy write if you can explain the trade. No custom analytics dashboards.",
      },
      { type: "callout", tone: "say", title: "Draw first", text: draw },
      {
        type: "ul",
        items: [
          "Two links cannot share a code.",
          "Guessing the next code should not walk through someone’s private links. A sequence fails this.",
          "The owner can be absent if you allow anonymous links. Decide, and make the column match.",
          "The redirect lookup is by code, and it is the hot path.",
        ],
      },
      {
        type: "reveal",
        title: "Reference design",
        intro: "Open this after yours is on paper.",
        sql: `CREATE TABLE users (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL UNIQUE
);

CREATE TABLE links (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code text NOT NULL UNIQUE CHECK (char_length(code) BETWEEN 4 AND 32),
  target text NOT NULL CHECK (char_length(target) > 0),
  owner_id bigint REFERENCES users (id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE clicks (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  link_id bigint NOT NULL REFERENCES links (id),
  clicked_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX links_owner ON links (owner_id);
CREATE INDEX clicks_link ON clicks (link_id);`,
        text: "The public identifier is `code`, random, unique. The primary key can still be a bigint for joins from `clicks`. Do not redirect by the sequence: `/1`, `/2` enumerates the table. Generating the code in the application and inserting it, with a retry when the unique constraint fires, is the whole concurrency story.\n\nClicks are append-only. Counting them is `count(*)`. A `click_count` cache on `links` is reasonable once a popular code makes that count expensive, and it is a cache, updated in the same transaction or rebuilt. Hard-delete a link and decide that clicks go with it (`ON DELETE CASCADE`) or that the code should become inactive so old references 404 without you reusing the code immediately. Reusing a code is a product decision; if you allow it, the old clicks must not attribute to the new target, so you would not reuse.\n\nAnonymous owners are a null `owner_id`. An empty owner string would be worse.",
      },
    ],
  },
  {
    n: 32,
    slug: "practice-rides",
    part: "practice",
    title: "Practice: a ride request",
    kicker: "The trip is a status machine. The live location is not a row you insert every second into the primary.",
    level: "practice",
    sources: [],
    blocks: [
      {
        type: "p",
        text: "Riders request a trip from a pickup to a dropoff. A driver accepts at most one active trip. A rider has at most one active trip. You store the requested points and, when the trip ends, the final fare. Live position updates during the ride can be lossy and frequent. Design the primary data, and say where the live points go. Maps and payments providers are out of scope except for the fare you charge.",
      },
      { type: "callout", tone: "say", title: "Draw first", text: draw },
      {
        type: "ul",
        items: [
          "A trip has one rider. It has one driver once accepted, and none before.",
          "One active trip per driver, and one per rider.",
          "Fare is money, frozen at the end or at acceptance — pick one and stick to it.",
          "Cancelling keeps the row.",
        ],
      },
      {
        type: "reveal",
        title: "Reference design",
        intro: "Open this after yours is on paper.",
        sql: `CREATE TABLE riders (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  phone text NOT NULL UNIQUE
);

CREATE TABLE drivers (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  phone text NOT NULL UNIQUE
);

CREATE TABLE trips (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  rider_id bigint NOT NULL REFERENCES riders (id),
  driver_id bigint REFERENCES drivers (id),
  status text NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested', 'accepted', 'completed', 'cancelled')),
  pickup_lat double precision NOT NULL,
  pickup_lng double precision NOT NULL,
  dropoff_lat double precision NOT NULL,
  dropoff_lng double precision NOT NULL,
  fare_cents bigint CHECK (fare_cents IS NULL OR fare_cents >= 0),
  currency char(3) NOT NULL DEFAULT 'USD',
  requested_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT driver_when_accepted CHECK (
    status = 'requested' OR status = 'cancelled' OR driver_id IS NOT NULL
  )
);

CREATE UNIQUE INDEX trips_one_active_rider
  ON trips (rider_id)
  WHERE status IN ('requested', 'accepted');

CREATE UNIQUE INDEX trips_one_active_driver
  ON trips (driver_id)
  WHERE status = 'accepted';`,
        text: "Two partial unique indexes are the scandals: a rider is not in two active trips, and a driver who has accepted is not in two. Requested trips have no driver, so the driver index starts at `accepted`. The check says a non-cancelled, non-requested trip must name a driver. Fare is integer cents, null until you set it. Coordinates are doubles because they are measurements, not money. “Drivers near this pickup” is not a B-tree on latitude. Say that the matching search is a geospatial index or a separate service, and do not fake it with two range filters you have not thought through.\n\nLive GPS is a stream or a cache keyed by driver id, allowed to expire. The primary row stores the request and the outcome. Writing a Postgres row per second per driver will dominate the database and answer no relational question. Cancelled and completed stay. Hard-deleting them removes the only record of the fare.",
      },
    ],
  },
  {
    n: 33,
    slug: "practice-expenses",
    part: "practice",
    title: "Practice: expense reports",
    kicker: "A report is a header with a status. Each expense freezes an amount. Approval is not a delete.",
    level: "practice",
    sources: [],
    blocks: [
      {
        type: "p",
        text: "Employees file expense reports. A report contains many expenses: an amount, a currency, a date, a category, and a note. A manager approves or rejects the report. An employee lists their own reports. A manager lists reports waiting on them. Categories are a controlled list the finance team can extend. Receipt files can be a URL or a key; do not invent a file store.",
      },
      { type: "callout", tone: "say", title: "Draw first", text: draw },
      {
        type: "ul",
        items: [
          "The amount is money. The category is a lookup, not a free-typed string you hope is spelled the same way.",
          "Approval is a status on the report. Rejected reports stay.",
          "An expense belongs to one report. Deleting a draft report can remove its expenses. Deleting an approved one cannot.",
          "A report has one author and, once submitted, one manager.",
        ],
      },
      {
        type: "reveal",
        title: "Reference design",
        intro: "Open this after yours is on paper.",
        sql: `CREATE TABLE employees (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text NOT NULL,
  manager_id bigint REFERENCES employees (id)
);

CREATE TABLE categories (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  active boolean NOT NULL DEFAULT true
);

CREATE TABLE reports (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  author_id bigint NOT NULL REFERENCES employees (id),
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'submitted', 'approved', 'rejected')),
  submitted_at timestamptz
);

CREATE TABLE expenses (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  report_id bigint NOT NULL REFERENCES reports (id) ON DELETE CASCADE,
  category_id bigint NOT NULL REFERENCES categories (id),
  spent_on date NOT NULL,
  amount_cents bigint NOT NULL CHECK (amount_cents > 0),
  currency char(3) NOT NULL,
  note text NOT NULL DEFAULT '',
  receipt_key text
);

CREATE INDEX reports_author ON reports (author_id, id DESC);
CREATE INDEX reports_submitted
  ON reports (submitted_at)
  WHERE status = 'submitted';
CREATE INDEX expenses_report ON expenses (report_id);`,
        text: "Cascade from report to expenses is acceptable while drafts are hard-deleted: the lines have no life outside the report. The moment an approved report must be immutable, you stop cascading and you stop deleting; corrections become a new status or a reversing report. The reference picks cascade because the practice scope still deletes drafts. If your design used `ON DELETE RESTRICT` and a status only, that is also sound — say you never hard-delete a report.\n\nThe manager queue is the partial index on submitted reports. The author’s screen is `(author_id, id)`. Categories are rows so finance can add one without a migration, and `active` hides a category without breaking old expenses. A Y/N deleted flag on expenses would hide a line from a total and desync the report. Remove a draft line with DELETE.",
      },
    ],
  },
  {
    n: 34,
    slug: "practice-desk",
    part: "practice",
    title: "Practice: a help desk",
    kicker: "A ticket stays when it is resolved. Tags are a pair table. An assignee can leave.",
    level: "practice",
    sources: [],
    blocks: [
      {
        type: "p",
        text: "Customers open tickets. Agents reply. A ticket has a status, an optional assignee, and zero or more tags from a shared vocabulary. A customer sees their tickets, newest first. A queue screen lists unassigned open tickets. Agents are employees; if an agent leaves, their tickets remain and become unassigned. Comments are not deleted when a ticket is resolved.",
      },
      { type: "callout", tone: "say", title: "Draw first", text: draw },
      {
        type: "ul",
        items: [
          "Resolved is not deleted.",
          "A ticket’s assignee is optional.",
          "A tag is shared. The link between ticket and tag is not a comma-separated column.",
          "Comments point at the ticket and the author.",
        ],
      },
      {
        type: "reveal",
        title: "Reference design",
        intro: "Open this after yours is on paper.",
        sql: `CREATE TABLE customers (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text NOT NULL
);

CREATE TABLE agents (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text NOT NULL
);

CREATE TABLE tickets (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id bigint NOT NULL REFERENCES customers (id),
  assignee_id bigint REFERENCES agents (id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'pending', 'resolved')),
  subject text NOT NULL CHECK (char_length(subject) > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE comments (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ticket_id bigint NOT NULL REFERENCES tickets (id),
  author_agent_id bigint REFERENCES agents (id) ON DELETE SET NULL,
  author_customer_id bigint REFERENCES customers (id),
  body text NOT NULL CHECK (char_length(body) > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT one_author CHECK (
    (author_agent_id IS NOT NULL)::int + (author_customer_id IS NOT NULL)::int = 1
  )
);

CREATE TABLE tags (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE
);

CREATE TABLE ticket_tags (
  ticket_id bigint NOT NULL REFERENCES tickets (id) ON DELETE CASCADE,
  tag_id bigint NOT NULL REFERENCES tags (id),
  PRIMARY KEY (ticket_id, tag_id)
);

CREATE INDEX tickets_customer ON tickets (customer_id, created_at DESC);
CREATE INDEX tickets_unassigned_open
  ON tickets (created_at)
  WHERE status = 'open' AND assignee_id IS NULL;
CREATE INDEX comments_ticket ON comments (ticket_id, created_at);`,
        text: "`ON DELETE SET NULL` is the leaving-agent rule. The ticket is not part of the agent. Tag links are part of the ticket, so they cascade if you ever hard-delete a ticket filed in error. Resolved tickets are not that case.\n\nThe comment author is two nullable foreign keys and a check that exactly one is set. That is enforceable. A `author_type` plus `author_id` pair cannot have a foreign key. If you chose the polymorphic pair, notice what you gave up.\n\nThe queue index is partial: open and unassigned, ordered by time. It stays small. A boolean `is_deleted` on tickets would force every one of these indexes and queries to grow a predicate the product did not ask for.",
      },
    ],
  },
  {
    n: 35,
    slug: "practice-billing",
    part: "practice",
    title: "Practice: subscriptions",
    kicker: "A plan’s price will change. An invoice must not. A retried charge must not bill twice.",
    level: "practice",
    sources: [
      {
        label: "Idempotent requests — Stripe",
        href: "https://docs.stripe.com/api/idempotent_requests",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "Customers subscribe to a plan. A plan has a price. When the price changes, existing invoices keep the old amount. Each billing period produces an invoice of one or more lines. A charge attempt against an invoice can be retried by the client and must capture at most once. Cancelling a subscription stops future invoices and keeps the past ones. You are designing the tables, not a card network.",
      },
      { type: "callout", tone: "say", title: "Draw first", text: draw },
      {
        type: "ul",
        items: [
          "The invoice line stores the amount charged, not a pointer to “whatever the plan costs now.”",
          "The same idempotency key cannot create two successful charges.",
          "A subscription has a status. Cancelled still has its invoices.",
          "Money is minor units plus a currency.",
        ],
      },
      {
        type: "reveal",
        title: "Reference design",
        intro: "Open this after yours is on paper.",
        sql: `CREATE TABLE customers (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text NOT NULL
);

CREATE TABLE plans (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  price_cents bigint NOT NULL CHECK (price_cents >= 0),
  currency char(3) NOT NULL
);

CREATE TABLE subscriptions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id bigint NOT NULL REFERENCES customers (id),
  plan_id bigint NOT NULL REFERENCES plans (id),
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('trialing', 'active', 'past_due', 'cancelled')),
  current_period_end timestamptz NOT NULL
);

CREATE TABLE invoices (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  subscription_id bigint NOT NULL REFERENCES subscriptions (id),
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'paid', 'void')),
  CONSTRAINT invoice_period CHECK (period_end > period_start),
  UNIQUE (subscription_id, period_start)
);

CREATE TABLE invoice_lines (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  invoice_id bigint NOT NULL REFERENCES invoices (id),
  description text NOT NULL,
  amount_cents bigint NOT NULL,
  currency char(3) NOT NULL
);

CREATE TABLE charge_attempts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  invoice_id bigint NOT NULL REFERENCES invoices (id),
  idempotency_key text NOT NULL UNIQUE,
  amount_cents bigint NOT NULL CHECK (amount_cents > 0),
  status text NOT NULL CHECK (status IN ('pending', 'captured', 'failed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX subscriptions_customer ON subscriptions (customer_id);
CREATE INDEX invoices_subscription ON invoices (subscription_id, period_start DESC);`,
        text: "This is the order pattern plus time. `UNIQUE (subscription_id, period_start)` stops a job from creating two invoices for the same period when it retries. The line holds `amount_cents` copied from the plan at issue time. Changing `plans.price_cents` does not touch open history; if you need the next period to pick up a new price, the subscription reads the plan at invoice time and copies again.\n\n`charge_attempts.idempotency_key` is the retry scandal. Status on the subscription is not a delete. Voiding an invoice is a status, used when it was raised in error and must remain visible. Hard-delete is for a `pending` attempt you abandoned only if no external charge exists; once `captured`, the row stays forever.\n\nA design that stores only `subscriptions.price_cents` and overwrites it has no invoice history. A design that uses a random UUID as the idempotency key is fine — that key is not the primary key of the customer. The customer id can stay a bigint.",
      },
    ],
  },
];
