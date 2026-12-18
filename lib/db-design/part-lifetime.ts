import type { DesignPage } from "./types";

export const lifetimePages: DesignPage[] = [
  {
    n: 15,
    slug: "hard-delete",
    part: "lifetime",
    title: "Actually deleting",
    kicker: "The default is DELETE. The row is gone, the unique value is free, and every query is about rows that exist.",
    level: "core",
    sources: [
      {
        label: "PostgreSQL — foreign keys and ON DELETE",
        href: "https://www.postgresql.org/docs/current/ddl-constraints.html",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "A hard delete removes the row. Indexes shrink by that entry. A unique constraint no longer sees the value, so the email can be registered again. A query cannot accidentally return the row, because there is no row. You do not add `WHERE is_deleted = 'N'` to every read for the rest of the project. That simplicity is worth a lot. Reach for it unless you can name the feature that needs the row to remain.",
      },
      {
        type: "h",
        text: "Rows that should actually disappear",
      },
      {
        type: "ul",
        items: [
          "Sessions, password-reset tokens, email verification codes, magic links. When they expire or are used, they are garbage. Keeping them “just in case” keeps secrets in the table.",
          "Rows the law says you must erase. A flag that hides a person from the application still stores the person. Soft delete is not erasure.",
          "Drafts the user discarded, cache rows, idempotency keys past their window, join rows the user removed. A tag taken off a ticket does not need a tombstone unless you are writing an audit log.",
          "Data you created by mistake in a workflow that has no “undo” in the product. Undo is a feature. If the product has no undo, the delete can be real, and an audit event can remember that it happened.",
        ],
      },
      {
        type: "p",
        text: "The fear that drives soft delete onto every table is “what if we need it back.” That fear is sometimes right. It is not a default. Ask who restores the row, through which screen, and what must still be true when they do. If nobody has an answer, hard delete. If the answer is “support, within seven days, and the email must not have been reused,” you have a real soft-delete design, and it has a purge job at the end. The next page is that design. It is more work than a column.",
      },
      {
        type: "h",
        text: "What hard delete forces you to decide",
      },
      {
        type: "p",
        text: "Children. If you delete a member and a loan points at them, the foreign key either blocks you, cascades, or sets null. For a real member with real loans, the honest behavior is usually to block: you do not destroy a borrower who still has a book, and you do not destroy the loan history in order to reuse an email. Closing an account can be a status on the member, while past loans keep their foreign key. That is not soft delete of the loans. The loans were never “deleted.” The member is inactive. The words matter, and the history page separates them.",
      },
      {
        type: "p",
        text: "If you need to know that a row was deleted, and what it contained, write an audit row in the same transaction and then delete. The live table stays simple. The audit table is allowed to grow and to be queried by almost nobody. That split is often cleaner than a deleted flag on the live table, because the live queries do not change at all.",
      },
      {
        type: "callout",
        tone: "rule",
        title: "Gone means gone",
        text: "Tokens, secrets, drafts, and anything an erasure request covers: DELETE. If a later row must still point at this one, you are not deleting, you are closing. Say which.",
      },
    ],
  },
  {
    n: 16,
    slug: "soft-delete",
    part: "lifetime",
    title: "Hiding a row instead",
    kicker: "A Y or an N is the weakest way to mean deleted. It records neither when, and it does not stop the value being unique.",
    level: "core",
    sources: [
      {
        label: "PostgreSQL — partial indexes",
        href: "https://www.postgresql.org/docs/current/indexes-partial.html",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "A soft delete leaves the row in place and asks every reader to pretend it is absent. You do it when a real feature needs the dead row: the user can undo, an invoice must still display the product you discontinued, or a regulator wants the record retained for a named period and you are willing to purge it after. “We might want it someday” does not clear that bar. The row will sit in every index, every backup, and every query that forgets the predicate.",
      },
      {
        type: "h",
        text: "Why Y and N fail",
      },
      {
        type: "p",
        text: "A column `active char(1)` with `'Y'` and `'N'` looks like a decision. It is a boolean that also accepts `'y'`, `'X'`, and `' '`. It does not say when the row was hidden, so a retention job has nothing to compare against a clock. It does not say who hid it. And a plain unique constraint on email still contains the `'N'` row, so the person cannot sign up again. You have kept the row and blocked the only user-facing reason people usually keep it.",
      },
      {
        type: "p",
        text: "If the only question is “is it in the live set,” use `boolean`, not a letter. If you also need the time — and if you are soft-deleting you almost always do — use `deleted_at timestamptz`. Null means live. A timestamp means deleted at that moment. There is no third state hiding in a letter. Do not also add `is_deleted`. Two columns for one fact will disagree.",
      },
      {
        type: "sql",
        caption: "The unique email applies to live rows only. Deleted rows stay for undo and are not in that index.",
        code: `CREATE TABLE users (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL,
  name text NOT NULL,
  deleted_at timestamptz
);

CREATE UNIQUE INDEX users_email_live
  ON users (email)
  WHERE deleted_at IS NULL;`,
      },
      {
        type: "h",
        text: "The work that comes with the column",
      },
      {
        type: "p",
        text: "Every read that means “the users we have” must say `deleted_at IS NULL`. One forgotten query in an admin export is how a deleted account leaks. Put the predicate in one place: a view named `live_users`, or a single repository method. Do not rely on each caller remembering. The partial unique index is used by the planner only when the query implies the same predicate, so the view helps the plan as well as the privacy.",
      },
      {
        type: "p",
        text: "Restore is an update that sets `deleted_at` back to null. It can fail, and it should be allowed to fail: someone else may now own that email. The product needs a sentence for that case. Children need a policy that matches. If you soft-delete an order and hard-delete its lines, undo brings back an empty order. Soft-delete a graph together, or do not offer undo.",
      },
      {
        type: "p",
        text: "A foreign key still sees a soft-deleted parent. That is often why you did it: the order can keep pointing at the member. It also means `ON DELETE` will not save you, because you are not deleting. If a child should disappear from the product when the parent is hidden, the child’s queries need the same predicate, usually by joining to a live parent.",
      },
      {
        type: "p",
        text: "Purge. Soft delete without a scheduled hard delete is a table that only grows, and it is still personal data. The job deletes rows whose `deleted_at` is older than the retention you promised, after you have decided the undo window is over. An upsert against the partial index must repeat the predicate: `ON CONFLICT (email) WHERE deleted_at IS NULL`. Without the predicate, PostgreSQL will tell you no matching unique constraint exists.",
      },
      {
        type: "table",
        caption: "Three ways to keep history. Pick per table.",
        headers: ["Shape", "Live queries", "Uniqueness", "Use it when"],
        rows: [
          ["`deleted_at` on the row", "Must filter, ideally through one view", "Partial unique index", "Undo, and foreign keys that must keep resolving"],
          ["Move the row to an archive table", "Unchanged", "Ordinary unique constraints", "You want the live table clean and restore is rare"],
          ["Hard delete, plus an audit event", "Unchanged", "Ordinary unique constraints", "You need to know it happened, and the row itself should be gone"],
        ],
      },
      {
        type: "callout",
        tone: "trap",
        title: "A project-wide soft delete",
        text: "One mixin that adds is_deleted to every model feels consistent. It puts a flag on sessions, on ledger entries, and on tag links, where it is actively harmful. Decide per table. Write the decision down next to the table.",
      },
    ],
  },
  {
    n: 17,
    slug: "history",
    part: "lifetime",
    title: "Status, audit, and history",
    kicker: "Closed is not deleted. A status is a fact about a living row. History is a fact about what used to be true.",
    level: "advanced",
    sources: [
      {
        label: "Idempotent requests — Stripe",
        href: "https://docs.stripe.com/api/idempotent_requests",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "Most “should I delete this?” arguments are a status in disguise. An order is not deleted when it is cancelled. It is an order that will not be fulfilled, and finance still wants it. A membership is not deleted when it lapses. A ticket is not deleted when it is resolved. Those rows stay, with a `status` that has a fixed set of values, and the queries that mean “work still to do” filter on the status. No one is pretending the row is absent. Reports count it on purpose.",
      },
      {
        type: "p",
        text: "Keep status and deletion apart. A ticket can be `open` or `resolved` and also, rarely, soft-deleted because it was filed by mistake and support must undo that. If you overload status with `deleted`, every report has to remember that one of the statuses is a ghost. The check constraint lists the business states only.",
      },
      {
        type: "h",
        text: "What changed, as rows",
      },
      {
        type: "p",
        text: "An audit log is a table of events: who, when, which row, what happened, and enough of a snapshot to understand it later. It is written in the same transaction as the change. It is append-only. You do not update an audit row when the story changes; you insert another. This is how you hard-delete a session’s parent data and still answer “who removed this.” It is also how you avoid a `previous_email` column, then a `previous_email_2` column.",
      },
      {
        type: "p",
        text: "Some tables are the history. A ledger entry is never edited. A wrong charge is a new entry that reverses it. The balance, if you store one, is a cache you can rebuild by summing. An edit in place destroys the only evidence of the previous amount. The same shape fits prices over time if you truly need every past price: a row with `valid_from` and `valid_to`, not an update of `products.price` that forgets yesterday. For a shop that only cares what the item costs now, plus the frozen copy on each order line, a single price column is enough. Do not build a temporal table because it sounds thorough.",
      },
      {
        type: "sql",
        caption: "Double-entry ledger: each journal entry balances debits and credits across two or more ledger lines. Reversals append a new journal entry rather than mutating history.",
        code: `CREATE TABLE journal_entries (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  idempotency_key text NOT NULL UNIQUE,
  description text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ledger_lines (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  journal_entry_id bigint NOT NULL REFERENCES journal_entries (id),
  account_id bigint NOT NULL REFERENCES accounts (id),
  side text NOT NULL CHECK (side IN ('debit', 'credit')),
  amount_cents bigint NOT NULL CHECK (amount_cents > 0),
  currency char(3) NOT NULL
);

CREATE INDEX ledger_lines_account ON ledger_lines (account_id, id);`,
      },
      {
        type: "p",
        text: "The unique `idempotency_key` is part of this design. A client retries a payment because the network blinked. Without the unique key, you insert a second movement and the account is wrong in a way that looks like a successful request. With it, `INSERT ... ON CONFLICT (idempotency_key) DO NOTHING` returns zero rows so you load and return the original journal entry, and the movement happens once. Keys have a retention window. They are not forever, and they are not a soft delete of the payment.",
      },
      {
        type: "callout",
        tone: "say",
        title: "The distinction, said plainly",
        text: "“Cancelled is a status. The order stays. Deleted would mean the order was filed in error and we may undo it, so that would be deleted_at, with a partial unique index if an order number has to be reusable. The money movement is neither: it is append-only, and a mistake is a reversing entry.”",
      },
    ],
  },
];
