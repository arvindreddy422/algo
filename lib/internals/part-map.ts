import type { BookPage } from "./types";

const pg = "https://www.postgresql.org/docs/current";

export const mapPages: BookPage[] = [
  {
    n: 1,
    slug: "how-to-read",
    part: "map",
    title: "What you actually have to know",
    kicker: "The long books agree on a short list. Everything else is for people who build a database.",
    level: "foundation",
    sources: [
      { label: "Architecture of a Database System (Hellerstein, Stonebraker, Hamilton)", href: "https://dsf.berkeley.edu/papers/fntdb07-architecture.pdf" },
      { label: "CMU 15-445, Fall 2024 schedule", href: "https://15445.courses.cs.cmu.edu/fall2024/schedule.html" },
      { label: "Database Internals — Alex Petrov", href: "https://www.databass.dev/" },
      { label: "Designing Data-Intensive Applications", href: "https://dataintensive.net/" },
      { label: "Use The Index, Luke", href: "https://use-the-index-luke.com/" },
    ],
    blocks: [
      {
        type: "p",
        text: "A backend interview does not ask you to implement a B-tree. It asks you to explain the path from a SQL statement to a durable, isolated result, and to change that path when the table is large. Five sources keep showing the same spine.",
      },
      {
        type: "ul",
        items: [
          "Hellerstein, Stonebraker, and Hamilton split a DBMS into a client manager, a process manager, a query processor, a transactional storage manager, and shared utilities. That is the map of this book.",
          "CMU 15-445 (Andy Pavlo, and the same syllabus afterward) walks storage, buffer pool, indexes, joins, the planner, concurrency control, logging, recovery, then one step into distributed databases. The programming projects build a toy DBMS. You need the ideas, not the C++.",
          "Alex Petrov’s Database Internals is the storage-engine book: slotted pages, B-trees, the buffer pool, write-ahead logging, and LSM-trees. Skip Bw-trees, FD-trees, fractional cascading, and open-channel SSDs unless you are joining a database team.",
          "Martin Kleppmann’s Designing Data-Intensive Applications is the distributed half: replication, partitioning, and the real isolation anomalies. The batch and stream chapters matter for data jobs, not for a typical service interview.",
          "Markus Winand’s Use The Index, Luke is the developer book on B-tree indexes: column order, and how to read a plan. PostgreSQL’s own docs then add the pieces those books leave out: EXPLAIN, row locks, SKIP LOCKED, VACUUM, HOT, and connection pools.",
        ],
      },
      {
        type: "callout",
        tone: "rule",
        title: "The spine",
        text: "Pages and a buffer pool. A B+ tree index. A plan you can read. A snapshot and a row lock. A write-ahead log. Vacuum. A small number of active connections. One page here is one of those ideas.",
      },
      {
        type: "p",
        text: "Gray and Reuter’s Transaction Processing is the classic reference for ACID, anomalies, and locking. Know the vocabulary. You do not need the thousand pages. The same cut applies inside Petrov: page layout, B-tree shape, WAL, and LSM amplification are in scope. Copy-on-write B-tree variants are a name you can recognize and then leave.",
      },
      {
        type: "p",
        text: "This book uses PostgreSQL as the concrete engine, because that is what most service interviews mean by “the database.” Where InnoDB or an LSM engine behaves differently, the page says so. Figures on later pages are drawn for this book. The diagrams in those textbooks are not free to copy, and a photo of a server does not teach a page layout.",
      },
      {
        type: "callout",
        tone: "say",
        title: "How to use the pages",
        text: "Read in order the first time. Each URL is one page. Arrow keys turn the page when you are not in a code block. The interview part at the end is the spoken answer, with the SQL next to it.",
      },
    ],
  },
  {
    n: 2,
    slug: "acid",
    part: "map",
    title: "ACID on one transfer",
    kicker: "Four words, one story you can finish out loud.",
    level: "foundation",
    sources: [
      { label: "PostgreSQL transactional DDL and transactions", href: `${pg}/tutorial-transactions.html` },
      { label: "Kleppmann, Designing Data-Intensive Applications, chapter 7", href: "https://dataintensive.net/" },
    ],
    blocks: [
      {
        type: "p",
        text: "Move 100 from account 7 to account 9. The interview wants the four guarantees in that story, and the mechanism that provides each one in PostgreSQL.",
      },
      {
        type: "table",
        caption: "Say the mechanism with the word. The word alone is not an answer.",
        headers: ["Word", "On this transfer", "PostgreSQL mechanism"],
        rows: [
          ["Atomicity", "Both balances change, or neither does.", "One transaction. COMMIT writes a commit record. ROLLBACK, or a crash before that record, leaves the transfer absent."],
          ["Consistency", "Money is not created. The check constraint and the application rule still hold.", "Constraints are checked before commit. The database does not know your business rule unless you wrote it as a constraint, a lock, or a single statement."],
          ["Isolation", "A reader never sees 100 gone from account 7 and not yet present in account 9.", "MVCC snapshots. Row locks when two writers must not both decide from the same balance."],
          ["Durability", "After COMMIT returns, a crash still shows the new balances.", "The commit record is flushed to the write-ahead log before COMMIT returns."],
        ],
      },
      {
        type: "sql",
        caption: "One statement can be the whole transfer. It takes row locks, and it commits or rolls back as a unit.",
        code: `BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 7 AND balance >= 100;
UPDATE accounts SET balance = balance + 100 WHERE id = 9;
COMMIT;`,
      },
      {
        type: "callout",
        tone: "trap",
        title: "Two round trips from the application",
        text: "Read both balances, subtract in the service, write both balances back. Another transaction can do the same read before either write. Atomic UPDATE statements, or SELECT … FOR UPDATE around the read, close that hole. The next concurrency pages show both.",
      },
      {
        type: "callout",
        tone: "say",
        title: "SDE-1 sentence",
        text: "Atomicity is one commit record for the whole transfer. Durability is that record reaching disk. Isolation is other sessions seeing only the old pair or the new pair. Consistency is the constraints I declared, plus the balance check I put in the statement.",
      },
    ],
  },
];
