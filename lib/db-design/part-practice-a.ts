import type { DesignPage } from "./types";

const draw =
  "Draw before you open the reference. Entities, the relationships as sentences, primary keys, the scandal as a constraint, and what delete means for each table. Then write the three lines: the invariant, the index for the main screen, and how a row ends.";

export const practicePagesA: DesignPage[] = [
  {
    n: 30,
    slug: "practice-library",
    part: "practice",
    title: "Practice: a lending library",
    kicker: "Members, titles, copies, and loans. The scandal is one copy in two hands.",
    level: "practice",
    sources: [],
    blocks: [
      {
        type: "p",
        text: "A town library catalogues books and lends them to members for a number of days. A popular title exists as several physical copies. A member can have several books out. Staff need the books a member still has, and they need to know whether the barcode in their hand is already out. When a book comes back, the loan stays so they can see history. Fines and reservations are out of scope. Do not add them.",
      },
      { type: "callout", tone: "say", title: "Draw first", text: draw },
      {
        type: "ul",
        items: [
          "A copy has one title. A title can have many copies, and it can have zero.",
          "An open loan belongs to one copy and one member. A copy has at most one open loan.",
          "A returned loan remains. Returning is not deleting.",
          "Two members cannot share an email. Two copies cannot share a barcode.",
        ],
      },
      {
        type: "reveal",
        title: "Reference design",
        intro: "Open this after yours is on paper.",
        sql: `CREATE TABLE members (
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
  CONSTRAINT loan_dates CHECK (due_on >= borrowed_on),
  CONSTRAINT returned_after_borrow CHECK (returned_on IS NULL OR returned_on >= borrowed_on)
);

CREATE INDEX loans_member ON loans (member_id);
CREATE INDEX copies_title ON copies (title_id);

CREATE UNIQUE INDEX loans_one_open_per_copy
  ON loans (copy_id)
  WHERE returned_on IS NULL;`,
        text: "Identity is a bigint. Email and barcode are unique natural keys, not primary keys, so a mistype is an update. The scandal is the partial unique index: one open loan per copy. History stays because `returned_on` is filled in, not because of a Y/N flag. Delete a member only when no loan points at them; in practice you would rather deactivate a member than destroy history, and that would be a status, added when the product asks for it. Indexes: `loans(member_id)` for “what does Ada still have,” together with `returned_on IS NULL` in the query; the partial index serves “is this copy out.” `copies(title_id)` is the foreign key PostgreSQL will not index for you.\n\nA design that stores the title as text on the loan cannot represent two copies. A design that deletes the loan on return cannot answer history. A boolean `is_returned` works but throws away the date; the date column already encodes returned-or-not.",
      },
    ],
  },
  {
    n: 31,
    slug: "practice-school",
    part: "practice",
    title: "Practice: a school grade book",
    kicker: "The grade belongs to an enrollment in a section, not to a student as a person.",
    level: "practice",
    sources: [],
    blocks: [
      {
        type: "p",
        text: "A school runs courses. Each course is taught as one or more sections in a term, by one teacher. Students enroll in sections. A student receives at most one grade per section. Staff list the students in a section, and a student sees their own grades. A student may enroll in many sections. Deleting a student who has grades is not allowed; leaving the school is a status you may ignore until you have the core model.",
      },
      { type: "callout", tone: "say", title: "Draw first", text: draw },
      {
        type: "ul",
        items: [
          "A grade depends on the student and the section together. It is not a column on the student.",
          "The same student cannot be enrolled twice in the same section.",
          "A section belongs to one course and one teacher and one term.",
          "You can add a course before anyone enrolls.",
        ],
      },
      {
        type: "reveal",
        title: "Reference design",
        intro: "Open this after yours is on paper.",
        sql: `CREATE TABLE teachers (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text NOT NULL
);

CREATE TABLE students (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text NOT NULL
);

CREATE TABLE courses (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code text NOT NULL UNIQUE,
  name text NOT NULL
);

CREATE TABLE sections (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id bigint NOT NULL REFERENCES courses (id),
  teacher_id bigint NOT NULL REFERENCES teachers (id),
  term text NOT NULL,
  letter text NOT NULL,
  UNIQUE (course_id, term, letter)
);

CREATE TABLE enrollments (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  student_id bigint NOT NULL REFERENCES students (id),
  section_id bigint NOT NULL REFERENCES sections (id),
  grade numeric(4, 1),
  UNIQUE (student_id, section_id),
  CONSTRAINT grade_range CHECK (grade IS NULL OR (grade >= 0 AND grade <= 100))
);

CREATE INDEX sections_course ON sections (course_id);
CREATE INDEX enrollments_section ON enrollments (section_id);
CREATE INDEX enrollments_student ON enrollments (student_id);`,
        text: "The enrollment is an entity because it holds the grade and something may later point at it (an appeal, a transcript line). The unique pair is the scandal: one seat in that section per student. Course code is a natural unique key. Section identity is a surrogate plus `UNIQUE (course_id, term, letter)`, so children point at one column. `numeric` for a grade is exact; a float would be a strange risk even here.\n\nIndexes follow the screens: roster by section, transcript by student. Both foreign keys are indexed. A design with `students.course_name` and `students.grade` cannot hold two courses and deletes the course with the last student. Putting the teacher’s name on every enrollment repeats a fact that belongs on the teacher.",
      },
    ],
  },
  {
    n: 32,
    slug: "practice-clinic",
    part: "practice",
    title: "Practice: clinic appointments",
    kicker: "The scandal is two patients in the same clinician’s hour. A unique id will not stop that.",
    level: "practice",
    sources: [
      {
        label: "PostgreSQL — constraints, including exclusion",
        href: "https://www.postgresql.org/docs/current/ddl-constraints.html",
      },
    ],
    blocks: [
      {
        type: "p",
        text: "A clinic books patients with clinicians. Each appointment has a start and an end. A clinician cannot have two active appointments that overlap. A cancelled appointment frees the time but stays on the chart. Patients are not deleted; this is a medical record. You do not need billing. You do need “today’s appointments for this clinician, in order.”",
      },
      { type: "callout", tone: "say", title: "Draw first", text: draw },
      {
        type: "ul",
        items: [
          "An appointment points at one patient and one clinician.",
          "Overlapping active appointments for one clinician are impossible, not merely unlikely.",
          "Cancelled is a status. The row remains. The time becomes available.",
          "The end is after the start.",
        ],
      },
      {
        type: "reveal",
        title: "Reference design",
        intro: "Open this after yours is on paper. The exclusion constraint needs the btree_gist extension.",
        sql: `CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE patients (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  born_on date NOT NULL
);

CREATE TABLE clinicians (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL UNIQUE
);

CREATE TABLE appointments (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  patient_id bigint NOT NULL REFERENCES patients (id),
  clinician_id bigint NOT NULL REFERENCES clinicians (id),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'booked'
    CHECK (status IN ('booked', 'completed', 'cancelled')),
  CONSTRAINT appointment_time CHECK (ends_at > starts_at),
  CONSTRAINT clinician_no_overlap EXCLUDE USING gist (
    clinician_id WITH =,
    tstzrange(starts_at, ends_at) WITH &&
  ) WHERE (status <> 'cancelled')
);

CREATE INDEX appointments_clinician_day
  ON appointments (clinician_id, starts_at);`,
        text: "Identity stays a bigint. The scandal is the exclusion constraint: ranges must not overlap for the same clinician, and cancelled rows are outside the index so the slot can be reused. A unique constraint on `(clinician_id, starts_at)` is weaker. It allows 10:00–11:00 and 10:30–11:30. If you did not remember exclusion constraints, saying “the second insert must fail on a range overlap, and I would rather the database reject it than the application” is the right idea; the gist constraint is the tool.\n\n`timestamptz` because clinics near a time-zone boundary will otherwise double-book the clock change. Patients are retained, not soft-deleted with a flag. Completing an appointment is a status update. The list screen uses `(clinician_id, starts_at)`: equality, then the sort.",
      },
    ],
  },
  {
    n: 33,
    slug: "practice-restaurant",
    part: "practice",
    title: "Practice: a restaurant floor",
    kicker: "An order is a header and lines. The price the kitchen charged is frozen. A table is not the order.",
    level: "practice",
    sources: [],
    blocks: [
      {
        type: "p",
        text: "A restaurant has tables and a menu. A server opens an order for a table, adds items, and closes it when the bill is paid. The menu price can change tomorrow; today’s bill must not. An order has many items. A table has at most one open order. You do not need delivery or inventory counts. You do need the open order for a table, and the lines on a bill.",
      },
      { type: "callout", tone: "say", title: "Draw first", text: draw },
      {
        type: "ul",
        items: [
          "Menu items exist when nobody has ordered them.",
          "The line stores the price that was charged.",
          "One table, at most one order that is not yet paid or cancelled.",
          "Paying is a status. The order remains so the night’s takings can be summed.",
        ],
      },
      {
        type: "reveal",
        title: "Reference design",
        intro: "Open this after yours is on paper.",
        sql: `CREATE TABLE tables (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  label text NOT NULL UNIQUE
);

CREATE TABLE menu_items (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE,
  price_cents bigint NOT NULL CHECK (price_cents >= 0),
  available boolean NOT NULL DEFAULT true
);

CREATE TABLE orders (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  table_id bigint NOT NULL REFERENCES tables (id),
  status text NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'paid', 'cancelled')),
  opened_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX orders_one_open_per_table
  ON orders (table_id)
  WHERE status = 'open';

CREATE TABLE order_lines (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id bigint NOT NULL REFERENCES orders (id),
  menu_item_id bigint NOT NULL REFERENCES menu_items (id),
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price_cents bigint NOT NULL CHECK (unit_price_cents >= 0)
);

CREATE INDEX order_lines_order ON order_lines (order_id);`,
        text: "The partial unique index is the same muscle as the library’s open loan, applied to a table on the floor. Price on the line is a snapshot in minor units. `available` on the menu hides an item without deleting it, because old lines still have a foreign key. That is a status-like flag on a living row, not a soft delete of history.\n\nCancelling an open order is a status change, which also frees the partial index so the table can be seated again. Hard-deleting a paid order would erase the takings. A design that stores `item_name` and `price` only on the menu, and joins for the bill, will change last month’s bill when the menu changes.",
      },
    ],
  },
  {
    n: 34,
    slug: "practice-chat",
    part: "practice",
    title: "Practice: a small chat",
    kicker: "Messages are append-only. Membership is the many-to-many. Unread is a position, not a copy of every message.",
    level: "practice",
    sources: [],
    blocks: [
      {
        type: "p",
        text: "People have accounts. Two or more of them share a conversation. Messages belong to a conversation and an author, and they are shown newest last, paged. A person can see how far they have read. Editing and deleting other people’s messages is out of scope. This is one database, not Discord’s fleet. Design the relational version you would ship first.",
      },
      { type: "callout", tone: "say", title: "Draw first", text: draw },
      {
        type: "ul",
        items: [
          "A message has one conversation and one author.",
          "A person is in many conversations. A conversation has many people.",
          "You can list the latest messages in a conversation without scanning the whole table forever, once it is indexed.",
          "“How far have I read” does not require a row per message per reader.",
        ],
      },
      {
        type: "reveal",
        title: "Reference design",
        intro: "Open this after yours is on paper.",
        sql: `CREATE TABLE users (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text NOT NULL
);

CREATE TABLE conversations (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE conversation_members (
  conversation_id bigint NOT NULL REFERENCES conversations (id) ON DELETE CASCADE,
  user_id bigint NOT NULL REFERENCES users (id),
  last_read_message_id bigint,
  PRIMARY KEY (conversation_id, user_id)
);

CREATE TABLE messages (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  conversation_id bigint NOT NULL REFERENCES conversations (id),
  author_id bigint NOT NULL REFERENCES users (id),
  body text NOT NULL CHECK (char_length(body) > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX messages_conversation
  ON messages (conversation_id, id DESC);

CREATE INDEX conversation_members_user
  ON conversation_members (user_id);

-- Keyset page query: newest 50 messages before cursor
-- SELECT id, author_id, body, created_at FROM messages
-- WHERE conversation_id = $1 AND id < $cursor_id ORDER BY id DESC LIMIT 50;`,
        text: "Membership is a pure pair, so the primary key is the pair. `last_read_message_id` sits on the membership: one number per person per conversation. A `message_reads` table of every message every member has seen will work and will explode. You can add it later for “who has seen this particular message.” Do not start there.\n\nMessages are append-only at this scope. You do not soft-delete them with Y/N. If you later add “unsend,” that is a `deleted_at` on the message and clients hide the body, because other members may still need the hole in the timeline. Identity ids are ordered, so `(conversation_id, id)` pages the history. That index is equality plus the sort.\n\nWhen this stops fitting one primary — the read is only ever “next page of this channel,” the volume is the story Discord published — the same key becomes a partition key in a wide-column store. You do not start there for a product that also has accounts, uniqueness, and joins.",
      },
    ],
  },
];
