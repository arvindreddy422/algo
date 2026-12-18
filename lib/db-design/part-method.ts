import type { DesignPage } from "./types";

const albe = "https://www.cybertec-postgresql.com/en/uuid-serial-or-identity-columns-for-postgresql-auto-generated-primary-keys/";
const luke = "https://use-the-index-luke.com/sql/table-of-contents";

export const methodPages: DesignPage[] = [
  {
    n: 1,
    slug: "what-a-schema-is",
    part: "method",
    title: "What you are designing",
    kicker: "A schema is a set of facts the database will refuse to contradict. The tables are how you write those facts down.",
    level: "foundation",
    sources: [{ label: "Use The Index Luke — contents", href: luke }],
    blocks: [
      {
        type: "p",
        text: "People open a design by drawing boxes. The boxes are late. A database design is a decision about which statements are allowed to be true at the same time. “This copy of the book is on loan to one member” is a fact. “The same copy is on loan to two members” is a fact you have decided is impossible. The table, the key, and the constraint are how you make that impossibility mechanical, so a tired deploy on a Friday cannot invent it.",
      },
      {
        type: "p",
        text: "That is a different job from writing a query, and a different job from knowing how a B-tree page sits on disk. You can be fluent in SQL and still design a schema that cannot represent the business, or one that represents it twice and then disagrees with itself. This book is about the first skill: taking a system, from a library desk up to a ledger, and arriving at tables you can defend.",
      },
      {
        type: "h",
        text: "Three things a design has to survive",
      },
      {
        type: "p",
        text: "A correct design is still a bad design if the only person who can use it is you, on the day you drew it. Hold every schema up to three questions.",
      },
      {
        type: "ul",
        items: [
          "Can it say the thing the business means, and can it refuse the thing the business forbids? A grade belongs to an enrollment, not to a student in the abstract. A payment that is retried must not become two payments.",
          "Can the queries you actually run find their rows without reading the world? An index is part of the design, not a decoration you add when production hurts.",
          "What happens to a row when its life ends? Some rows are destroyed. Some are hidden. Some must remain forever because a later row points at them. Mixing those up is how “deleted” users come back in a join.",
        ],
      },
      {
        type: "h",
        text: "Simple and complex are the same muscles",
      },
      {
        type: "p",
        text: "A notes app and a payments ledger look nothing alike, and they are built with the same moves. You name the nouns that are real. You decide which noun owns which fact. You pick a way to point at a row that will not have to change. You write down the queries before you invent indexes for columns nobody filters on. You decide, per table, whether delete means gone. A large system is a small system that kept its facts straight and then split the storage when one machine was no longer honest about the load. The teams who publish their stories — a shop platform hitting the limit of one MySQL primary, a chat system storing messages by channel and time — did not start by picking a fashionable database. They started with an access pattern and an invariant.",
      },
      {
        type: "callout",
        tone: "rule",
        title: "The habit this book is for",
        text: "Design on paper first. Then open the reference and mark what differs: a missing table, a key that can change, a delete you did not specify, an index that does not match a query. The repetition is the point. After enough systems, the next one starts in the same order without a prompt.",
      },
      {
        type: "p",
        text: "The examples are PostgreSQL, because that is the engine this site already teaches and because its constraints are strict enough to make the lesson visible. The decisions transfer. Where MySQL or a wide-column store behaves differently, the page says so. Where a company has published what they run, the page cites that and does not invent an engine they never named.",
      },
    ],
  },
  {
    n: 2,
    slug: "before-the-tables",
    part: "method",
    title: "Before you draw a table",
    kicker: "Ten minutes of questions saves a schema you would otherwise migrate off in a month.",
    level: "foundation",
    sources: [{ label: "Identity columns, sequences, and UUIDs — Cybertec", href: albe }],
    blocks: [
      {
        type: "p",
        text: "A requirement arrives as a paragraph. “Members borrow books.” That sentence hides six designs. It does not say whether a member borrows a title or a physical copy. It does not say whether two members can reserve the same copy. It does not say whether a returned book keeps its history. If you create `borrows(member_name, book_title)` you have already answered all six, badly, and you will not notice until the second feature.",
      },
      {
        type: "h",
        text: "Write the scandal first",
      },
      {
        type: "p",
        text: "Ask what would be a scandal if the database allowed it. For a library: one copy lent to two people. For a clinic: two patients in the same chair at the same time. For a ledger: money that leaves an account and arrives nowhere. That sentence becomes a constraint later. If you cannot say it, you are not ready for columns.",
      },
      {
        type: "h",
        text: "Then write the nouns, and throw half of them out",
      },
      {
        type: "p",
        text: "Underline the nouns in the requirement. A noun earns a table when it has its own life: you can create it, look it up, and refer to it from somewhere else. “Fine” might be a column on a loan if it is just an amount. “Fine” is a table when it has a status, a payment, and a reason. “Date” is almost never a table. Attributes hang off the noun they describe. If an attribute describes a relationship — the date a particular member borrowed a particular copy — it hangs off the relationship, which is itself a table once the relationship has facts of its own.",
      },
      {
        type: "h",
        text: "Write the queries you must be able to answer",
      },
      {
        type: "p",
        text: "Three to seven sentences, in the shape the product will actually ask. “The books this member still has.” “Whether this copy is out.” “Loans that are late as of this morning.” Each sentence is a future `WHERE` and a future index. A column nobody’s query touches does not get an index. A query you forgot to write will be the one that sequential-scans in production.",
      },
      {
        type: "table",
        caption: "Ask these before CREATE TABLE. Leave a box blank and you are guessing.",
        headers: ["Question", "What a vague answer costs"],
        rows: [
          ["Who are the actors?", "You model the screen instead of the business, and the second actor has nowhere to live."],
          ["What fact must never be true?", "You discover it as a bug, then patch it in application code that the next writer forgets."],
          ["Is this noun a thing, or a fact about a thing?", "Titles and copies collapse into one row, and you cannot lend one copy of a popular book."],
          ["One, or many? Optional, or required?", "A nullable foreign key you meant to be mandatory, or a single column where a child table belonged."],
          ["Does this value change, and do old facts keep the old value?", "An invoice follows a product price change and rewrites history."],
          ["When this goes away, is it destroyed, hidden, or kept?", "A Y/N flag on every table, including the ones that should have been deleted."],
          ["What are the seven queries?", "Indexes chosen by instinct, and a join you cannot support because the key is not there."],
          ["One database, or will ids be minted in many places?", "A sequence you cannot use once you have a second writer, or a random UUID you did not need."],
        ],
      },
      {
        type: "callout",
        tone: "say",
        title: "In a room, say this out loud",
        text: "“I am not drawing tables yet. The scandal is a copy on loan twice. The nouns that have their own life are member, title, and copy. A loan is a relationship with a start and an end. The queries are open loans for a member, and whether a copy is out.” Then draw. Interviewers are grading the order as much as the boxes.",
      },
    ],
  },
  {
    n: 3,
    slug: "one-library",
    part: "method",
    title: "One library, drawn slowly",
    kicker: "The same requirement, three times. Each pass is a design you might have shipped. Only the third one can lend a book.",
    level: "foundation",
    sources: [],
    blocks: [
      {
        type: "p",
        text: "The requirement is small on purpose. A library has members. It owns books. A member can borrow a book and bring it back. Fines, reservations, and branches can wait. Watch how little text it takes to force a real model, and how easy it is to stop one step too early.",
      },
      {
        type: "h",
        text: "Pass one: a spreadsheet with a primary key",
      },
      {
        type: "sql",
        caption: "This accepts the sentence “members borrow books.” It cannot survive the second copy of the same title.",
        code: `CREATE TABLE loans (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  member_name text NOT NULL,
  member_email text NOT NULL,
  book_title text NOT NULL,
  borrowed_on date NOT NULL
);`,
      },
      {
        type: "p",
        text: "Ada borrows two copies of the same title and you cannot tell them apart. She changes her email and every past loan still shows the old one, or you update every loan and rewrite history. You cannot store a book nobody has borrowed. You cannot mark a loan returned without destroying the row or adding a column you did not plan. There is no scandal constraint: nothing stops two rows from claiming the same physical book, because there is no physical book.",
      },
      {
        type: "h",
        text: "Pass two: real entities, still the wrong noun",
      },
      {
        type: "p",
        text: "Members and books become tables. A loan points at both. This feels like a design. It still treats “book” as the thing on the shelf. The library owns three copies of one title. Lending is about a copy. A title is what the catalogue describes. Collapse them and the third copy has nowhere to exist except as a duplicate title row, with the author typed out again, ready to drift.",
      },
      {
        type: "h",
        text: "Pass three: the noun that was hiding",
      },
      {
        type: "sql",
        caption: "A title is the work. A copy is the object you can hold. A loan is of one copy, and only one loan of that copy is open.",
        code: `CREATE TABLE members (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text NOT NULL
);

CREATE TABLE titles (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL,
  author text NOT NULL
);

CREATE TABLE copies (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title_id bigint NOT NULL REFERENCES titles (id),
  barcode text NOT NULL UNIQUE
);

CREATE TABLE loans (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  copy_id bigint NOT NULL REFERENCES copies (id),
  member_id bigint NOT NULL REFERENCES members (id),
  borrowed_on date NOT NULL,
  due_on date NOT NULL,
  returned_on date,
  CONSTRAINT loan_dates CHECK (due_on >= borrowed_on)
);

CREATE UNIQUE INDEX loans_one_open_per_copy
  ON loans (copy_id)
  WHERE returned_on IS NULL;`,
      },
      {
        type: "p",
        text: "Read the unique index as an English sentence: among loans that have not been returned, a copy appears at most once. Past loans stay, because “what has Ada borrowed” is a real query and the rows are not garbage. The email is unique because two members cannot share it. The barcode is unique because it is printed on one object. Neither email nor barcode is the primary key. Both can be corrected when a clerk mistypes them, and nothing else points at the mistype — other tables point at `id`.",
      },
      {
        type: "callout",
        tone: "trap",
        title: "The pass you will be tempted to ship",
        text: "Pass two. It has foreign keys, it looks professional, and it is wrong in a way a demo cannot show. The missing noun is usually physical: a copy, a seat, a room, a vehicle, a specific invoice, not “the idea of a book” or “billing” as a blob.",
      },
      {
        type: "p",
        text: "The queries fall out of the tables. Open loans for a member: `loans` where `member_id` matches and `returned_on` is null. Is this barcode out: find the copy, then look for an open loan. You would index `loans(member_id)` for the first query. The partial unique index already serves the second. That is the whole method. The rest of the book is the same method on decisions people get wrong under pressure: which id, which index, whether the row is destroyed or marked, and when a second database is actually the design.",
      },
    ],
  },
];
