import type { DesignPage } from "./types";

export const modelPages: DesignPage[] = [
  {
    n: 4,
    slug: "relationships",
    part: "model",
    title: "Relationships and how many",
    kicker: "Cardinality is the design. The column is just where you wrote it.",
    level: "foundation",
    sources: [],
    blocks: [
      {
        type: "p",
        text: "Once the nouns are real, every pair of them has a relationship, including “none.” You have to say how many of one can attach to the other, and whether the attachment is required. Those two answers decide whether you add a column, a child table, or nothing.",
      },
      {
        type: "h",
        text: "One to many is a foreign key on the many side",
      },
      {
        type: "p",
        text: "A title has many copies. Each copy has one title. The `title_id` column lives on `copies`, because that is the side that would otherwise repeat. Putting a `copy_id` on `titles` can name only one copy, and the second copy forces you to add `copy_id_2`. Numbered columns are a list pretending to be a row. The moment you do not know how many there will be, it is a child table.",
      },
      {
        type: "h",
        text: "Many to many is its own table",
      },
      {
        type: "p",
        text: "A student takes many courses. A course has many students. Neither side can hold a single foreign key. The relationship becomes a table whose job is to pair them. If the pair is nothing but the pair — a tag on a ticket, a role on a user — the primary key is the pair of foreign keys. If the pair has its own life, it gets its own id and the pair is only unique. An enrollment has a grade, a status, and a date. It is an entity. A tag assignment usually is not.",
      },
      {
        type: "sql",
        caption: "The pair is the key when nothing else points at the link. Add a surrogate id when a payment, a comment, or a grade needs a stable handle.",
        code: `CREATE TABLE ticket_tags (
  ticket_id bigint NOT NULL REFERENCES tickets (id) ON DELETE CASCADE,
  tag_id bigint NOT NULL REFERENCES tags (id),
  PRIMARY KEY (ticket_id, tag_id)
);

CREATE TABLE enrollments (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  student_id bigint NOT NULL REFERENCES students (id),
  section_id bigint NOT NULL REFERENCES sections (id),
  grade numeric(4, 1),
  UNIQUE (student_id, section_id)
);`,
      },
      {
        type: "h",
        text: "One to one is rare, and it is usually a maybe",
      },
      {
        type: "p",
        text: "A true one-to-one, required on both sides, is often one table you split for a bad reason. The useful case is optional: a member may have a library card with its own issue date and barcode, and most of the time you do not want that payload on every member query. Then the card table holds `member_id` as both a foreign key and a unique key, so a member cannot have two cards. If you later allow two cards, you drop the unique and the model has honestly become one-to-many. Do not start with one-to-one “for cleanliness.”",
      },
      {
        type: "h",
        text: "Optional or required is a constraint, not a feeling",
      },
      {
        type: "p",
        text: "“A copy must have a title” is `title_id bigint NOT NULL`. “A ticket may have no assignee yet” is `assignee_id bigint` left nullable. People encode “maybe” as a zero, a blank string, or a magic id. All three of those are values, so they pass `NOT NULL` and then break joins and counts. Null means the relationship is absent. If the business forbids absence, the column is not null. If several columns are absent or present together — a shipping address — that is a check constraint, or it is a child row that either exists or does not.",
      },
      {
        type: "callout",
        tone: "rule",
        title: "Say the relationship in one sentence before you pick a column",
        text: "“Each copy has exactly one title. Each title has zero or more copies.” If you cannot say exactly or at most or at least, you do not yet know whether the foreign key is nullable, unique, or in a child table.",
      },
      {
        type: "table",
        caption: "Where the foreign key goes.",
        headers: ["You said", "You build"],
        rows: [
          ["Each child has one parent. A parent has many children.", "Foreign key on the child. Not null if the child cannot exist alone."],
          ["Each of A can link to many of B and the reverse.", "A table of pairs. Composite primary key, unless the pair has its own facts."],
          ["Each A has at most one B.", "Foreign key on B with a unique constraint, or the columns of B live on A."],
          ["The link is ordered or dated or has a status.", "The link is an entity. Give it an id and put the facts there."],
          ["You need phone_1 and phone_2.", "A phones table. The number of columns was a guess."],
        ],
      },
    ],
  },
  {
    n: 5,
    slug: "normalization",
    part: "model",
    title: "Normalization, through the failures",
    kicker: "Normal forms are names for bugs you have already seen. Learn the bugs. The names will stick.",
    level: "core",
    sources: [
      {
        label: "PostgreSQL tutorial — foreign keys and constraints",
        href: "https://www.postgresql.org/docs/current/ddl-constraints.html",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "A table is in trouble when one fact is stored in more than one place, or when a fact cannot be stored at all unless some other fact happens to exist. Normalization is the repair. It is not a moral rule about having more tables. It is how you stop an update in one row from leaving a lie in another.",
      },
      {
        type: "h",
        text: "The row that is really a spreadsheet",
      },
      {
        type: "sql",
        caption: "One grade roster. Every classic anomaly is in it.",
        code: `CREATE TABLE roster (
  student_name text,
  student_email text,
  course_name text,
  instructor_name text,
  instructor_email text,
  grade numeric,
  PRIMARY KEY (student_email, course_name)
);`,
      },
      {
        type: "p",
        text: "Change the instructor’s email and you must find every row of that course. Miss one and the course has two instructors, depending on which student you ask. You cannot add a course until a student enrolls, because the primary key needs a student. Delete the last student and the course disappears with them. The instructor’s email is a fact about the instructor, repeated once per student. The grade is a fact about the enrollment. Those are different facts, and they were crammed into one key.",
      },
      {
        type: "h",
        text: "First normal form: one value per cell, and a key",
      },
      {
        type: "p",
        text: "A cell holds one value. `course_names` as a comma-separated list is three courses you cannot join, index, or constrain. So is `phone_1`, `phone_2`, `phone_3`, which is a list with a maximum you invented. Repeating groups become rows in a child table. The table also needs a key, so two enrollments of the same student in the same course are not indistinguishable. First normal form is the rule that a table is a set of records, not a document you happened to store in columns.",
      },
      {
        type: "h",
        text: "Second: every fact depends on the whole key",
      },
      {
        type: "p",
        text: "The roster’s key is `(student_email, course_name)`. The grade depends on both, so it belongs. The student’s name depends only on the email. The instructor depends only on the course. A fact that depends on part of a composite key will repeat, and the copies will drift. The repair is to pull that fact out to the table whose whole key it depends on: students, courses.",
      },
      {
        type: "h",
        text: "Third: facts do not depend on each other behind the key’s back",
      },
      {
        type: "p",
        text: "Suppose the key is fixed and every column depends on all of it, but `instructor_email` still depends on `instructor_name`, which depends on the course. That is a transitive dependency. You can update the name and leave the email behind. Third normal form says a non-key column depends on the key, not on another non-key column. Instructor becomes a table. Course points at instructor. Enrollment points at student and course and holds the grade.",
      },
      {
        type: "sql",
        caption: "The same roster after the facts have been seated. The grade has one home.",
        code: `CREATE TABLE students (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text NOT NULL
);

CREATE TABLE instructors (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text NOT NULL
);

CREATE TABLE courses (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  instructor_id bigint NOT NULL REFERENCES instructors (id)
);

CREATE TABLE enrollments (
  student_id bigint NOT NULL REFERENCES students (id),
  course_id bigint NOT NULL REFERENCES courses (id),
  grade numeric(4, 1),
  PRIMARY KEY (student_id, course_id)
);`,
      },
      {
        type: "p",
        text: "There is a further form, **Boyce–Codd Normal Form (BCNF)**, that catches overlapping candidate keys third normal form lets through. Suppose `(student_id, subject)` determines `tutor_id`, and each `tutor_id` teaches only one `subject` (`tutor_id -> subject`). Every non-key attribute is trivial, so 3NF passes—yet updating a tutor's subject leaves contradictions across rows. BCNF requires every determinant to be a candidate key: split into `tutors(tutor_id, subject)` and `student_tutors(student_id, tutor_id)`.",
      },
      {
        type: "sql",
        caption: "BCNF repair: eliminate the overlapping functional dependency (tutor_id -> subject) by making tutor_id the primary key of its own table.",
        code: `CREATE TABLE tutors (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  subject text NOT NULL
);

CREATE TABLE student_tutors (
  student_id bigint NOT NULL REFERENCES students (id),
  tutor_id bigint NOT NULL REFERENCES tutors (id),
  PRIMARY KEY (student_id, tutor_id)
);`,
      },
      {
        type: "callout",
        tone: "say",
        title: "A sentence that shows you did the work",
        text: "“Instructor email was a fact about the instructor, stored once per student. Updating one row left the others stale, and deleting the last enrollment deleted the course. The instructor moves to its own table. The enrollment keeps only the grade.”",
      },
    ],
  },
  {
    n: 6,
    slug: "copies-on-purpose",
    part: "model",
    title: "Copies you add on purpose",
    kicker: "Denormalizing is allowed. Doing it before you can name the query, and the lie it might tell, is how schemas rot.",
    level: "core",
    sources: [{ label: "Designing Data-Intensive Applications — Kleppmann", href: "https://dataintensive.net/" }],
    blocks: [
      {
        type: "p",
        text: "Normalization makes each fact have one home. Reads then gather the fact with a join. That is the right default, and it is cheap for longer than people fear. A join of three indexed tables on a few thousand rows is not a performance problem. A copy of a fact is a performance problem you have agreed to operate: every write that changes the original must change the copy, or the copy must be defined as a snapshot that is allowed to be old.",
      },
      {
        type: "h",
        text: "Two kinds of copy, and only one of them is a cache",
      },
      {
        type: "p",
        text: "A snapshot is not a cache. The price on an order line is a copy of the catalogue price at the moment of purchase. When the catalogue changes, the order must not. You copied it because the old value is the truth of that order. A cache is the opposite: `accounts.balance` stored beside the ledger entries, or `conversations.last_message_at` stored beside the messages, so a list screen does not scan the child table. The cache is allowed to be rebuilt from the source. The snapshot is not. If you cannot say which of the two you built, you will “fix” a snapshot by updating it, and you will rewrite history.",
      },
      {
        type: "h",
        text: "When a copy earns its place",
      },
      {
        type: "ul",
        items: [
          "The read is on the critical path, you have measured it, and the join or the aggregate is the cost. A counter of unread messages can be worth a column. A guessed counter is a bug with a head start.",
          "The value must freeze. Prices, tax rates, addresses on invoices, the name of a product as sold. Copy it onto the child at write time and never update it from the parent.",
          "The source of truth is in another service and you cannot join. You store the foreign id and the few attributes you must render when the other service is down. You decide what happens when those attributes change.",
        ],
      },
      {
        type: "p",
        text: "Everything else waits. “We might need it” is how a table grows a `customer_name` beside `customer_id` and the two disagree for a year. Derived data wants a single writer. A database trigger can maintain a balance. An application can do it inside the same transaction. A nightly job can rebuild a report table. Pick one. Two writers is how the copy becomes a second source of truth.",
      },
      {
        type: "callout",
        tone: "trap",
        title: "The premature copy",
        text: "Storing both `author_name` and `author_id` on a book “so we don’t have to join” duplicates a fact that is not a snapshot. The author renames themselves in one table. Search still shows the old name. You now have a migration, which is more expensive than the join you avoided.",
      },
      {
        type: "p",
        text: "In an interview, offer the normalized model first and say which column you would copy if a named query demanded it. That order tells the interviewer you know the difference between a design and a tuning knob. The pages on orders and on stock are the two copies you will actually build: the frozen price, and the counter you must be able to recompute.",
      },
    ],
  },
];
