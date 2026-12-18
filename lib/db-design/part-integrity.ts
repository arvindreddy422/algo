import type { DesignPage } from "./types";

export const integrityPages: DesignPage[] = [
  {
    n: 10,
    slug: "foreign-keys",
    part: "integrity",
    title: "Foreign keys",
    kicker: "A foreign key is the database checking that the row you point at exists. Application code will forget to check.",
    level: "core",
    sources: [
      {
        label: "PostgreSQL — constraints",
        href: "https://www.postgresql.org/docs/current/ddl-constraints.html",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "A column named `member_id` is a wish. A foreign key is the wish made enforceable: every loan’s `member_id` is the id of a row in `members`, or the insert and the update fail. Without it, a bug, a partial delete, or a script that “just cleans up members” leaves loans pointing at nobody. The join still runs. It quietly returns fewer rows, and a report undercounts. You will blame the query.",
      },
      {
        type: "p",
        text: "Use foreign keys inside a database you control. The cost is real and usually small: the database looks up the parent on write. The cost of not having them is orphan rows you discover during a migration. Skip them across service boundaries, where the other database is not in your transaction. There you store the id and you accept that the other side might delete. That is a distributed-systems problem, not a reason to skip foreign keys between `loans` and `members`.",
      },
      {
        type: "h",
        text: "What happens when the parent goes away",
      },
      {
        type: "p",
        text: "You choose this per relationship. The default, `NO ACTION` or `RESTRICT`, refuses to delete a member who still has a loan. That is the right default for almost every fact you must keep. `ON DELETE CASCADE` deletes the children in the same operation. It is right when the child has no meaning alone: tags on a ticket, sessions of a user you are truly destroying. It is a production incident when someone cascades from `users` to `orders` and a support tool deletes an account. `ON DELETE SET NULL` keeps the child and clears the pointer. A ticket survives the departure of its assignee. The column must be nullable, and the sentence must be true: a ticket is allowed to be unassigned.",
      },
      {
        type: "sql",
        caption: "Three relationships, three answers. The answer is about the child’s life, not about a project-wide style.",
        code: `CREATE TABLE loans (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  copy_id bigint NOT NULL REFERENCES copies (id),
  member_id bigint NOT NULL REFERENCES members (id)
);

CREATE TABLE ticket_tags (
  ticket_id bigint NOT NULL REFERENCES tickets (id) ON DELETE CASCADE,
  tag_id bigint NOT NULL REFERENCES tags (id),
  PRIMARY KEY (ticket_id, tag_id)
);

CREATE TABLE tickets (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  assignee_id bigint REFERENCES agents (id) ON DELETE SET NULL
);`,
      },
      {
        type: "h",
        text: "PostgreSQL does not index the foreign key for you",
      },
      {
        type: "p",
        text: "InnoDB in MySQL creates an index on a foreign-key column. PostgreSQL does not. The parent-side check can use the parent’s primary key. The child side is your problem: “all loans for this member” and “delete this member and see if any loan remains” both want an index on `loans.member_id`. Without it, deleting a member can sequential-scan `loans`. Add the index. If you also declare the foreign key, you have both the integrity and the lookup. Teams who “don’t use foreign keys for speed” often also forget the index, and they lose both.",
      },
      {
        type: "callout",
        tone: "rule",
        title: "Cascade is a claim that the child is part of the parent",
        text: "If you would not want the child deleted by a person who only meant to remove the parent, do not cascade. Order lines are not part of a product. Tag links are part of a ticket.",
      },
    ],
  },
  {
    n: 11,
    slug: "checks-and-uniqueness",
    part: "integrity",
    title: "Uniqueness, checks, and lookups",
    kicker: "NOT NULL, UNIQUE, and CHECK are the design. A comment in the application that says “should be unique” is a hope.",
    level: "core",
    sources: [
      {
        label: "PostgreSQL — constraints",
        href: "https://www.postgresql.org/docs/current/ddl-constraints.html",
      },
      {
        label: "PostgreSQL — enums",
        href: "https://www.postgresql.org/docs/current/datatype-enum.html",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "Every column is a claim. `email text NOT NULL` claims a member always has an email. `UNIQUE` claims no two rows share one. `CHECK (due_on >= borrowed_on)` claims time does not run backwards. If the claim is true, put it in the database. Application checks are still worth having, because they produce a cleaner error. They are not a substitute. There will be a script, a second service, and a console session.",
      },
      {
        type: "h",
        text: "Nulls and uniqueness",
      },
      {
        type: "p",
        text: "In PostgreSQL, a unique constraint treats nulls as distinct. Two rows with a null barcode both pass a unique constraint on barcode. That is what you want for “optional, but unique when present.” It is not what you want if you were using null as a placeholder for “unknown” and expecting the second unknown to fail. If the value is required, the column is `NOT NULL` and unique. If you need exactly one null and no more, you need a partial unique index, which shows up again on the soft-delete page, because that is the same tool.",
      },
      {
        type: "h",
        text: "Text, not a costume",
      },
      {
        type: "p",
        text: "Prefer `text`. Add `CHECK (char_length(name) BETWEEN 1 AND 200)` when there is a real limit. `varchar(255)` is a limit copied from an old MySQL index rule, and it rejects a legitimate value while protecting you from nothing. Use `char(2)` and `char(3)` for codes whose length is defined by a standard. Do not store a boolean as `'Y'` and `'N'`. A boolean is a boolean. A status that can be draft, open, or closed is not a boolean either, and it is not a char of one letter. Letters multiply. Someone inserts `'y'`, `'yes'`, and `'1'`.",
      },
      {
        type: "h",
        text: "A fixed set of values",
      },
      {
        type: "p",
        text: "When the set is truly fixed and small — the suit of a card, the side of a ledger entry — a `CHECK (side IN ('debit', 'credit'))` or a PostgreSQL enum is enough. Enums are awkward to change: removing a value is painful, and adding one is a migration. When the business will add values without a deploy — ticket categories, plan names, countries — those are rows in a lookup table, with a foreign key. You can retire a category by marking it inactive without rewriting history that points at it.",
      },
      {
        type: "sql",
        caption: "A closed set stays a check. An open set becomes a table.",
        code: `CREATE TABLE ledger_entries (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  side text NOT NULL CHECK (side IN ('debit', 'credit')),
  amount_cents bigint NOT NULL CHECK (amount_cents > 0)
);

CREATE TABLE categories (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  active boolean NOT NULL DEFAULT true
);`,
      },
      {
        type: "p",
        text: "A check constraint sees only its own row. “No two loans of this copy overlap” is not a check. It is a unique index, or an exclusion constraint when the conflict is a range rather than a value. The clinic practice page builds one. If you find yourself enforcing a cross-row rule only in the application, name it, and ask whether an index could enforce it. Many of them can.",
      },
      {
        type: "callout",
        tone: "trap",
        title: "The empty string",
        text: "Empty string is a value. It passes NOT NULL. Two empty emails then either collide on the unique constraint or, if you forgot it, become a pile of nameless members. If the field is optional, store null. If it is required, check that the length is at least one.",
      },
    ],
  },
  {
    n: 12,
    slug: "money-and-time",
    part: "integrity",
    title: "Money and time",
    kicker: "Floats lose cents. Timestamps without a zone lose the hour. Both bugs survive testing.",
    level: "core",
    sources: [
      {
        label: "PostgreSQL — date and time types",
        href: "https://www.postgresql.org/docs/current/datatype-datetime.html",
      },
      {
        label: "PostgreSQL — numeric types",
        href: "https://www.postgresql.org/docs/current/datatype-numeric.html",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "Money is an integer of minor units plus a currency, unless you have a reason you can say out loud. `1999` cents in `USD` is nineteen dollars and ninety-nine cents. `numeric(12, 2)` is the other honest choice: exact decimal, with a scale you chose. `float` and `double precision` are binary fractions. They cannot represent 0.10 exactly. Sums drift. You will not see it in a unit test that uses 1 and 2. Store the currency on the row that holds the amount. A single-currency product can keep the currency in application code only while that sentence remains true. The day you add a second currency, amounts without one are unreadable.",
      },
      {
        type: "p",
        text: "Do not let a price be “whatever the product costs right now” if the row is a sale. Copy `unit_price_cents` onto the line. The product’s price is allowed to change. The sale is not. Tax works the same way: store the rate you applied, or store the tax amount you computed. Recomputing last year’s invoices with this year’s rate is how finance loses a week.",
      },
      {
        type: "h",
        text: "Time",
      },
      {
        type: "p",
        text: "An instant — when the row was created, when the payment captured — is `timestamptz`. PostgreSQL stores it as an absolute moment and converts on display. `timestamp` without time zone stores a clock reading with no place, and daylight-saving transitions will double an hour or skip one. A civil date with no time — a birthday, a due day at a library that does not care about hours — is `date`. Do not store that as a string. Name the column for what it is: `created_at`, `borrowed_on`, `starts_at`. A column called `date` or `timestamp` makes every query a guess.",
      },
      {
        type: "p",
        text: "Ranges are a pair of instants or a range type. A clinic appointment has a start and an end, and the end is after the start, as a check. Two appointments of one clinician conflict when the ranges overlap, which a check cannot see. That wants an exclusion constraint. Store both ends. Storing a start and a duration forces every reader to do arithmetic, and indexes on the end become awkward.",
      },
      {
        type: "sql",
        caption: "Minor units, a currency, an instant, and a frozen price.",
        code: `CREATE TABLE order_lines (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id bigint NOT NULL REFERENCES orders (id),
  product_id bigint NOT NULL REFERENCES products (id),
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price_cents bigint NOT NULL CHECK (unit_price_cents >= 0),
  currency char(3) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "The two questions",
        text: "Is this an amount someone will add up? Then it is an integer of minor units or a numeric, never a float, and the currency is on the row. Is this an instant someone will sort across regions? Then it is timestamptz. A date on a calendar can stay a date.",
      },
    ],
  },
];
